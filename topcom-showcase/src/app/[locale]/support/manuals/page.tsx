
import { useTranslations } from 'next-intl';
import styles from './Manuals.module.css';

export default function ManualsPage() {
    const t = useTranslations('Support');

    const manuals = [
        { category: 'ipTIME', items: ['AX3000Q', 'A8004T', 'N104', 'N8'] },
        { category: 'NAS', items: ['DS220+', 'DS720+', 'DS920+'] },
        { category: 'Monitors', items: ['MP273W', 'UltraGear 27GN650', 'MAG274QRF'] },
        { category: 'Storage', items: ['P41 2TB', 'P31 1TB', '870 EVO'] },
    ];

    return (
        <main className={styles.container}>
            <section className={styles.hero}>
                <h1 className={styles.title}>{t('manuals_title')}</h1>
                <p className={styles.subtitle}>{t('manuals_subtitle')}</p>
            </section>

            <div className={styles.searchBox}>
                <input
                    type="text"
                    placeholder={t('search_placeholder')}
                    className={styles.searchInput}
                />
                <button className={styles.searchButton}>🔍</button>
            </div>

            <div className={styles.categories}>
                {manuals.map((cat) => (
                    <section key={cat.category} className={styles.categorySection}>
                        <h2 className={styles.categoryTitle}>{cat.category}</h2>
                        <div className={styles.manualGrid}>
                            {cat.items.map((item) => (
                                <div key={item} className={styles.manualCard}>
                                    <div className={styles.docIcon}>📄</div>
                                    <h3 className={styles.manualName}>{item}</h3>
                                    <div className={styles.downloadLinks}>
                                        <a href="#" className={styles.downloadLink}>PDF</a>
                                        <a href="#" className={styles.downloadLink}>Quick Start</a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </main>
    );
}
