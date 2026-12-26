import User from "../users/user.model.js";
import uploadToCloudinary, {
    deleteFromCloudinary,
} from "../../utils/cloudinary.js";


const getMyProfile = async (userId) => {
    const student = await User.findOne({
        _id: userId,
        role: "student",
    }).select("-resetPasswordToken -resetPasswordExpire");

    if (!student) {
        const error = new Error("Student not found");
        error.statusCode = 404;
        throw error;
    }

    return student;
};


const updateMyProfile = async (
    userId,
    updateData,
    imageFile
) => {
    const student = await User.findOne({
        _id: userId,
        role: "student",
    });

    if (!student) {
        const error = new Error("Student not found");
        error.statusCode = 404;
        throw error;
    }

    // Update personal information
    const allowedFields = [
        "firstName",
        "lastName",
        "phone",
    ];

    allowedFields.forEach((field) => {
        if (updateData[field] !== undefined) {
            student[field] = updateData[field];
        }
    });

    // Upload a new profile image when provided
    if (imageFile) {
        const uploadedImage = await uploadToCloudinary(
            imageFile.buffer,
            "IT_Training_System/students"
        );

        const oldPublicId = student.avatarPublicId;

        student.avatar = uploadedImage.secure_url;
        student.avatarPublicId = uploadedImage.public_id;

        await student.save();

        // Delete old image only after the new image is saved
        if (oldPublicId) {
            await deleteFromCloudinary(oldPublicId);
        }
    } else {
        await student.save();
    }

    return await User.findById(student._id).select(
        "-resetPasswordToken -resetPasswordExpire"
    );
};

const removeMyAvatar = async (userId) => {
    const student = await User.findOne({
        _id: userId,
        role: "student",
    });

    if (!student) {
        const error = new Error("Student not found");
        error.statusCode = 404;
        throw error;
    }

    const oldPublicId = student.avatarPublicId;

    student.avatar = "";
    student.avatarPublicId = "";

    await student.save();

    if (oldPublicId) {
        await deleteFromCloudinary(oldPublicId);
    }

    return await User.findById(student._id).select(
        "-resetPasswordToken -resetPasswordExpire"
    );
};

const getAllStudents = async () => {
    return await User.find({
        role: "student",
    })
        .select("-resetPasswordToken -resetPasswordExpire")
        .sort({ createdAt: -1 });
};


const getStudentById = async (studentId) => {
    const student = await User.findOne({
        _id: studentId,
        role: "student",
    }).select("-resetPasswordToken -resetPasswordExpire");

    if (!student) {
        const error = new Error("Student not found");
        error.statusCode = 404;
        throw error;
    }

    return student;
};


const updateStudent = async (
    studentId,
    updateData
) => {
    const student = await User.findOne({
        _id: studentId,
        role: "student",
    });

    if (!student) {
        const error = new Error("Student not found");
        error.statusCode = 404;
        throw error;
    }

    const allowedFields = [
        "firstName",
        "lastName",
        "phone",
    ];

    allowedFields.forEach((field) => {
        if (updateData[field] !== undefined) {
            student[field] = updateData[field];
        }
    });

    await student.save();

    return await User.findById(student._id).select(
        "-resetPasswordToken -resetPasswordExpire"
    );
};


const updateStudentStatus = async (
    studentId,
    isActive
) => {
    const student = await User.findOne({
        _id: studentId,
        role: "student",
    });

    if (!student) {
        const error = new Error("Student not found");
        error.statusCode = 404;
        throw error;
    }

    student.isActive = isActive;

    await student.save();

    return await User.findById(student._id).select(
        "-resetPasswordToken -resetPasswordExpire"
    );
};


const studentService = {
    getMyProfile,
    updateMyProfile,
    removeMyAvatar,
    getAllStudents,
    getStudentById,
    updateStudent,
    updateStudentStatus,
};


export default studentService;