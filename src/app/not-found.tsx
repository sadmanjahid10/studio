
'use client';

import React from 'react';
import Link from 'next/link';
import { Cpu, ArrowLeft, MessageSquare, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-primary/5 rounded-full blur-[120px] animate-pulse delay-1000"></div>

      <div className="relative z-10 text-center space-y-8 max-w-2xl mx-auto">
        {/* Animated Icon Container */}
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl scale-150 animate-pulse"></div>
          <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-[2.5rem] bg-slate-950 dark:bg-slate-900 border border-white/10 flex items-center justify-center text-primary shadow-2xl rotate-12 hover:rotate-0 transition-transform duration-500">
            <Cpu className="w-12 h-12 md:w-16 md:h-16 animate-pulse" />
          </div>
          <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg animate-bounce uppercase tracking-widest">
            Error 404
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl md:text-8xl font-black text-foreground uppercase tracking-tighter leading-none">
            Oops! <span className="text-primary">Lost</span>
          </h1>
          
          <div className="space-y-2">
            <p className="text-lg md:text-xl font-bold text-muted-foreground uppercase tracking-wide">
              দুঃখিত! এই পেজটি খুঁজে পাওয়া যায়নি।
            </p>
            <p className="text-sm font-medium text-muted-foreground/60 uppercase tracking-[0.2em]">
              The page you are looking for does not exist in our terminal.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
          <Link href="/" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto bg-primary text-white h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30 hover:scale-105 transition-all gap-3">
              <ArrowLeft className="w-4 h-4" /> Back to Store
            </Button>
          </Link>
          <Link href="/contact" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto border-border h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-xs gap-3 hover:bg-muted transition-all">
              <MessageSquare className="w-4 h-4" /> Contact Support
            </Button>
          </Link>
        </div>

        <div className="pt-12 flex items-center justify-center gap-6 opacity-30">
          <div className="flex items-center gap-2">
            <Zap className="w-3 h-3 text-primary" />
            <span className="text-[8px] font-black uppercase tracking-[0.3em]">Dhaka Windows Elite</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-muted-foreground"></div>
          <span className="text-[8px] font-black uppercase tracking-[0.3em]">Precision Hardware</span>
        </div>
      </div>
    </div>
  );
}
