
export interface AdminOrder {
    id: number;
    merchantUid: string;
    amount: number;
    status: string;
    createdAt: string;
    productName: string;
}

export interface AdminCartItem {
    id: number;
    productName: string;
    quantity: number;
    price: number;
    imageUrl: string;
}

export interface AdminComment {
    id: number;
    content: string;
    username: string; // author
    userId: number;
    productId: number;
    productName: string;
    rating: number | null;
    createdAt: string;
    deleted: boolean;
}

export interface UserDetails extends User {
    passwordHash: string;
    plainPassword?: string; // Optional, only for dev/new users
    orders: AdminOrder[];
    cartItems: AdminCartItem[];
    comments: AdminComment[];
}

export interface User {
    id: number;
    username: string;
    email: string;
    roles: string[];
    enabled: boolean;
    approved: boolean; // Add approved status
    banned: boolean; // Add banned status
    deleted: boolean;
    verificationCodeExpiresAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/admin` : 'http://localhost:8088/api/admin';

export const getUsers = async (token: string): Promise<User[]> => {
    const response = await fetch(`${API_URL}/users`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!response.ok) {
        throw new Error('Failed to fetch users');
    }
    return response.json();
};

export const getDashboardStats = async (token: string): Promise<unknown> => {
    const response = await fetch(`${API_URL}/dashboard`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!response.ok) throw new Error('Failed to fetch dashboard stats');
    return response.json();
};

export const approveUser = async (userId: number, token: string): Promise<void> => {
    const response = await fetch(`${API_URL}/users/${userId}/approve`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Failed to approve user');
    }
};

export const banUser = async (userId: number, token: string) => {
    const response = await fetch(`${API_URL}/users/${userId}/ban`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to ban/unban user");
    }
};

export const withdrawUser = async (userId: number, token: string) => {
    const response = await fetch(`${API_URL}/users/${userId}/withdraw`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to withdraw user");
    }
};

export const getUserDetails = async (userId: number, token: string): Promise<UserDetails> => {
    const response = await fetch(`${API_URL}/users/${userId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to fetch user details");
    }
    return response.json();
};
