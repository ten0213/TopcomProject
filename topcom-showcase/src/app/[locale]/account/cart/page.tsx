"use client";

import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Cart.module.css';
import { PaymentService } from '@/services/payment.service';
import { formatPrice, getImageUrl } from '@/lib/utils';

export default function CartPage() {
    const t = useTranslations('Account');
    const locale = useLocale();
    const router = useRouter();

    const [cartItems, setCartItems] = useState<any[]>([]); // Need refined type
    const [loading, setLoading] = useState(true);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);

    useEffect(() => {
        loadCart();
        // Initialize PortOne (Test ID)
        PaymentService.init('imp19424728');
    }, []);

    const loadCart = async () => {
        try {
            const { getCart } = await import('@/services/cart.service');
            const response = await getCart();
            setCartItems(response.data);
        } catch (error: any) {
            if (error.response && error.response.status === 401) {
                const { authService } = await import('@/lib/auth');
                authService.logout();
                return;
            }
            console.error("Failed to load cart", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (itemId: number) => {
        if (!confirm(t('confirm_remove') || "Remove item?")) return;
        try {
            const { removeFromCart } = await import('@/services/cart.service');
            await removeFromCart(itemId);
            loadCart(); // Reload
        } catch (error) {
            console.error("Failed to remove item", error);
        }
    };

    const handleUpdateQuantity = async (itemId: number, newQuantity: number) => {
        if (newQuantity < 1) return;
        try {
            const { updateCartItem } = await import('@/services/cart.service');
            await updateCartItem(itemId, newQuantity);
            loadCart();
        } catch (error) {
            console.error("Failed to update quantity", error);
            alert("Failed to update quantity");
        }
    };

    // Calculate total
    const total = cartItems.reduce((sum, item) => {
        // item.product.price might be string "44,900원" or number. Need to parse.
        const priceStr = item.product?.price ? item.product.price.toString().replace(/[^0-9]/g, '') : '0';
        return sum + (parseInt(priceStr) * item.quantity);
    }, 0);

    const handlePayment = async () => {
        if (isProcessingPayment) return;
        setIsProcessingPayment(true);

        const today = new Date();
        const merchant_uid = `ORD-${today.getHours()}${today.getMinutes()}${today.getSeconds()}-${Math.floor(Math.random() * 1000)}`;

        try {
            const response = await PaymentService.requestPayment({
                pg: 'html5_inicis', // KG Inicis (supports Naver Pay, Credit Card, etc in Test Mode)
                pay_method: 'card',
                merchant_uid: merchant_uid,
                name: `TopCom Order (${cartItems.length} items)`,
                amount: total,
                buyer_email: 'test@portone.io',
                buyer_name: 'Test User',
                buyer_tel: '010-1234-5678',
                buyer_addr: 'Gangnam-gu, Seoul',
                buyer_postcode: '123-456'
            });

            if (response.success) {
                await PaymentService.verifyPayment(response);
                alert(t('payment_success') || "Payment Successful!");
                setCartItems([]);
                router.push(`/${locale}/account/orders`);
            } else {
                alert(`Payment failed: ${response.error_msg}`);
            }
        } catch (error: any) {
            console.error("Payment Error:", error);
            alert(`Payment Error: ${error.message}`);
        } finally {
            setIsProcessingPayment(false);
        }
    };

    if (loading) return <div className={styles.loading}>{t('loading') || "Loading..."}</div>;

    if (cartItems.length === 0) {
        return (
            <main className={styles.container}>
                <h1 className={styles.title}>{t('cart_title')}</h1>
                <section className={styles.emptyState}>
                    <div className={styles.emptyIcon}>🛒</div>
                    <h2>{t('empty_cart_title')}</h2>
                    <p>{t('empty_cart_desc')}</p>
                    <Link href={`/${locale}`} className={styles.shopButton}>{t('browse_products')}</Link>
                </section>
            </main>
        );
    }

    return (
        <main className={styles.container}>
            <h1 className={styles.title}>{t('cart_title')}</h1>

            <div className={styles.cartGrid}>
                <div className={styles.cartList}>
                    {cartItems.map((item) => (
                        <div key={item.id} className={styles.cartItem}>
                            <div className={styles.itemImage} style={{ backgroundColor: '#eee' }}>
                                {item.product?.imageUrl && <img src={getImageUrl(item.product.imageUrl)} alt={item.product.name} />}
                            </div>
                            <div className={styles.itemInfo}>
                                <h3>{item.product?.name}</h3>
                                <p className={styles.itemPrice}>{formatPrice(item.product?.price, locale)}</p>
                                <div className={styles.itemMeta}>
                                    <div className={styles.quantityControls}>
                                        <span className={styles.quantityLabel}>{t('quantity')}:</span>
                                        <button
                                            className={styles.quantityBtn}
                                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                            disabled={item.quantity <= 1}
                                        >
                                            -
                                        </button>
                                        <span className={styles.quantityValue}>{item.quantity}</span>
                                        <button
                                            className={styles.quantityBtn}
                                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => handleRemove(item.id)} className={styles.removeBtn}>
                                ✕
                            </button>
                        </div>
                    ))}
                </div>

                <div className={styles.cartSummary}>
                    <h2>{t('summary_title') || "Order Summary"}</h2>
                    <div className={styles.summaryRow}>
                        <span>Total</span>
                        <span className={styles.totalPrice}>{formatPrice(total, locale)}</span>
                    </div>

                    {/* Payment Buttons */}
                    <button
                        onClick={handlePayment}
                        className={styles.checkoutBtn}
                        style={{ marginBottom: '10px', backgroundColor: '#03C75A' }}
                        disabled={isProcessingPayment}
                    >
                        {isProcessingPayment ? t('processing') : t('npay_button')}
                    </button>
                    <button className={styles.checkoutBtn}>{t('checkout') || "Checkout"}</button>
                </div>
            </div>
        </main>
    );
}
