"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { Order, getMyOrders } from "@/services/order.service";
import { formatPrice } from "@/lib/utils";
import { authService } from "@/lib/auth";

export default function OrderHistoryPage() {
    const t = useTranslations("OrderHistory");
    const tCommon = useTranslations("Navbar");
    const locale = useLocale();
    const [errorState, setErrorState] = useState<string | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await getMyOrders();
                setOrders(response.data);
            } catch (error: any) {
                if (error.response && error.response.status === 401) {
                    setErrorState("unauthorized");
                    // Suppress console error for expected 401, just handle it
                    authService.logout();
                } else {
                    console.error("Failed to fetch orders", error);
                    setErrorState("error");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return <div className="container mx-auto p-8 text-center">{tCommon("search_placeholder")}...</div>;
    }

    if (errorState === "unauthorized") {
        return (
            <div className="container mx-auto p-8 text-center bg-gray-50 rounded-lg mt-8">
                <h2 className="text-xl font-bold text-gray-800 mb-4">{t("session_expired_title") || "Session Expired"}</h2>
                <p className="text-gray-600 mb-6">{t("session_expired_desc") || "Please log in again to view your order history."}</p>
                <Link href={`/${locale}/login`} className="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors">
                    {tCommon("login") || "Log In"}
                </Link>
            </div>
        );
    }

    if (errorState === "error") {
        return (
            <div className="container mx-auto p-8 text-center">
                <p className="text-red-600">{t("error_loading") || "Failed to load orders. Please try again later."}</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 py-24 max-w-[1000px] font-sans">
            <h1 className="text-[2.5rem] font-bold mb-12 text-center">{t("title")}</h1>

            {/* Subtitle often not present in Cart page, maybe remove or center it?
                Cart page doesn't show subtitle. Order history does.
                I'll keep it but center it if present, or remove it if it clutters.
                User said "similar to cart page". Cart page is very clean.
                I will comment it out or center it. Let's center it. */}
            {/* <p className="text-gray-600 mb-8 text-center">{t("subtitle")}</p> */}

            {orders.length === 0 ? (
                <div className="text-center py-[80px] px-6 bg-[#f9f9fb] rounded-[24px]">
                    <div className="text-[5rem] mb-6">📦</div>
                    <h2 className="text-[1.5rem] font-bold mb-3">{t("empty_title")}</h2>
                    <p className="text-gray-500 mb-6">{t("empty_desc")}</p>
                    <Link
                        href={`/${locale}`}
                        className="inline-block px-8 py-3.5 text-white no-underline rounded-[25px] font-semibold transition-transform hover:scale-105 bg-gradient-to-br from-[#667eea] to-[#764ba2]"
                    >
                        {t("browse_products")}
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div key={order.id} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                            <div className="bg-gray-50 p-4 border-b border-gray-100 flex flex-wrap justify-between items-center text-sm md:text-base">
                                <div className="flex gap-4">
                                    <div>
                                        <span className="font-semibold block text-gray-500">{t("date")}</span>
                                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div>
                                        <span className="font-semibold block text-gray-500">{t("total")}</span>
                                        <span className="font-bold text-gray-900">{formatPrice(order.totalPrice, locale)}</span>
                                    </div>
                                </div>
                                <div className="mt-2 md:mt-0">
                                    <span className="font-semibold text-gray-500 mr-2">{t("order_id")}:</span>
                                    <span className="font-mono text-gray-700">{order.merchantUid}</span>
                                </div>
                            </div>

                            <div className="p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <div className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold
                                        ${order.status === 'PAID' ? 'bg-green-100 text-green-800' :
                                            order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {t(`status_${order.status.toLowerCase()}`) || order.status}
                                    </div>
                                </div>

                                <div className="divide-y divide-gray-100">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="py-3 flex justify-between items-center">
                                            <div>
                                                <p className="font-medium text-gray-800">{item.productName}</p>
                                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-gray-700">{formatPrice(item.price * item.quantity, locale)}</p>
                                                <p className="text-xs text-gray-400">{formatPrice(item.price, locale)} ea</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
