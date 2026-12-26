import Course from "../courses/course.model.js";
import Enrollment from "../enrollment/enrollment.model.js";
import User from "../users/user.model.js";
import Payment from "./payment.model.js";
import esewaService from "./esewa.service.js";

const throwError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
};

const handleDuplicatePaidPaymentError = (error) => {
    const isDuplicatePaidPayment =
        error?.code === 11000 &&
        (
            error?.keyPattern?.enrollment === 1 ||
            error?.message?.includes(
                "unique_paid_payment_per_enrollment"
            )
        );

    if (isDuplicatePaidPayment) {
        throwError(
            "A successful payment already exists for this enrollment",
            409
        );
    }

    throw error;
};

// Validate student, enrollment and course using database records.
const getPaymentContext = async (studentId, enrollmentId) => {
    const student = await User.findOne({
        _id: studentId,
        role: "student",
        isActive: true,
    });

    if (!student) {
        throwError("Student not found", 404);
    }

    const enrollment = await Enrollment.findById(enrollmentId);

    if (!enrollment) {
        throwError("Enrollment not found", 404);
    }

    if (enrollment.student.toString() !== studentId.toString()) {
        throwError(
            "You are not authorized to make payment for this enrollment",
            403
        );
    }

    if (["completed", "cancelled", "rejected"].includes(enrollment.status)) {
        throwError(
            "This enrollment is not eligible for payment",
            400
        );
    }

    const course = await Course.findById(enrollment.course);

    if (!course) {
        throwError("Course not found", 404);
    }

    if (!course.isActive) {
        throwError("Payment cannot be made for an inactive course", 400);
    }

    const existingPaidPayment = await Payment.findOne({
        enrollment: enrollmentId,
        status: "paid",
    });

    if (existingPaidPayment) {
        throwError("This enrollment has already been paid", 409);
    }

    return { student, enrollment, course };
};

const populatePayment = (query) => {
    return query
        .populate(
            "student",
            "firstName lastName email phone role avatar"
        )
        .populate(
            "enrollment",
            "status progress enrollmentDate completedAt"
        )
        .populate(
            "course",
            "title description category level duration fee image isActive"
        );
};

// Existing manual payment creation.
// Online payments must use their dedicated gateway routes.
const createPayment = async (
    studentId,
    enrollmentId,
    paymentMethod,
    transactionId
) => {
    if (["esewa", "khalti", "mock"].includes(paymentMethod)) {
        throwError(
            "Please use the online payment gateway to pay with this method",
            400
        );
    }

    const { course } = await getPaymentContext(
        studentId,
        enrollmentId
    );

    const payment = await Payment.create({
        student: studentId,
        enrollment: enrollmentId,
        course: course._id,
        amount: course.fee,
        paymentMethod,
        transactionId,
        status: "pending",
    });

    return populatePayment(Payment.findById(payment._id));
};

// Initiate an eSewa payment.
const createEsewaPayment = async (studentId, enrollmentId) => {
    const { course } = await getPaymentContext(
        studentId,
        enrollmentId
    );

    const transactionUuid = esewaService.generateTransactionUuid();

    const apiBaseUrl = process.env.API_BASE_URL?.replace(/\/+$/, "");

    if (!apiBaseUrl) {
        throwError("API_BASE_URL is not configured", 500);
    }

    const successUrl =
        `${apiBaseUrl}/api/payments/esewa/success`;

    const failureUrl =
        `${apiBaseUrl}/api/payments/esewa/failure`;

    // Create the pending record before redirecting to eSewa.
    const payment = await Payment.create({
        student: studentId,
        enrollment: enrollmentId,
        course: course._id,
        amount: course.fee,
        paymentMethod: "esewa",
        transactionId: transactionUuid,
        status: "pending",
    });

    try {
        const form = esewaService.createPaymentForm({
            amount: payment.amount,
            transactionUuid,
            successUrl,
            failureUrl,
        });

        return {
            payment: await populatePayment(
                Payment.findById(payment._id)
            ),
            form,
        };
    } catch (error) {
        // Do not leave an unusable pending record if form generation fails.
        await Payment.findByIdAndDelete(payment._id);
        throw error;
    }
};


