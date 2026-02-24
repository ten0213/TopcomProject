
import { useTranslations } from 'next-intl';
import styles from './Privacy.module.css';

export default function PrivacyPage() {
    const t = useTranslations('Legal');

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>{t('privacy_title')}</h1>
            <p className={styles.lastUpdated}>{t('last_updated')}: 2026-01-01</p>

            <article className={styles.content}>
                <section className={styles.section}>
                    <h2>{t('section_1_title')}</h2>
                    <p>{t('section_1_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('section_2_title')}</h2>
                    <p>{t('section_2_content')}</p>
                    <ul>
                        <li>{t('collect_1')}</li>
                        <li>{t('collect_2')}</li>
                        <li>{t('collect_3')}</li>
                        <li>{t('collect_4')}</li>
                    </ul>
                </section>

                <section className={styles.section}>
                    <h2>{t('section_3_title')}</h2>
                    <p>{t('section_3_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('section_4_title')}</h2>
                    <p>{t('section_4_content')}</p>
                </section>

                <section className={styles.section}>
                    <h2>{t('section_5_title')}</h2>
                    <p>{t('section_5_content')}</p>
                </section>
            </article>
        </main>
    );
}
