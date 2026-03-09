
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { Toaster } from "@/components/ui/toaster";
import Navbar from "@/components/Navbar";
import AgeVerificationModal from "@/components/AgeVerificationModal";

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
    <html lang="en" className="dark">
      <body className={inter.className}>
        <FirebaseClientProvider>
          <Navbar />
          <AgeVerificationModal />
          <main className="min-h-screen pb-20">{children}</main>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
