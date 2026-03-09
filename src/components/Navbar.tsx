
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Search, Menu, ShieldCheck, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <Cpu className="w-6 h-6 text-primary" />
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-white leading-none">
              DHAKA<span className="text-primary ml-1">WINDOWS</span>
            </span>
          </div>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Input 
            placeholder="Search products..." 
            className="bg-slate-900/50 border-slate-800 focus:border-primary/50 text-white h-9 pl-10 rounded-full transition-all text-sm"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="md:hidden hover:bg-slate-900" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            <Search className="w-4 h-4" />
          </Button>

          <CartDrawer />

          <Link href="/admin">
            <Button variant="outline" size="sm" className="hidden sm:flex border-slate-800 hover:border-primary/50 rounded-full text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
              Admin
            </Button>
          </Link>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden hover:bg-slate-900">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-slate-950 border-slate-800 w-[280px]">
              <SheetHeader className="mb-8">
                <SheetTitle className="text-primary font-bold text-xl text-left">MENU</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1">
                {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map((cat) => (
                  <Link 
                    key={cat} 
                    href="#" 
                    className="text-sm font-medium p-3 rounded-lg hover:bg-slate-900 transition-all"
                  >
                    {cat}
                  </Link>
                ))}
                <div className="mt-8 pt-6 border-t border-slate-800">
                  <Link href="/admin">
                    <Button variant="outline" className="w-full border-slate-800 rounded-lg">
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
        <div className="md:hidden p-3 bg-slate-950 border-b border-slate-800 animate-in slide-in-from-top duration-200">
          <div className="relative">
            <Input 
              placeholder="Search items..." 
              className="bg-slate-900 border-slate-800 h-10 rounded-lg text-sm"
              autoFocus
            />
            <Search className="absolute right-3 top-3 h-4 w-4 text-slate-500" />
          </div>
        </div>
      )}
    </nav>
  );
}
