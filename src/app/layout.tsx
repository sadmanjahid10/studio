
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { CartProvider } from "@/hooks/use-cart";
import { LanguageProvider } from "@/components/LanguageContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import ClientLayout from "@/components/ClientLayout";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL('https://dhakawindows.com'),
  title: {
    default: "Dhaka Windows | Premium Gadgets & High-Performance Hardware in Bangladesh",
    template: "%s | Dhaka Windows"
  },
  description: "Experience the future of tech with Dhaka Windows. We provide authentic, high-end gadgets, tech accessories, and precision hardware delivered across Bangladesh.",
  keywords: ["vape dhaka", "gadgets bangladesh", "tech accessories dhaka", "dhaka windows", "premium hardware bangladesh"],
  authors: [{ name: "Dhaka Windows" }],
  creator: "Dhaka Windows",
  publisher: "Dhaka Windows",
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
                <ClientLayout>
                  {children}
                </ClientLayout>
              </CartProvider>
            </LanguageProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
