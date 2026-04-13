
'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import MessengerButton from "@/components/MessengerButton";
import VisitorTracker from "@/components/VisitorTracker";
import PopupAd from "@/components/PopupAd";
import LanguagePopup from "@/components/LanguagePopup";
import DynamicThemeListener from "@/components/DynamicThemeListener";
import AgeVerificationModal from "@/components/AgeVerificationModal";
import { Toaster } from "@/components/ui/toaster";

/**
 * A client wrapper component that conditionally renders site furniture 
 * (Navbar, Footer, etc.) based on the current route.
 */
export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Check if the current route is part of the admin panel
  const isAdminPath = pathname?.startsWith('/admin');

  // If it's an admin path, only render the children and toaster
  if (isAdminPath) {
    return (
      <div className="admin-clean-layout min-h-screen bg-slate-50 dark:bg-slate-950">
        <main>{children}</main>
        <Toaster />
      </div>
    );
  }

  // Otherwise, render the full site furniture
  return (
    <>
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
    </>
  );
}
