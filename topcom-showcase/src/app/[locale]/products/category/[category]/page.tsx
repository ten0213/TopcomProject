import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProducts } from '@/services/product.service';
import { Product } from '@/types/product';
import styles from './CategoryList.module.css';
import { formatPrice, getImageUrl } from '@/lib/utils';

export default async function CategoryPage({
    params
}: {
    params: Promise<{ category: string; locale: string }>
}) {
    const { category, locale } = await params;
    const decodedCategory = decodeURIComponent(category);

    let products: Product[] = [];
    try {
        const allProducts = await getProducts();
        products = allProducts.filter(p =>
            p.category === decodedCategory ||
            p.category?.toLowerCase() === decodedCategory.toLowerCase()
        );
    } catch (e) {
        console.error("Failed to fetch products", e);
    }

    return (
        <main className={styles.container}>
            <div className={styles.header}>
                <Link href={`/${locale}`} className={styles.backLink}>
                    ← Home
                </Link>
                <h1 className={styles.title}>{decodedCategory}</h1>
                <p className={styles.count}>{products.length} products</p>
            </div>

            <div className={styles.grid}>
                {products.map((product) => (
                    <Link
                        key={product.id}
                        href={`/${locale}/products/${product.id}`}
                        className={styles.card}
                    >
                        <div
                            className={styles.imageBox}
                            style={{ backgroundColor: '#f0f0f0' }}
                        >
                            {product.imageUrl ? (
                                <img
                                    src={getImageUrl(product.imageUrl)}
                                    alt={product.name}
                                    className={styles.productImage}
                                />
                            ) : (
                                <span className={styles.placeholder}>{product.category}</span>
                            )}
                        </div>
                        <div className={styles.info}>
                            <h3 className={styles.productName}>{product.name}</h3>
                            <p className={styles.price}>
                                {formatPrice(product.price, locale)}
                            </p>
                            <p className={styles.description}>{product.description}</p>
                        </div>
                    </Link>
                ))}
            </div>

            {products.length === 0 && (
                <div className={styles.empty}>
                    <p>No products found in this category.</p>
                </div>
            )}
        </main>
    );
}
