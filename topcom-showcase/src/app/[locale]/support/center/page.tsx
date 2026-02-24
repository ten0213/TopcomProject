
import { useTranslations } from 'next-intl';
import styles from './Support.module.css';

export default function SupportCenterPage() {
    const t = useTranslations('Support');

    const faqs = [
        { q: 'faq_1_q', a: 'faq_1_a' },
        { q: 'faq_2_q', a: 'faq_2_a' },
        { q: 'faq_3_q', a: 'faq_3_a' },
        { q: 'faq_4_q', a: 'faq_4_a' },
    ];

    return (
        <main className={styles.container}>
            <section className={styles.hero}>
                <h1 className={styles.title}>{t('center_title')}</h1>
                <p className={styles.subtitle}>{t('center_subtitle')}</p>
            </section>

            <section className={styles.contactCards}>
                <div className={styles.contactCard}>
                    <div className={styles.cardIcon}>📞</div>
                    <h3>{t('phone_title')}</h3>
                    <p className={styles.cardValue}>02) 3424-8666</p>
                    <p className={styles.cardNote}>{t('phone_hours')}</p>
                </div>
                <div className={styles.contactCard}>
                    <div className={styles.cardIcon}>💬</div>
                    <h3>{t('chat_title')}</h3>
                    <p className={styles.cardValue}>{t('chat_available')}</p>
                    <button className={styles.chatButton}>{t('chat_start')}</button>
                </div>
                <div className={styles.contactCard}>
                    <div className={styles.cardIcon}>✉️</div>
                    <h3>{t('email_title')}</h3>
                    <p className={styles.cardValue}>support@topcom.co.kr</p>
                    <p className={styles.cardNote}>{t('email_response')}</p>
                </div>
            </section>

            <section className={styles.faqSection}>
                <h2 className={styles.sectionTitle}>{t('faq_title')}</h2>
                <div className={styles.faqList}>
                    {faqs.map((faq, idx) => (
                        <details key={idx} className={styles.faqItem}>
                            <summary className={styles.faqQuestion}>{t(faq.q)}</summary>
                            <p className={styles.faqAnswer}>{t(faq.a)}</p>
                        </details>
                    ))}
                </div>
            </section>
        </main>
    );
}
