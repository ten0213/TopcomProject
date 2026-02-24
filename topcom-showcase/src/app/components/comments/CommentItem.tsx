import React, { useState } from 'react';
import { CommentDto } from '@/services/comment.service';
import styles from './Comment.module.css';
import { useTranslations } from 'next-intl';

interface CurrentUser {
    id: number;
    roles?: string[];
}

interface CommentItemProps {
    comment: CommentDto;
    currentUser: CurrentUser | null;
    onReply: (parentId: number, content: string) => Promise<void>;
    onDelete: (commentId: number) => Promise<void>;
}

export default function CommentItem({ comment, currentUser, onReply, onDelete }: CommentItemProps) {
    const t = useTranslations('Comments');
    const [isReplying, setIsReplying] = useState(false);
    const [replyContent, setReplyContent] = useState('');

    const handleReplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyContent.trim()) return;
        await onReply(comment.id, replyContent);
        setReplyContent('');
        setIsReplying(false);
    };

    const isAuthor = currentUser && currentUser.id === comment.authorId;
    const isAdmin = currentUser && currentUser.roles && currentUser.roles.includes('ROLE_ADMIN');
    const formatRating = (rating: number) => {
        const safeRating = Math.max(1, Math.min(5, Math.round(rating)));
        return `${'★'.repeat(safeRating)}${'☆'.repeat(5 - safeRating)} (${safeRating}/5)`;
    };

    if (comment.deleted) {
        return (
            <div className={`${styles.commentItem} ${styles.deleted}`}>
                <p>{t('deleted_comment')}</p>
                {comment.children && comment.children.length > 0 && (
                    <div className={styles.children}>
                        {comment.children.map(child => (
                            <CommentItem
                                key={child.id}
                                comment={child}
                                currentUser={currentUser}
                                onReply={onReply}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={styles.commentItem}>
            <div className={styles.header}>
                <span className={styles.author}>{comment.authorName}</span>
                {typeof comment.rating === 'number' && (
                    <span className={styles.rating}>{formatRating(comment.rating)}</span>
                )}
                <span className={styles.date}>{new Date(comment.createdAt).toLocaleDateString()}</span>
            </div>
            <div className={styles.content}>{comment.content}</div>

            <div className={styles.actions}>
                {currentUser && (
                    <button className={styles.actionBtn} onClick={() => setIsReplying(!isReplying)}>
                        {t('reply')}
                    </button>
                )}
                {(isAuthor || isAdmin) && (
                    <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => onDelete(comment.id)}>
                        {t('delete')}
                    </button>
                )}
            </div>

            {isReplying && (
                <form onSubmit={handleReplySubmit} className={styles.replyForm}>
                    <textarea
                        className={styles.textarea}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder={t('reply_placeholder')}
                        required
                    />
                    <div className={styles.formFooter}>
                        <button type="button" className={styles.cancelBtn} onClick={() => setIsReplying(false)}>{t('cancel')}</button>
                        <button type="submit" className={styles.submitBtn}>{t('submit')}</button>
                    </div>
                </form>
            )}

            {comment.children && comment.children.length > 0 && (
                <div className={styles.children}>
                    {comment.children.map(child => (
                        <CommentItem
                            key={child.id}
                            comment={child}
                            currentUser={currentUser}
                            onReply={onReply}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
