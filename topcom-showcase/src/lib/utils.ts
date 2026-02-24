
/**
 * Formats a price value (number or string) into a comma-separated string with currency unit.
 * Example: 1000 -> "1,000원" (ko) or "₩1,000" (en)
 */
export const formatPrice = (price: string | number | undefined | null, locale?: string): string => {
    if (price === undefined || price === null) return '';

    const str = price.toString();

    // Extract numeric part
    const numericStr = str.replace(/[^0-9]/g, '');
    const numericValue = parseInt(numericStr, 10);

    if (isNaN(numericValue)) return str;

    const formatted = numericValue.toLocaleString();

    // Determine unit based on locale
    if (locale === 'en') {
        return `₩${formatted}`;
    }

    if (str.toLowerCase().includes('won')) {
        return `${formatted}Won`;
    }

    return `${formatted}원`;
};

export const getImageUrl = (path: string | null | undefined): string => {
    if (!path) return '/images/no-image.png'; // Make sure no-image.png exists in public/images
    if (path.startsWith('http')) return path;
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8088';
    // ensure path starts with /uploads if it doesn't? Or assume stored path is 'uploads/filename'?
    // The backend serves /uploads/** mapped to file:uploads/
    // If DB saves 'uploads/abc.jpg', we need http://host:8088/uploads/abc.jpg.
    // If DB saves 'abc.jpg', we need http://host:8088/uploads/abc.jpg.
    // Let's assume path might be 'uploads/...' or just filename.

    // Simple check: if path contains 'uploads/', use it, otherwise prepend.
    if (path.startsWith('/')) {
        return `${API_BASE_URL}${path}`;
    }
    return `${API_BASE_URL}/${path}`;
};
