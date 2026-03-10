'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Menu, ShieldCheck, Cpu, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import CartDrawer from './CartDrawer';
import { useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { useTheme } from './ThemeProvider';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(categoriesRef);

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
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
              <span className="text-xl font-bold tracking-tight text-foreground leading-none uppercase">
                {settings?.storeName?.split(' ')[0] || 'DHAKA'}
                <span className="text-primary ml-1">{settings?.storeName?.split(' ')[1] || 'WINDOWS'}</span>
              </span>
            </div>
          )}
        </Link>

        <div className="hidden md:flex flex-1 max-w-md relative">
          <Input 
            placeholder="Search products..." 
            className="bg-muted border-transparent focus:bg-background focus:border-primary/50 h-10 pl-10 rounded-full transition-all text-sm"
          />
          <Search className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-muted-foreground" />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="md:hidden hover:bg-muted" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            <Search className="w-4 h-4 text-foreground" />
          </Button>

          <CartDrawer />

          <Link href="/admin">
            <Button variant="outline" size="sm" className="hidden sm:flex border-border hover:border-primary/50 rounded-full text-xs font-semibold text-muted-foreground hover:text-primary transition-all px-4">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
              Admin
            </Button>
          </Link>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="hover:bg-muted rounded-full">
                <Menu className="w-5 h-5 text-foreground" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-background border-l border-border w-[280px] flex flex-col">
              <SheetHeader className="mb-8">
                <SheetTitle className="text-primary font-black text-xl text-left uppercase tracking-tighter">Store Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 flex-1">
                {categories?.map((cat) => (
                  <Link key={cat.id} href="/" className="text-sm font-bold p-3 rounded-xl hover:bg-muted text-foreground hover:text-primary transition-all">
                    {cat.name}
                  </Link>
                ))}
              </div>
              
              <div className="mt-auto pt-6 border-t border-border flex flex-col gap-4">
                <div className="px-2 py-1">
                  <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-3">Preferences</p>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start gap-3 h-12 rounded-xl hover:bg-primary/5 hover:text-primary transition-all font-bold text-sm"
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                      {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4 text-primary" />}
                    </div>
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                  </Button>
                </div>

                <Link href="/admin">
                  <Button variant="outline" className="w-full border-border rounded-xl font-black uppercase tracking-widest text-xs h-12">
                    Admin Access
                  </Button>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {isSearchOpen && (
        <div className="md:hidden p-3 bg-background border-b border-border">
          <div className="relative">
            <Input placeholder="Search items..." className="bg-muted border-border h-11 rounded-xl text-sm" autoFocus />
            <Search className="absolute right-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      )}
    </nav>
  );
}