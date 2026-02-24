"use client";

import React, { useEffect, useState } from "react";
import ProductList from "@/app/components/admin/ProductList";
import ProductForm from "@/app/components/admin/ProductForm";
import { Product } from "@/types/product";
import { getProducts, createProduct, updateProduct, deleteProduct } from "@/services/product.service";
import { authService } from "@/lib/auth";
import { useRouter, notFound } from "next/navigation";
import styles from "@/app/components/admin/AdminStyles.module.css";
import { useTranslations } from "next-intl";

export default function AdminProductsPage() {
    const t = useTranslations("Admin");
    const [products, setProducts] = useState<Product[]>([]);
    const [isEditing, setIsEditing] = useState(false);
    const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const [isAdmin, setIsAdmin] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const data = await getProducts();
            setProducts(data);
        } catch (err) {
            setError(t('error_load'));
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const user = authService.getCurrentUser();
        if (user && user.roles.includes("ROLE_ADMIN")) {
            setIsAdmin(true);
            loadProducts();
        } else {
            setIsAdmin(false);
        }
        setIsChecking(false);
    }, []);

    if (!isChecking && !isAdmin) {
        notFound();
        return null;
    }

    if (isChecking) {
        return <p className={styles.loading}>{t('permission_check')}</p>;
    }

    const handleAddClick = () => {
        setCurrentProduct(null);
        setIsEditing(true);
        setError("");
    };

    const handleEditClick = (product: Product) => {
        setCurrentProduct(product);
        setIsEditing(true);
        setError("");
    };

    const handleDeleteClick = async (id: number) => {
        if (!confirm(t('confirm_delete'))) return;

        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) {
            alert(t('error_login'));
            return;
        }

        try {
            await deleteProduct(id, user.accessToken);
            alert(t('product_deleted'));
            loadProducts();
        } catch (err) {
            alert(t('error_delete'));
            console.error(err);
        }
    };

    const handleSubmit = async (formData: FormData) => {
        const user = authService.getCurrentUser();
        if (!user || !user.accessToken) {
            setError(t('error_login'));
            return;
        }

        try {
            if (currentProduct && currentProduct.id) {
                await updateProduct(currentProduct.id, formData, user.accessToken);
            } else {
                await createProduct(formData, user.accessToken);
            }
            setIsEditing(false);
            loadProducts();
        } catch (err) {
            setError(t('error_save'));
            console.error(err);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>{t('title')}</h1>
                {!isEditing && (
                    <button onClick={handleAddClick} className={styles.addButton}>
                        {t('add_product')}
                    </button>
                )}
            </div>

            {error && (
                <div className={styles.error}>
                    {error}
                </div>
            )}

            {isEditing ? (
                <div className={styles.card}>
                    <ProductForm
                        initialProduct={currentProduct || undefined}
                        onSubmit={handleSubmit}
                        onCancel={() => setIsEditing(false)}
                    />
                </div>
            ) : (
                <>
                    {loading ? <p className={styles.loading}>{t('loading')}</p> : (
                        <div className={styles.card} style={{ padding: 0, overflow: 'hidden' }}>
                            <ProductList
                                products={products}
                                onEdit={handleEditClick}
                                onDelete={handleDeleteClick}
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
