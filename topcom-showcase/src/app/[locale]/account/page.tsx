"use client";

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { authService } from '@/lib/auth';
import styles from './Account.module.css';

export default function AccountPage() {
    const t = useTranslations('Account');
    const params = useParams();
    const router = useRouter();
    const locale = params.locale as string;
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        setLoading(false);
    }, []);

    const handleLogout = () => {
        authService.logout();
        router.push(`/${locale}`);
        router.refresh();
    };

    const handleWithdraw = async () => {
        if (confirm(t('withdraw_confirm'))) {
            try {
                await authService.withdrawUser();
                alert(t('withdraw_success'));
                handleLogout();
            } catch (error) {
                alert(t('withdraw_error'));
                console.error(error);
            }
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <main className={styles.container}>
            <section className={styles.hero}>
                <div className={styles.avatar}>👤</div>
                {user ? (
                    <>
                        <h1 className={styles.title}>{user.username}</h1>
                        <p className={styles.subtitle}>{user.email}</p>
                    </>
                ) : (
                    <>
                        <h1 className={styles.title}>{t('mypage_title')}</h1>
                        <p className={styles.subtitle}>{t('mypage_subtitle')}</p>
                    </>
                )}
            </section>

            {!user && (
                <section className={styles.loginPrompt}>
                    <div className={styles.loginCard}>
                        <h2>{t('login_prompt_title')}</h2>
                        <p>{t('login_prompt_desc')}</p>
                        <div className={styles.buttonGroup}>
                            <Link href={`/${locale}/login`}>
                                <button className={styles.loginButton}>{t('login_button')}</button>
                            </Link>
                            <Link href={`/${locale}/signup`}>
                                <button className={styles.signupButton}>{t('signup_button')}</button>
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            <section className={styles.quickLinks}>
                <h2 className={styles.sectionTitle}>{t('quick_links')}</h2>
                <div className={styles.linksGrid}>
                    <Link href={`/${locale}/account/orders`} className={styles.linkCard}>
                        <span className={styles.linkIcon}>📦</span>
                        <span>{t('orders_link')}</span>
                    </Link>
                    <Link href={`/${locale}/account/cart`} className={styles.linkCard}>
                        <span className={styles.linkIcon}>🛒</span>
                        <span>{t('cart_link')}</span>
                    </Link>
                    <Link href={`/${locale}/account/wishlist`} className={styles.linkCard}>
                        <span className={styles.linkIcon}>❤️</span>
                        <span>{t('wishlist_link')}</span>
                    </Link>
                    <Link href="#" className={styles.linkCard}>
                        <span className={styles.linkIcon}>⚙️</span>
                        <span>{t('settings_link')}</span>
                    </Link>
                </div>
            </section>

            {user && (
                <div className={styles.withdrawSection}>
                    <button onClick={handleWithdraw} className={styles.withdrawButton}>
                        {t('withdraw_button')}
                    </button>
                </div>
            )}
        </main>
    );
}
