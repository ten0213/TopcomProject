
import { useTranslations } from 'next-intl';
import styles from './Warranty.module.css';

export default function WarrantyPage() {
    const t = useTranslations('Support');

    return (
        <main className={styles.container}>
            <section className={styles.hero}>
                <h1 className={styles.title}>{t('warranty_title')}</h1>
                <p className={styles.subtitle}>{t('warranty_subtitle')}</p>
            </section>

            <section className={styles.checkSection}>
                <h2 className={styles.sectionTitle}>{t('warranty_check_title')}</h2>
                <div className={styles.checkForm}>
                    <input
                        type="text"
                        placeholder={t('serial_placeholder')}
                        className={styles.serialInput}
                    />
                    <button className={styles.checkButton}>{t('check_button')}</button>
                </div>
            </section>

            <section className={styles.infoSection}>
                <h2 className={styles.sectionTitle}>{t('warranty_info_title')}</h2>
                <div className={styles.infoGrid}>
                    <div className={styles.infoCard}>
                        <div className={styles.cardIcon}>🛡️</div>
                        <h3>{t('warranty_period_title')}</h3>
                        <p>{t('warranty_period_desc')}</p>
                    </div>
                    <div className={styles.infoCard}>
                        <div className={styles.cardIcon}>🔧</div>
                        <h3>{t('warranty_service_title')}</h3>
                        <p>{t('warranty_service_desc')}</p>
                    </div>
                    <div className={styles.infoCard}>
                        <div className={styles.cardIcon}>📋</div>
                        <h3>{t('warranty_terms_title')}</h3>
                        <p>{t('warranty_terms_desc')}</p>
                    </div>
                </div>
            </section>

            <section className={styles.processSection}>
                <h2 className={styles.sectionTitle}>{t('warranty_process_title')}</h2>
                <div className={styles.timeline}>
                    <div className={styles.step}>
                        <div className={styles.stepNumber}>1</div>
                        <div className={styles.stepContent}>
                            <h4>{t('step_1_title')}</h4>
                            <p>{t('step_1_desc')}</p>
                        </div>
                    </div>
                    <div className={styles.step}>
                        <div className={styles.stepNumber}>2</div>
                        <div className={styles.stepContent}>
                            <h4>{t('step_2_title')}</h4>
                            <p>{t('step_2_desc')}</p>
                        </div>
                    </div>
                    <div className={styles.step}>
                        <div className={styles.stepNumber}>3</div>
                        <div className={styles.stepContent}>
                            <h4>{t('step_3_title')}</h4>
                            <p>{t('step_3_desc')}</p>
                        </div>
                    </div>
                    <div className={styles.step}>
                        <div className={styles.stepNumber}>4</div>
                        <div className={styles.stepContent}>
                            <h4>{t('step_4_title')}</h4>
                            <p>{t('step_4_desc')}</p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
