import { Suspense } from "react";

import Navbar from "@/components/Navbar";
import { iranYekan } from "@/public/font/iran-yekan-web/fonts";
import Footer from "@/components/Footer";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "@/lib/AuthContext";
import { GoogleTagManager } from "@next/third-parties/google";

export const metadata = {
  metadataBase: new URL("https://silverwatchgallery.com"),
  title: { default: "گالری ساعت سیلور", template: "%s | گالری ساعت سیلور" },
  description: "فروشگاه ساعت های مردانه و زنانه",
  alternates: { canonical: "./" },
  verification: {
    google: "lS2HhrlkBDWK3cRaFEEAJ1Uf0wydhjOTzTRCus1R3YI",
  },

  openGraph: {
    type: "website",
    url: "https://silverwatchgallery.com",
    title: "گالری ساعت سیلور",
    description: "ساعت ها حرفه ای و اکسسوری را از سایت ما پیدا کنید.",
    siteName: "Silver Watch Gallery",
    locale: "fa_IR",

    images: [
      {
        url: "https://silverwatchgallery.com/images/hero-1.webp",
        width: 1200,
        height: 630,
        alt: "گالری ساعت سیلور",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "گالری ساعت سیلور",
    description: "ساعت ها حرفه ای و اکسسوری را از سایت ما پیدا کنید.",
    images: ["https://silverwatchgallery.com/images/hero-1.webp"],
  },
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }) {
  return (
    <AuthProvider>
      <html lang="fa" dir="rtl" suppressHydrationWarning>
        <body className={`${iranYekan.className} antialiased bg-zinc-100`}>
          <Navbar />
          <div className="mx-auto p-4 pt-0.5 px-0 sm:max-w-xl  md:max-w-2xl lg:max-w-[calc(768px+25vw)] lg:px-6 xl:max-w-[calc(960px+25vw)] xl:px-8">
            <Suspense>{children}</Suspense>
          </div>
          <Footer />

          <ToastContainer position="bottom-right" />
        </body>

        <GoogleTagManager gtmId="GTM-TKD9M2GG" />
      </html>
    </AuthProvider>
  );
}
