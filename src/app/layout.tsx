import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { Toaster } from "@/components/ui/toaster";
import Navbar from "@/components/Navbar";
import AgeVerificationModal from "@/components/AgeVerificationModal";
import Footer from "@/components/Footer";
import { CartProvider } from "@/hooks/use-cart";
import DynamicThemeListener from "@/components/DynamicThemeListener";
import { ThemeProvider } from "@/components/ThemeProvider";
import WhatsAppButton from "@/components/WhatsAppButton";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dhaka Windows | Premium Gadgets & Vapes",
  description: "Experience the future of tech with Dhaka Windows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen`}>
        <ThemeProvider defaultTheme="light">
          <FirebaseClientProvider>
            <CartProvider>
              <DynamicThemeListener />
              <Navbar />
              <AgeVerificationModal />
              <main className="min-h-[70vh]">{children}</main>
              <WhatsAppButton />
              <Footer />
              <Toaster />
            </CartProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
