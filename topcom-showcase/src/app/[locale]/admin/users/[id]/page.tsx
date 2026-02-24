"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { authService } from "@/lib/auth";
import { useRouter, useParams } from "next/navigation";
import { getUserDetails, UserDetails } from "@/services/admin.service";
import styles from "@/app/components/admin/AdminStyles.module.css";
import Link from "next/link";
import { useLocale } from "next-intl";

export default function AdminUserDetailsPage() {
    const t = useTranslations("Admin");
    const locale = useLocale();
    const router = useRouter();
    const params = useParams();
    const userId = Number(params.id);

    const [user, setUser] = useState<UserDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const currentUser = authService.getCurrentUser();
        if (!currentUser || !currentUser.roles.includes("ROLE_ADMIN")) {
            router.push(`/${locale}/login`);
            return;
        }

        const fetchDetails = async () => {
            try {
                const data = await getUserDetails(userId, currentUser.accessToken);
                setUser(data);
            } catch (err) {
                console.error("Failed to load user details", err);
                setError("Failed to load user details");
            } finally {
                setLoading(false);
            }
        };

        if (userId) {
            fetchDetails();
        }
    }, [userId, locale, router]);

    if (loading) return <div className={styles.loading}>{t("loading")}</div>;
    if (error) return <div className={styles.error}>{error}</div>;
    if (!user) return <div className={styles.error}>User not found</div>;

    // Status Logic
    let statusInfo = { label: 'status_active', color: '#237804', text: t('status_active') };
    if (user && user.deleted) {
        statusInfo = { label: 'status_withdrawn', color: '#ff4d4f', text: t('status_withdrawn') };
    } else if (user && user.banned) {
        statusInfo = { label: 'status_banned', color: '#faad14', text: t('status_banned') };
    } else if (user && !user.enabled && user.username !== 'test' && user.username !== 'admin') {
        statusInfo = { label: 'status_verifying_email', color: '#52c41a', text: t('status_verifying_email') };
    } else if (user && !user.approved) {
        statusInfo = { label: 'status_pending', color: '#fadb14', text: t('status_pending') };
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <Link href={`/${locale}/admin/users`} style={{ textDecoration: 'none', color: '#666', fontSize: '1.2rem' }}>
                        ←
                    </Link>
                    <h1 className={styles.title}>{t("user_details")} : {user.username}</h1>
                </div>
            </div>

            <div className={styles.statsGrid} style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '30px' }}>
                {/* Profile Card */}
                <div className={styles.card}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>{t("profile_title")}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '10px', fontSize: '0.95rem' }}>
                        <div style={{ color: '#666' }}>{t("label_id")}:</div>
                        <div>{user.id}</div>

                        <div style={{ color: '#666' }}>{t("label_email")}:</div>
                        <div>{user.email}</div>

                        <div style={{ color: '#666' }}>{t("label_roles")}:</div>
                        <div>{user.roles.join(", ")}</div>

                        <div style={{ color: '#666' }}>{t("label_status")}:</div>
                        <div>
                            <span style={{
                                backgroundColor: statusInfo.color,
                                color: '#fff',
                                padding: '4px 8px',
                                borderRadius: '12px',
                                fontSize: '0.8rem',
                                fontWeight: 'bold',
                                display: 'inline-block',
                                minWidth: '80px',
                                textAlign: 'center',
                                textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                            }}>
                                {statusInfo.text}
                            </span>
                        </div>

                        <div style={{ color: '#666' }}>{t("label_approved")}:</div>
                        <div>{user.approved ? "Yes" : "No"}</div>
                    </div>
                </div>

                {/* Security Card */}
                <div className={styles.card}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>{t("security_title")}</h2>
                    <div style={{ fontSize: '0.95rem' }}>
                        <div style={{ marginBottom: '15px' }}>
                            <div style={{ color: '#666', marginBottom: '5px' }}>{t("label_password_plain")}:</div>
                            <div style={{
                                background: '#f5f5f5',
                                padding: '10px',
                                borderRadius: '4px',
                                wordBreak: 'break-all',
                                fontFamily: 'monospace',
                                fontSize: '0.8rem',
                                color: '#555'
                            }}>
                                {user.plainPassword || "N/A (Encrypted)"}
                            </div>
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <div style={{ color: '#666', marginBottom: '5px' }}>{t("label_password_hash")}:</div>
                            <div style={{
                                background: '#f5f5f5',
                                padding: '10px',
                                borderRadius: '4px',
                                wordBreak: 'break-all',
                                fontFamily: 'monospace',
                                fontSize: '0.8rem',
                                color: '#888'
                            }}>
                                {user.passwordHash}
                            </div>
                        </div>

                        {/* Actions could go here */}
                    </div>
                </div>
            </div>

            {/* Orders */}
            <div className={styles.card} style={{ marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>{t("orders_title")} ({user.orders.length})</h2>
                {user.orders.length > 0 ? (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>{t("table_order_id")}</th>
                                <th>{t("table_date")}</th>
                                <th>{t("table_product")}</th>
                                <th>{t("table_amount")}</th>
                                <th>{t("table_status")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {user.orders.map(order => (
                                <tr key={order.id}>
                                    <td>#{order.id}</td>
                                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                    <td>{order.productName}</td>
                                    <td>₩{order.amount.toLocaleString()}</td>
                                    <td>
                                        <span className={
                                            order.status === 'PAID' ? styles.statusActive :
                                                order.status === 'CANCELLED' ? styles.statusBanned :
                                                    styles.statusPending
                                        }>
                                            {order.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p style={{ color: '#888', fontStyle: 'italic' }}>{t("empty_orders")}</p>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Cart */}
                <div className={styles.card}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>{t("cart_title")} ({user.cartItems.length})</h2>
                    {user.cartItems.length > 0 ? (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {user.cartItems.map(item => (
                                <li key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                                    {item.imageUrl && (
                                        <img src={item.imageUrl} alt={item.productName} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '500' }}>{item.productName}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>
                                            {item.quantity} x ₩{item.price.toLocaleString()}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p style={{ color: '#888', fontStyle: 'italic' }}>{t("empty_cart")}</p>
                    )}
                </div>

                {/* Comments */}
                <div className={styles.card}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>{t("comments_title")} ({user.comments.length})</h2>
                    {user.comments.length > 0 ? (
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {user.comments.map(comment => (
                                <div key={comment.id} style={{ padding: '15px', borderBottom: '1px solid #eee', background: comment.deleted ? '#fff5f5' : 'transparent' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#888', marginBottom: '5px' }}>
                                        <span>
                                            {t("comment_on")} {comment.productName}
                                            {comment.rating != null ? ` • ${t("header_rating")} ${comment.rating}/5` : ""}
                                        </span>
                                        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div style={{ fontSize: '0.95rem', color: comment.deleted ? '#d32f2f' : '#333' }}>
                                        {comment.deleted ? (
                                            <>
                                                <span style={{ fontWeight: 'bold', marginRight: '5px' }}>{t("deleted_tag")}</span>
                                                {comment.content}
                                            </>
                                        ) : comment.content}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: '#888', fontStyle: 'italic' }}>{t("empty_comments")}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
