
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { Toaster } from "@/components/ui/toaster";
import Navbar from "@/components/Navbar";
import AgeVerificationModal from "@/components/AgeVerificationModal";
import Footer from "@/components/Footer";
import { CartProvider } from "@/hooks/use-cart";
import { LanguageProvider } from "@/components/LanguageContext";
import DynamicThemeListener from "@/components/DynamicThemeListener";
import { ThemeProvider } from "@/components/ThemeProvider";
import WhatsAppButton from "@/components/WhatsAppButton";
import MessengerButton from "@/components/MessengerButton";
import VisitorTracker from "@/components/VisitorTracker";
import PopupAd from "@/components/PopupAd";
import LanguagePopup from "@/components/LanguagePopup";
import { Suspense } from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL('https://dhakawindows.com'),
  title: {
    default: "Dhaka Windows | Premium Gadgets & High-Performance Hardware in Bangladesh",
    template: "%s | Dhaka Windows"
  },
  description: "Experience the future of tech with Dhaka Windows. We provide authentic, high-end gadgets, tech accessories, and precision hardware delivered across Bangladesh. Buy premium vapes, mods, and accessories at the best prices.",
  keywords: ["vape dhaka", "gadgets bangladesh", "tech accessories dhaka", "dhaka windows", "premium hardware bangladesh", "vape price in bd", "e-juice dhaka", "best gadget shop bangladesh"],
  authors: [{ name: "Dhaka Windows" }],
  creator: "Dhaka Windows",
  publisher: "Dhaka Windows",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://dhakawindows.com",
    siteName: "Dhaka Windows",
    title: "Dhaka Windows | Premium Gadgets & Hardware",
    description: "Your premier destination for high-performance gadgets and precision hardware in Bangladesh.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Dhaka Windows Store"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Dhaka Windows | Premium Gadgets & Hardware",
    description: "Your premier destination for high-performance gadgets and precision hardware in Bangladesh.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen`}>
        <ThemeProvider defaultTheme="light" storageKey="dhaka-windows-theme">
          <FirebaseClientProvider>
            <LanguageProvider>
              <CartProvider>
                <VisitorTracker />
                <PopupAd />
                <LanguagePopup />
                <DynamicThemeListener />
                <Suspense fallback={<div className="h-16 border-b border-border bg-background/80 backdrop-blur-xl animate-pulse" />}>
                  <Navbar />
                </Suspense>
                <AgeVerificationModal />
                <main className="min-h-[70vh]">{children}</main>
                <WhatsAppButton />
                <MessengerButton />
                <Footer />
                <Toaster />
              </CartProvider>
            </LanguageProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
