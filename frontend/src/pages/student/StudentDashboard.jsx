
import { useEffect, useState } from "react";

import {
    BookOpen,
    GraduationCap,
    Clock,
    CheckCircle,
    ClipboardCheck,
    XCircle,
    Wallet,
    CreditCard,
} from "lucide-react";

import toast from "react-hot-toast";

import { getStudentDashboard } from "../../services/dashboardService";
import useAuth from "../../hooks/useAuth";

const StudentDashboard = () => {
    const { user } = useAuth();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let ignore = false;

        const fetchDashboard = async () => {
            try {
                const response = await getStudentDashboard();

                if (!ignore) {
                    setDashboard(response.data);
                }
            } catch (error) {
                if (!ignore) {
                    toast.error(
                        error.response?.data?.message ||
                        "Failed to load student dashboard"
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchDashboard();

        return () => {
            ignore = true;
        };
    }, []);

    const overview = dashboard?.overview;
    const attendance = dashboard?.attendance;
    const payments = dashboard?.payments;

    const recentEnrollments = dashboard?.recentEnrollments || [];
    const recentPayments = dashboard?.recentPayments || [];

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "NPR",
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

    const getStatusStyle = (status) => {
        const styles = {
            pending: "bg-amber-100 text-amber-700",
            approved: "bg-blue-100 text-blue-700",
            completed: "bg-emerald-100 text-emerald-700",
            rejected: "bg-red-100 text-red-700",
            cancelled: "bg-gray-100 text-gray-700",
            paid: "bg-emerald-100 text-emerald-700",
            failed: "bg-red-100 text-red-700",
            refunded: "bg-purple-100 text-purple-700",
        };

        return styles[status?.toLowerCase()] || "bg-gray-100 text-gray-700";
    };

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#F5A623]" />

                    <p className="mt-4 text-sm text-gray-500">
                        Loading student dashboard...
                    </p>
                </div>
            </div>
        );
    }

    const overviewStats = [
        {
            title: "Total Enrollments",
            value: overview?.totalEnrollments ?? 0,
            icon: BookOpen,
            color: "bg-blue-50 text-blue-700",
        },
        {
            title: "Approved Courses",
            value: overview?.approvedCourses ?? 0,
            icon: GraduationCap,
            color: "bg-purple-50 text-purple-700",
        },
        {
            title: "Completed Courses",
            value: overview?.completedCourses ?? 0,
            icon: CheckCircle,
            color: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Pending Enrollments",
            value: overview?.pendingEnrollments ?? 0,
            icon: Clock,
            color: "bg-amber-50 text-amber-700",
        },
    ];

    const attendanceStats = [
        {
            title: "Total Records",
            value: attendance?.total ?? 0,
            icon: ClipboardCheck,
            color: "bg-gray-100 text-gray-700",
        },
        {
            title: "Present",
            value: attendance?.present ?? 0,
            icon: CheckCircle,
            color: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Absent",
            value: attendance?.absent ?? 0,
            icon: XCircle,
            color: "bg-red-50 text-red-700",
        },
        {
            title: "Late",
            value: attendance?.late ?? 0,
            icon: Clock,
            color: "bg-amber-50 text-amber-700",
        },
    ];

    return (
        <div className="space-y-8">

            {/* Page Heading */}
            <div>
                <p className="text-sm font-medium text-[#B87A16]">
                    STUDENT PORTAL
                </p>

                <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                    Dashboard
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Track your courses, attendance, and payments.
                </p>
            </div>

            {/* Welcome Section */}
            <div className="rounded-2xl bg-[#071B41] p-6 text-white sm:p-8">
                <div className="max-w-2xl">
                    <p className="text-sm font-medium text-[#F5A623]">
                        Welcome to Sipalaya
                    </p>

                    <h2 className="mt-3 text-xl font-semibold sm:text-2xl">
                        Hello, {user?.firstName || "Student"}!
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-white/70">
                        Welcome to your student dashboard. Here you can
                        monitor your enrolled courses, check attendance,
                        review payments, and track your learning progress.
                    </p>
                </div>
            </div>

            {/* Overview */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Learning Overview
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        A summary of your course enrollment activities.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {overviewStats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {stat.title}
                                        </p>

                                        <h3 className="mt-2 text-2xl font-bold text-gray-900">
                                            {stat.value}
                                        </h3>
                                    </div>

                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                                        <Icon size={23} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Attendance */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Attendance Overview
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Your attendance summary across enrolled courses.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {attendanceStats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-xl border border-gray-200 bg-white p-5"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`rounded-lg p-3 ${stat.color}`}>
                                        <Icon size={21} />
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {stat.title}
                                        </p>

                                        <h3 className="text-xl font-bold text-gray-900">
                                            {stat.value}
                                        </h3>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Payment Summary */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Payment Summary
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        An overview of your course payments.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
                                <Wallet size={22} />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Total Amount Paid
                                </p>

                                <h3 className="mt-1 text-xl font-bold text-gray-900">
                                    {formatCurrency(payments?.totalPaidAmount)}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                                <CreditCard size={22} />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Total Payments
                                </p>

                                <h3 className="mt-1 text-xl font-bold text-gray-900">
                                    {payments?.totalPayments ?? 0}
                                </h3>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-amber-50 p-3 text-amber-700">
                                <Clock size={22} />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Pending Payments
                                </p>

                                <h3 className="mt-1 text-xl font-bold text-gray-900">
                                    {payments?.pending ?? 0}
                                </h3>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* Recent Enrollments */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        My Recent Enrollments
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Your latest course enrollment history.
                    </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

                    {recentEnrollments.length === 0 ? (
                        <div className="p-8 text-center">
                            <BookOpen
                                className="mx-auto text-gray-400"
                                size={35}
                            />

                            <p className="mt-3 font-medium text-gray-700">
                                No enrollments found
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Your course enrollments will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Course
                                        </th>

                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Enrollment Date
                                        </th>

                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Progress
                                        </th>

                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {recentEnrollments.map((enrollment) => (
                                        <tr
                                            key={enrollment._id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {enrollment.course?.title || "Course unavailable"}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {formatCurrency(enrollment.course?.fee)}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-500">
                                                {formatDate(enrollment.enrollmentDate)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-200">
                                                        <div
                                                            className="h-full rounded-full bg-emerald-500"
                                                            style={{
                                                                width: `${Math.min(
                                                                    Math.max(
                                                                        enrollment.progress || 0,
                                                                        0
                                                                    ),
                                                                    100
                                                                )}%`,
                                                            }}
                                                        />
                                                    </div>

                                                    <span className="text-xs font-medium text-gray-600">
                                                        {enrollment.progress || 0}%
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(enrollment.status)}`}>
                                                    {enrollment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            {/* Recent Payments */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Recent Payments
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Your latest payment transactions.
                    </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

                    {recentPayments.length === 0 ? (
                        <div className="p-8 text-center">
                            <Wallet
                                className="mx-auto text-gray-400"
                                size={35}
                            />

                            <p className="mt-3 font-medium text-gray-700">
                                No payments found
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Your payment history will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px] text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Course
                                        </th>

                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Amount
                                        </th>

                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Payment Method
                                        </th>

                                        <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {recentPayments.map((payment) => (
                                        <tr
                                            key={payment._id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4 text-sm font-medium text-gray-900">
                                                {payment.course?.title || "Course unavailable"}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-700">
                                                {formatCurrency(payment.amount)}
                                            </td>

                                            <td className="px-5 py-4 text-sm capitalize text-gray-500">
                                                {payment.paymentMethod || "N/A"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(payment.status)}`}>
                                                    {payment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

        </div>
    );
};

export default StudentDashboard;
