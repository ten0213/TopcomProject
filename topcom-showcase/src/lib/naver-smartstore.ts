/**
 * Naver SmartStore URL Pattern Utility
 *
 * 네이버 스마트스토어의 URL 패턴을 다루는 유틸리티 라이브러리
 * URL 구조 분석 결과를 바탕으로 구현됨
 */

// ============================================
// Constants
// ============================================

export const NAVER_SMARTSTORE = {
    BASE_URL: 'https://smartstore.naver.com',
    IMAGE_CDN: 'https://shop-phinf.pstatic.net',
} as const;

/**
 * 이미지 품질 파라미터
 * Naver CDN에서 지원하는 이미지 크기 옵션
 */
export const IMAGE_QUALITY = {
    THUMBNAIL: 'w200',    // 200px - 썸네일
    SMALL: 'w400',        // 400px - 작은 이미지
    MEDIUM: 'w600',       // 600px - 중간 크기
    LARGE: 'w860',        // 860px - 큰 이미지
    PRODUCT_DETAIL: 'm1000_pd', // 1000px - 상품 상세용
    ORIGINAL: null,       // 원본 크기
} as const;

export type ImageQuality = typeof IMAGE_QUALITY[keyof typeof IMAGE_QUALITY];

// ============================================
// URL Builders
// ============================================

/**
 * 스토어 메인 페이지 URL 생성
 */
export function buildStoreUrl(storeId: string): string {
    return `${NAVER_SMARTSTORE.BASE_URL}/${storeId}`;
}

/**
 * 스토어 검색 결과 URL 생성
 * @param storeId - 스토어 ID (예: "topcom")
 * @param query - 검색어
 */
export function buildSearchUrl(storeId: string, query: string): string {
    const encodedQuery = encodeURIComponent(query);
    return `${NAVER_SMARTSTORE.BASE_URL}/${storeId}/search?q=${encodedQuery}`;
}

/**
 * 상품 상세 페이지 URL 생성
 * @param storeId - 스토어 ID
 * @param productId - 상품 ID (숫자)
 */
export function buildProductUrl(storeId: string, productId: string): string {
    return `${NAVER_SMARTSTORE.BASE_URL}/${storeId}/products/${productId}`;
}

// ============================================
// Image URL Transformers
// ============================================

/**
 * 이미지 URL의 품질 파라미터 변환
 * @param imageUrl - 원본 이미지 URL
 * @param quality - 원하는 품질 (IMAGE_QUALITY 상수 사용)
 * @returns 변환된 이미지 URL
 *
 * @example
 * const url = "https://shop-phinf.pstatic.net/.../image.jpg?type=w860";
 * transformImageQuality(url, IMAGE_QUALITY.THUMBNAIL);
 * // => "https://shop-phinf.pstatic.net/.../image.jpg?type=w200"
 */
export function transformImageQuality(imageUrl: string, quality: ImageQuality): string {
    // URL에서 기존 type 파라미터 제거
    const baseUrl = imageUrl.replace(/\?type=[^&]+/, '').replace(/&type=[^&]+/, '');

    // 원본 요청시 파라미터 없이 반환
    if (quality === null) {
        return baseUrl;
    }

    // 새 품질 파라미터 추가
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}type=${quality}`;
}

/**
 * 이미지 URL에서 모든 품질 변형 URL 생성
 */
export function getAllImageVariants(imageUrl: string): Record<string, string> {
    return {
        thumbnail: transformImageQuality(imageUrl, IMAGE_QUALITY.THUMBNAIL),
        small: transformImageQuality(imageUrl, IMAGE_QUALITY.SMALL),
        medium: transformImageQuality(imageUrl, IMAGE_QUALITY.MEDIUM),
        large: transformImageQuality(imageUrl, IMAGE_QUALITY.LARGE),
        productDetail: transformImageQuality(imageUrl, IMAGE_QUALITY.PRODUCT_DETAIL),
        original: transformImageQuality(imageUrl, IMAGE_QUALITY.ORIGINAL),
    };
}

// ============================================
// URL Extractors
// ============================================

/**
 * URL에서 상품 ID 추출
 * @param url - 상품 페이지 URL
 * @returns 상품 ID 또는 null
 */
export function extractProductId(url: string): string | null {
    const match = url.match(/\/products\/(\d+)/);
    return match ? match[1] : null;
}

/**
 * URL에서 스토어 ID 추출
 * @param url - 스마트스토어 URL
 * @returns 스토어 ID 또는 null
 */
export function extractStoreId(url: string): string | null {
    const match = url.match(/smartstore\.naver\.com\/([^\/\?]+)/);
    return match ? match[1] : null;
}

/**
 * URL에서 검색어 추출
 * @param url - 검색 결과 URL
 * @returns 디코딩된 검색어 또는 null
 */
export function extractSearchQuery(url: string): string | null {
    const match = url.match(/[?&]q=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : null;
}

// ============================================
// Validation
// ============================================

/**
 * 유효한 스마트스토어 URL인지 확인
 */
export function isSmartStoreUrl(url: string): boolean {
    return url.startsWith(NAVER_SMARTSTORE.BASE_URL);
}

/**
 * 유효한 네이버 이미지 CDN URL인지 확인
 */
export function isNaverImageUrl(url: string): boolean {
    return url.includes('shop-phinf.pstatic.net');
}

// ============================================
// Types for API Response
// ============================================

export interface ScrapedProduct {
    productId: string;
    productUrl: string;
    imageUrl: string;
    imageVariants: Record<string, string>;
}

export interface ScrapeResult {
    success: boolean;
    storeId: string;
    query: string;
    searchUrl: string;
    products: ScrapedProduct[];
    note?: string;
}
