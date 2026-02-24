import React from 'react';
import Link from 'next/link';

export default function SocialLoginButtons() {
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8088';
    const GOOGLE_AUTH_URL = API_BASE_URL + '/oauth2/authorization/google';
    const KAKAO_AUTH_URL = API_BASE_URL + '/oauth2/authorization/kakao';
    const NAVER_AUTH_URL = API_BASE_URL + '/oauth2/authorization/naver';

    return (
        <div className="flex flex-col gap-3 mt-6">
            <div className="relative flex items-center justify-center my-4">
                <div className="absolute w-full border-t border-gray-200"></div>
                <div className="relative px-4 text-sm text-gray-400 bg-white">or continue with</div>
            </div>

            <a href={GOOGLE_AUTH_URL} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google
            </a>

            <a href={KAKAO_AUTH_URL} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-medium text-[#3A1D1D] bg-[#FEE500] rounded-lg hover:bg-[#FDD835] transition-colors">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 3C7.58 3 4 5.79 4 9.24c0 1.96 1.15 3.76 3.06 4.94l-.79 2.92 2.76-1.83c.96.2 1.95.2 2.97.2 4.42 0 8-2.79 8-6.24C20 5.79 16.42 3 12 3z" />
                </svg>
                Kakao
            </a>

            <a href={NAVER_AUTH_URL} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-medium text-white bg-[#03C75A] rounded-lg hover:bg-[#02B651] transition-colors">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16.273 12.845L7.376 0H0v24h7.726V11.156L16.624 24H24V0h-7.727v12.845z" />
                </svg>
                Naver
            </a>
        </div>
    );
}
