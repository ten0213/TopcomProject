import authHeader from "./auth-header";
import axios from "axios";
import { RequestPayParams, RequestPayResponse } from "../types/iamport";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8088";

export const PaymentService = {
    /**
     * Initialize the PortOne SDK
     * @param userCode The PortOne user code (e.g., 'imp19424728')
     */
    init(userCode: string) {
        if (typeof window !== "undefined" && window.IMP) {
            window.IMP.init(userCode);
        } else {
            console.warn("PortOne SDK not loaded yet");
        }
    },

    /**
     * Request payment via PortOne
     * @param params Payment parameters
     * @returns Promise resolving to the payment response
     */
    requestPayment(params: RequestPayParams): Promise<RequestPayResponse> {
        return new Promise((resolve, reject) => {
            if (!window.IMP) {
                reject(new Error("PortOne SDK is not loaded"));
                return;
            }

            window.IMP.request_pay(params, (response) => {
                resolve(response);
            });
        });
    },

    /**
     * Verify payment request with the backend
     * @param response The response from PortOne
     */
    async verifyPayment(response: RequestPayResponse) {
        if (!response.success || !response.imp_uid) {
            throw new Error(response.error_msg || "Payment failed on client side");
        }

        try {
            const res = await axios.post(
                `${BACKEND_URL}/api/payment/complete`,
                {
                    impUid: response.imp_uid,
                    merchantUid: response.merchant_uid,
                    paidAmount: response.paid_amount,
                },
                { headers: authHeader() }
            );
            return res.data;
        } catch (error: any) {
            console.error("Backend verification failed:", error);
            throw new Error(
                error.response?.data?.message || "Payment verification failed on server"
            );
        }
    },
};
