import express from "express";

import protect from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import validate from "../../middleware/validate.middleware.js";

import paymentController from "./payment.controller.js";

import {
    createPaymentValidation,
    mockInitiationValidation,
    mockResultValidation,
    paymentIdValidation,
    updatePaymentStatusValidation,
} from "./payment.validation.js";

const router = express.Router();

// Development-only mock payment routes.
router.post(
    "/mock/initiate",
    protect,
    authorize("student"),
    mockInitiationValidation,
    validate,
    paymentController.initiateMockPayment
);

router.post(
    "/mock/:id/result",
    protect,
    authorize("student"),
    mockResultValidation,
    validate,
    paymentController.completeMockPayment
);

// Public eSewa callback routes.
router.get(
    "/esewa/success",
    paymentController.esewaSuccess
);

router.get(
    "/esewa/failure",
    paymentController.esewaFailure
);

// Student starts an eSewa payment.
router.post(
    "/esewa/initiate",
    protect,
    authorize("student"),
    paymentController.initiateEsewaPayment
);

// Student rechecks an existing eSewa payment.
router.post(
    "/esewa/verify/:id",
    protect,
    authorize("student"),
    paymentIdValidation,
    validate,
    paymentController.recheckEsewaPayment
);

// Existing manual payment route.
router.post(
    "/",
    protect,
    authorize("student"),
    createPaymentValidation,
    validate,
    paymentController.createPayment
);

// Student payment history.
router.get(
    "/me",
    protect,
    authorize("student"),
    paymentController.getMyPayments
);

// Admin payment list.
router.get(
    "/",
    protect,
    authorize("admin"),
    paymentController.getAllPayments
);

// Get individual payment.
router.get(
    "/:id",
    protect,
    authorize("student", "admin"),
    paymentIdValidation,
    validate,
    paymentController.getPaymentById
);

// Admin updates payment status.
router.patch(
    "/:id/status",
    protect,
    authorize("admin"),
    updatePaymentStatusValidation,
    validate,
    paymentController.updatePaymentStatus
);

export default router;