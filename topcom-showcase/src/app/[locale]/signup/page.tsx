"use client";

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { authService } from '@/lib/auth';
import styles from '../login/Auth.module.css';
import { motion } from 'framer-motion';

export default function SignupPage() {
    const router = useRouter();
    const params = useParams();
    const locale = params.locale as string;
    const t = useTranslations('Auth');

    const [step, setStep] = useState(1); // 1: Signup, 2: Verify
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            if (password !== confirmPassword) {
                setError(t('password_mismatch'));
                setLoading(false);
                return;
            }
            await authService.signup(username, email, password);
            // On success, move to step 2
            setStep(2);
            setSuccess(t('signup_success') + ' ' + t('verify_subtitle'));
        } catch (err: any) {
            setError(err.message || 'Signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await authService.verifyEmail(email, verificationCode);
            setSuccess(t('verify_success'));
            setTimeout(() => {
                router.push(`/${locale}/login`);
            }, 2000);
        } catch (err: any) {
            setError(err.message || 'Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <motion.div
                className={styles.card}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className={styles.header}>
                    <h1 className={styles.title}>{step === 1 ? t('signup_title') : t('verify_title')}</h1>
                    <p className={styles.subtitle}>{step === 1 ? t('signup_subtitle') : t('verify_subtitle')}</p>
                </div>

                {error && <div className={styles.error}>{error}</div>}
                {success && (
                    <div className={styles.error} style={{ backgroundColor: '#e8f5e9', color: '#2e7d32' }}>
                        {success}
                    </div>
                )}

                {step === 1 ? (
                    <form className={styles.form} onSubmit={handleSignupSubmit}>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>{t('username')}</label>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder={t('username_placeholder')}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                minLength={3}
                                maxLength={20}
                            />
                        </div>

                        <div className={styles.inputGroup}>
                            <label className={styles.label}>{t('email')}</label>
                            <input
                                type="email"
                                className={styles.input}
                                placeholder={t('email_placeholder')}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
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
                                minLength={6}
                            />
                        </div>


                        <div className={styles.inputGroup}>
                            <label className={styles.label}>{t('confirm_password')}</label>
                            <input
                                type="password"
                                className={styles.input}
                                placeholder={t('confirm_password_placeholder')}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className={styles.legalText} style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1.5rem', textAlign: 'center' }}>
                            {t('signup_agreement_prefix')}{' '}
                            <Link href={`/${locale}/legal/terms`} target="_blank" className={styles.link}>
                                {t('terms_link')}
                            </Link>
                            {t('signup_agreement_middle')}{' '}
                            <Link href={`/${locale}/legal/privacy`} target="_blank" className={styles.link}>
                                {t('privacy_link')}
                            </Link>
                            {t('signup_agreement_suffix')}
                        </div>

                        <button
                            type="submit"
                            className={`${styles.button} ${loading ? styles.buttonDisabled : ''}`}
                            disabled={loading}
                        >
                            {loading ? t('loading') : t('signup_button')}
                        </button>
                    </form>
                ) : (
                    <form className={styles.form} onSubmit={handleVerifySubmit}>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>{t('code_label')}</label>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder={t('code_placeholder')}
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                required
                                minLength={6}
                                maxLength={6}
                                style={{ letterSpacing: '2px', textAlign: 'center', fontSize: '1.2rem' }}
                            />
                        </div>

                        <button
                            type="submit"
                            className={`${styles.button} ${loading ? styles.buttonDisabled : ''}`}
                            disabled={loading}
                        >
                            {loading ? t('loading') : t('verify_button')}
                        </button>
                    </form>
                )}

                <div className={styles.footer}>
                    {t('has_account')}{' '}
                    <Link href={`/${locale}/login`} className={styles.link}>
                        {t('login_here')}
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
