import { body, param } from "express-validator";

// Normal student payment validation.
export const createPaymentValidation = [
    body("enrollmentId")
        .trim()
        .notEmpty()
        .withMessage("Enrollment ID is required")
        .isMongoId()
        .withMessage("Invalid enrollment ID"),

    body("paymentMethod")
        .optional()
        .trim()
        .isIn([
            "cash",
            "esewa",
            "khalti",
            "bank_transfer",
        ])
        .withMessage("Invalid payment method"),

    body("transactionId")
        .optional()
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage(
            "Transaction ID must be between 3 and 100 characters"
        ),
];

// Mock payment initiation validation.
export const mockInitiationValidation = [
    body("enrollmentId")
        .trim()
        .notEmpty()
        .withMessage("Enrollment ID is required")
        .isMongoId()
        .withMessage("Invalid enrollment ID"),
];

// Mock payment result validation.
export const mockResultValidation = [
    param("id")
        .isMongoId()
        .withMessage("Invalid payment ID"),

    body("outcome")
        .trim()
        .notEmpty()
        .withMessage("Payment outcome is required")
        .isIn(["success", "failed"])
        .withMessage(
            "Payment outcome must be success or failed"
        ),
];

// Payment ID validation.
export const paymentIdValidation = [
    param("id")
        .isMongoId()
        .withMessage("Invalid payment ID"),
];

// Admin payment status validation.
export const updatePaymentStatusValidation = [
    param("id")
        .isMongoId()
        .withMessage("Invalid payment ID"),

    body("status")
        .trim()
        .notEmpty()
        .withMessage("Payment status is required")
        .isIn([
            "paid",
            "failed",
            "refunded",
        ])
        .withMessage("Invalid payment status"),
];