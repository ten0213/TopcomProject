const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/comments` : "http://localhost:8088/api/comments";

export interface CommentDto {
    id: number;
    content: string;
    authorName: string;
    authorId: number;
    productId: number;
    productName: string;
    rating: number | null;
    createdAt: string; // ISO string
    deleted: boolean;
    children: CommentDto[];
}

export const getComments = async (productId: number): Promise<CommentDto[]> => {
    const response = await fetch(`${API_URL}/product/${productId}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch comments: ${response.status} ${response.statusText}`);
    }
    return response.json();
};

export const getAllComments = async (token: string): Promise<CommentDto[]> => {
    const response = await fetch(`${API_URL}/all`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch all comments: ${response.status} ${response.statusText}`);
    }
    return response.json();
};

export const addComment = async (productId: number, content: string, rating: number, token: string): Promise<CommentDto> => {
    const response = await fetch(`${API_URL}/product/${productId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ content, rating })
    });

    if (!response.ok) {
        throw new Error("Failed to add comment");
    }
    return response.json();
};

export const replyComment = async (commentId: number, content: string, token: string): Promise<CommentDto> => {
    const response = await fetch(`${API_URL}/${commentId}/reply`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ content })
    });

    if (!response.ok) {
        throw new Error("Failed to reply comment");
    }
    return response.json();
};

export const deleteComment = async (commentId: number, token: string): Promise<void> => {
    const response = await fetch(`${API_URL}/${commentId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Failed to delete comment");
    }
};
