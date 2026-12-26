
import api from "../api/axiosInstance";

const getMyProfile = async () => {
    const response = await api.get("/students/me");
    return response.data;
};

// Update student details and optionally upload a profile image
const updateMyProfile = async (data) => {
    const response = await api.patch("/students/me", data);
    return response.data;
};

// Remove the logged-in student's profile image
const removeMyAvatar = async () => {
    const response = await api.delete("/students/me/avatar");
    return response.data;
};

const getAllStudents = async () => {
    const response = await api.get("/students");
    return response.data;
};

const getStudentById = async (id) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
};

const updateStudent = async (id, data) => {
    const response = await api.patch(`/students/${id}`, data);
    return response.data;
};

const updateStudentStatus = async (id, isActive) => {
    const response = await api.patch(
        `/students/${id}/status`,
        { isActive }
    );

    return response.data;
};

const studentServices = {
    getMyProfile,
    updateMyProfile,
    removeMyAvatar,
    getAllStudents,
    getStudentById,
    updateStudent,
    updateStudentStatus,
};

export default studentServices;
