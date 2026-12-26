
import crypto from "node:crypto";

const getEsewaConfig = () => {
    const {
        ESEWA_PRODUCT_CODE,
        ESEWA_SECRET_KEY,
        ESEWA_FORM_URL,
        ESEWA_STATUS_URL,
    } = process.env;

    if (
        !ESEWA_PRODUCT_CODE ||
        !ESEWA_SECRET_KEY ||
        !ESEWA_FORM_URL ||
        !ESEWA_STATUS_URL
    ) {
        throw new Error("eSewa configuration is incomplete");
    }

    return {
        productCode: ESEWA_PRODUCT_CODE,
        secretKey: ESEWA_SECRET_KEY,
        formUrl: ESEWA_FORM_URL,
        statusUrl: ESEWA_STATUS_URL,
    };
};

const generateSignature = (message) => {
    const { secretKey } = getEsewaConfig();

    return crypto
        .createHmac("sha256", secretKey)
        .update(message)
        .digest("base64");
};

const generateTransactionUuid = () => {
    return crypto.randomUUID();
};

const createPaymentForm = ({
    amount,
    transactionUuid,
    successUrl,
    failureUrl,
}) => {
    const config = getEsewaConfig();

    const totalAmount = Number(amount).toFixed(2);

    const signedFieldNames =
        "total_amount,transaction_uuid,product_code";

    const signatureMessage =
        `total_amount=${totalAmount},` +
        `transaction_uuid=${transactionUuid},` +
        `product_code=${config.productCode}`;

    return {
        formUrl: config.formUrl,
        fields: {
            amount: totalAmount,
            tax_amount: "0",
            total_amount: totalAmount,
            transaction_uuid: transactionUuid,
            product_code: config.productCode,
            product_service_charge: "0",
            product_delivery_charge: "0",
            success_url: successUrl,
            failure_url: failureUrl,
            signed_field_names: signedFieldNames,
            signature: generateSignature(signatureMessage),
        },
    };
};

// Verify the signature returned by eSewa.
const verifyCallbackSignature = (data) => {
    if (
        !data ||
        typeof data !== "object" ||
        typeof data.signature !== "string" ||
        typeof data.signed_field_names !== "string"
    ) {
        return false;
    }

    const allowedFields = [
        "transaction_code",
        "status",
        "total_amount",
        "transaction_uuid",
        "product_code",
        "signed_field_names",
    ];

    const requiredFields = [
        "transaction_code",
        "status",
        "total_amount",
        "transaction_uuid",
        "product_code",
        "signed_field_names",
    ];

    const fields = data.signed_field_names.split(",");

    // Reject missing, duplicate, or unexpected signed fields.
    if (
        fields.length !== requiredFields.length ||
        new Set(fields).size !== fields.length ||
        !requiredFields.every((field) => fields.includes(field)) ||
        fields.some((field) => !allowedFields.includes(field))
    ) {
        return false;
    }

    // Every signed field must exist in the callback.
    if (!fields.every((field) =>
        Object.prototype.hasOwnProperty.call(data, field)
    )) {
        return false;
    }

    const message = fields
        .map((field) => `${field}=${data[field]}`)
        .join(",");

    const expectedSignature = generateSignature(message);

    const received = Buffer.from(data.signature, "base64");
    const expected = Buffer.from(expectedSignature, "base64");

    if (received.length !== expected.length) {
        return false;
    }

    return crypto.timingSafeEqual(received, expected);
};

// Decode and verify eSewa's Base64 callback.
const decodeCallback = (encodedData) => {
    try {
        if (
            typeof encodedData !== "string" ||
            !encodedData ||
            !/^[A-Za-z0-9+/]+={0,2}$/.test(encodedData)
        ) {
            throw new Error("Invalid eSewa callback data");
        }

        const decoded = Buffer
            .from(encodedData, "base64")
            .toString("utf8");

        const data = JSON.parse(decoded);

        if (!verifyCallbackSignature(data)) {
            throw new Error("Invalid eSewa callback signature");
        }

        return data;
    } catch {
        throw new Error("Invalid eSewa callback data");
    }
};

// Normalize amounts for comparison.
// eSewa may return amounts with comma separators.
const normalizeAmount = (amount) => {
    const normalized = String(amount).replace(/,/g, "");
    const value = Number(normalized);

    if (!Number.isFinite(value)) {
        return null;
    }

    return value.toFixed(2);
};
// Verify transaction directly with eSewa.
const verifyTransaction = async ({
    transactionUuid,
    totalAmount,
}) => {
    const config = getEsewaConfig();

    const params = new URLSearchParams({
        product_code: config.productCode,
        total_amount: Number(totalAmount).toFixed(2),
        transaction_uuid: transactionUuid,
    });

    try {
        const response = await fetch(
            `${config.statusUrl}?${params.toString()}`,
            {
                method: "GET",
                headers: {
                    Accept: "application/json",
                },
                signal: AbortSignal.timeout(15000),
            }
        );

        if (!response.ok) {
            throw new Error(
                `eSewa returned HTTP ${response.status}`
            );
        }

        return await response.json();
    } catch (error) {
        const verificationError = new Error(
            "Unable to contact eSewa to verify the transaction"
        );

        verificationError.code = "ESEWA_VERIFICATION_UNAVAILABLE";
        verificationError.cause = error;

        throw verificationError;
    }
};

// Confirm that eSewa's status response matches our payment.
const isTransactionVerified = ({
    response,
    transactionUuid,
    totalAmount,
}) => {
    if (!response || typeof response !== "object") {
        return false;
    }

    const config = getEsewaConfig();

    return (
        response.status === "COMPLETE" &&
        response.transaction_uuid === transactionUuid &&
        response.product_code === config.productCode &&
        normalizeAmount(response.total_amount) ===
            normalizeAmount(totalAmount)
    );
};

const esewaService = {
    generateTransactionUuid,
    createPaymentForm,
    decodeCallback,
    verifyTransaction,
    isTransactionVerified,
    getProductCode: () => getEsewaConfig().productCode,
};

export default esewaService;
