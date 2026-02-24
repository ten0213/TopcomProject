'use client';

import { useTranslations } from 'next-intl';

export default function TermsPage() {
    const t = useTranslations('Legal');

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">{t('terms_title')}</h1>

                    <div className="prose prose-sm text-gray-500 space-y-4">
                        <section>
                            <h2 className="text-lg font-medium text-gray-900">{t('terms_section_1_title')}</h2>
                            <p>{t('terms_section_1_content')}</p>
                        </section>

                        <section>
                            <h2 className="text-lg font-medium text-gray-900">{t('terms_section_2_title')}</h2>
                            <p>{t('terms_section_2_content')}</p>
                        </section>

                        <section>
                            <h2 className="text-lg font-medium text-gray-900">{t('terms_section_3_title')}</h2>
                            <p>{t('terms_section_3_content')}</p>
                        </section>

                        <section>
                            <h2 className="text-lg font-medium text-gray-900">{t('terms_section_4_title')}</h2>
                            <p>{t('terms_section_4_content')}</p>
                        </section>

                        <section>
                            <h2 className="text-lg font-medium text-gray-900">{t('terms_section_5_title')}</h2>
                            <p>{t('terms_section_5_content')}</p>
                        </section>

                        <section>
                            <h2 className="text-lg font-medium text-gray-900">{t('terms_section_6_title')}</h2>
                            <p>{t('terms_section_6_content')}</p>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}
