import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        enrollment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Enrollment",
            required: true,
        },

        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },

        amount: {
            type: Number,
            required: true,
            min: 0,
        },

        paymentMethod: {
            type: String,
            enum: [
                "cash",
                "esewa",
                "khalti",
                "bank_transfer",
                "mock",
            ],
            default: "cash",
        },

        transactionId: {
            type: String,
            trim: true,
            unique: true,
            sparse: true,
        },

        status: {
            type: String,
            enum: [
                "pending",
                "paid",
                "failed",
                "refunded",
            ],
            default: "pending",
        },

        paidAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// General enrollment and payment status lookup.
paymentSchema.index({
    enrollment: 1,
    status: 1,
});

// Prevent multiple successful payments for one enrollment.
// Pending, failed, and refunded payments are not restricted.
paymentSchema.index(
    {
        enrollment: 1,
    },
    {
        unique: true,
        partialFilterExpression: {
            status: "paid",
        },
        name: "unique_paid_payment_per_enrollment",
    }
);

const Payment = mongoose.model(
    "Payment",
    paymentSchema
);

export default Payment;