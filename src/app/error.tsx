
'use client';

import React, { useEffect } from 'react';
import { ShieldAlert, RefreshCcw, Home, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-red-500/10 rounded-full blur-3xl animate-pulse scale-150"></div>
        <div className="w-20 h-20 rounded-3xl bg-red-500/5 border border-red-500/20 flex items-center justify-center text-red-500 shadow-xl relative z-10">
          <ShieldAlert className="w-10 h-10" />
        </div>
      </div>

      <div className="space-y-4 max-w-md mx-auto mb-12">
        <h2 className="text-3xl font-black uppercase tracking-tighter">সার্ভার এরর! <span className="text-red-500">যান্ত্রিক সমস্যা</span></h2>
        <p className="text-muted-foreground font-medium text-sm leading-relaxed uppercase tracking-widest">
          Something went wrong in the terminal processing. Please try refreshing or return to base.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
        <Button 
          onClick={() => reset()}
          className="flex-1 bg-primary text-white font-black h-14 rounded-2xl uppercase tracking-widest text-[10px] gap-3 shadow-xl shadow-primary/20"
        >
          <RefreshCcw className="w-4 h-4" /> Try Again
        </Button>
        <Link href="/" className="flex-1">
          <Button variant="outline" className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] gap-3">
            <Home className="w-4 h-4" /> Go Home
          </Button>
        </Link>
      </div>

      <div className="mt-20 flex flex-col items-center gap-2 opacity-20">
        <Cpu className="w-6 h-6" />
        <span className="text-[8px] font-black uppercase tracking-[0.5em]">Dhaka Windows System Guard</span>
      </div>
    </div>
  );
}
