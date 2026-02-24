import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import "../globals.css";
import VisitTracker from "../components/VisitTracker";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TopCom - Premium Tech Store",
  description: "Official distributor of ipTIME, MSI, and high-performance hardware.",
};

import { notFound } from 'next/navigation';
import Script from 'next/script';

const locales = ['en', 'ko'];

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <head>
        <script type="text/javascript" src="https://code.jquery.com/jquery-1.12.4.min.js"></script>
        <script type="text/javascript" src="https://cdn.iamport.kr/js/iamport.payment-1.2.0.js"></script>
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <div className="main-layout">
            <VisitTracker />
            <Navbar />
            <main className="content-wrapper">{children}</main>
            <Footer />
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
