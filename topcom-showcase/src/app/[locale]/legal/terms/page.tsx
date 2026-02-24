
import { useTranslations } from 'next-intl';
import styles from './Terms.module.css';

export default function TermsPage() {
    const t = useTranslations('Legal');

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>{t('terms_title')}</h1>
            <p className={styles.lastUpdated}>{t('last_updated')}: 2026-01-01</p>

            <article className={styles.content}>
                <section className={styles.section}>
                    <h2>{t('terms_section_1_title')}</h2>
                    <p>{t('terms_section_1_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('terms_section_2_title')}</h2>
                    <p>{t('terms_section_2_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('terms_section_3_title')}</h2>
                    <p>{t('terms_section_3_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('terms_section_4_title')}</h2>
                    <p>{t('terms_section_4_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('terms_section_5_title')}</h2>
                    <p>{t('terms_section_5_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('terms_section_6_title')}</h2>
                    <p>{t('terms_section_6_content')}</p>
                </section>
            </article>
        </main>
    );
}
