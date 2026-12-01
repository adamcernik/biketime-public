import type { Metadata } from "next";
import { SITE_URL } from '@/lib/site';
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RegistrationBanner from "@/components/RegistrationBanner";
import B2BPromoToast from "@/components/B2BPromoToast";
import AuthProvider from "@/components/AuthProvider";
import CartProvider from "@/components/CartProvider";
import CookieBanner from "@/components/CookieBanner";
import CSPostHogProvider from '@/components/PostHogProvider'
import PostHogPageView from "@/components/PostHogPageView"
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kola a elektrokola BULLS – Oficiální distribuce | Biketime.cz",
  description: "Objevte špičková německá kola BULLS. Biketime zajišťuje velkoobchodní prodej a technickou podporu pro partnery. Najděte nejnovější modely Sonic, Vuca a další.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Kola a elektrokola BULLS – Oficiální distribuce | Biketime.cz",
    description: "Objevte špičková německá kola BULLS. Biketime zajišťuje velkoobchodní prodej a technickou podporu pro partnery. Najděte nejnovější modely Sonic, Vuca a další.",
    url: SITE_URL,
    siteName: 'Biketime',
    // Explicitly add image to ensure it's picked up by all platforms
    // Next.js will also auto-detect opengraph-image.png, but this ensures compatibility
    images: [
      {
        url: '/opengraph-image.png',
        width: 1200,
        height: 630,
        alt: 'Biketime – kola Bulls v ČR',
      },
    ],
    locale: 'cs_CZ',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Kola a elektrokola BULLS – Oficiální distribuce | Biketime.cz",
    description: "Objevte špičková německá kola BULLS. Biketime zajišťuje velkoobchodní prodej a technickou podporu pro partnery. Najděte nejnovější modely Sonic, Vuca a další.",
    images: ['/opengraph-image.png'],
  },
  verification: {
    google: "kVOuQFee61z35i09I0b0Ow2CRM8F6GTg-yTyIWHBoMU",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <CartProvider>
          <CSPostHogProvider>
            <Suspense fallback={null}>
              <PostHogPageView />
            </Suspense>
            <SiteHeader />
            <RegistrationBanner />
            {children}
            <SiteFooter />
            <CookieBanner />
            <B2BPromoToast />
          </CSPostHogProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
