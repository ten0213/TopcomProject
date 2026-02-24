'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './ProductDetail.module.css';
import { useTranslations } from 'next-intl';

const TAB_IDS = ['section-product-info', 'section-reviews', 'section-specs'];

export default function ProductTabNavigation() {
    const t = useTranslations('ProductDetail');
    const [activeTab, setActiveTab] = useState(TAB_IDS[0]);
    const [isSticky, setIsSticky] = useState(false);
    const navRef = useRef<HTMLDivElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const isClickScrolling = useRef(false);

    const TABS = [
        { id: TAB_IDS[0], label: t('tab_product_info') },
        { id: TAB_IDS[1], label: t('tab_reviews') },
        { id: TAB_IDS[2], label: t('tab_specs') },
    ];

    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsSticky(!entry.isIntersecting);
            },
            { threshold: 0 }
        );
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (isClickScrolling.current) return;

            const offset = 140; // navbar(60) + tab(~55) + margin
            for (let i = TAB_IDS.length - 1; i >= 0; i--) {
                const el = document.getElementById(TAB_IDS[i]);
                if (el) {
                    const rect = el.getBoundingClientRect();
                    if (rect.top <= offset) {
                        setActiveTab(TAB_IDS[i]);
                        return;
                    }
                }
            }
            setActiveTab(TAB_IDS[0]);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleTabClick = (tabId: string) => {
        setActiveTab(tabId);
        isClickScrolling.current = true;

        const el = document.getElementById(tabId);
        if (el) {
            const navHeight = navRef.current?.offsetHeight || 55;
            const navbarHeight = 60;
            const y = el.getBoundingClientRect().top + window.scrollY - navHeight - navbarHeight - 8;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }

        setTimeout(() => {
            isClickScrolling.current = false;
        }, 800);
    };

    return (
        <>
            <div ref={sentinelRef} className={styles.tabSentinel} />
            <nav
                ref={navRef}
                className={`${styles.tabNav} ${isSticky ? styles.tabNavSticky : ''}`}
            >
                <div className={styles.tabNavInner}>
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            className={`${styles.tabButton} ${activeTab === tab.id ? styles.tabButtonActive : ''}`}
                            onClick={() => handleTabClick(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </nav>
        </>
    );
}
