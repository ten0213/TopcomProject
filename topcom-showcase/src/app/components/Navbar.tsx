"use client";

import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { authService } from '@/lib/auth';
import { CATEGORIES } from '../data';
import styles from './Navbar.module.css';

export default function Navbar() {
    const t = useTranslations('Navbar');
    const tf = useTranslations('Footer');
    const router = useRouter();
    const pathname = usePathname();
    const locale = useLocale();
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Product Search State
    const [products, setProducts] = useState<any[]>([]);

    useEffect(() => {
        // Fetch products for search
        const fetchProducts = async () => {
            try {
                const { getProducts } = await import('@/services/product.service');
                const data = await getProducts();
                setProducts(data);
            } catch (error) {
                console.error("Failed to load products for search", error);
            }
        };
        fetchProducts();
    }, []);

    // Filter products based on search query
    const searchResults = searchQuery.trim()
        ? products.filter(product =>
            product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))
        ).slice(0, 5)
        : [];

    useEffect(() => {
        if (isSearchOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isSearchOpen]);

    const [user, setUser] = useState<any>(null);

    const checkUser = () => {
        const currentUser = authService.getCurrentUser();
        if (currentUser && currentUser.username) {
            setUser(currentUser);
        } else {
            setUser(null);
        }
    };

    useEffect(() => {
        checkUser();
        window.addEventListener('auth-change', checkUser);
        return () => window.removeEventListener('auth-change', checkUser);
    }, []);

    useEffect(() => {
        checkUser();
    }, [pathname]);

    const handleLogout = () => {
        authService.logout();
        setUser(null);
        router.push(`/${locale}`);
    };

    const currentLocale = locale;
    const newLocale = currentLocale === 'en' ? 'ko' : 'en';
    const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);

    // Map DB Category names to Translation Keys
    const CATEGORY_KEYS: Record<string, string> = {
        "전체상품": "cat_all",
        "베스트": "cat_best", // Ensure this matches ProductSection logic
        "ipTIME": "cat_iptime",
        "NAS": "cat_nas",
        "모니터": "cat_monitors",
        "게이밍 모니터": "cat_gaming_monitors",
        "브라켓": "cat_brackets",
        "HDD": "cat_hdd",
        "SSD": "cat_ssd",
        "외장하드": "cat_external_hdd",
        "프린터": "cat_printers",
        "저장장치": "cat_storage"
    };

    const getTranslatedCategory = (cat: string) => {
        const key = CATEGORY_KEYS[cat];
        return key ? t(`Products.${key}`) : cat; // Accessing 'Products' namespace inside 'Navbar' component requires 'Products' namespace loaded or careful key usage.
        // Actually 't' here is loaded from 'Navbar'.
        // I should probably load 'Products' namespace in Navbar too or duplicate keys.
        // Simpler: Load both. `useTranslations` only loads one. `useTranslations('Navbar')`
        // I can add category keys to 'Navbar' namespace OR use a separate tCat.
    };

    // Actually, let's look at line 12: const t = useTranslations('Navbar');
    // I need keys in Navbar namespace or useTranslations('Products') as well.
    const tProducts = useTranslations('Products');
    const tAdmin = useTranslations('Admin');

    const [adminMenuOpen, setAdminMenuOpen] = useState(false);

    const menuData = [
        {
            key: 'shop',
            title: t('shop'),
            items: CATEGORIES
                .filter(cat => cat !== "베스트" && cat !== "전체상품" && cat !== "All" && cat !== "All_Products")
                .map(cat => ({
                    label: CATEGORY_KEYS[cat] ? tProducts(CATEGORY_KEYS[cat]) : cat,
                    href: `/${locale}/products/category/${cat}`
                }))
        },
        // ... (rest is same)

        {
            key: 'support',
            title: t('support'),
            items: [
                { label: tf('sup_center'), href: `/${locale}/support/center` },
                { label: tf('sup_manuals'), href: `/${locale}/support/manuals` },
                { label: tf('sup_warranty'), href: `/${locale}/support/warranty` },
            ]
        },
        {
            key: 'business',
            title: t('business'),
            items: [
                { label: tf('com_about'), href: `/${locale}/about/philosophy` },
                { label: tf('com_contact'), href: `/${locale}/about/contact` },
                { label: tf('com_careers'), href: `/${locale}/about/careers` },
            ]
        }
    ];

    return (
        <nav
            className={`
                ${styles.navbar}
                ${activeMenu ? styles.expanded : ''}
                ${isSearchOpen ? styles.searchActive : ''}
            `}
            onMouseLeave={() => setActiveMenu(null)}
        >
            <div className={styles.inner}>
                <Link href={`/${locale}`} className={styles.logo}>
                    {t('logo')}
                </Link>

                <div className={styles.links}>
                    {menuData.map((menu) => (
                        <div
                            key={menu.key}
                            className={styles.navItem}
                            onMouseEnter={() => {
                                setActiveMenu(menu.key);
                                setIsSearchOpen(false);
                            }}
                        >
                            <span className={styles.link}>{menu.title}</span>
                        </div>
                    ))}

                </div>

                <div className={styles.icons}>
                    <span
                        className={styles.icon}
                        onClick={() => {
                            setIsSearchOpen(!isSearchOpen);
                            setActiveMenu(null);
                        }}
                    >
                        {isSearchOpen ? '✕' : t('search')}
                    </span>
                    <Link href={`/${locale}/account/cart`} className={styles.icon}>{t('cart')}</Link>

                    {user && user.username ? (
                        <div className={styles.userSection}>
                            {user.roles?.includes('ROLE_ADMIN') && (
                                <div
                                    className={styles.adminWrapper}
                                    onMouseEnter={() => setAdminMenuOpen(true)}
                                    onMouseLeave={() => setAdminMenuOpen(false)}
                                >
                                    <Link href={`/${locale}/admin`} className={`${styles.icon} ${styles.adminButton}`}>
                                        ⚙️ {t('admin')}
                                    </Link>

                                    {adminMenuOpen && (
                                        <div className={styles.dropdown}>
                                            <Link href={`/${locale}/admin`} className={styles.dropdownLink} onClick={() => setAdminMenuOpen(false)}>
                                                📊 {tAdmin('dashboard_title')}
                                            </Link>
                                            <Link href={`/${locale}/admin/products`} className={styles.dropdownLink} onClick={() => setAdminMenuOpen(false)}>
                                                📦 {tAdmin('view_products')}
                                            </Link>
                                            <Link href={`/${locale}/admin/users`} className={styles.dropdownLink} onClick={() => setAdminMenuOpen(false)}>
                                                👥 {tAdmin('view_users')}
                                            </Link>
                                            <Link href={`/${locale}/admin/comments`} className={styles.dropdownLink} onClick={() => setAdminMenuOpen(false)}>
                                                💬 {tAdmin('view_comments')}
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}
                            <Link
                                href={`/${locale}/account`}
                                className={styles.icon}
                            >
                                {t('greeting', { name: user.username })}
                            </Link>
                            <span className={styles.icon} onClick={handleLogout} style={{ cursor: 'pointer', marginLeft: '15px' }}>
                                {t('logout')}
                            </span>
                        </div>
                    ) : (
                        <Link href={`/${locale}/login`} className={styles.icon}>{t('login')}</Link>
                    )}

                    <Link href={newPath} className={styles.icon} style={{ marginLeft: '20px', fontWeight: 'bold' }}>
                        {newLocale.toUpperCase()}
                    </Link>
                </div>
            </div>

            {/* Mega Menu Overlay */}
            <div className={`${styles.megaMenu} ${activeMenu ? styles.visible : ''}`}>
                <div className={styles.megaInner}>
                    {menuData.find(m => m.key === activeMenu)?.items.map((item, idx) => (
                        <Link
                            key={idx}
                            href={item.href}
                            className={styles.megaLink}
                            onClick={() => setActiveMenu(null)}
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>
            </div>

            {/* Search Overlay */}
            <div className={`${styles.searchOverlay} ${isSearchOpen ? styles.visible : ''}`}>
                <div className={styles.searchInner}>
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder={t('search_placeholder') || "Search products..."}
                        className={styles.searchInput}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') setIsSearchOpen(false);
                        }}
                    />

                    {searchResults.length > 0 && (
                        <div className={styles.searchResults}>
                            {searchResults.map(product => (
                                <Link
                                    key={product.id}
                                    href={`/${locale}/products/${product.id}`}
                                    className={styles.searchCandidate}
                                    onClick={() => {
                                        setIsSearchOpen(false);
                                        setSearchQuery('');
                                    }}
                                >
                                    <div className={styles.candidateImg} style={{ backgroundColor: '#f0f0f0' }}>
                                        {product.imageUrl && <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                    </div>
                                    <div className={styles.candidateInfo}>
                                        <span className={styles.candidateName}>{product.name}</span>
                                        <span className={styles.candidateCategory}>
                                            {CATEGORY_KEYS[product.category] ? tProducts(CATEGORY_KEYS[product.category]) : product.category}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}
