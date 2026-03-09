
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Search, Menu, ShieldCheck, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CartDrawer from './CartDrawer';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          {settings?.logoUrl ? (
            <img 
              src={settings.logoUrl} 
              alt={settings.storeName || "Dhaka Windows"} 
              className="h-auto object-contain transition-all" 
              style={{ width: settings.logoWidth ? `${settings.logoWidth}px` : '120px' }}
            />
          ) : (
            <div className="flex items-center gap-2">
              <Cpu className="w-6 h-6 text-primary" />
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-slate-900 leading-none uppercase">
                  {settings?.storeName?.split(' ')[0] || 'DHAKA'}
                  <span className="text-primary ml-1">{settings?.storeName?.split(' ')[1] || 'WINDOWS'}</span>
                </span>
              </div>
            </div>
          )}
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Input 
            placeholder="Search products..." 
            className="bg-slate-100 border-transparent focus:bg-white focus:border-primary/50 h-10 pl-10 rounded-full transition-all text-sm"
          />
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="md:hidden hover:bg-slate-100" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            <Search className="w-4 h-4 text-slate-600" />
          </Button>

          <CartDrawer />

          <Link href="/admin">
            <Button variant="outline" size="sm" className="hidden sm:flex border-slate-200 hover:border-primary/50 rounded-full text-xs font-semibold text-slate-600 hover:text-primary transition-all px-4">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
              Admin
            </Button>
          </Link>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden hover:bg-slate-100">
                <Menu className="w-5 h-5 text-slate-600" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-white border-l border-slate-200 w-[280px]">
              <SheetHeader className="mb-8">
                <SheetTitle className="text-primary font-black text-xl text-left uppercase tracking-tighter">Store Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1">
                {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map((cat) => (
                  <Link 
                    key={cat} 
                    href="#" 
                    className="text-sm font-bold p-3 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-primary transition-all"
                  >
                    {cat}
                  </Link>
                ))}
                <div className="mt-8 pt-6 border-t border-slate-100">
                  <Link href="/admin">
                    <Button variant="outline" className="w-full border-slate-200 rounded-xl font-black uppercase tracking-widest text-xs h-12">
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
        <div className="md:hidden p-3 bg-white border-b border-slate-200 animate-in slide-in-from-top duration-200">
          <div className="relative">
            <Input 
              placeholder="Search items..." 
              className="bg-slate-50 border-slate-200 h-11 rounded-xl text-sm"
              autoFocus
            />
            <Search className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-400" />
          </div>
        </div>
      )}
    </nav>
  );
}
