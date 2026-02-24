export interface Product {
    id?: number;
    name: string;
    price: number;
    description: string;
    imageUrl?: string;
    detailImageUrls?: string[];
    category?: string;
    stockQuantity?: number;
    keyFeatures?: string[];
    techSpecs?: Record<string, string>;
}
