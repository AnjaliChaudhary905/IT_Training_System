
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    CreditCard,
    Wallet,
    CheckCircle,
    Clock,
    RefreshCw,
    Search,
    Filter,
    Receipt,
} from "lucide-react";
import toast from "react-hot-toast";

import paymentService from "../../services/paymentService";

const getStudentName = (student) => {
    if (!student) return "Unknown student";

    const name = `${student.firstName || ""} ${student.lastName || ""}`.trim();

    return name || student.email || "Unknown student";
};

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-NP", {
        style: "currency",
        currency: "NPR",
        maximumFractionDigits: 0,
    }).format(amount || 0);

const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

const getStatusStyle = (status) => {
    const styles = {
        paid: "bg-emerald-100 text-emerald-700",
        pending: "bg-amber-100 text-amber-700",
        failed: "bg-red-100 text-red-700",
        refunded: "bg-purple-100 text-purple-700",
    };

    return styles[status?.toLowerCase()] || "bg-gray-100 text-gray-700";
};

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const fetchPayments = useCallback(async () => {
        setLoading(true);

        try {
            const response = await paymentService.getAllPayments();
            setPayments(response.data || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to load payments."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const loadPayments = async () => {
            await fetchPayments();
        };

        loadPayments();
    }, [fetchPayments]);

    const filteredPayments = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return payments.filter((payment) => {
            const studentName = getStudentName(payment.student).toLowerCase();
            const email = payment.student?.email?.toLowerCase() || "";
            const course = payment.course?.title?.toLowerCase() || "";
            const transactionId = payment.transactionId?.toLowerCase() || "";

            const matchesSearch =
                !searchValue ||
                studentName.includes(searchValue) ||
                email.includes(searchValue) ||
                course.includes(searchValue) ||
                transactionId.includes(searchValue);

            const matchesStatus =
                !statusFilter || payment.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [payments, search, statusFilter]);

    const paidPayments = payments.filter(
        (payment) => payment.status === "paid"
    );

    const pendingPayments = payments.filter(
        (payment) => payment.status === "pending"
    );

    const totalPaid = paidPayments.reduce(
        (total, payment) => total + (payment.amount || 0),
        0
    );

    const handleStatusUpdate = async (paymentId, status) => {
        const confirmed = window.confirm(
            `Are you sure you want to mark this payment as ${status}?`
        );

        if (!confirmed) return;

        setUpdatingId(paymentId);

        try {
            const response = await paymentService.updatePaymentStatus(
                paymentId,
                status
            );

            const updatedPayment = response.data;

            setPayments((previous) =>
                previous.map((payment) =>
                    payment._id === paymentId
                        ? updatedPayment
                        : payment
                )
            );

            toast.success(`Payment marked as ${status}.`);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update payment status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const summaryCards = [
        {
            title: "Total Payments",
            value: payments.length,
            icon: CreditCard,
            color: "bg-blue-50 text-blue-700",
        },
        {
            title: "Total Amount Received",
            value: formatCurrency(totalPaid),
            icon: Wallet,
            color: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Successful Payments",
            value: paidPayments.length,
            icon: CheckCircle,
            color: "bg-green-50 text-green-700",
        },
        {
            title: "Pending Payments",
            value: pendingPayments.length,
            icon: Clock,
            color: "bg-amber-50 text-amber-700",
        },
    ];

    return (
        <div className="space-y-6">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Payment Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Review student payments and manage transaction statuses.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchPayments}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Summary cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm text-slate-500">
                                        {card.title}
                                    </p>

                                    <h3 className="mt-2 text-xl font-bold text-slate-800">
                                        {card.value}
                                    </h3>
                                </div>

                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                                    <Icon size={23} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Search and filters */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                    <Filter size={19} className="text-slate-600" />
                    <h2 className="font-semibold text-slate-800">
                        Search and Filter Payments
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="paymentSearch"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Search
                        </label>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                id="paymentSearch"
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search student, email, course, transaction..."
                                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="paymentStatus"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Payment Status
                        </label>

                        <select
                            id="paymentStatus"
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-500">
                        Showing{" "}
                        <span className="font-semibold text-slate-700">
                            {filteredPayments.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-slate-700">
                            {payments.length}
                        </span>{" "}
                        payments.
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            setSearch("");
                            setStatusFilter("");
                        }}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                        Clear filters
                    </button>
                </div>
            </section>

            {/* Payment records */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="font-semibold text-slate-800">
                        Payment Records
                    </h2>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center gap-3 px-5 py-16 text-slate-500">
                        <RefreshCw size={19} className="animate-spin" />
                        Loading payment records...
                    </div>
                ) : filteredPayments.length === 0 ? (
                    <div className="flex flex-col items-center px-5 py-16 text-center">
                        <Receipt size={36} className="mb-3 text-slate-300" />

                        <p className="font-medium text-slate-700">
                            No payment records found
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">Student</th>
                                    <th className="px-5 py-4 font-semibold">Course</th>
                                    <th className="px-5 py-4 font-semibold">Amount</th>
                                    <th className="px-5 py-4 font-semibold">Method</th>
                                    <th className="px-5 py-4 font-semibold">Transaction ID</th>
                                    <th className="px-5 py-4 font-semibold">Date</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 text-right font-semibold">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredPayments.map((payment) => (
                                    <tr
                                        key={payment._id}
                                        className="transition hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-slate-800">
                                                {getStudentName(payment.student)}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {payment.student?.email || "N/A"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {payment.course?.title || "Course unavailable"}
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-slate-800">
                                            {formatCurrency(payment.amount)}
                                        </td>

                                        <td className="px-5 py-4 capitalize text-slate-600">
                                            {payment.paymentMethod?.replace("_", " ") || "N/A"}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {payment.transactionId || "N/A"}
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                                            {formatDate(payment.paidAt || payment.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusStyle(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            {payment.status === "pending" ? (
                                                <select
                                                    value=""
                                                    disabled={updatingId === payment._id}
                                                    onChange={(event) =>
                                                        handleStatusUpdate(
                                                            payment._id,
                                                            event.target.value
                                                        )
                                                    }
                                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-blue-500 disabled:opacity-50"
                                                >
                                                    <option value="" disabled>
                                                        {updatingId === payment._id
                                                            ? "Updating..."
                                                            : "Update status"}
                                                    </option>
                                                    <option value="paid">Mark as Paid</option>
                                                    <option value="failed">Mark as Failed</option>
                                                </select>
                                            ) : payment.status === "paid" ? (
                                                <button
                                                    type="button"
                                                    disabled={updatingId === payment._id}
                                                    onClick={() =>
                                                        handleStatusUpdate(payment._id, "refunded")
                                                    }
                                                    className="rounded-lg border border-purple-200 px-3 py-2 text-xs font-medium text-purple-700 transition hover:bg-purple-50 disabled:opacity-50"
                                                >
                                                    Mark Refunded
                                                </button>
                                            ) : (
                                                <span className="text-xs text-slate-400">
                                                    No action
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Information */}
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                <div className="flex items-start gap-3">
                    <Receipt size={22} className="mt-0.5 shrink-0 text-blue-700" />

                    <div>
                        <h3 className="font-semibold text-blue-900">
                            Payment Management Information
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-blue-800">
                            Review each student's payment before changing its status.
                            Mark a payment as paid only after confirming that the
                            transaction was received. Refunded payments should only
                            be marked after the refund has been processed.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPayments;
