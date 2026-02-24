"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { authService } from '@/lib/auth';
import styles from './Auth.module.css';
import SocialLoginButtons from '@/components/SocialLoginButtons';

export default function LoginPage() {
    const router = useRouter();
    const params = useParams();
    const locale = params.locale as string;
    const t = useTranslations('Auth');
    const searchParams = useSearchParams();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const errorParam = searchParams.get('error');
        if (errorParam === 'pending_approval') {
            alert(t('pending_approval_message'));
        }
    }, [searchParams, t]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await authService.login(username, password);
            router.push(`/${locale}`);
            router.refresh();
        } catch (err: any) {
            const errorMessage = err.message || 'Login failed. Please check your credentials.';
            if (errorMessage.includes("Account pending approval") || errorMessage.includes("isApproved")) {
                alert(t('pending_approval_message'));
            } else if (errorMessage.includes("Account is banned")) {
                alert(t('banned_message'));
            } else if (errorMessage.includes("Account is withdrawn")) {
                alert(t('withdrawn_message'));
            } else if (errorMessage.includes("Invalid username or password")) {
                alert(t('invalid_credentials_message'));
            } else {
                alert(errorMessage);
            }
            // setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <h1 className={styles.title}>{t('login_title')}</h1>
                    <p className={styles.subtitle}>{t('login_subtitle')}</p>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                <form className={styles.form} onSubmit={handleSubmit}>
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>{t('username')}</label>
                        <input
                            type="text"
                            className={styles.input}
                            placeholder={t('username_placeholder')}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label className={styles.label}>{t('password')}</label>
                        <input
                            type="password"
                            className={styles.input}
                            placeholder={t('password_placeholder')}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className={`${styles.button} ${loading ? styles.buttonDisabled : ''}`}
                        disabled={loading}
                    >
                        {loading ? t('loading') : t('login_button')}
                    </button>
                </form>

                <SocialLoginButtons />

                <div className={styles.footer}>
                    {t('no_account')}{' '}
                    <Link href={`/${locale}/signup`} className={styles.link}>
                        {t('signup_here')}
                    </Link>
                </div>
            </div>
        </div>
    );
}
