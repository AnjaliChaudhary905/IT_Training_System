
import { successResponse } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import paymentService from "./payment.service.js";

const createPayment = asyncHandler(async (req, res) => {
    const payment = await paymentService.createPayment(
        req.user._id,
        req.body.enrollmentId,
        req.body.paymentMethod,
        req.body.transactionId
    );

    return successResponse(
        res,
        payment,
        "Payment created successfully",
        201
    );
});

// Start eSewa payment.
const initiateEsewaPayment = asyncHandler(async (req, res) => {
    const result = await paymentService.createEsewaPayment(
        req.user._id,
        req.body.enrollmentId
    );

    return successResponse(
        res,
        result,
        "eSewa payment initiated successfully",
        201
    );
});

// Recheck an existing eSewa payment.
const recheckEsewaPayment = asyncHandler(async (req, res) => {
    const payment = await paymentService.recheckEsewaPayment(
        req.params.id,
        req.user._id
    );

    return successResponse(
        res,
        payment,
        payment.status === "paid"
            ? "eSewa payment verified successfully"
            : "Payment is not yet confirmed by eSewa"
    );
});

// eSewa redirects the browser here after payment.
const esewaSuccess = asyncHandler(async (req, res) => {
    const encodedData = req.query.data;

    if (!encodedData) {
        return res.redirect(
            `${process.env.CLIENT_URL}/student/payments?payment=failed`
        );
    }

    try {
        const payment = await paymentService.handleEsewaSuccess(
            encodedData
        );

        return res.redirect(
            `${process.env.CLIENT_URL}/student/payments?payment=success&paymentId=${payment._id}`
        );
    } catch (error) {
        console.error("eSewa verification failed:", error.message);

        if (error.code === "ESEWA_VERIFICATION_UNAVAILABLE") {
            return res.redirect(
                `${process.env.CLIENT_URL}/student/payments?payment=verification_pending`
            );
        }

        return res.redirect(
            `${process.env.CLIENT_URL}/student/payments?payment=failed`
        );
    }
});

// Do not mark a payment failed solely because of a browser redirect.
const esewaFailure = asyncHandler(async (req, res) => {
    return res.redirect(
        `${process.env.CLIENT_URL}/student/payments?payment=failed`
    );
});

const getMyPayments = asyncHandler(async (req, res) => {
    const payments = await paymentService.getMyPayments(
        req.user._id
    );

    return successResponse(
        res,
        payments,
        "Payments fetched successfully"
    );
});

// Initiate a development-only mock payment.
const initiateMockPayment = asyncHandler(async (req, res) => {
    const payment = await paymentService.createMockPayment(
        req.user._id,
        req.body.enrollmentId
    );

    return successResponse(
        res,
        payment,
        "Mock payment initiated successfully",
        201
    );
});

// Simulate a mock payment result.
const completeMockPayment = asyncHandler(async (req, res) => {
    const payment = await paymentService.completeMockPayment(
        req.params.id,
        req.user._id,
        req.body.outcome
    );

    return successResponse(
        res,
        payment,
        req.body.outcome === "success"
            ? "Mock payment completed successfully"
            : "Mock payment marked as failed"
    );
});

const getPaymentById = asyncHandler(async (req, res) => {
    const payment = await paymentService.getPaymentById(
        req.params.id,
        req.user._id,
        req.user.role
    );

    return successResponse(
        res,
        payment,
        "Payment fetched successfully"
    );
});

const getAllPayments = asyncHandler(async (req, res) => {
    const payments = await paymentService.getAllPayments();

    return successResponse(
        res,
        payments,
        "Payments fetched successfully"
    );
});

const updatePaymentStatus = asyncHandler(async (req, res) => {
    const payment = await paymentService.updatePaymentStatus(
        req.params.id,
        req.body.status
    );

    return successResponse(
        res,
        payment,
        "Payment status updated successfully"
    );
});

const paymentController = {
    createPayment,
    initiateMockPayment,
    completeMockPayment,
    initiateEsewaPayment,
    recheckEsewaPayment,
    esewaSuccess,
    esewaFailure,
    getMyPayments,
    getPaymentById,
    getAllPayments,
    updatePaymentStatus,
};

export default paymentController;