// Ensure mock payments are available only during local development.
const ensureMockPaymentsEnabled = () => {
    if (process.env.NODE_ENV !== "development") {
        throwError(
            "Mock payments are available only in development mode",
            403
        );
    }
};

// Create a development-only mock payment.
const createMockPayment = async (studentId, enrollmentId) => {
    ensureMockPaymentsEnabled();

    const { course } = await getPaymentContext(
        studentId,
        enrollmentId
    );

    // Prevent multiple pending mock payments for the same enrollment.
    const existingMockPayment = await Payment.findOne({
        student: studentId,
        enrollment: enrollmentId,
        paymentMethod: "mock",
        status: "pending",
    });

    if (existingMockPayment) {
        throwError(
            "A pending mock payment already exists for this enrollment",
            409
        );
    }

    const payment = await Payment.create({
        student: studentId,
        enrollment: enrollmentId,
        course: course._id,
        amount: course.fee,
        paymentMethod: "mock",
        status: "pending",
    });

    return populatePayment(
        Payment.findById(payment._id)
    );
};

// Simulate success or failure for a student's pending mock payment.
const completeMockPayment = async (
    paymentId,
    studentId,
    outcome
) => {
    ensureMockPaymentsEnabled();

    if (!["success", "failed"].includes(outcome)) {
        throwError(
            "Outcome must be either success or failed",
            400
        );
    }

    const newStatus = outcome === "success" ? "paid" : "failed";

    // Ownership, payment method and pending status are checked together.
    let payment;

    try {
        payment = await Payment.findOneAndUpdate(
            {
                _id: paymentId,
                student: studentId,
                paymentMethod: "mock",
                status: "pending",
            },
            {
                $set: {
                    status: newStatus,
                    paidAt: newStatus === "paid" ? new Date() : null,
                },
            },
            {
                new: true,
            }
        );
    } catch (error) {
        handleDuplicatePaidPaymentError(error);
    }

    if (!payment) {
        const existingPayment = await Payment.findOne({
            _id: paymentId,
            student: studentId,
        });

        if (!existingPayment) {
            throwError("Mock payment not found", 404);
        }

        if (existingPayment.paymentMethod !== "mock") {
            throwError(
                "This operation is only allowed for mock payments",
                400
            );
        }

        throwError(
            "This mock payment is no longer pending",
            409
        );
    }

    return populatePayment(
        Payment.findById(payment._id)
    );
};


// Verify callback details against our own payment record.
const verifyEsewaPayment = async (encodedData) => {
    const callback = esewaService.decodeCallback(encodedData);

    if (callback.status !== "COMPLETE") {
        throwError("eSewa has not completed this transaction", 400);
    }

    if (
        callback.product_code !== esewaService.getProductCode()
    ) {
        throwError("Invalid eSewa product code", 400);
    }

    const payment = await Payment.findOne({
        transactionId: callback.transaction_uuid,
        paymentMethod: "esewa",
    });

    if (!payment) {
        throwError("eSewa payment record not found", 404);
    }

    const callbackAmount = Number(
        String(callback.total_amount).replace(/,/g, "")
    );

    if (
        !Number.isFinite(callbackAmount) ||
        callbackAmount.toFixed(2) !== Number(payment.amount).toFixed(2)
    ) {
        throwError("eSewa payment amount does not match", 400);
    }

    // A previously verified payment is already complete.
    if (payment.status === "paid") {
        return payment;
    }

    if (payment.status !== "pending") {
        throwError("This payment is no longer pending", 409);
    }

    // Ask eSewa's server to verify the transaction independently.
    const verification = await esewaService.verifyTransaction({
        transactionUuid: payment.transactionId,
        totalAmount: payment.amount,
    });

    if (
        !esewaService.isTransactionVerified({
            response: verification,
            transactionUuid: payment.transactionId,
            totalAmount: payment.amount,
        })
    ) {
        throwError("eSewa transaction verification failed", 400);
    }

    return payment;
};

