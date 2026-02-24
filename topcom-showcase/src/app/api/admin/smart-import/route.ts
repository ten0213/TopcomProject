
import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import axios from 'axios';

// Headers to mimic a real browser
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
    'Referer': 'https://www.google.com/',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache'
};

interface ScrapeResult {
    success: boolean;
    productUrl?: string;
    images: string[];
    source?: string;
    error?: string;
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { query } = body;

        if (!query) {
            return NextResponse.json(
                { error: 'Query parameter is required' },
                { status: 400 }
            );
        }

        console.log(`[SmartImport] Starting search for: ${query}`);

        // Strategy 1: Try Danawa (Best for Catalog/Specs)
        try {
            console.log('[SmartImport] Trying Danawa...');
            const danawaResult = await scrapeDanawa(query);
            if (danawaResult.success && danawaResult.images.length > 0) {
                console.log(`[SmartImport] Success via Danawa: ${danawaResult.images.length} images`);
                return NextResponse.json(danawaResult);
            }
        } catch (e) {
            console.error('[SmartImport] Danawa failed:', e);
        }

        // Strategy 2: Try 11st (Best for Market Listings)
        try {
            console.log('[SmartImport] Trying 11st...');
            const result11st = await scrape11st(query);
            if (result11st.success && result11st.images.length > 0) {
                console.log(`[SmartImport] Success via 11st: ${result11st.images.length} images`);
                return NextResponse.json(result11st);
            }
        } catch (e) {
            console.error('[SmartImport] 11st failed:', e);
        }

        return NextResponse.json(
            { error: '검색 결과가 없거나 이미지를 찾을 수 없습니다. (Danawa/11st)' },
            { status: 422 }
        );

    } catch (error: any) {
        console.error('Scraping error:', error);
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        );
    }
}

async function scrapeDanawa(query: string): Promise<ScrapeResult> {
    const searchUrl = `https://search.danawa.com/dsearch.php?k1=${encodeURIComponent(query)}`;
    const searchRes = await axios.get(searchUrl, { headers: HEADERS });
    const $search = cheerio.load(searchRes.data);

    // Find first product link
    // Selector: .click_log_product_standard_title_
    let detailLink = $search('.click_log_product_standard_title_').first().attr('href');

    if (!detailLink) {
        // Fallback for general list items
        detailLink = $search('a.prod_name').first().attr('href');
    }

    if (!detailLink) {
        return { success: false, images: [] };
    }

    // Ensure link is absolute? Danawa links are usually absolute but check.
    if (!detailLink.startsWith('http')) {
        if (detailLink.startsWith('//')) detailLink = 'https:' + detailLink;
        else detailLink = 'https://prod.danawa.com' + detailLink; // Fallback helper
    } else {
        // Upgrade to https if http
        detailLink = detailLink.replace(/^http:/, 'https:');
    }

    const images: string[] = [];

    // Extract pcode
    const pcodeMatch = detailLink.match(/pcode=([0-9]+)/);
    if (pcodeMatch && pcodeMatch[1]) {
        const pcode = pcodeMatch[1];
        const descriptionUrl = `https://prod.danawa.com/info/ajax/getProductDescription.ajax.php?pcode=${pcode}`;
        console.log(`[SmartImport] Fetching Danawa description from AJAX: ${descriptionUrl}`);

        try {
            const descRes = await axios.get(descriptionUrl, { headers: HEADERS });
            const $desc = cheerio.load(descRes.data);

            // Extract from the AJAX response
            const extractFromDesc = (selector: string) => {
                $desc(selector).each((_, el) => {
                    let src = $desc(el).attr('data-original') || $desc(el).attr('data-src') || $desc(el).attr('src');
                    if (src) {
                        if (src.startsWith('//')) src = 'https:' + src;
                        images.push(src);
                    }
                });
            };

            extractFromDesc('img'); // Usually just 'img' tags in the response are relevant
        } catch (e) {
            console.error('[SmartImport] Failed to fetch Danawa AJAX description:', e);
            // Fallback to main page if AJAX fails (already loaded above)
        }
    }

    const detailRes = await axios.get(detailLink, { headers: HEADERS });
    const $ = cheerio.load(detailRes.data);

    const extract = (selector: string) => {
        $(selector).each((_, el) => {
            // Prioritize lazy loading attributes which usually hold the real image
            let src = $(el).attr('data-original') || $(el).attr('data-src') || $(el).attr('src');
            if (src) {
                if (src.startsWith('//')) src = 'https:' + src;
                images.push(src);
            }
        });
    };

    // Danawa description areas on main page (fallback)
    extract('.detail_info img');
    extract('.detail_cont img');
    extract('#productDescription img');

    // If still no images, try Main Gallery (Common for monitors/parts with no long description)
    if (images.length === 0) {
        // #thumbArea is most common
        let gallery = $('#thumbArea');
        if (gallery.length === 0) gallery = $('.photo_w');

        gallery.find('img').each((_, el) => {
            let src = $(el).attr('src');
            if (src) {
                if (src.startsWith('//')) src = 'https:' + src;
                // Remove query params to get full res (remove ?shrink=...)
                src = src.split('?')[0];
                images.push(src);
            }
        });
    }

    // Filter duplicates
    const uniqueImages = Array.from(new Set(images));
    const validImages = uniqueImages.filter(isValidImage);

    return {
        success: true,
        productUrl: detailLink,
        images: validImages,
        source: 'Danawa'
    };
}

