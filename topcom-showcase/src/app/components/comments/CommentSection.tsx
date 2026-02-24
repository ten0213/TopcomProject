"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { getComments, addComment, replyComment, deleteComment, CommentDto } from '@/services/comment.service';
import { authService } from '@/lib/auth';
import CommentItem from './CommentItem';
import styles from './Comment.module.css';
import { useTranslations } from 'next-intl';

interface CommentSectionProps {
    productId: number;
}

interface CurrentUser {
    id: number;
    accessToken: string;
    roles?: string[];
}

export default function CommentSection({ productId }: CommentSectionProps) {
    const t = useTranslations('Comments');
    const [comments, setComments] = useState<CommentDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [newComment, setNewComment] = useState('');
    const [newRating, setNewRating] = useState(5);
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

    const loadComments = useCallback(async () => {
        try {
            const data = await getComments(productId);
            setComments(data);
            setError('');
        } catch (err) {
            console.error(err);
            setError(t('error_load'));
        } finally {
            setLoading(false);
        }
    }, [productId, t]);

    useEffect(() => {
        setCurrentUser(authService.getCurrentUser() as CurrentUser | null);
        loadComments();
    }, [loadComments]);

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser) {
            alert(t('error_login_required'));
            return;
        }
        try {
            await addComment(productId, newComment, newRating, currentUser.accessToken);
            setNewComment('');
            setNewRating(5);
            loadComments(); // Refresh
        } catch {
            alert(t('error_add'));
        }
    };

    const handleReply = async (parentId: number, content: string) => {
        if (!currentUser) return;
        try {
            await replyComment(parentId, content, currentUser.accessToken);
            loadComments();
        } catch {
            alert(t('error_reply'));
        }
    };

    const handleDelete = async (commentId: number) => {
        if (!confirm(t('confirm_delete'))) return;
        if (!currentUser) return;
        try {
            await deleteComment(commentId, currentUser.accessToken);
            loadComments();
        } catch {
            alert(t('error_delete'));
        }
    };

    if (loading) return <div>Loading comments...</div>;

    const totalCount = comments.reduce((acc, c) => acc + 1 + (c.children?.length || 0), 0);

    return (
        <div className={styles.container}>
            <h3 className={styles.title}>{t('title', { count: totalCount })}</h3>

            {currentUser ? (
                <form onSubmit={handleAddComment} className={styles.mainForm}>
                    <div className={styles.ratingRow}>
                        <label htmlFor="comment-rating" className={styles.ratingLabel}>
                            {t('rating_label')}
                        </label>
                        <select
                            id="comment-rating"
                            className={styles.ratingSelect}
                            value={newRating}
                            onChange={(e) => setNewRating(Number(e.target.value))}
                        >
                            {[5, 4, 3, 2, 1].map((score) => (
                                <option key={score} value={score}>
                                    {t('rating_option', { score })}
                                </option>
                            ))}
                        </select>
                    </div>
                    <textarea
                        className={styles.textarea}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder={t('placeholder')}
                        required
                    />
                    <button type="submit" className={styles.submitBtn}>{t('submit')}</button>
                </form>
            ) : (
                <div className={styles.loginPrompt}>
                    {t('login_prompt')}
                </div>
            )}

            <div className={styles.list}>
                {error ? (
                    <p className={styles.empty}>{error}</p>
                ) : comments.length === 0 ? (
                    <p className={styles.empty}>{t('empty')}</p>
                ) : (
                    comments.map(comment => (
                        <CommentItem
                            key={comment.id}
                            comment={comment}
                            currentUser={currentUser}
                            onReply={handleReply}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
