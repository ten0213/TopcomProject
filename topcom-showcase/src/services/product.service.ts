import { Product } from '../types/product';

const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/products` : 'http://localhost:8088/api/products';

export const getProducts = async (): Promise<Product[]> => {
    const response = await fetch(API_URL, { cache: 'no-store' });
    if (!response.ok) {
        throw new Error('Failed to fetch products');
    }
    return response.json();
};

export const getProduct = async (id: number): Promise<Product> => {
    const response = await fetch(`${API_URL}/${id}`, { cache: 'no-store' });
    if (!response.ok) {
        throw new Error('Failed to fetch product');
    }
    return response.json();
};

export const createProduct = async (product: FormData, token: string): Promise<Product> => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: product // FormData automatically sets Content-Type to multipart/form-data
    });
    if (!response.ok) {
        throw new Error('Failed to create product');
    }
    return response.json();
};

export const updateProduct = async (id: number, product: FormData, token: string): Promise<Product> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: product
    });
    if (!response.ok) {
        throw new Error('Failed to update product');
    }
    return response.json();
};

export const deleteProduct = async (id: number, token: string): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!response.ok) {
        throw new Error('Failed to delete product');
    }
};
