
import { useEffect, useState } from "react";
import {
    UserRound,
    Mail,
    Phone,
    Save,
    ShieldCheck,
    Camera,
    Trash2,
    ImagePlus,
} from "lucide-react";
import toast from "react-hot-toast";
import studentServices from "../../services/studentService";

const StudentProfile = () => {
    const [profile, setProfile] = useState(null);

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phone: "",
    });

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [removingImage, setRemovingImage] = useState(false);

    // Fetch student profile
    useEffect(() => {
        let ignore = false;

        const fetchProfile = async () => {
            try {
                const response = await studentServices.getMyProfile();

                if (!ignore) {
                    const student = response.data;

                    setProfile(student);

                    setFormData({
                        firstName: student.firstName || "",
                        lastName: student.lastName || "",
                        phone: student.phone || "",
                    });
                }
            } catch (error) {
                if (!ignore) {
                    toast.error(
                        error.response?.data?.message ||
                        "Failed to load your profile."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            ignore = true;
        };
    }, []);

    // Clean up temporary preview URLs
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    // Handle text inputs
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image file.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must not exceed 5 MB.");
            e.target.value = "";
            return;
        }

        setSelectedImage(file);
        setPreviewUrl(URL.createObjectURL(file));

        toast.success("Image selected. Save changes to upload it.");
    };

    // Save profile details and optional image
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.firstName.trim() || !formData.lastName.trim()) {
            toast.error("First name and last name are required.");
            return;
        }

        setSaving(true);

        try {
            const data = new FormData();

            data.append("firstName", formData.firstName.trim());
            data.append("lastName", formData.lastName.trim());
            data.append("phone", formData.phone.trim());

            if (selectedImage) {
                data.append("image", selectedImage);
            }

            const response = await studentServices.updateMyProfile(data);

            const updatedStudent = response.data;

            setProfile(updatedStudent);

            setFormData({
                firstName: updatedStudent.firstName || "",
                lastName: updatedStudent.lastName || "",
                phone: updatedStudent.phone || "",
            });

            setSelectedImage(null);
            setPreviewUrl("");

            toast.success("Profile updated successfully.");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    // Remove saved profile image
    const handleRemoveImage = async () => {
        if (selectedImage) {
            setSelectedImage(null);
            setPreviewUrl("");
            toast.success("Selected image cleared.");
            return;
        }

        if (!profile?.avatar) {
            toast.error("No profile image to remove.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to remove your profile image?"
        );

        if (!confirmed) return;

        setRemovingImage(true);

        try {
            const response = await studentServices.removeMyAvatar();

            const updatedStudent = response.data;

            setProfile(updatedStudent);
            setPreviewUrl("");
            setSelectedImage(null);

            toast.success("Profile image removed successfully.");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to remove profile image."
            );
        } finally {
            setRemovingImage(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#F5A623]" />

                    <p className="mt-4 text-sm text-gray-500">
                        Loading your profile...
                    </p>
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
                <UserRound
                    size={40}
                    className="mx-auto text-gray-400"
                />

                <h2 className="mt-4 text-xl font-bold text-[#071B41]">
                    Profile unavailable
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    We couldn't retrieve your profile. Please refresh the page.
                </p>
            </div>
        );
    }

    const initials = `${formData.firstName.charAt(0)}${formData.lastName.charAt(0)}`.toUpperCase();

    const displayedImage = previewUrl || profile.avatar;

    return (
        <div className="space-y-6">

            {/* Page Heading */}
            <div>
                <p className="text-sm font-medium text-[#F5A623]">
                    STUDENT PORTAL
                </p>

                <h1 className="mt-1 text-2xl font-bold text-[#071B41] sm:text-3xl">
                    My Profile
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    View and manage your personal account information.
                </p>
            </div>

            {/* Profile Header */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-5 sm:flex-row">

                    {/* Profile Image */}
                    <div className="relative">
                        <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#071B41] text-2xl font-bold text-white shadow-md">
                            {displayedImage ? (
                                <img
                                    src={displayedImage}
                                    alt="Student profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                initials || <UserRound size={35} />
                            )}
                        </div>

                        <label
                            htmlFor="profileImage"
                            title="Change profile photo"
                            className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#F5A623] text-[#071B41] shadow transition hover:bg-amber-400"
                        >
                            <Camera size={17} />
                        </label>

                        <input
                            id="profileImage"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />
                    </div>

                    {/* Profile Details */}
                    <div className="text-center sm:text-left">
                        <h2 className="text-xl font-bold text-[#071B41]">
                            {profile.firstName} {profile.lastName}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {profile.email}
                        </p>

                        <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                            <ShieldCheck size={14} />
                            {profile.isActive
                                ? "Active Account"
                                : "Inactive Account"}
                        </span>

                        <div className="mt-3 flex flex-wrap justify-center gap-3 sm:justify-start">
                            <label
                                htmlFor="profileImage"
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#071B41] hover:text-[#F5A623]"
                            >
                                <ImagePlus size={15} />
                                Change Photo
                            </label>

                            {(profile.avatar || selectedImage) && (
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    disabled={removingImage}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                                >
                                    <Trash2 size={14} />
                                    {selectedImage
                                        ? "Cancel Selection"
                                        : removingImage
                                            ? "Removing..."
                                            : "Remove Photo"}
                                </button>
                            )}
                        </div>

                        {selectedImage && (
                            <p className="mt-2 text-xs text-green-700">
                                New image selected. Save changes to upload.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Profile Form */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

                <div className="mb-6">
                    <h2 className="text-lg font-bold text-[#071B41]">
                        Personal Information
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Update your personal details below.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* First and Last Name */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                First Name
                            </label>

                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/20"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Last Name
                            </label>

                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/20"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="email"
                                value={profile.email || ""}
                                disabled
                                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-500"
                            />
                        </div>

                        <p className="mt-1 text-xs text-gray-400">
                            Email address cannot be changed here.
                        </p>
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Phone Number
                        </label>

                        <div className="relative">
                            <Phone
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/20"
                            />
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="border-t border-gray-100 pt-5">
                        <button
                            type="submit"
                            disabled={saving || removingImage}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#071B41] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0b285d] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default StudentProfile;
