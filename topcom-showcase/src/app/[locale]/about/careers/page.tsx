
import { useTranslations } from 'next-intl';
import styles from './Careers.module.css';

export default function CareersPage() {
    const t = useTranslations('About');

    const positions = [
        { id: 1, dept: 'Engineering', title: 'Senior Frontend Developer', location: 'Seoul', type: 'Full-time' },
        { id: 2, dept: 'Engineering', title: 'Backend Developer', location: 'Seoul', type: 'Full-time' },
        { id: 3, dept: 'Design', title: 'UI/UX Designer', location: 'Seoul', type: 'Full-time' },
        { id: 4, dept: 'Marketing', title: 'Digital Marketing Manager', location: 'Seoul', type: 'Full-time' },
        { id: 5, dept: 'Sales', title: 'Business Development', location: 'Busan', type: 'Full-time' },
    ];

    const benefits = [
        { icon: '🏠', title: 'remote_title', desc: 'remote_desc' },
        { icon: '📚', title: 'learning_title', desc: 'learning_desc' },
        { icon: '🏥', title: 'health_title', desc: 'health_desc' },
        { icon: '🎯', title: 'growth_title', desc: 'growth_desc' },
        { icon: '🎉', title: 'culture_title', desc: 'culture_desc' },
        { icon: '💰', title: 'compensation_title', desc: 'compensation_desc' },
    ];

    return (
        <main className={styles.container}>
            <section className={styles.hero}>
                <h1 className={styles.title}>{t('careers_title')}</h1>
                <p className={styles.subtitle}>{t('careers_subtitle')}</p>
            </section>

            <section className={styles.benefitsSection}>
                <h2 className={styles.sectionTitle}>{t('benefits_title')}</h2>
                <div className={styles.benefitsGrid}>
                    {benefits.map((benefit, idx) => (
                        <div key={idx} className={styles.benefitCard}>
                            <span className={styles.benefitIcon}>{benefit.icon}</span>
                            <h3>{t(benefit.title)}</h3>
                            <p>{t(benefit.desc)}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.positionsSection}>
                <h2 className={styles.sectionTitle}>{t('positions_title')}</h2>
                <div className={styles.positionsList}>
                    {positions.map((pos) => (
                        <div key={pos.id} className={styles.positionCard}>
                            <div className={styles.positionInfo}>
                                <span className={styles.dept}>{pos.dept}</span>
                                <h3 className={styles.posTitle}>{pos.title}</h3>
                                <div className={styles.posMeta}>
                                    <span>📍 {pos.location}</span>
                                    <span>⏰ {pos.type}</span>
                                </div>
                            </div>
                            <button className={styles.applyButton}>{t('apply_button')}</button>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