// Verify and update payment after eSewa redirects to our success URL.
const handleEsewaSuccess = async (encodedData) => {
    const verifiedPayment = await verifyEsewaPayment(encodedData);

    // Conditional update prevents duplicate callback processing.
    let updatedPayment;

    try {
        updatedPayment = await Payment.findOneAndUpdate(
            {
                _id: verifiedPayment._id,
                status: "pending",
            },
            {
                $set: {
                    status: "paid",
                    paidAt: new Date(),
                },
            },
            {
                new: true,
            }
        );
    } catch (error) {
        handleDuplicatePaidPaymentError(error);
    }

    // Another callback may have completed the payment first.
    if (!updatedPayment) {
        const currentPayment = await Payment.findById(
            verifiedPayment._id
        );

        if (currentPayment?.status === "paid") {
            return currentPayment;
        }

        throwError("Unable to update payment status", 409);
    }

    return updatedPayment;
};


// Recheck a pending eSewa payment directly with eSewa.
const recheckEsewaPayment = async (paymentId, studentId) => {
    const payment = await Payment.findOne({
        _id: paymentId,
        student: studentId,
        paymentMethod: "esewa",
    });

    if (!payment) {
        throwError("eSewa payment not found", 404);
    }

    // Do not contact eSewa again for an already-paid payment.
    if (payment.status === "paid") {
        return payment;
    }

    if (payment.status !== "pending") {
        throwError("This payment is no longer pending", 409);
    }

    if (!payment.transactionId) {
        throwError("Payment transaction ID is missing", 400);
    }

    // Verify using the transaction details stored in our database.
    const verification = await esewaService.verifyTransaction({
        transactionUuid: payment.transactionId,
        totalAmount: payment.amount,
    });

    const isVerified = esewaService.isTransactionVerified({
        response: verification,
        transactionUuid: payment.transactionId,
        totalAmount: payment.amount,
    });

    if (!isVerified) {
        // The payment remains pending if eSewa has not confirmed it.
        return payment;
    }

    // Conditional update protects against duplicate requests/callbacks.
    let updatedPayment;

    try {
        updatedPayment = await Payment.findOneAndUpdate(
            {
                _id: payment._id,
                student: studentId,
                paymentMethod: "esewa",
                status: "pending",
            },
            {
                $set: {
                    status: "paid",
                    paidAt: new Date(),
                },
            },
            {
                new: true,
            }
        );
    } catch (error) {
        handleDuplicatePaidPaymentError(error);
    }

    if (updatedPayment) {
        return updatedPayment;
    }

    // Another request may have completed it first.
    const currentPayment = await Payment.findById(payment._id);

    if (currentPayment?.status === "paid") {
        return currentPayment;
    }

    throwError("Unable to update payment status", 409);
};


const getMyPayments = async (studentId) => {
    return populatePayment(
        Payment.find({ student: studentId })
    ).sort({ createdAt: -1 });
};

const getPaymentById = async (paymentId, userId, role) => {
    const payment = await populatePayment(
        Payment.findById(paymentId)
    );

    if (!payment) {
        throwError("Payment not found", 404);
    }

    if (
        role === "student" &&
        payment.student._id.toString() !== userId.toString()
    ) {
        throwError(
            "You are not authorized to view this payment",
            403
        );
    }

    return payment;
};

const getAllPayments = async () => {
    return populatePayment(
        Payment.find()
    ).sort({ createdAt: -1 });
};


const updatePaymentStatus = async (paymentId, status) => {
    const payment = await Payment.findById(paymentId);

    if (!payment) {
        throwError("Payment not found", 404);
    }

    // Mock payments can only be updated through the simulation endpoint.
    if (payment.paymentMethod === "mock") {
        throwError(
            "Mock payment status can only be changed through its simulation endpoint",
            403
        );
    }

    // Admins must not manually mark online gateway payments as paid.
    if (
        status === "paid" &&
        ["esewa", "khalti"].includes(payment.paymentMethod)
    ) {
        throwError(
            "Online payments must use their designated verification flow",
            400
        );
    }

    payment.status = status;
    payment.paidAt = status === "paid" ? new Date() : null;

    try {
        await payment.save();
    } catch (error) {
        handleDuplicatePaidPaymentError(error);
    }

    return populatePayment(
        Payment.findById(payment._id)
    );
};


const paymentService = {
    createPayment,
    createMockPayment,
    completeMockPayment,
    createEsewaPayment,
    handleEsewaSuccess,
    recheckEsewaPayment,
    getMyPayments,
    getPaymentById,
    getAllPayments,
    updatePaymentStatus,
};

export default paymentService;