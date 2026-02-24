'use client';

import { useState } from 'react';
import { getImageUrl } from '@/lib/utils';
import styles from './ProductDetail.module.css';
import { useTranslations } from 'next-intl';

interface ProductDetailImagesProps {
    detailImageUrls?: string[];
}

export default function ProductDetailImages({ detailImageUrls }: ProductDetailImagesProps) {
    const t = useTranslations('ProductDetail');
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <section id="product-detail-images" className={styles.detailImagesContainer}>
            <div className={styles.detailHeader}>
                <h3>{t('detail_info')}</h3>
            </div>

            <div
                className={`${styles.detailImagesWrapper} ${!isExpanded ? styles.collapsed : styles.expanded}`}
            >
                {/* Images render below */}
                {detailImageUrls && detailImageUrls.length > 0 && (
                    detailImageUrls.map((url, index) => (
                        <img
                            key={index}
                            src={getImageUrl(url)}
                            alt={`Product Detail ${index + 1}`}
                            loading="lazy"
                        />
                    ))
                )}

                {(!detailImageUrls || detailImageUrls.length === 0) && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#888' }}>
                        {t('no_detail_images')}
                    </div>
                )}

                {/* Gradient Overlay when collapsed */}
                {!isExpanded && <div className={styles.gradientOverlay}></div>}
            </div>

            <div className={styles.expandButtonWrapper}>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={styles.expandButton}
                >
                    {isExpanded ? t('collapse') : t('expand')}
                </button>
            </div>
        </section>
    );
}