async function scrape11st(query: string): Promise<ScrapeResult> {
    const searchUrl = `https://search.11st.co.kr/Search.tmall?kwd=${encodeURIComponent(query)}`;
    const searchRes = await axios.get(searchUrl, { headers: HEADERS });
    const $search = cheerio.load(searchRes.data);

    let detailLink = $search('.c-card-item__anchor').first().attr('href');
    if (!detailLink) detailLink = $search('a.c-card-item__anchor').first().attr('href');

    if (!detailLink) return { success: false, images: [] };

    const detailRes = await axios.get(detailLink, { headers: HEADERS });
    const $detail = cheerio.load(detailRes.data);


    let iframeSrc = $detail('#prdDescIfrm').attr('src');

    if (!iframeSrc) {
        const match = detailRes.data.match(/src\s*=\s*["']([^"']+\/view-desc[^"']*)["']/);
        if (match && match[1]) iframeSrc = match[1];
    }

    // Fallback: If still no iframe, check if full description is embedded directly (rare for 11st but possible)
    // Or try reconstructing URL
    if (!iframeSrc || iframeSrc === 'about:blank') {
        const pidMatch = detailLink.match(/products\/(\d+)/);
        if (pidMatch && pidMatch[1]) {
            iframeSrc = `https://www.11st.co.kr/products/${pidMatch[1]}/view-desc?method=getDesc&prdNo=${pidMatch[1]}`;
        }
    }

    if (!iframeSrc) return { success: false, images: [] };

    if (iframeSrc.startsWith('//')) iframeSrc = 'https:' + iframeSrc;
    else if (iframeSrc.startsWith('/')) iframeSrc = 'https://www.11st.co.kr' + iframeSrc;

    const contentRes = await axios.get(iframeSrc, { headers: HEADERS });
    const $ = cheerio.load(contentRes.data);

    const images: string[] = [];
    $('img').each((_, el) => {
        // Prioritize lazy loading attributes
        let src = $(el).attr('data-src') || $(el).attr('lazy-src') || $(el).attr('data-original') || $(el).attr('src');
        if (src) {
            if (src.startsWith('//')) src = 'https:' + src;
            images.push(src);
        }
    });

    const validImages = images.filter(isValidImage);

    return {
        success: true,
        productUrl: detailLink,
        images: validImages,
        source: '11st'
    };
}

function isValidImage(url: string | undefined): boolean {
    if (!url) return false;
    const lower = url.toLowerCase();

    // Filter out common placeholders and spacers
    if (lower.includes('blank.gif') || lower.includes('pixel') || lower.includes('clear.gif')) return false;

    // Filter out loading spinners
    if (lower.includes('loading') || lower.includes('loader') || lower.includes('spinner')) return false;

    // Filter out "no image" placeholders
    if (lower.includes('noimg') || lower.includes('no_img') || lower.includes('nodata')) return false;

    // Must be an image format
    return lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.webp') || lower.includes('image') || lower.includes('img');
}

// Proxy endpoint for images to bypass CORS
export async function GET(req: NextRequest) {
    const url = req.nextUrl.searchParams.get('url');
    if (!url) return NextResponse.json({ error: 'URL is required' }, { status: 400 });

    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            headers: HEADERS
        });
        const contentType = response.headers['content-type'] || 'image/jpeg';
        return new NextResponse(response.data, {
            headers: {
                'Content-Type': contentType,
                'Cache-Control': 'public, max-age=3600'
            }
        });
    } catch (error) {
        console.error('Proxy error:', error);
        return NextResponse.json({ error: 'Failed to fetch image' }, { status: 500 });
    }
}
