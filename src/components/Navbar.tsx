
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Search, Menu, X, Smartphone, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-1.5 rounded-lg group-hover:neon-border transition-all duration-300">
            <Wind className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase neon-text text-primary hidden sm:block">
            Dhaka Windows
          </span>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Input 
            placeholder="Search for gadgets, vapes..." 
            className="bg-slate-900 border-slate-800 focus:border-primary text-white"
          />
          <Search className="absolute right-3 top-2.5 h-5 w-5 text-slate-500" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            <Search className="w-5 h-5" />
          </Button>

          <CartDrawer />

          <Link href="/admin">
            <Button variant="outline" className="border-slate-800 hover:bg-slate-900">
              Admin
            </Button>
          </Link>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-slate-950 border-slate-800">
              <SheetHeader>
                <SheetTitle className="text-primary neon-text font-black">Dhaka Windows</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4 mt-8">
                {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map((cat) => (
                  <Link key={cat} href="#" className="text-lg font-medium hover:text-primary transition-colors">
                    {cat}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {/* Mobile Search Overlay */}
      {isSearchOpen && (
        <div className="md:hidden p-4 bg-slate-900 border-b border-slate-800">
          <Input 
            placeholder="Search items..." 
            className="bg-slate-800 border-slate-700"
            autoFocus
          />
        </div>
      )}
    </nav>
  );
}
