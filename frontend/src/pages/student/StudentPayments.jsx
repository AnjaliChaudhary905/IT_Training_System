
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    Wallet,
    CreditCard,
    Clock,
    CheckCircle,
    Receipt,
    RefreshCw,
    AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import paymentService from "../../services/paymentService";

const StudentPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [processingPaymentId, setProcessingPaymentId] = useState(null);
    const [notice, setNotice] = useState(null);
    const [searchParams] = useSearchParams();

    // Mock payment simulation is available only during development.
    const isDevelopment = import.meta.env.DEV;

    const fetchPayments = useCallback(async () => {
        try {
            const response = await paymentService.getMyPayments();
            const paymentList = response.data || [];

            setPayments(paymentList);

            return paymentList;
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load payment history"
            );

            return null;
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        let ignore = false;

        const loadPaymentHistory = async () => {
            const paymentResult = searchParams.get("payment");
            const paymentId = searchParams.get("paymentId");

            const paymentList = await fetchPayments();

            if (ignore || !paymentResult) return;

            if (paymentResult === "verification_pending") {
                setNotice({
                    type: "pending",
                    title: "Payment verification pending",
                    message:
                        "We could not contact eSewa to confirm your transaction. Your payment has not been marked as paid. Please refresh your payment history later to check its latest status.",
                });
            } else if (paymentResult === "success") {
                const completedPayment = paymentList?.find(
                    (payment) =>
                        payment._id === paymentId &&
                        payment.status === "paid"
                );

                if (completedPayment) {
                    setNotice({
                        type: "success",
                        title: "Payment successful",
                        message:
                            "Your eSewa payment has been verified successfully.",
                    });
                } else {
                    setNotice({
                        type: "pending",
                        title: "Payment confirmation pending",
                        message:
                            "You returned from eSewa, but we have not yet confirmed the payment in our records. Please refresh your payment history before trying another payment.",
                    });
                }
            } else if (paymentResult === "failed") {
                setNotice({
                    type: "failed",
                    title: "Payment was not confirmed",
                    message:
                        "We could not confirm this transaction. Please check your payment history before attempting another payment. If money was deducted, contact the administration.",
                });
            }
        };

        loadPaymentHistory();

        return () => {
            ignore = true;
        };
    }, [fetchPayments, searchParams]);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchPayments();
    };

    // Complete a development-only mock payment.
    const handleMockPaymentResult = async (paymentId, outcome) => {
        if (!isDevelopment || processingPaymentId) return;

        try {
            setProcessingPaymentId(paymentId);

            await paymentService.completeMockPayment(
                paymentId,
                outcome
            );

            if (outcome === "success") {
                toast.success("Mock payment completed successfully!");
            } else {
                toast.error("Mock payment marked as failed.");
            }

            await fetchPayments();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to process mock payment"
            );
        } finally {
            setProcessingPaymentId(null);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "NPR",
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-US", {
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

        return styles[status?.toLowerCase()] ||
            "bg-gray-100 text-gray-700";
    };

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

    const summaryCards = [
        {
            title: "Total Payments",
            value: payments.length,
            icon: CreditCard,
            color: "bg-blue-50 text-blue-700",
        },
        {
            title: "Total Amount Paid",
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

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#F5A623]" />
                    <p className="mt-4 text-sm text-gray-500">
                        Loading payment history...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Page Heading */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-[#B87A16]">
                        STUDENT PORTAL
                    </p>

                    <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                        My Payments
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        View your course payment history and transaction details.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {/* Payment Result Notice */}
            {notice && (
                <div
                    className={`rounded-xl border p-5 ${
                        notice.type === "success"
                            ? "border-emerald-200 bg-emerald-50"
                            : notice.type === "pending"
                            ? "border-amber-200 bg-amber-50"
                            : "border-red-200 bg-red-50"
                    }`}
                >
                    <div className="flex items-start gap-3">
                        {notice.type === "success" ? (
                            <CheckCircle
                                size={22}
                                className="mt-0.5 shrink-0 text-emerald-700"
                            />
                        ) : (
                            <AlertCircle
                                size={22}
                                className={`mt-0.5 shrink-0 ${
                                    notice.type === "pending"
                                        ? "text-amber-700"
                                        : "text-red-700"
                                }`}
                            />
                        )}

                        <div>
                            <h3
                                className={`font-semibold ${
                                    notice.type === "success"
                                        ? "text-emerald-900"
                                        : notice.type === "pending"
                                        ? "text-amber-900"
                                        : "text-red-900"
                                }`}
                            >
                                {notice.title}
                            </h3>

                            <p
                                className={`mt-1 text-sm leading-6 ${
                                    notice.type === "success"
                                        ? "text-emerald-800"
                                        : notice.type === "pending"
                                        ? "text-amber-800"
                                        : "text-red-800"
                                }`}
                            >
                                {notice.message}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Summary Cards */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-sm text-gray-500">
                                        {card.title}
                                    </p>

                                    <h3 className="mt-2 text-xl font-bold text-gray-900">
                                        {card.value}
                                    </h3>
                                </div>

                                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.color}`}>
                                    <Icon size={23} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Payment History */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Payment History
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        All your course payment transactions.
                    </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

                    {payments.length === 0 ? (
                        <div className="p-10 text-center">
                            <Wallet
                                className="mx-auto text-gray-400"
                                size={40}
                            />

                            <h3 className="mt-4 font-semibold text-gray-800">
                                No payments found
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Your payment transactions will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1050px] text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {[
                                            "Course",
                                            "Amount",
                                            "Payment Method",
                                            "Transaction ID",
                                            "Payment Date",
                                            "Status",
                                            ...(isDevelopment ? ["Actions"] : []),
                                        ].map((heading) => (
                                            <th
                                                key={heading}
                                                className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {payments.map((payment) => {
                                        const isPendingMock =
                                            isDevelopment &&
                                            payment.paymentMethod === "mock" &&
                                            payment.status === "pending";

                                        const isProcessing =
                                            processingPaymentId === payment._id;

                                        return (
                                            <tr
                                                key={payment._id}
                                                className="transition hover:bg-gray-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {payment.course?.title || "Course unavailable"}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {payment.enrollment?.status
                                                            ? `Enrollment: ${payment.enrollment.status}`
                                                            : ""}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                                                    {formatCurrency(payment.amount)}
                                                </td>

                                                <td className="px-5 py-4 text-sm capitalize text-gray-600">
                                                    {payment.paymentMethod?.replace("_", " ") || "N/A"}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {payment.transactionId || "N/A"}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-gray-600">
                                                    {formatDate(
                                                        payment.paidAt || payment.createdAt
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(payment.status)}`}>
                                                        {payment.status}
                                                    </span>
                                                </td>

                                                {isDevelopment && (
                                                    <td className="px-5 py-4">
                                                        {isPendingMock ? (
                                                            <div className="flex flex-col items-start gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleMockPaymentResult(
                                                                            payment._id,
                                                                            "success"
                                                                        )
                                                                    }
                                                                    disabled={Boolean(processingPaymentId)}
                                                                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                                >
                                                                    {isProcessing
                                                                        ? "Processing..."
                                                                        : "Simulate Success"}
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleMockPaymentResult(
                                                                            payment._id,
                                                                            "failed"
                                                                        )
                                                                    }
                                                                    disabled={Boolean(processingPaymentId)}
                                                                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                                >
                                                                    Simulate Failure
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-gray-400">
                                                                {payment.paymentMethod === "mock"
                                                                    ? "No action available"
                                                                    : "—"}
                                                            </span>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            {/* Payment Information */}
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                <div className="flex items-start gap-3">
                    <Receipt
                        size={22}
                        className="mt-0.5 shrink-0 text-blue-700"
                    />

                    <div>
                        <h3 className="font-semibold text-blue-900">
                            Payment Information
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-blue-800">
                            Your payment records are displayed here. A payment
                            marked as Pending has not yet been confirmed.
                            If you have completed an online payment but it
                            remains pending, refresh your payment history
                            before attempting another payment. Contact the
                            administration if you have questions about a
                            transaction.
                        </p>

                        {isDevelopment && (
                            <p className="mt-2 text-sm font-medium text-blue-900">
                                Development mode: Mock payment simulation
                                buttons are available for testing only.
                            </p>
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
};

export default StudentPayments;
