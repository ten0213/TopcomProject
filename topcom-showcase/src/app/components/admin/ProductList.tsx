import React from 'react';
import { Product } from '@/types/product';
import styles from './AdminStyles.module.css';
import { useTranslations, useLocale } from 'next-intl';
import { formatPrice, getImageUrl } from '@/lib/utils';

interface ProductListProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (id: number) => void;
}

const ProductList: React.FC<ProductListProps> = ({ products, onEdit, onDelete }) => {
    const t = useTranslations('Admin');
    const locale = useLocale();

    return (
        <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>{t('table_image')}</th>
                        <th>{t('table_name')}</th>
                        <th>{t('table_category')}</th>
                        <th>{t('table_desc')}</th>
                        <th>{t('table_price')}</th>
                        <th>{t('table_actions')}</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product.id}>
                            <td>
                                {product.imageUrl && (
                                    <img
                                        src={getImageUrl(product.imageUrl)}
                                        alt={product.name}
                                        className={styles.productImage}
                                    />
                                )}
                            </td>
                            <td style={{ fontWeight: 'bold' }}>{product.name}</td>
                            <td>{product.category || '-'}</td>
                            <td style={{ color: '#666', maxWidth: '300px' }}>{product.description}</td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                                {formatPrice(product.price, locale)}
                            </td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                                <button
                                    onClick={() => onEdit(product)}
                                    className={styles.editBtn}
                                >
                                    {t('edit')}
                                </button>
                                <button
                                    onClick={() => product.id && onDelete(product.id)}
                                    className={styles.deleteBtn}
                                >
                                    {t('delete')}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ProductList;
