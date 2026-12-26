
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    BookOpen,
    CalendarDays,
    Clock,
    GraduationCap,
    IndianRupee,
    CheckCircle,
    AlertCircle,
    CreditCard,
    Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import enrollmentServices from "../../services/enrollmentService";
import paymentService from "../../services/paymentService";

const StudentCourseDetails = () => {
    const { enrollmentId } = useParams();
    const navigate = useNavigate();

    const [enrollment, setEnrollment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [mockPaymentId, setMockPaymentId] = useState(null);

    useEffect(() => {
        let ignore = false;

        const fetchEnrollment = async () => {
            try {
                const response =
                    await enrollmentServices.getMyEnrollments();

                const foundEnrollment = response.data?.find(
                    (item) => item._id === enrollmentId
                );

                if (!ignore) {
                    if (!foundEnrollment) {
                        toast.error("Course enrollment not found.");
                    } else {
                        setEnrollment(foundEnrollment);
                    }
                }
            } catch (error) {
                if (!ignore) {
                    toast.error(
                        error.response?.data?.message ||
                        "Failed to load course details."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchEnrollment();

        return () => {
            ignore = true;
        };
    }, [enrollmentId]);

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-NP", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-NP", {
            style: "currency",
            currency: "NPR",
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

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

    // Initiate eSewa sandbox payment
    const handleEsewaPayment = async () => {
        try {
            setPaymentLoading(true);

            const response = await paymentService.initiateEsewaPayment(
                enrollment._id
            );

            const formData = response?.data?.form;
            const formUrl = formData?.formUrl;
            const fields = formData?.fields;

            if (!formUrl || !fields) {
                throw new Error("Invalid eSewa payment response.");
            }

            const form = document.createElement("form");
            form.method = "POST";
            form.action = formUrl;

            Object.entries(fields).forEach(([key, value]) => {
                const input = document.createElement("input");
                input.type = "hidden";
                input.name = key;
                input.value = value;
                form.appendChild(input);
            });

            document.body.appendChild(form);
            form.submit();
        } catch (error) {
            console.error("eSewa payment error:", error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to initiate eSewa payment."
            );

            setPaymentLoading(false);
        }
    };

    // Initiate development-only mock payment
    const handleMockPaymentInitiation = async () => {
        try {
            setPaymentLoading(true);

            const response = await paymentService.initiateMockPayment(
                enrollment._id
            );

            const payment = response?.data;

            if (!payment?._id) {
                throw new Error("Invalid mock payment response.");
            }

            setMockPaymentId(payment._id);

            toast.success(
                "Mock payment initiated. Choose a test outcome."
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to initiate mock payment."
            );
        } finally {
            setPaymentLoading(false);
        }
    };

    // Simulate mock payment success or failure
    const handleMockPaymentResult = async (outcome) => {
        if (!mockPaymentId) return;

        try {
            setPaymentLoading(true);

            await paymentService.completeMockPayment(
                mockPaymentId,
                outcome
            );

            if (outcome === "success") {
                toast.success("Mock payment completed successfully.");
            } else {
                toast.error("Mock payment marked as failed.");
            }

            setMockPaymentId(null);

            navigate("/student/payments");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to complete mock payment."
            );
        } finally {
            setPaymentLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#F5A623]" />
                    <p className="mt-4 text-sm text-gray-500">
                        Loading course details...
                    </p>
                </div>
            </div>
        );
    }

    if (!enrollment) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                <AlertCircle
                    size={40}
                    className="mx-auto text-gray-400"
                />

                <h2 className="mt-4 text-xl font-bold text-[#071B41]">
                    Enrollment Not Found
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    We couldn't find the requested course enrollment.
                </p>

                <button
                    onClick={() => navigate("/student/courses")}
                    className="mt-6 rounded-lg bg-[#071B41] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b285d]"
                >
                    Back to My Courses
                </button>
            </div>
        );
    }

    const course = enrollment.course || {};
    const status = enrollment.status || "pending";

    const progress =
        status === "completed"
            ? 100
            : Math.min(100, Math.max(0, enrollment.progress || 0));

    const canPay = status === "pending" || status === "approved";

    return (
        <div className="space-y-6">

            {/* Back Button */}
            <button
                onClick={() => navigate("/student/courses")}
                className="flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#071B41]"
            >
                <ArrowLeft size={18} />
                Back to My Courses
            </button>

            {/* Page Header */}
            <div>
                <p className="text-sm font-medium text-[#F5A623]">
                    STUDENT PORTAL
                </p>

                <h1 className="mt-1 text-2xl font-bold text-[#071B41] sm:text-3xl">
                    Course Details
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    View your course information and enrollment progress.
                </p>
            </div>

            {/* Course Overview */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                {/* Course Image */}
                <div className="relative h-56 bg-gray-100 sm:h-80">
                    {course.image?.url ? (
                        <img
                            src={course.image.url}
                            alt={course.title || "Course"}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <BookOpen size={60} className="text-gray-400" />
                        </div>
                    )}

                    <span
                        className={`absolute right-5 top-5 rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(status)}`}
                    >
                        {status}
                    </span>
                </div>

                {/* Course Information */}
                <div className="space-y-6 p-5 sm:p-8">

                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wide text-[#F5A623]">
                            {course.category || "Course"}
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-[#071B41] sm:text-3xl">
                            {course.title || "Course unavailable"}
                        </h2>

                        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-600">
                            {course.description ||
                                "No course description available."}
                        </p>
                    </div>

                    {/* Course Information Cards */}
                    <div className="grid grid-cols-1 gap-4 border-y border-gray-100 py-6 sm:grid-cols-2 lg:grid-cols-4">

                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-yellow-50 p-3 text-[#F5A623]">
                                <GraduationCap size={22} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Level</p>
                                <p className="text-sm font-semibold text-[#071B41]">
                                    {course.level || "—"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-yellow-50 p-3 text-[#F5A623]">
                                <Clock size={22} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Duration</p>
                                <p className="text-sm font-semibold text-[#071B41]">
                                    {course.duration || "—"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-yellow-50 p-3 text-[#F5A623]">
                                <IndianRupee size={22} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Course Fee</p>
                                <p className="text-sm font-semibold text-[#071B41]">
                                    {formatCurrency(course.fee)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-yellow-50 p-3 text-[#F5A623]">
                                <CalendarDays size={22} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">
                                    Enrollment Date
                                </p>
                                <p className="text-sm font-semibold text-[#071B41]">
                                    {formatDate(enrollment.enrollmentDate)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Enrollment Progress */}
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="font-semibold text-[#071B41]">
                                Your Learning Progress
                            </h3>

                            <span className="text-sm font-bold text-[#071B41]">
                                {progress}%
                            </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                            <div
                                className={`h-full rounded-full transition-all ${
                                    status === "rejected" ||
                                    status === "cancelled"
                                        ? "bg-gray-400"
                                        : "bg-[#F5A623]"
                                }`}
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Enrollment Status Message */}
                    <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <div className="flex items-start gap-3">

                            {status === "completed" ? (
                                <CheckCircle
                                    size={21}
                                    className="mt-0.5 text-green-600"
                                />
                            ) : (
                                <AlertCircle
                                    size={21}
                                    className="mt-0.5 text-[#F5A623]"
                                />
                            )}

                            <div>
                                <h3 className="font-semibold capitalize text-[#071B41]">
                                    {status === "completed"
                                        ? "Course Completed"
                                        : `Enrollment ${status}`}
                                </h3>

                                <p className="mt-1 text-sm leading-6 text-gray-600">
                                    {status === "pending" &&
                                        "Your enrollment is waiting for approval from the administration."}

                                    {status === "approved" &&
                                        "Your enrollment has been approved. You can continue your learning journey."}

                                    {status === "completed" &&
                                        `Congratulations! You completed this course on ${formatDate(enrollment.completedAt)}.`}

                                    {status === "rejected" &&
                                        "Your enrollment was rejected. Please contact the administration if you need assistance."}

                                    {status === "cancelled" &&
                                        "You cancelled this enrollment."}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Payment Options */}
                    {canPay && (
                        <div className="space-y-4">

                            {/* eSewa Payment */}
                            <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h3 className="font-semibold text-[#071B41]">
                                            Course Payment
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-600">
                                            Pay your course fee securely through eSewa.
                                        </p>

                                        <p className="mt-2 text-lg font-bold text-[#071B41]">
                                            {formatCurrency(course.fee)}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleEsewaPayment}
                                        disabled={paymentLoading}
                                        className="flex items-center justify-center gap-2 rounded-lg bg-[#60BB46] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#4da336] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {paymentLoading ? (
                                            <>
                                                <Loader2
                                                    size={18}
                                                    className="animate-spin"
                                                />
                                                Redirecting...
                                            </>
                                        ) : (
                                            <>
                                                <CreditCard size={18} />
                                                Pay with eSewa
                                            </>
                                        )}
                                    </button>
                                </div>

                                <p className="mt-3 text-xs text-gray-500">
                                    You will be redirected to the eSewa sandbox payment page to complete your test transaction.
                                </p>
                            </div>

                            {/* Development-only Mock Payment */}
                            {import.meta.env.DEV && (
                                <div className="rounded-xl border border-dashed border-orange-300 bg-orange-50 p-5">
                                    <p className="text-xs font-bold uppercase tracking-wide text-orange-700">
                                        Development testing only
                                    </p>

                                    <h3 className="mt-2 font-semibold text-[#071B41]">
                                        Mock Payment Simulator
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-600">
                                        Test payment outcomes locally without connecting to a real payment gateway. No actual money is transferred.
                                    </p>

                                    {!mockPaymentId ? (
                                        <button
                                            type="button"
                                            onClick={handleMockPaymentInitiation}
                                            disabled={paymentLoading}
                                            className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {paymentLoading ? (
                                                <>
                                                    <Loader2
                                                        size={18}
                                                        className="animate-spin"
                                                    />
                                                    Initiating...
                                                </>
                                            ) : (
                                                "Initiate Test Payment"
                                            )}
                                        </button>
                                    ) : (
                                        <div className="mt-4 space-y-3">
                                            <p className="text-sm font-medium text-orange-800">
                                                Test payment created. Select an outcome:
                                            </p>

                                            <div className="flex flex-wrap gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleMockPaymentResult("success")
                                                    }
                                                    disabled={paymentLoading}
                                                    className="rounded-lg bg-green-600 px-5 py-3 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-60"
                                                >
                                                    Simulate Success
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleMockPaymentResult("failed")
                                                    }
                                                    disabled={paymentLoading}
                                                    className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                                                >
                                                    Simulate Failure
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Course Deadline */}
                    <div className="flex flex-col gap-2 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs text-gray-400">
                                Enrollment Deadline
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-700">
                                {formatDate(course.enrollmentDeadline)}
                            </p>
                        </div>

                        {status === "completed" && (
                            <div className="text-sm font-semibold text-green-700">
                                <CheckCircle
                                    size={17}
                                    className="mr-1 inline"
                                />
                                Successfully Completed
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default StudentCourseDetails;
