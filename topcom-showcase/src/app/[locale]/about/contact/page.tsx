
import { useTranslations } from 'next-intl';
import styles from './Contact.module.css';

export default function ContactPage() {
    const t = useTranslations('About');

    return (
        <main className={styles.container}>
            <section className={styles.hero}>
                <h1 className={styles.title}>{t('contact_title')}</h1>
                <p className={styles.subtitle}>{t('contact_subtitle')}</p>
            </section>

            <div className={styles.contentGrid}>
                <section className={styles.infoSection}>
                    <div className={styles.infoCard}>
                        <div className={styles.icon}>📍</div>
                        <h3>{t('address_title')}</h3>
                        <p>{t('address_value')}</p>
                    </div>
                    <div className={styles.infoCard}>
                        <div className={styles.icon}>📞</div>
                        <h3>{t('phone_title')}</h3>
                        <p>1588-0000</p>
                        <span className={styles.subInfo}>{t('phone_hours')}</span>
                    </div>
                    <div className={styles.infoCard}>
                        <div className={styles.icon}>✉️</div>
                        <h3>{t('email_title')}</h3>
                        <p>contact@topcom.co.kr</p>
                    </div>
                    <div className={styles.infoCard}>
                        <div className={styles.icon}>🕐</div>
                        <h3>{t('hours_title')}</h3>
                        <p>{t('hours_value')}</p>
                    </div>
                </section>

                <section className={styles.formSection}>
                    <h2 className={styles.formTitle}>{t('inquiry_title')}</h2>
                    <form className={styles.form}>
                        <div className={styles.formRow}>
                            <input type="text" placeholder={t('name_placeholder')} className={styles.input} />
                            <input type="email" placeholder={t('email_placeholder')} className={styles.input} />
                        </div>
                        <input type="text" placeholder={t('subject_placeholder')} className={styles.input} />
                        <textarea placeholder={t('message_placeholder')} className={styles.textarea} rows={6}></textarea>
                        <button type="submit" className={styles.submitButton}>{t('submit_button')}</button>
                    </form>
                </section>
            </div>

            <section className={styles.mapSection}>
                <div className={styles.mapPlaceholder}>
                    <iframe
                        title="TopCom Location"
                        src="https://www.google.com/maps?q=서울특별시+광진구+광나루로56길+85&output=embed"
                        width="100%"
                        height="450"
                        style={{ border: 0 }}
                        allowFullScreen={true}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                </div>
            </section>
        </main>
    );
}
