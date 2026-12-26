
import { useEffect, useState } from "react";
import {
    ClipboardCheck,
    CheckCircle,
    XCircle,
    Clock,
    CalendarDays,
    BookOpen,
    AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import attendanceService from "../../services/attendanceService";

const StudentAttendance = () => {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let ignore = false;

        const fetchAttendance = async () => {
            try {
                const response = await attendanceService.getMyAttendance();

                if (!ignore) {
                    setAttendance(response.data || []);
                }
            } catch (error) {
                if (!ignore) {
                    toast.error(
                        error.response?.data?.message ||
                        "Failed to load attendance records."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchAttendance();

        return () => {
            ignore = true;
        };
    }, []);

    const presentCount = attendance.filter(
        (item) => item.status === "present"
    ).length;

    const absentCount = attendance.filter(
        (item) => item.status === "absent"
    ).length;

    const lateCount = attendance.filter(
        (item) => item.status === "late"
    ).length;

    const totalCount = attendance.length;

    const attendancePercentage =
        totalCount > 0
            ? Math.round((presentCount / totalCount) * 100)
            : 0;

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-NP", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getStatusStyle = (status) => {
        const styles = {
            present: "bg-green-100 text-green-700",
            absent: "bg-red-100 text-red-700",
            late: "bg-yellow-100 text-yellow-700",
        };

        return styles[status] || "bg-gray-100 text-gray-600";
    };

    const getStatusIcon = (status) => {
        if (status === "present") return CheckCircle;
        if (status === "absent") return XCircle;
        return Clock;
    };

    const summaryCards = [
        {
            title: "Total Classes",
            value: totalCount,
            icon: ClipboardCheck,
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Present",
            value: presentCount,
            icon: CheckCircle,
            color: "bg-green-50 text-green-600",
        },
        {
            title: "Absent",
            value: absentCount,
            icon: XCircle,
            color: "bg-red-50 text-red-600",
        },
        {
            title: "Late",
            value: lateCount,
            icon: Clock,
            color: "bg-yellow-50 text-yellow-600",
        },
    ];

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#F5A623]" />
                    <p className="mt-4 text-sm text-gray-500">
                        Loading attendance records...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div>
                <p className="text-sm font-medium text-[#F5A623]">
                    STUDENT PORTAL
                </p>

                <h1 className="mt-1 text-2xl font-bold text-[#071B41] sm:text-3xl">
                    My Attendance
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Track your class attendance and attendance history.
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        {card.title}
                                    </p>

                                    <h2 className="mt-2 text-2xl font-bold text-[#071B41]">
                                        {card.value}
                                    </h2>
                                </div>

                                <div className={`rounded-lg p-3 ${card.color}`}>
                                    <Icon size={23} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Attendance Percentage */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-bold text-[#071B41]">
                            Attendance Overview
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Percentage of classes marked present.
                        </p>
                    </div>

                    <span className="text-2xl font-bold text-[#071B41]">
                        {attendancePercentage}%
                    </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                        className="h-full rounded-full bg-[#F5A623] transition-all duration-500"
                        style={{ width: `${attendancePercentage}%` }}
                    />
                </div>

                <p className="mt-3 text-xs text-gray-400">
                    Based on {totalCount} recorded {totalCount === 1 ? "class" : "classes"}.
                </p>
            </div>

            {/* Attendance History */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="border-b border-gray-100 p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-yellow-50 p-2.5 text-[#F5A623]">
                            <CalendarDays size={21} />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#071B41]">
                                Attendance History
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Your recorded class attendance.
                            </p>
                        </div>
                    </div>
                </div>

                {attendance.length === 0 ? (
                    <div className="px-5 py-14 text-center">
                        <ClipboardCheck
                            size={42}
                            className="mx-auto text-gray-300"
                        />

                        <h3 className="mt-4 font-semibold text-[#071B41]">
                            No Attendance Records
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Your attendance records will appear here once your
                            instructor or administrator marks attendance.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Course
                                    </th>

                                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Date
                                    </th>

                                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Status
                                    </th>

                                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Marked By
                                    </th>

                                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Remarks
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {[...attendance]
                                    .sort(
                                        (a, b) =>
                                            new Date(b.date) -
                                            new Date(a.date)
                                    )
                                    .map((record) => {
                                        const StatusIcon = getStatusIcon(
                                            record.status
                                        );

                                        return (
                                            <tr
                                                key={record._id}
                                                className="transition hover:bg-gray-50"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-yellow-50 text-[#F5A623]">
                                                            <BookOpen size={19} />
                                                        </div>

                                                        <div>
                                                            <p className="text-sm font-semibold text-[#071B41]">
                                                                {record.course?.title || "Course unavailable"}
                                                            </p>

                                                            <p className="mt-1 text-xs text-gray-400">
                                                                {record.course?.category || "—"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {formatDate(record.date)}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(record.status)}`}
                                                    >
                                                        <StatusIcon size={14} />
                                                        {record.status}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {record.markedBy
                                                        ? `${record.markedBy.firstName} ${record.markedBy.lastName}`
                                                        : "—"}
                                                </td>

                                                <td className="max-w-[200px] px-6 py-4 text-sm text-gray-500">
                                                    {record.remarks || "—"}
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="flex items-center gap-2 border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
                    <AlertCircle size={15} />
                    Attendance records are maintained by your instructor or administrator.
                </div>
            </div>
        </div>
    );
};

export default StudentAttendance;
