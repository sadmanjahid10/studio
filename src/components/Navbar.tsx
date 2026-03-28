
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Menu, Cpu, Moon, Sun, X, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import CartDrawer from './CartDrawer';
import { useFirestore, useDoc, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { useTheme } from './ThemeProvider';
import { useRouter, useSearchParams } from 'next/navigation';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const db = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [logoLoaded, setLogoLoaded] = useState(false);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(categoriesRef);

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      return params.toString();
    },
    [searchParams]
  );

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery !== (searchParams.get('search') || '')) {
        router.push(`/?${createQueryString('search', searchQuery)}`, { scroll: false });
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, router, createQueryString, searchParams]);

  const clearSearch = () => {
    setSearchQuery('');
    router.push(`/?${createQueryString('search', '')}`, { scroll: false });
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group relative">
          {/* Instant Text Fallback - always visible until image loads */}
          <div className={`flex items-center gap-2 transition-opacity duration-300 ${logoLoaded ? 'opacity-0 absolute pointer-events-none' : 'opacity-100'}`}>
            <Cpu className="w-6 h-6 text-primary shrink-0" />
            <span className="text-xl font-bold tracking-tight text-foreground leading-none uppercase whitespace-nowrap">
              {settings?.storeName?.split(' ')[0] || 'DHAKA'}
              <span className="text-primary ml-1">{settings?.storeName?.split(' ')[1] || 'WINDOWS'}</span>
            </span>
          </div>

          {/* High Priority Logo Image */}
          {settings?.logoUrl && (
            <div className={`transition-opacity duration-500 ${logoLoaded ? 'opacity-100' : 'opacity-0'}`}>
              <img 
                src={settings.logoUrl} 
                alt={settings.storeName || "Dhaka Windows"} 
                className="h-8 md:h-10 w-auto object-contain transition-all" 
                style={{ maxWidth: settings.logoWidth ? `${settings.logoWidth}px` : '140px' }}
                onLoad={() => setLogoLoaded(true)}
              />
            </div>
          )}
        </Link>

        {/* Desktop Search */}
        <div className="hidden md:flex flex-1 max-w-md relative group">
          <Input 
            placeholder="Search premium gadgets..." 
            className="bg-muted/50 border-transparent focus:bg-background focus:border-primary/50 h-11 pl-11 pr-10 rounded-2xl transition-all text-sm shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          {searchQuery && (
            <button 
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="md:hidden hover:bg-muted" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            {isSearchOpen ? <X className="w-4 h-4 text-foreground" /> : <Search className="w-4 h-4 text-foreground" />}
          </Button>

          <Link href={user ? '/account' : '/login'}>
            <Button variant="ghost" size="icon" className="hover:bg-muted rounded-full group relative">
              <User className={`w-5 h-5 ${user ? 'text-primary' : 'text-foreground'}`} />
              {user && <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-emerald-500 rounded-full border border-background"></span>}
            </Button>
          </Link>

          <CartDrawer />

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="hover:bg-muted rounded-full">
                <Menu className="w-5 h-5 text-foreground" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-background border-l border-border w-[280px] flex flex-col p-8">
              <SheetHeader className="mb-8">
                <SheetTitle className="text-primary font-black text-xl text-left uppercase tracking-tighter">Store Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 flex-1">
                <SheetClose asChild>
                  <Link href="/?category=All" className="text-sm font-bold p-3 rounded-xl hover:bg-muted text-foreground hover:text-primary transition-all">
                    All Products
                  </Link>
                </SheetClose>
                {categories?.map((cat) => (
                  <SheetClose asChild key={cat.id}>
                    <Link href={`/?category=${encodeURIComponent(cat.name)}`} className="text-sm font-bold p-3 rounded-xl hover:bg-muted text-foreground hover:text-primary transition-all">
                      {cat.name}
                    </Link>
                  </SheetClose>
                ))}
                <Separator className="my-4" />
                <SheetClose asChild>
                  <Link href={user ? '/account' : '/login'} className="text-sm font-bold p-3 rounded-xl hover:bg-muted text-foreground flex items-center gap-3">
                    <User className="w-4 h-4" /> {user ? 'My Profile' : 'Login / Signup'}
                  </Link>
                </SheetClose>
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
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {/* Mobile Search Overlay */}
      {isSearchOpen && (
        <div className="md:hidden p-4 bg-background border-b border-border animate-in slide-in-from-top duration-300">
          <div className="relative">
            <Input 
              placeholder="What are you looking for?" 
              className="bg-muted border-none h-12 pl-12 pr-10 rounded-xl text-sm shadow-inner" 
              autoFocus 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            {searchQuery && (
              <button 
                onClick={clearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-background/50 text-muted-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
