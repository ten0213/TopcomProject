
"use client";

import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import styles from './Footer.module.css';

export default function Footer() {
    const t = useTranslations('Footer');
    const locale = useLocale();

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.upper}>
                    {/* Products Column */}
                    <div className={styles.column}>
                        <h3 className={styles.colTitle}>{t('col_products')}</h3>
                        <div className={styles.linkList}>
                            <Link href={`/${locale}/products/category/iptime`} className={styles.link}>{t('prod_iptime')}</Link>
                            <Link href={`/${locale}/products/category/nas`} className={styles.link}>{t('prod_nas')}</Link>
                            <Link href={`/${locale}/products/category/monitors`} className={styles.link}>{t('prod_monitor')}</Link>
                            <Link href={`/${locale}/products/category/storage`} className={styles.link}>{t('prod_storage')}</Link>
                        </div>
                    </div>

                    {/* Support Column */}
                    <div className={styles.column}>
                        <h3 className={styles.colTitle}>{t('col_support')}</h3>
                        <div className={styles.linkList}>
                            <Link href={`/${locale}/support/center`} className={styles.link}>{t('sup_center')}</Link>
                            <Link href={`/${locale}/support/manuals`} className={styles.link}>{t('sup_manuals')}</Link>
                            <Link href={`/${locale}/support/warranty`} className={styles.link}>{t('sup_warranty')}</Link>
                        </div>
                    </div>

                    {/* Company Column */}
                    <div className={styles.column}>
                        <h3 className={styles.colTitle}>{t('col_company')}</h3>
                        <div className={styles.linkList}>
                            <Link href={`/${locale}/about/philosophy`} className={styles.link}>{t('com_about')}</Link>
                            <Link href={`/${locale}/about/contact`} className={styles.link}>{t('com_contact')}</Link>
                            <Link href={`/${locale}/about/careers`} className={styles.link}>{t('com_careers')}</Link>
                        </div>
                    </div>

                    {/* Account Column */}
                    <div className={styles.column}>
                        <h3 className={styles.colTitle}>{t('col_account')}</h3>
                        <div className={styles.linkList}>
                            <Link href={`/${locale}/account`} className={styles.link}>{t('acc_mypage')}</Link>
                            <Link href={`/${locale}/account/orders`} className={styles.link}>{t('acc_orders')}</Link>
                            <Link href={`/${locale}/account/cart`} className={styles.link}>{t('acc_cart')}</Link>
                        </div>
                    </div>
                </div>

                <div className={styles.lower}>
                    <div className={styles.businessInfo}>
                        <p>{t('hosting')}</p>
                        <div className={styles.infoRow}>
                            <span className={styles.infoLabel}>{t('ceo_label')}</span>
                            <span className={styles.infoVal}>{t('ceo_val')}</span>
                            <span className={styles.infoLabel}>{t('reg_label')}</span>
                            <span className={styles.infoVal}>{t('reg_val')}</span>
                        </div>
                        <div className={styles.infoRow}>
                            <span className={styles.infoLabel}>{t('address_label')}</span>
                            <span className={styles.infoVal}>{t('address_val')}</span>
                        </div>
                    </div>

                    <div className={styles.legalLinks}>
                        <Link href={`/${locale}/legal/privacy`}>{t('privacy')}</Link>
                        <Link href={`/${locale}/legal/terms`}>{t('terms')}</Link>
                    </div>

                    <p className={styles.copyright}>{t('copyright')}</p>
                </div>
            </div>
        </footer>
    );
}
