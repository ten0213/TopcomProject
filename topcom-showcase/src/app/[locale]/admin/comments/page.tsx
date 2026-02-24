"use client";

import React, { useEffect, useState } from "react";
import { authService } from "@/lib/auth";
import { notFound } from "next/navigation";
import styles from "@/app/components/admin/AdminStyles.module.css";
import { useTranslations } from "next-intl";
import { getAllComments, deleteComment, CommentDto } from "@/services/comment.service";

export default function AdminCommentsPage() {
    const t = useTranslations("Admin");
    const [comments, setComments] = useState<CommentDto[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    const [isAdmin, setIsAdmin] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    const loadComments = async () => {
        setLoading(true);
        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) return;

        try {
            const data = await getAllComments(user.accessToken);
            setComments(data);
        } catch (err) {
            setError("Failed to load comments");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const user = authService.getCurrentUser();
        if (user && user.roles.includes("ROLE_ADMIN")) {
            setIsAdmin(true);
            loadComments();
        } else {
            setIsAdmin(false);
        }
        setIsChecking(false);
    }, []);

    const handleDelete = async (commentId: number) => {
        if (!confirm(t('confirm_comment_delete') || "Are you sure?")) return;
        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) return;

        setActionLoading(commentId);
        try {
            await deleteComment(commentId, user.accessToken);
            // Updating local state: mark as deleted instead of removing, to match server behavior (soft delete)
            // But if DTO has deleted, we can just update it.
            setComments(comments.map(c => c.id === commentId ? { ...c, deleted: true, content: 'This comment has been deleted.' } : c));
        } catch {
            alert(t('error_delete'));
        } finally {
            setActionLoading(null);
        }
    };

    if (!isChecking && !isAdmin) {
        notFound();
        return null;
    }

    if (isChecking) {
        return <p className={styles.loading}>{t('permission_check')}</p>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>{t('view_comments')} / {t('comment_list')}</h1>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {loading ? <p className={styles.loading}>{t('loading')}</p> : (
                <div className={styles.card} style={{ padding: 0, overflow: 'hidden' }}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>{t('header_id')}</th>
                                <th style={{ width: '40%' }}>{t('header_content')}</th>
                                <th>{t('header_product')}</th>
                                <th>{t('header_author')}</th>
                                <th>{t('header_rating')}</th>
                                <th style={{ whiteSpace: 'nowrap' }}>{t('header_date')}</th>
                                <th style={{ whiteSpace: 'nowrap' }}>{t('table_actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comments.map((comment) => (
                                <tr
                                    key={comment.id}
                                    className={comment.deleted ? styles.deletedRow : ''}
                                    style={comment.deleted ? { backgroundColor: '#f9f9f9', color: '#999' } : undefined}
                                >
                                    <td>{comment.id}</td>
                                    <td style={{ maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={comment.content}>
                                        {comment.content}
                                    </td>
                                    <td>{comment.productName}</td>
                                    <td>{comment.authorName}</td>
                                    <td>{comment.rating != null ? `${comment.rating}/5` : '-'}</td>
                                    <td style={{ whiteSpace: 'nowrap' }}>
                                        {new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString()}
                                    </td>
                                    <td style={{ whiteSpace: 'nowrap' }}>
                                        {!comment.deleted && (
                                            <button
                                                className={styles.deleteBtn}
                                                onClick={() => handleDelete(comment.id)}
                                                disabled={actionLoading === comment.id}
                                            >
                                                {t('action_delete')}
                                            </button>
                                        )}
                                        {comment.deleted && <span>Deleted</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
