'use client';

import React, { FC, useState, useEffect } from 'react';
import axios from 'axios';
import { Product } from '@/types/product';
import styles from './ProductForm.module.css';
import { getImageUrl } from '@/lib/utils';
import { useTranslations } from 'next-intl';

interface ProductFormProps {
    initialProduct?: Product;
    onSubmit: (formData: FormData) => Promise<void>;
    onCancel: () => void;
}

const CATEGORIES = [
    { id: 2, name: 'ipTIME', translationKey: 'cat_iptime' },
    { id: 3, name: 'NAS', translationKey: 'cat_nas' },
    { id: 4, name: '모니터', translationKey: 'cat_monitors' },
    { id: 5, name: '게이밍 모니터', translationKey: 'cat_gaming_monitors' },
    { id: 6, name: '브라켓', translationKey: 'cat_brackets' },
    { id: 7, name: 'HDD', translationKey: 'cat_hdd' },
    { id: 8, name: 'SSD', translationKey: 'cat_ssd' },
    { id: 9, name: '외장하드', translationKey: 'cat_external_hdd' },
    { id: 10, name: '프린터', translationKey: 'cat_printers' },
];

const ProductForm: FC<ProductFormProps> = ({ initialProduct, onSubmit, onCancel }) => {
    const t = useTranslations();
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [stockQuantity, setStockQuantity] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [image, setImage] = useState<File | null>(null);
    const [detailImages, setDetailImages] = useState<File[]>([]);
    const [existingDetailImages, setExistingDetailImages] = useState<string[]>([]);
    const [keyFeatures, setKeyFeatures] = useState<string[]>([]);
    const [techSpecKeys, setTechSpecKeys] = useState<string[]>([]);
    const [techSpecValues, setTechSpecValues] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (initialProduct) {
            setName(initialProduct.name);
            setPrice(initialProduct.price.toString());
            const stock = (initialProduct as any).stockQuantity;
            setStockQuantity(stock ? stock.toString() : '0');

            if (typeof initialProduct.category === 'string') {
                const matched = CATEGORIES.find(c => c.name === initialProduct.category);
                setCategory(matched || CATEGORIES[0]);
            } else {
                setCategory(CATEGORIES[0]);
            }

            setExistingDetailImages(initialProduct.detailImageUrls || []);
            setImage(null);
            setDetailImages([]);

            // Initialize key features
            setKeyFeatures(initialProduct.keyFeatures || []);

            // Initialize tech specs
            if (initialProduct.techSpecs) {
                const keys = Object.keys(initialProduct.techSpecs);
                const values = Object.values(initialProduct.techSpecs);
                setTechSpecKeys(keys);
                setTechSpecValues(values);
            } else {
                setTechSpecKeys([]);
                setTechSpecValues([]);
            }
        } else {
            setName('');
            setPrice('');
            setStockQuantity('0');
            setCategory(CATEGORIES[0]);
            setImage(null);
            setDetailImages([]);
            setExistingDetailImages([]);
            setKeyFeatures([]);
            setTechSpecKeys([]);
            setTechSpecValues([]);
        }
    }, [initialProduct]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImage(e.target.files[0]);
        }
    };

    const handleDetailImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setDetailImages(prev => [...prev, ...Array.from(e.target.files!)]);
        }
    };

    // Drag and Drop handlers
    const [isDragging, setIsDragging] = useState(false);
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };
    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
            if (files.length > 0) {
                setDetailImages(prev => [...prev, ...files]);
            }
        }
    };

    const removeNewDetailImage = (index: number) => {
        setDetailImages(prev => prev.filter((_, i) => i !== index));
    };

    const removeExistingDetailImage = (index: number) => {
        setExistingDetailImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('price', price);
        // Add a default or empty description since backend expects it
        formData.append('description', 'Detailed images provided');
        formData.append('stockQuantity', stockQuantity);
        formData.append('category', category.name);

        if (image) {
            formData.append('image', image);
        }

        // Handle new detail images
        detailImages.forEach(file => {
            formData.append('detailImages', file);
        });

        // Append existing detail image URLs
        existingDetailImages.forEach((url) => {
            formData.append('detailImageUrls', url);
        });

        // Key Features
        keyFeatures.filter(f => f.trim()).forEach(feature => {
            formData.append('keyFeatures', feature.trim());
        });

        // Tech Specs as JSON
        const techSpecsObj: Record<string, string> = {};
        techSpecKeys.forEach((key, index) => {
            if (key.trim() && techSpecValues[index]?.trim()) {
                techSpecsObj[key.trim()] = techSpecValues[index].trim();
            }
        });
        if (Object.keys(techSpecsObj).length > 0) {
            formData.append('techSpecs', JSON.stringify(techSpecsObj));
        }

        try {
            await onSubmit(formData);
        } catch (error) {
            console.error(error);
            alert('Failed to save product');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            <h3 className={styles.title} style={{ fontSize: '1.5rem' }}>
                {initialProduct ? t('Admin.form_edit_title') : t('Admin.form_add_title')}
            </h3>

            <div className={styles.formGroup}>
                <label className={styles.label}>{t('Admin.form_name')}</label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={styles.input}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>{t('Admin.form_category')}</label>
                <select
                    value={category.id}
                    onChange={(e) => {
                        const selected = CATEGORIES.find(c => c.id === Number(e.target.value));
                        if (selected) setCategory(selected);
                    }}
                    className={styles.select}
                >
                    {CATEGORIES.map(c => (
                        <option key={c.id} value={c.id}>
                            {t(`Products.${c.translationKey}`)}
                        </option>
                    ))}
                </select>
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>{t('Admin.form_price')}</label>
                <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={styles.input}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>{t('Admin.form_stock')}</label>
                <input
                    type="number"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    className={styles.input}
                    required
                />
            </div>

            {/* Smart Import removed */}

            {/* Main Product Image */}
            <div className={styles.formGroup}>
                <label className={styles.label}>{t('Admin.form_image_placeholder')}</label>
                <div className={styles.imagePreviewContainer}>
                    {/* Upload area first */}
                    {!image && (
                        <div className={styles.fileInputWrapper}>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className={styles.fileInput}
                                id="imageInput"
                            />
                            <label htmlFor="imageInput" className={styles.uploadArea}>
                                <span className={styles.uploadIcon}>📷</span>
                                <span className={styles.uploadText}>
                                    {t('Admin.form_image_placeholder') || 'Click to select an image'}
                                </span>
                                <span className={styles.uploadSubText}>
                                    JPG, PNG only
                                </span>
                            </label>
                        </div>
                    )}

                    {/* Preview below the upload area */}
                    {image ? (
                        <div className={styles.previewGrid} style={{ marginTop: '20px', marginBottom: 0 }}>
                            <div className={styles.previewItem} style={{ maxWidth: '200px' }}>
                                <img
                                    src={URL.createObjectURL(image)}
                                    alt="Preview"
                                    className={styles.previewImg}
                                />
                                <button
                                    type="button"
                                    onClick={() => setImage(null)}
                                    className={styles.removeBtn}
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    ) : initialProduct?.imageUrl ? (
                        <div className={styles.previewGrid} style={{ marginTop: '20px', marginBottom: 0 }}>
                            <div className={styles.previewItem} style={{ maxWidth: '200px' }}>
                                <img
                                    src={getImageUrl(initialProduct.imageUrl)}
                                    alt="Existing"
                                    className={styles.previewImg}
                                />
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Detail Images (Description) */}
            <div className={styles.formGroup}>
                <label className={styles.label}>{t('Admin.form_detail_images')} ({t('Admin.form_detail_images_subtitle')})</label>
                <p className={styles.helperText}>
                    {t('Admin.form_detail_images_help_1')}<br />
                    {t('Admin.form_detail_images_help_2')}
                </p>

                {/* Drag & Drop Area */}
                <div
                    className={`${styles.uploadArea} ${isDragging ? styles.dragging : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleDetailImagesChange}
                        className={styles.fileInput}
                        id="detailImagesInput"
                    />
                    <label htmlFor="detailImagesInput" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                        <span className={styles.uploadIcon}>📷</span>
                        <span className={styles.uploadText}>
                            {t('Admin.form_detail_images_placeholder')}
                        </span>
                        <span className={styles.uploadSubText}>
                            {t('Admin.form_detail_images_multi')}
                        </span>
                    </label>
                </div>

                {/* Preview Grid for Detail Images */}
                {(existingDetailImages.length > 0 || detailImages.length > 0) && (
                    <div className={styles.previewGrid}>
                        {/* Existing Images */}
                        {existingDetailImages.map((url, index) => (
                            <div key={`existing-${index}`} className={styles.previewItem}>
                                <img
                                    src={getImageUrl(url)}
                                    alt={`Detail ${index}`}
                                    className={styles.previewImg}
                                />
                                <div style={{ position: 'absolute', top: 0, left: 0, background: 'rgba(52, 152, 219, 0.8)', color: 'white', fontSize: '10px', padding: '2px 6px', borderBottomRightRadius: '4px' }}>
                                    Saved
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeExistingDetailImage(index)}
                                    className={styles.removeBtn}
                                >
                                    ×
                                </button>
                            </div>
                        ))}

                        {/* New Images */}
                        {detailImages.map((file, index) => (
                            <div key={`new-${index}`} className={styles.previewItem} style={{ borderColor: '#3498db', borderWidth: '2px' }}>
                                <img
                                    src={URL.createObjectURL(file)}
                                    alt={`New Detail ${index}`}
                                    className={styles.previewImg}
                                />
                                <div style={{ position: 'absolute', top: 0, left: 0, background: 'rgba(39, 174, 96, 0.8)', color: 'white', fontSize: '10px', padding: '2px 6px', borderBottomRightRadius: '4px' }}>
                                    New
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeNewDetailImage(index)}
                                    className={styles.removeBtn}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Key Features */}
            <div className={styles.formGroup}>
                <label className={styles.label}>Key Features</label>
                <p className={styles.helperText}>
                    {t('Admin.form_key_features_help')}
                </p>
                {keyFeatures.map((feature, index) => (
                    <div key={index} className={styles.dynamicRow}>
                        <input
                            type="text"
                            value={feature}
                            onChange={(e) => {
                                const updated = [...keyFeatures];
                                updated[index] = e.target.value;
                                setKeyFeatures(updated);
                            }}
                            className={styles.input}
                            placeholder={`Feature ${index + 1}`}
                        />
                        <button
                            type="button"
                            onClick={() => setKeyFeatures(prev => prev.filter((_, i) => i !== index))}
                            className={styles.dynamicRemoveBtn}
                        >
                            &times;
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => setKeyFeatures(prev => [...prev, ''])}
                    className={styles.dynamicAddBtn}
                >
                    + Add Feature
                </button>
            </div>

            {/* Tech Specs */}
            <div className={styles.formGroup}>
                <label className={styles.label}>Tech Specs</label>
                <p className={styles.helperText}>
                    {t('Admin.form_tech_specs_help')}
                </p>
                {techSpecKeys.map((key, index) => (
                    <div key={index} className={styles.dynamicRow}>
                        <input
                            type="text"
                            value={key}
                            onChange={(e) => {
                                const updated = [...techSpecKeys];
                                updated[index] = e.target.value;
                                setTechSpecKeys(updated);
                            }}
                            className={styles.input}
                            placeholder="Spec name"
                            style={{ flex: 1 }}
                        />
                        <input
                            type="text"
                            value={techSpecValues[index] || ''}
                            onChange={(e) => {
                                const updated = [...techSpecValues];
                                updated[index] = e.target.value;
                                setTechSpecValues(updated);
                            }}
                            className={styles.input}
                            placeholder="Spec value"
                            style={{ flex: 1 }}
                        />
                        <button
                            type="button"
                            onClick={() => {
                                setTechSpecKeys(prev => prev.filter((_, i) => i !== index));
                                setTechSpecValues(prev => prev.filter((_, i) => i !== index));
                            }}
                            className={styles.dynamicRemoveBtn}
                        >
                            &times;
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => {
                        setTechSpecKeys(prev => [...prev, '']);
                        setTechSpecValues(prev => [...prev, '']);
                    }}
                    className={styles.dynamicAddBtn}
                >
                    + Add Spec
                </button>
            </div>

            <div className={styles.buttonGroup}>
                <button
                    type="button"
                    onClick={onCancel}
                    className={styles.cancelButton}
                    disabled={isLoading}
                >
                    {t('Admin.btn_cancel')}
                </button>
                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isLoading}
                >
                    {isLoading ? t('Admin.saving') : (initialProduct ? t('Admin.btn_update') : t('Admin.btn_add'))}
                </button>
            </div>
        </form>
    );
};

export default ProductForm;
