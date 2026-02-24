import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ requestLocale }) => {
    // This typically comes from the route parameters based on `[locale]`
    let locale = await requestLocale;

    // Ensure that we have a valid locale
    if (!locale || !['en', 'ko'].includes(locale)) {
        locale = 'ko'; // Default to Korean as per context
    }

    return {
        locale,
        messages: (await import(`../../messages/${locale}.json`)).default
    };
});
