import axios from "axios";
import { authService } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/orders` : "http://localhost:8088/api/orders";

export interface OrderItem {
    id: number;
    productName: string;
    quantity: number;
    price: number;
}

export interface Order {
    id: number;
    status: string; // 'READY', 'PAID', 'CANCELLED'
    totalPrice: number;
    merchantUid: string;
    createdAt: string;
    items: OrderItem[];
}

export const getMyOrders = async () => {
    const headers = authService.getAuthHeader();
    console.log("getMyOrders headers:", headers);
    return axios.get<Order[]>(API_URL + "/my", { headers });
};
