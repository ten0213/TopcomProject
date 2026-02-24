"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORIES } from "../data";
import { Product } from "@/types/product";
import { getProducts } from "@/services/product.service";
import { getWishlistIds, addToWishlist, removeFromWishlist } from "@/services/wishlist.service";
import { authService } from "@/lib/auth";
import CategoryTabs from "./CategoryTabs";
import styles from "./ProductSection.module.css";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { formatPrice, getImageUrl } from "@/lib/utils";

export default function ProductSection() {
    const t = useTranslations('Products');
    const [activeCategory, setActiveCategory] = useState("전체상품");
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlistIds, setWishlistIds] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    const ITEMS_PER_PAGE = 8;

    const loadProducts = async () => {
        try {
            const data = await getProducts();
            setProducts(data);
        } catch (error) {
            console.error("Failed to load products", error);
        } finally {
            setLoading(false);
        }
    };

    const loadWishlist = async () => {
        if (!authService.getCurrentUser()) return;
        try {
            const ids = await getWishlistIds();
            setWishlistIds(ids);
        } catch (error) {
            console.error("Failed to load wishlist", error);
        }
    };

    const toggleWishlist = async (e: React.MouseEvent, productId: number) => {
        e.preventDefault();
        e.stopPropagation();

        if (!authService.getCurrentUser()) {
            alert("Please login first");
            return;
        }

        try {
            if (wishlistIds.includes(productId)) {
                await removeFromWishlist(productId);
                setWishlistIds(prev => prev.filter(id => id !== productId));
            } else {
                await addToWishlist(productId);
                setWishlistIds(prev => [...prev, productId]);
            }
        } catch (error) {
            console.error("Failed to toggle wishlist", error);
        }
    };

    useEffect(() => {
        loadProducts();
        loadWishlist();
    }, []);

    // Map DB Category names to Translation Keys
    const CATEGORY_KEYS: Record<string, string> = {
        "전체상품": "cat_all",
        "베스트": "cat_best",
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

    // Use categories with translation
    const categoryTabs = CATEGORIES.map(cat => ({
        id: cat,
        label: t(CATEGORY_KEYS[cat] || 'cat_all') // Fallback to cat_all if key missing, or just display cat?
        // Better: t(CATEGORY_KEYS[cat]) but need to ensure key exists.
        // "베스트" is tricky. Let's map it to "cat_best" and ensure I add that key.
    }));

    // Filter logic: '전체상품' or '베스트' shows all products (or custom logic for Best)
    const filteredProducts = activeCategory === "전체상품" || activeCategory === "베스트"
        ? products
        : products.filter(p => p.category === activeCategory);

    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const locale = useLocale();

    return (
        <section className={styles.section} id="products">
            <h2 className={styles.heading}>{t('heading')}</h2>

            <CategoryTabs
                categories={categoryTabs}
                activeCategory={activeCategory}
                onSelect={(newId) => {
                    setActiveCategory(newId);
                    setCurrentPage(1);
                }}
            />

            <motion.div
                layout
                className={styles.scrollContainer}
            >
                <AnimatePresence mode="popLayout">
                    {paginatedProducts.map((product) => (
                        <motion.div
                            layout
                            key={product.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.3 }}
                            className={styles.card}
                        >
                            <Link href={`/${locale}/products/${product.id}`} className={styles.cardLink}>
                                <div className={styles.imageArea} style={{ backgroundColor: '#f0f0f0' }}>
                                    {product.imageUrl && (
                                        <img
                                            src={getImageUrl(product.imageUrl)}
                                            alt={product.name}
                                            className={styles.productImage}
                                        />
                                    )}
                                    <span className={styles.tag}>
                                        {product.category && CATEGORY_KEYS[product.category] ? t(CATEGORY_KEYS[product.category]) : product.category}
                                    </span>
                                    <button
                                        onClick={(e) => product.id && toggleWishlist(e, product.id)}
                                        className={styles.wishlistBtn}
                                        style={{
                                            position: 'absolute',
                                            top: '10px',
                                            right: '10px',
                                            background: 'rgba(255,255,255,0.8)',
                                            borderRadius: '50%',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            border: 'none',
                                            zIndex: 10,
                                            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                                        }}
                                    >
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill={product.id && wishlistIds.includes(product.id) ? "#ff4d4f" : "none"}
                                            stroke={product.id && wishlistIds.includes(product.id) ? "#ff4d4f" : "#666"}
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                                        </svg>
                                    </button>
                                </div>
                                <div className={styles.details}>
                                    <h3 className={styles.productName}>{product.name}</h3>
                                    <p className={styles.productDesc}>{product.description}</p>
                                    <div className={styles.price}>
                                        {formatPrice(product.price, locale)}
                                    </div>
                                    <div className={styles.buttonGroup}>
                                        <button
                                            className={styles.cartBtn}
                                            onClick={async (e) => {
                                                e.preventDefault();
                                                try {
                                                    const { authService } = await import('@/lib/auth');
                                                    if (!authService.getCurrentUser()) {
                                                        alert("Please login first");
                                                        return;
                                                    }
                                                    if (!product.id) return;
                                                    const { addToCart } = await import('@/services/cart.service');
                                                    await addToCart(product.id.toString(), 1);
                                                    if (confirm(t('add_success_cart') || "Added to cart. Go to cart?")) {
                                                        window.location.href = `/${locale}/account/cart`;
                                                    }
                                                } catch (err) {
                                                    console.error(err);
                                                    alert("Failed to add to cart");
                                                }
                                            }}
                                        >
                                            {t('add_to_cart')}
                                        </button>
                                        <button
                                            className={styles.buyBtn}
                                            onClick={async (e) => {
                                                e.preventDefault();
                                                try {
                                                    const { authService } = await import('@/lib/auth');
                                                    if (!authService.getCurrentUser()) {
                                                        alert("Please login first");
                                                        return;
                                                    }
                                                    if (!product.id) return;
                                                    const { addToCart } = await import('@/services/cart.service');
                                                    await addToCart(product.id.toString(), 1);
                                                    window.location.href = `/${locale}/account/cart`;
                                                } catch (err) {
                                                    console.error(err);
                                                    alert("Failed to process");
                                                }
                                            }}
                                        >
                                            {t('buy_now')}
                                        </button>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </motion.div>

            {totalPages > 1 && (
                <div className={styles.pagination}>
                    <button
                        className={styles.arrowBtn}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                        disabled={currentPage === 1}
                    >
                        &lt;
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <button
                            key={page}
                            className={`${styles.pageBtn} ${currentPage === page ? styles.active : ''}`}
                            onClick={() => setCurrentPage(page)}
                        >
                            {page}
                        </button>
                    ))}
                    <button
                        className={styles.arrowBtn}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        disabled={currentPage === totalPages}
                    >
                        &gt;
                    </button>
                </div>
            )}
        </section>
    );
}
