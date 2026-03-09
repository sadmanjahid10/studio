
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Search, Menu, X, Smartphone, Wind, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="bg-primary p-2 rounded-xl group-hover:neon-border transition-all duration-500 transform group-hover:rotate-12">
              <Wind className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -inset-1 bg-primary/20 blur-lg rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black tracking-tighter uppercase neon-text text-primary leading-none">
              Dhaka
            </span>
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-slate-400">
              Windows
            </span>
          </div>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden lg:flex flex-1 max-w-lg relative group">
          <Input 
            placeholder="Search premium vapes & gadgets..." 
            className="bg-slate-900/50 border-slate-800 focus:border-primary/50 text-white h-11 pl-12 rounded-full transition-all"
          />
          <Search className="absolute left-4 top-3 h-5 w-5 text-slate-500 group-focus-within:text-primary transition-colors" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden hover:bg-slate-900" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            <Search className="w-5 h-5" />
          </Button>

          <CartDrawer />

          <Link href="/admin">
            <Button variant="outline" className="hidden sm:flex border-slate-800 hover:border-primary/50 hover:bg-primary/5 gap-2 rounded-full">
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Button>
          </Link>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden hover:bg-slate-900">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-slate-950 border-slate-800 w-[300px]">
              <SheetHeader className="mb-8">
                <SheetTitle className="text-primary neon-text font-black text-2xl text-left">MENU</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-2">
                {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map((cat) => (
                  <Link 
                    key={cat} 
                    href="#" 
                    className="text-lg font-bold p-4 rounded-xl hover:bg-primary/10 hover:text-primary transition-all border border-transparent hover:border-primary/20"
                  >
                    {cat}
                  </Link>
                ))}
                <div className="mt-8 pt-8 border-t border-slate-800">
                  <Link href="/admin">
                    <Button className="w-full bg-slate-900 hover:bg-primary text-white font-bold h-12 rounded-xl">
                      Admin Access
                    </Button>
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {/* Mobile Search Overlay */}
      {isSearchOpen && (
        <div className="lg:hidden p-4 bg-slate-950 border-b border-slate-800 animate-in slide-in-from-top duration-300">
          <div className="relative">
            <Input 
              placeholder="Search items..." 
              className="bg-slate-900 border-slate-800 h-12 rounded-xl"
              autoFocus
            />
            <Search className="absolute right-4 top-3.5 h-5 w-5 text-slate-500" />
          </div>
        </div>
      )}
    </nav>
  );
}
