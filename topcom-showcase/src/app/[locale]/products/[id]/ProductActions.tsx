"use client";

import { useState } from "react";

import styles from "./ProductDetail.module.css";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

interface ProductActionsProps {
    productId: number;
    locale: string;
    stockQuantity?: number;
}

export default function ProductActions({ productId, locale, stockQuantity }: ProductActionsProps) {
    const t = useTranslations('Products');
    const router = useRouter();

    const isOutOfStock = stockQuantity != null && stockQuantity <= 0;

    const [quantity, setQuantity] = useState(1);

    const handleAddToCart = async (redirect: boolean) => {
        try {
            const { authService } = await import('@/lib/auth');
            if (!authService.getCurrentUser()) {
                alert("Please login first");
                return;
            }
            const { addToCart } = await import('@/services/cart.service');
            // Ensure productId is number if service expects number, or string if service expects string.
            // cart.service.ts actually defines addToCart(productId: string, ...). So we must convert.
            await addToCart(productId.toString(), quantity);

            if (redirect) {
                router.push(`/${locale}/account/cart`);
            } else {
                if (confirm(t('add_success_cart') || "Added to cart. Go to cart?")) {
                    router.push(`/${locale}/account/cart`);
                }
            }
        } catch (err) {
            console.error(err);
            alert("Failed to add to cart");
        }
    };

    const increaseQuantity = () => {
        if (stockQuantity != null && quantity >= stockQuantity) return;
        setQuantity(prev => prev + 1);
    };
    const decreaseQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

    return (
        <div className={styles.actionsWrapper}>
            {isOutOfStock && (
                <div className={styles.soldOutBadge}>SOLD OUT</div>
            )}
            <div className={styles.quantityControl}>
                <span className={styles.quantityLabel}>{t('quantity') || 'Quantity'}</span>
                <div className={styles.quantityInput}>
                    <button onClick={decreaseQuantity} disabled={quantity <= 1 || isOutOfStock} className={styles.qtyBtn}>-</button>
                    <span className={styles.qtyValue}>{isOutOfStock ? 0 : quantity}</span>
                    <button onClick={increaseQuantity} disabled={isOutOfStock || (stockQuantity != null && quantity >= stockQuantity)} className={styles.qtyBtn}>+</button>
                </div>
            </div>
            <div className={styles.actions}>
                <button
                    className={`${styles.cartButton} ${isOutOfStock ? styles.disabledButton : ''}`}
                    onClick={() => handleAddToCart(false)}
                    disabled={isOutOfStock}
                >
                    {t('add_to_cart')}
                </button>
                <button
                    className={`${styles.buyButton} ${isOutOfStock ? styles.disabledButton : ''}`}
                    onClick={() => handleAddToCart(true)}
                    disabled={isOutOfStock}
                >
                    {t('buy_now')}
                </button>
            </div>
        </div>
    );
}
