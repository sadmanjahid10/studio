'use client';

import React from 'react';
import Link from 'next/link';
import { Cpu, ArrowLeft, MessageSquare, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-primary/5 rounded-full blur-[120px] animate-pulse delay-1000"></div>

      <div className="relative z-10 text-center space-y-6 max-w-xl mx-auto">
        {/* Animated Icon Container - Scaled Down */}
        <div className="relative inline-block mb-4">
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-2xl scale-125 animate-pulse"></div>
          <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-[2rem] bg-slate-950 dark:bg-slate-900 border border-white/10 flex items-center justify-center text-primary shadow-2xl rotate-6 hover:rotate-0 transition-transform duration-500">
            <Cpu className="w-10 h-10 md:w-12 md:h-12 animate-pulse" />
          </div>
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black px-2.5 py-1 rounded-full shadow-lg animate-bounce uppercase tracking-widest">
            CODE 404
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl md:text-6xl font-black text-foreground uppercase tracking-tighter leading-none">
            OOPS! <span className="text-primary">LOST</span>
          </h1>
          
          <div className="space-y-1.5 px-4">
            <p className="text-base md:text-lg font-bold text-muted-foreground uppercase tracking-wide">
              দুঃখিত! এই পেজটি খুঁজে পাওয়া যায়নি।
            </p>
            <p className="text-[10px] md:text-xs font-black text-muted-foreground/40 uppercase tracking-[0.3em] max-w-sm mx-auto leading-relaxed">
              The page you are looking for does not exist in our terminal.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link href="/" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto bg-primary text-white h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20 hover:scale-105 transition-all gap-2.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </Button>
          </Link>
          <Link href="/contact" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto border-border h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] gap-2.5 hover:bg-muted transition-all">
              <MessageSquare className="w-3.5 h-3.5" /> Contact Support
            </Button>
          </Link>
        </div>

        <div className="pt-10 flex items-center justify-center gap-4 opacity-20">
          <div className="flex items-center gap-2">
            <Zap className="w-2.5 h-2.5 text-primary" />
            <span className="text-[7px] font-black uppercase tracking-[0.4em]">Dhaka Windows Elite</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-muted-foreground"></div>
          <span className="text-[7px] font-black uppercase tracking-[0.4em]">Precision Hardware</span>
        </div>
      </div>
    </div>
  );
}
