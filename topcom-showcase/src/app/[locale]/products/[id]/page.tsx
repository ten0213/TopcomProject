import styles from "./ProductDetail.module.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/services/product.service";
import { Product } from "@/types/product";
import ProductActions from "./ProductActions";
import CommentSection from '@/app/components/comments/CommentSection';
import ProductDetailImages from './ProductDetailImages';
import ProductTabNavigation from './ProductTabNavigation';
import { getImageUrl } from "@/lib/utils";
import { getTranslations } from 'next-intl/server';

export default async function ProductDetail({
    params
}: {
    params: Promise<{ id: string, locale: string }>
}) {
    const { id, locale } = await params;
    const t = await getTranslations('ProductDetail');

    let product: Product | null = null;

    try {
        product = await getProduct(Number(id));
    } catch (e) {
        console.error(e);
        notFound();
    }

    if (!product) {
        notFound();
    }

    const features = product.keyFeatures || [];
    const specs = product.techSpecs || {};

    const hasFeatures = features.length > 0;
    const hasSpecs = Object.keys(specs).length > 0;

    const formatPrice = (price: number) => {
        const formatted = price.toLocaleString();
        return t('currency', { price: formatted });
    };

    const getStockText = () => {
        if (product!.stockQuantity == null) return null;
        if (product!.stockQuantity <= 0) return t('out_of_stock');
        if (product!.stockQuantity <= 5) return t('stock_low', { count: product!.stockQuantity });
        return t('stock_remaining', { count: product!.stockQuantity });
    };

    return (
        <main className={styles.container}>
            <div className={styles.breadcrumb}>
                <Link href={`/${locale}`}>Home</Link>
                <span> / </span>
                <span>{product.category || 'Product'}</span>
                <span> / </span>
                <span>{product.name}</span>
            </div>

            <div className={styles.grid}>
                <div className={styles.imageSection} style={{ backgroundColor: '#f0f0f0' }}>
                    {product.imageUrl ? (
                        <img
                            src={getImageUrl(product.imageUrl)}
                            alt={product.name}
                            className={styles.actualImage}
                        />
                    ) : (
                        <div className={styles.productImage}>{product.category || 'Product'}</div>
                    )}
                </div>

                <div className={styles.infoSection}>
                    <div className={styles.categoryTag}>{product.category || 'Category'}</div>
                    <h1 className={styles.title}>{product.name}</h1>
                    <div className={styles.price}>
                        {formatPrice(product.price)}
                    </div>
                    {product.stockQuantity != null && (
                        <div className={`${styles.stockInfo} ${product.stockQuantity <= 5 ? styles.stockLow : ''}`}>
                            {getStockText()}
                        </div>
                    )}
                    <p className={styles.description}>{product.description}</p>

                    <ProductActions productId={product.id || 0} locale={locale} stockQuantity={product.stockQuantity} />
                </div>
            </div>

            {/* Sticky Tab Navigation */}
            <ProductTabNavigation />

            {/* Section: Product Info */}
            <section id="section-product-info">
                <ProductDetailImages
                    detailImageUrls={product.detailImageUrls}
                />
            </section>

            {/* Section: Reviews */}
            <section id="section-reviews">
                <CommentSection productId={product.id || 0} />
            </section>

            {/* Section: Specs */}
            <section id="section-specs" className={styles.detailsGrid}>
                {hasFeatures ? (
                    <div>
                        <h2 className={styles.sectionTitle}>Key Features</h2>
                        <ul className={styles.featureList}>
                            {features.map((feature, index) => (
                                <li key={index}>{feature}</li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <div>
                        <h2 className={styles.sectionTitle}>Key Features</h2>
                        <p className={styles.emptyText}>{t('empty_features')}</p>
                    </div>
                )}

                {hasSpecs ? (
                    <div>
                        <h2 className={styles.sectionTitle}>Tech Specs</h2>
                        <table className={styles.specTable}>
                            <tbody>
                                {Object.entries(specs).map(([key, value]) => (
                                    <tr key={key}>
                                        <th>{key}</th>
                                        <td>{value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div>
                        <h2 className={styles.sectionTitle}>Tech Specs</h2>
                        <p className={styles.emptyText}>{t('empty_specs')}</p>
                    </div>
                )}
            </section>
        </main>
    );
}
