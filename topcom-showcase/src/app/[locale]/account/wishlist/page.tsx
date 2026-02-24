'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { Product } from '@/types/product';
import { getWishlist, removeFromWishlist } from '@/services/wishlist.service';
import { authService } from '@/lib/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { formatPrice, getImageUrl } from '@/lib/utils';

export default function WishlistPage() {
    const t = useTranslations('Wishlist');
    const tCommon = useTranslations('Products'); // Reuse product translations for buttons
    const locale = useLocale();
    const [wishlist, setWishlist] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadWishlist();
    }, []);

    const loadWishlist = async () => {
        try {
            const data = await getWishlist();
            setWishlist(data);
        } catch (error) {
            console.error("Failed to load wishlist", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = async (productId: number) => {
        if (!confirm(t('remove_confirm'))) return;
        try {
            await removeFromWishlist(productId);
            setWishlist(prev => prev.filter(p => p.id !== productId));
            alert(t('remove_success'));
        } catch (error) {
            console.error("Failed to remove", error);
        }
    };

    const addToCart = async (product: Product) => {
        try {
            const { addToCart } = await import('@/services/cart.service');
            if (product.id) {
                await addToCart(product.id.toString(), 1);
                if (confirm(tCommon('add_success_cart') || "Added to cart. Go to cart?")) {
                    window.location.href = `/${locale}/account/cart`;
                }
            }
        } catch (error) {
            console.error(error);
            alert("Failed to add to cart");
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading...</div>;
    }

    return (
        <div className="container mx-auto px-6 py-24 max-w-[1000px] font-sans">
            <h1 className="text-[2.5rem] font-bold mb-12 text-center">{t('title')}</h1>
            {/* <p className="text-gray-600 mb-8 text-center">{t('subtitle')}</p> */}

            {wishlist.length === 0 ? (
                <div className="text-center py-[80px] px-6 bg-[#f9f9fb] rounded-[24px]">
                    <div className="text-[5rem] mb-6">❤️</div>
                    <h2 className="text-[1.5rem] font-bold mb-3">{t('empty_title')}</h2>
                    <p className="text-gray-500 mb-6">{t('empty_desc')}</p>
                    <Link
                        href={`/${locale}`}
                        className="inline-block px-8 py-3.5 text-white no-underline rounded-[25px] font-semibold transition-transform hover:scale-105 bg-gradient-to-br from-[#667eea] to-[#764ba2]"
                    >
                        {t('browse_products')}
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    <AnimatePresence>
                        {wishlist.map((product) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow relative"
                            >
                                <button
                                    onClick={() => product.id && handleRemove(product.id)}
                                    className="absolute top-3 right-3 z-10 p-2 bg-white/80 rounded-full hover:bg-red-50 text-red-500 transition-colors"
                                    title={t('remove_tooltip')}
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor">
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                                    </svg>
                                </button>

                                <Link href={`/${locale}/products/${product.id}`} className="block">
                                    <div className="aspect-square bg-gray-100 relative">
                                        {product.imageUrl && (
                                            <img
                                                src={getImageUrl(product.imageUrl)}
                                                alt={product.name}
                                                className="w-full h-full object-contain p-4"
                                            />
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-medium text-gray-900 mb-1 truncate">{product.name}</h3>
                                        <div className="text-lg font-bold text-gray-900 mb-3">
                                            {formatPrice(product.price, locale)}
                                        </div>
                                    </div>
                                </Link>

                                <div className="px-4 pb-4">
                                    <button
                                        onClick={() => addToCart(product)}
                                        className="w-full py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                                    >
                                        {tCommon('add_to_cart')}
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
