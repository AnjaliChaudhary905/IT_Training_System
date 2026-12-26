
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    BookOpen,
    CalendarDays,
    Clock,
    GraduationCap,
    XCircle,
    RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import enrollmentServices from "../../services/enrollmentService";

const StudentCourses = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);

    // Fetch the logged-in student's enrollments
    const loadEnrollments = async () => {
        try {
            const response = await enrollmentServices.getMyEnrollments();
            setEnrollments(response.data || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load your courses"
            );
        }
    };

    useEffect(() => {
        let ignore = false;

        const fetchEnrollments = async () => {
            try {
                const response =
                    await enrollmentServices.getMyEnrollments();

                if (!ignore) {
                    setEnrollments(response.data || []);
                }
            } catch (error) {
                if (!ignore) {
                    toast.error(
                        error.response?.data?.message ||
                        "Failed to load your courses"
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchEnrollments();

        return () => {
            ignore = true;
        };
    }, []);

    // Format date
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-NP", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-NP", {
            style: "currency",
            currency: "NPR",
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

    // Status badge styling
    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-yellow-100 text-yellow-700",
            approved: "bg-blue-100 text-blue-700",
            completed: "bg-green-100 text-green-700",
            rejected: "bg-red-100 text-red-700",
            cancelled: "bg-gray-100 text-gray-600",
        };

        return styles[status] || "bg-gray-100 text-gray-600";
    };

    // Cancel enrollment
    const handleCancelEnrollment = async (enrollmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this enrollment?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(enrollmentId);

            await enrollmentServices.cancelEnrollment(enrollmentId);

            toast.success("Enrollment cancelled successfully");

            await loadEnrollments();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to cancel enrollment"
            );
        } finally {
            setCancellingId(null);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#F5A623]" />
                    <p className="mt-4 text-sm text-gray-500">
                        Loading your courses...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-[#F5A623]">
                        STUDENT PORTAL
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-[#071B41] sm:text-3xl">
                        My Courses
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        View your enrolled courses and track your learning
                        progress.
                    </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-3 shadow-sm">
                    <div className="rounded-lg bg-blue-50 p-3 text-[#071B41]">
                        <BookOpen size={22} />
                    </div>

                    <div>
                        <p className="text-2xl font-bold text-[#071B41]">
                            {enrollments.length}
                        </p>
                        <p className="text-xs text-gray-500">
                            Total Enrollments
                        </p>
                    </div>
                </div>
            </div>

            {/* Empty State */}
            {enrollments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#071B41]">
                        <GraduationCap size={32} />
                    </div>

                    <h2 className="mt-5 text-lg font-semibold text-[#071B41]">
                        No courses yet
                    </h2>

                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                        You haven't enrolled in any courses yet. Your enrolled
                        courses will appear here.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                    {enrollments.map((enrollment) => {
                        const course = enrollment.course || {};
                        const status = enrollment.status || "pending";

                        const progress =
                            status === "completed"
                                ? 100
                                : Math.min(
                                    100,
                                    Math.max(0, enrollment.progress || 0)
                                );

                        return (
                            <div
                                key={enrollment._id}
                                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                            >
                                {/* Course Image */}
                                <div className="relative h-48 bg-gray-100">
                                    {course.image?.url ? (
                                        <img
                                            src={course.image.url}
                                            alt={course.title || "Course"}
                                            className="h-full w-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.style.display =
                                                    "none";
                                            }}
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-gray-100">
                                            <BookOpen
                                                size={48}
                                                className="text-gray-400"
                                            />
                                        </div>
                                    )}

                                    <span
                                        className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                                            status
                                        )}`}
                                    >
                                        {status}
                                    </span>
                                </div>

                                {/* Course Details */}
                                <div className="space-y-4 p-5">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-[#F5A623]">
                                            {course.category || "Course"}
                                        </p>

                                        <h2 className="mt-1 text-xl font-bold text-[#071B41]">
                                            {course.title ||
                                                "Course unavailable"}
                                        </h2>

                                        <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                                            {course.description ||
                                                "No course description available."}
                                        </p>
                                    </div>

                                    {/* Course Information */}
                                    <div className="grid grid-cols-2 gap-4 border-y border-gray-100 py-4">
                                        <div className="flex items-center gap-2">
                                            <GraduationCap
                                                size={17}
                                                className="text-[#F5A623]"
                                            />
                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    Level
                                                </p>
                                                <p className="text-sm font-medium text-gray-700">
                                                    {course.level || "—"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Clock
                                                size={17}
                                                className="text-[#F5A623]"
                                            />
                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    Duration
                                                </p>
                                                <p className="text-sm font-medium text-gray-700">
                                                    {course.duration || "—"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <CalendarDays
                                                size={17}
                                                className="text-[#F5A623]"
                                            />
                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    Enrolled On
                                                </p>
                                                <p className="text-sm font-medium text-gray-700">
                                                    {formatDate(
                                                        enrollment.enrollmentDate
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">
                                                Course Fee
                                            </p>
                                            <p className="text-sm font-semibold text-[#071B41]">
                                                {formatCurrency(course.fee)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Progress */}
                                    <div>
                                        <div className="mb-2 flex items-center justify-between">
                                            <p className="text-sm font-medium text-gray-700">
                                                Course Progress
                                            </p>

                                            <p className="text-sm font-semibold text-[#071B41]">
                                                {progress}%
                                            </p>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                            <div
                                                className={`h-full rounded-full transition-all ${
                                                    status === "rejected" ||
                                                    status === "cancelled"
                                                        ? "bg-gray-400"
                                                        : "bg-[#F5A623]"
                                                }`}
                                                style={{
                                                    width: `${progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Completion Date */}
                                    {status === "completed" &&
                                        enrollment.completedAt && (
                                            <p className="text-xs text-green-700">
                                                Completed on{" "}
                                                {formatDate(
                                                    enrollment.completedAt
                                                )}
                                            </p>
                                        )}

                                    {/* Rejected Notice */}
                                    {status === "rejected" && (
                                        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                                            Your enrollment was rejected.
                                            Contact the administration if you
                                            need assistance.
                                        </p>
                                    )}

                                    {/* Cancelled Notice */}
                                    {status === "cancelled" && (
                                        <p className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                                            This enrollment has been cancelled.
                                        </p>
                                    )}

                                    {/* Course Actions */}
                                    <div className="flex flex-col gap-3 sm:flex-row">
                                        {/* View Course Details */}
                                        <Link
                                            to={`/student/courses/${enrollment._id}`}
                                            className="flex flex-1 items-center justify-center rounded-lg bg-[#071B41] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b285d]"
                                        >
                                            View Course Details
                                        </Link>

                                        {/* Cancel Enrollment */}
                                        {(status === "pending" ||
                                            status === "approved") && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCancelEnrollment(
                                                        enrollment._id
                                                    )
                                                }
                                                disabled={
                                                    cancellingId ===
                                                    enrollment._id
                                                }
                                                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {cancellingId ===
                                                enrollment._id ? (
                                                    <>
                                                        <RefreshCw
                                                            size={16}
                                                            className="animate-spin"
                                                        />
                                                        Cancelling...
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle size={16} />
                                                        Cancel Enrollment
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default StudentCourses;
