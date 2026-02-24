
import { useTranslations } from "next-intl";
import styles from "./Philosophy.module.css";

export default function PhilosophyPage() {
    const t = useTranslations('Philosophy');

    return (
        <main className={styles.container}>
            <section className={styles.intro}>
                <h1 className={styles.mainTitle}>{t('title')}</h1>
                <p className={styles.mainSubtitle}>{t('subtitle')}</p>
            </section>

            {/* Management Philosophy */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>{t('section_phil')}</h2>
                <div className={styles.philosophyGrid}>
                    <div className={styles.philCard}>
                        <h3 className={styles.philTitle}>{t('phil_1_title')}</h3>
                        <p className={styles.philDesc}>{t('phil_1_desc')}</p>
                    </div>
                    <div className={styles.philCard}>
                        <h3 className={styles.philTitle}>{t('phil_2_title')}</h3>
                        <p className={styles.philDesc}>{t('phil_2_desc')}</p>
                    </div>
                    <div className={styles.philCard}>
                        <h3 className={styles.philTitle}>{t('phil_3_title')}</h3>
                        <p className={styles.philDesc}>{t('phil_3_desc')}</p>
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>{t('section_values')}</h2>
                <div className={styles.valuesGrid}>
                    {[1, 2, 3, 4, 5].map((num) => (
                        <div key={num} className={styles.valueCard}>
                            <span className={styles.valueTitle}>{t(`val_${num}`)}</span>
                            <p className={styles.valueDesc}>{t(`val_${num}_desc`)}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Principles */}
            <section className={styles.section}>
                <h2 className={styles.sectionTitle}>{t('section_principles')}</h2>
                <div className={styles.principlesList}>
                    {[1, 2, 3, 4, 5].map((num) => (
                        <div key={num} className={styles.principleItem}>
                            {t(`principle_${num}`)}
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
