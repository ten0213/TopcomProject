const axios = require('axios');
const cheerio = require('cheerio');

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://prod.danawa.com/',
};

async function testDanawaGallery() {
    console.log("--- Testing Danawa Gallery ---");
    try {
        const query = "LG 27GR93U";
        const searchUrl = `https://search.danawa.com/dsearch.php?k1=${encodeURIComponent(query)}`;
        const searchRes = await axios.get(searchUrl, { headers: HEADERS });
        const $search = cheerio.load(searchRes.data);

        let detailLink = $search('.click_log_product_standard_title_').first().attr('href');
        if (!detailLink) detailLink = $search('a.prod_name').first().attr('href');

        if (detailLink) {
             if (!detailLink.startsWith('http')) {
                 if (detailLink.startsWith('//')) detailLink = 'https:' + detailLink;
                 else detailLink = 'https://prod.danawa.com' + detailLink;
             }

             console.log(`Fetching Detail: ${detailLink}`);
             const detailRes = await axios.get(detailLink, { headers: HEADERS });
             const $ = cheerio.load(detailRes.data);

             // Check Gallery
             let gallery = $('#thumbArea');
             if (gallery.length === 0) gallery = $('.photo_w');

             console.log(`Gallery container found? ${gallery.length > 0}`);

             const images = gallery.find('img');
             console.log(`Gallery images: ${images.length}`);

             images.each((i, el) => {
                 let src = $(el).attr('src');
                 if (src) {
                     if (src.startsWith('//')) src = 'https:' + src;
                     // Clean URL
                     const cleanSrc = src.split('?')[0];
                     console.log(`[${i}] Raw: ${src}`);
                     console.log(`     Clean: ${cleanSrc}`);
                 }
             });

        } else {
            console.log("Product not found");
        }

    } catch (e) {
        console.error("Error:", e.message);
    }
}

testDanawaGallery();
