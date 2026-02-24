"use client";

import React, { useEffect, useState } from "react";
import { User, getUsers, approveUser, banUser, withdrawUser } from "@/services/admin.service";

// ... existing imports ...

// ... existing code ...


import { authService } from "@/lib/auth";
import { useRouter, notFound } from "next/navigation";
import styles from "@/app/components/admin/AdminStyles.module.css";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";

export default function AdminUsersPage() {
    const t = useTranslations("Admin");
    const locale = useLocale();
    const [users, setUsers] = useState<User[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    const [isAdmin, setIsAdmin] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    const loadUsers = async () => {
        setLoading(true);
        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) return;

        try {
            const data = await getUsers(user.accessToken);
            setUsers(data);
        } catch (err) {
            setError("Failed to load users");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const user = authService.getCurrentUser();
        if (user && user.roles.includes("ROLE_ADMIN")) {
            setIsAdmin(true);
            loadUsers();
        } else {
            setIsAdmin(false);
        }
        setIsChecking(false);
    }, []);

    const handleApprove = async (userId: number) => {
        if (!confirm(t('confirm_approve'))) return;

        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) return;

        setActionLoading(userId);
        try {
            await approveUser(userId, user.accessToken);
            // Update local state
            setUsers(users.map(u => u.id === userId ? { ...u, approved: true } : u));
            alert(t('approve_success'));
        } catch (err) {
            alert("Failed to approve user");
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    };

    const handleBan = async (userId: number) => {
        const targetUser = users.find(u => u.id === userId);
        const isBanned = targetUser?.banned;
        if (!confirm(isBanned ? t('confirm_unban') : t('confirm_ban'))) return;

        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) return;

        setActionLoading(userId);
        try {
            await banUser(userId, user.accessToken);
            // Update local state
            setUsers(users.map(u => u.id === userId ? { ...u, banned: !u.banned } : u));
            alert(isBanned ? t('unban_success') : t('ban_success'));
        } catch (err) {
            alert("Failed to update ban status");
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    };

    const handleWithdraw = async (userId: number) => {
        if (!confirm(t('confirm_withdraw'))) return;

        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) return;

        setActionLoading(userId);
        try {
            await withdrawUser(userId, user.accessToken);
            // Update local state
            setUsers(users.map(u => u.id === userId ? { ...u, deleted: true } : u));
            alert(t('withdraw_success'));
        } catch (err) {
            alert("Failed to withdraw user");
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    };

    if (!isChecking && !isAdmin) {
        notFound();
        return null;
    }

    if (isChecking) {
        return <p className={styles.loading}>Checking permissions...</p>;
    }

    // Helper to format roles
    const formatRole = (role: string) => {
        if (role === 'ROLE_ADMIN') return t('role_admin');
        if (role === 'ROLE_USER') return t('role_user');
        return role;
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>{t('view_users')}</h1>
            </div>

            {error && (
                <div className={styles.error}>
                    {error}
                </div>
            )}

            {loading ? <p className={styles.loading}>{t('loading')}</p> : (
                <div className={styles.card} style={{ padding: 0, overflow: 'hidden' }}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>{t('header_id')}</th>
                                <th>{t('header_username')}</th>
                                <th>{t('header_email')}</th>
                                <th>{t('header_role')}</th>
                                <th>{t('header_status')}</th>
                                <th style={{ width: '220px', textAlign: 'center' }}>{t('table_actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => {
                                // Status Logic
                                let statusInfo = { label: 'status_active', color: '#237804', text: t('status_active') };
                                if (user.deleted) {
                                    statusInfo = { label: 'status_withdrawn', color: '#ff4d4f', text: t('status_withdrawn') };
                                } else if (user.banned) {
                                    statusInfo = { label: 'status_banned', color: '#faad14', text: t('status_banned') };
                                } else if (!user.enabled) {
                                    statusInfo = { label: 'status_verifying_email', color: '#52c41a', text: t('status_verifying_email') };
                                } else if (!user.approved) {
                                    statusInfo = { label: 'status_pending', color: '#fadb14', text: t('status_pending') };
                                }

                                return (
                                    <tr
                                        key={user.id}
                                        style={user.deleted ? { backgroundColor: '#ffebee', opacity: 0.6 } : user.banned ? { backgroundColor: '#fff7e6', opacity: 0.8 } : undefined}
                                        className={user.deleted ? styles.deletedRow : ''}
                                    >
                                        <td>{user.id}</td>
                                        <td>
                                            <Link href={`/${locale}/admin/users/${user.id}`} style={{ fontWeight: 'bold', color: '#007bff', textDecoration: 'none' }}>
                                                {user.username}
                                            </Link>
                                        </td>
                                        <td>{user.email}</td>
                                        <td>
                                            {user.roles.includes('ROLE_ADMIN') ? (
                                                <span className={styles.roleBadgeAdmin}>{t('role_admin')}</span>
                                            ) : (
                                                <span className={styles.roleBadgeUser}>{t('role_user')}</span>
                                            )}
                                        </td>
                                        <td>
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
                                        </td>
                                        <td style={{ minWidth: '220px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                                {user.approved && user.username !== 'admin' && user.username !== 'test' && !user.deleted && (
                                                    <button
                                                        className={styles.softBanBtn}
                                                        onClick={() => handleBan(user.id)}
                                                        disabled={actionLoading === user.id}
                                                        style={{ backgroundColor: user.banned ? '#666' : undefined }}
                                                    >
                                                        {user.banned ? t('action_unban') : t('action_soft_ban')}
                                                    </button>
                                                )}

                                                {/* Force Withdraw Button - Only for active normal users */}
                                                {user.approved && user.username !== 'admin' && user.username !== 'test' && !user.deleted && !user.roles.includes('ROLE_ADMIN') && (
                                                    <button
                                                        className={styles.deleteBtn}
                                                        onClick={() => handleWithdraw(user.id)}
                                                        disabled={actionLoading === user.id}
                                                    >
                                                        {t('action_force_withdraw')}
                                                    </button>
                                                )}
                                                {!user.approved && !user.deleted && user.enabled && (
                                                    <button
                                                        className={styles.approveBtn}
                                                        onClick={() => handleApprove(user.id)}
                                                        disabled={actionLoading === user.id}
                                                    >
                                                        {actionLoading === user.id ? t('action_approving') : t('action_approve')}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
