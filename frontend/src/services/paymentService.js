import api from "../api/axiosInstance";

// Create a manual payment
const createPayment = async (data) => {
    const response = await api.post("/payments", data);
    return response.data;
};

// Initiate eSewa online payment
const initiateEsewaPayment = async (enrollmentId) => {
    const response = await api.post("/payments/esewa/initiate", {
        enrollmentId,
    });

    return response.data;
};

// Initiate development-only mock payment
const initiateMockPayment = async (enrollmentId) => {
    const response = await api.post("/payments/mock/initiate", {
        enrollmentId,
    });

    return response.data;
};

// Complete development-only mock payment
const completeMockPayment = async (paymentId, outcome) => {
    const response = await api.post(
        `/payments/mock/${paymentId}/result`,
        { outcome }
    );

    return response.data;
};

// Get payments belonging to the logged-in student
const getMyPayments = async () => {
    const response = await api.get("/payments/me");
    return response.data;
};

// Get all payments (admin)
const getAllPayments = async () => {
    const response = await api.get("/payments");
    return response.data;
};

// Get a specific payment
const getPaymentById = async (id) => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
};

// Update payment status (admin)
const updatePaymentStatus = async (id, status) => {
    const response = await api.patch(`/payments/${id}/status`, {
        status,
    });

    return response.data;
};

const paymentService = {
    createPayment,
    initiateEsewaPayment,
    initiateMockPayment,
    completeMockPayment,
    getMyPayments,
    getAllPayments,
    getPaymentById,
    updatePaymentStatus,
};

export default paymentService;