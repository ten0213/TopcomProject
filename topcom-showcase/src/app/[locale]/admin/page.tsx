"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { authService } from "@/lib/auth";
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { useLocale } from 'next-intl';
import styles from "@/app/components/admin/AdminStyles.module.css";
import { getDashboardStats } from "@/services/admin.service";

export default function AdminDashboardPage() {
    const t = useTranslations("Admin");
    const locale = useLocale();
    const router = useRouter();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const user = authService.getCurrentUser();
        if (!user || !user.roles.includes("ROLE_ADMIN")) {
            router.push(`/${locale}/login`);
            return;
        }

        const fetchStats = async () => {
            try {
                const data = await getDashboardStats(user.accessToken);
                setStats(data);
            } catch (err) {
                console.error("Failed to load stats", err);
                setError("Failed to load dashboard statistics");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <div className={styles.loading}>{t("loading")}</div>;
    if (error) return <div className={styles.error}>{error}</div>;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>{t("dashboard_title")}</h1>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className={styles.card} style={{ textAlign: 'center', padding: '40px' }}>
                    <h2 style={{ fontSize: '1.2rem', color: '#666', marginBottom: '10px' }}>{t("total_visitors")}</h2>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#007bff' }}>
                        {stats?.visitorsToday?.toLocaleString() || 0}
                    </p>
                </div>
                <div className={styles.card} style={{ textAlign: 'center', padding: '40px' }}>
                    <h2 style={{ fontSize: '1.2rem', color: '#666', marginBottom: '10px' }}>{t("total_sales")}</h2>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#28a745' }}>
                        {stats?.salesToday?.toLocaleString() || 0}
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '20px' }}>
                <Link href={`/${locale}/admin/products`} className={styles.addButton} style={{ textAlign: 'center', flex: 1, textDecoration: 'none' }}>
                    {t("view_products")}
                </Link>
                <Link href={`/${locale}/admin/users`} className={styles.addButton} style={{ textAlign: 'center', flex: 1, backgroundColor: '#6c757d', textDecoration: 'none' }}>
                    {t("view_users")}
                </Link>
            </div>
        </div>
    );
}
