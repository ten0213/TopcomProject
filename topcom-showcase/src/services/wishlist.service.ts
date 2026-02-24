import axios from 'axios';
import { authService } from '@/lib/auth';
import { Product } from '@/types/product';

const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/wishlist` : 'http://localhost:8088/api/wishlist';

export const getWishlist = async (): Promise<Product[]> => {
    const response = await axios.get(API_URL, {
        headers: await authService.getAuthHeader()
    });
    return response.data;
};

export const addToWishlist = async (productId: string | number): Promise<string> => {
    const response = await axios.post(`${API_URL}/${productId}`, {}, {
        headers: await authService.getAuthHeader()
    });
    return response.data;
};

export const removeFromWishlist = async (productId: string | number): Promise<string> => {
    const response = await axios.delete(`${API_URL}/${productId}`, {
        headers: await authService.getAuthHeader()
    });
    return response.data;
};

export const getWishlistIds = async (): Promise<number[]> => {
    const response = await axios.get(`${API_URL}/check`, {
        headers: await authService.getAuthHeader()
    });
    return response.data;
};
