import { NextRequest, NextResponse } from 'next/server';
import {
    buildSearchUrl,
    buildStoreUrl,
    IMAGE_QUALITY,
    NAVER_SMARTSTORE,
    type ScrapeResult,
} from '@/lib/naver-smartstore';

/**
 * GET /api/scrape-images
 *
 * 네이버 스마트스토어 이미지 스크래핑 API
 * URL 패턴 정보를 제공하고, 실제 스크래핑을 위한 가이드를 반환합니다.
 *
 * Query Parameters:
 * - q (required): 검색어
 * - store (optional): 스토어 ID (default: "topcom")
 *
 * @example
 * GET /api/scrape-images?q=AX3000Q
 * GET /api/scrape-images?q=ipTIME&store=topcom
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);

    const query = searchParams.get('q');
    const storeId = searchParams.get('store') || 'topcom';

    // Validate required parameters
    if (!query) {
        return NextResponse.json(
            {
                success: false,
                error: 'Missing required parameter: q (search query)',
                usage: {
                    example: '/api/scrape-images?q=AX3000Q&store=topcom',
                    parameters: {
                        q: '(required) Search query',
                        store: '(optional) Store ID, default: topcom',
                    },
                },
            },
            { status: 400 }
        );
    }

    // Build URLs based on patterns
    const searchUrl = buildSearchUrl(storeId, query);
    const storeUrl = buildStoreUrl(storeId);

    // Response with URL patterns and scraping guidance
    const response: ScrapeResult & {
        urlPatterns: object;
        scrapingGuide: object;
    } = {
        success: true,
        storeId,
        query,
        searchUrl,
        products: [], // Would be populated by actual scraping

        // URL 패턴 정보
        urlPatterns: {
            storeBase: NAVER_SMARTSTORE.BASE_URL,
            imageCdn: NAVER_SMARTSTORE.IMAGE_CDN,
            examples: {
                storeUrl,
                searchUrl,
                productUrl: `${NAVER_SMARTSTORE.BASE_URL}/${storeId}/products/{productId}`,
            },
            imageQualityParams: {
                thumbnail: IMAGE_QUALITY.THUMBNAIL,
                medium: IMAGE_QUALITY.MEDIUM,
                large: IMAGE_QUALITY.LARGE,
                productDetail: IMAGE_QUALITY.PRODUCT_DETAIL,
                original: '(no parameter)',
            },
        },

        // 스크래핑 가이드
        scrapingGuide: {
            limitation: '네이버 스마트스토어는 직접 HTTP 요청을 차단합니다 (HTTP 429)',
            solutions: [
                'Puppeteer/Playwright를 사용한 브라우저 자동화',
                '서버사이드에서 headless Chrome 실행',
                'Naver Open API 사용 (제한적)',
            ],
            browserScript: `
// 브라우저 콘솔에서 실행 가능한 이미지 추출 스크립트
(() => {
  const img = document.querySelector('img[alt="대표이미지"]');
  if (img) {
    console.log('Image URL:', img.src);
    return img.src;
  }
  return 'Image not found';
})();
      `.trim(),
        },

        note: '직접 HTTP 요청은 429 에러로 차단됩니다. 브라우저 자동화 또는 위 가이드를 참고하세요.',
    };

    return NextResponse.json(response);
}
