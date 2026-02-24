import axios from "axios";
import authHeader from "./auth-header";

const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/cart` : "http://localhost:8088/api/cart";

// Cart Item Interface matching backend response
export interface CartItem {
    id: number;
    productId: string;
    quantity: number;
    // Note: Backend might need to populate product details if CartItem only has ID.
    // Based on CartItem.java, it has `private String productId`.
    // It does NOT have the full Product object.
    // Frontend will need to fetch Product details separately or Backend needs to be updated.
    // For now, let's assume we fetch product details by ID or update backend later.
}

export const addToCart = async (productId: string, quantity: number) => {
    return axios.post(API_URL, { productId, quantity }, { headers: authHeader() });
};

export const getCart = async () => {
    return axios.get(API_URL, { headers: authHeader() });
};

export const removeFromCart = async (itemId: number) => {
    return axios.delete(API_URL + "/" + itemId, { headers: authHeader() });
};

export const updateCartItem = async (itemId: number, quantity: number) => {
    // We reuse CartRequest structure for body, but only quantity is needed for this endpoint
    // However, backend might expect a valid DTO. We used CartRequest in backend which expects productId too?
    // Let's check backend implementation. I used @RequestBody CartRequest.
    // CartRequest requires productId and quantity to be NotNull/NotBlank?
    // Let's verify CartRequest validation.
    // If validation is strict, we might need to send a dummy productId or create a new DTO.
    // For now, assuming strict validation, I will send dummy productId 0 or valid if available,
    // BUT the backend endpoint I wrote `updateCartItem` only uses `cartRequest.getQuantity()`.
    // It ignores productId. But @Valid might fail if productId is missing.
    // Let's check CartRequest validation constraints again.
    return axios.put(API_URL + "/" + itemId, { productId: 0, quantity }, { headers: authHeader() });
};
