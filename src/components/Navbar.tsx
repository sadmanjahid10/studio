'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Search, Menu, Cpu, Moon, Sun, X, User, ChevronDown, LayoutGrid, Package, Info, MessageSquare, HelpCircle, ShieldCheck, FileText, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import CartDrawer from './CartDrawer';
import { useFirestore, useDoc, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { useTheme } from './ThemeProvider';
import { useLanguage } from './LanguageContext';
import { useRouter, useSearchParams } from 'next/navigation';

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const db = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  useEffect(() => {
    setMounted(true);
  }, []);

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

  // To avoid hydration mismatch, use server default (EN) during first pass
  const safeSearchPlaceholder = mounted ? t('nav.searchPlaceholder') : 'Search premium gadgets...';

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 md:h-24 flex items-center justify-between gap-4">
        {/* Logo Section */}
        <div 
          className="flex items-center justify-start dynamic-logo-width shrink-0 overflow-hidden"
        >
          <Link href="/" className="flex items-center w-full h-full">
            {mounted && settings?.logoUrl ? (
              <img 
                src={settings.logoUrl} 
                alt={settings.storeName || "Dhaka Windows"} 
                className="w-full h-auto object-contain object-left max-h-[60px] md:max-h-[75px] logo-glow"
                // @ts-ignore
                fetchPriority="high"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center border border-primary/10">
                <Cpu className="w-6 h-6 text-primary/40" />
              </div>
            )}
          </Link>
        </div>

        {/* Desktop Search */}
        <div className="hidden lg:flex flex-1 max-w-md relative group mx-4">
          <Input 
            placeholder={safeSearchPlaceholder} 
            className="bg-muted/50 border-transparent focus:bg-background focus:border-primary/50 h-11 pl-12 pr-10 rounded-2xl transition-all text-sm shadow-sm w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          {searchQuery && (
            <button 
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted text-muted-foreground transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Icons Area */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Button variant="ghost" size="icon" className="lg:hidden hover:bg-muted rounded-full" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            {isSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </Button>

          <Link href={user ? '/account' : '/login'}>
            <Button variant="ghost" size="icon" className="hover:bg-muted rounded-full group relative h-10 w-10">
              <User className={`w-5 h-5 ${user ? 'text-primary' : 'text-foreground'}`} />
              {user && <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-background"></span>}
            </Button>
          </Link>

          <CartDrawer />

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="hover:bg-muted rounded-full h-10 w-10">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-background border-l border-border w-[300px] flex flex-col p-6 overflow-hidden">
              <SheetHeader className="mb-6">
                <SheetTitle className="text-primary font-black text-2xl text-left uppercase tracking-tighter">{t('nav.storeMenu')}</SheetTitle>
              </SheetHeader>
              
              <div className="flex flex-col gap-2 flex-1 overflow-y-auto no-scrollbar pr-2">
                <SheetClose asChild>
                  <Link href="/" className="flex items-center gap-3 text-sm font-black p-4 rounded-2xl bg-muted/30 text-foreground hover:bg-primary/5 hover:text-primary transition-all uppercase tracking-widest border border-transparent hover:border-primary/10">
                    <LayoutGrid className="w-4 h-4" /> {t('nav.home')}
                  </Link>
                </SheetClose>

                <Accordion type="single" collapsible className="w-full space-y-2">
                  <AccordionItem value="categories" className="border-none">
                    <AccordionTrigger className="flex items-center gap-3 text-sm font-black p-4 rounded-2xl bg-muted/30 text-foreground hover:bg-primary/5 hover:text-primary transition-all uppercase tracking-widest border border-transparent hover:no-underline [&[data-state=open]]:bg-primary/5 [&[data-state=open]]:text-primary [&[data-state=open]]:border-primary/10">
                      <div className="flex items-center gap-3">
                        <Package className="w-4 h-4" /> {t('nav.products')}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-0 flex flex-col gap-1 pl-4 border-l-2 border-primary/10 ml-6">
                      <SheetClose asChild>
                        <Link href="/?category=All" className="text-xs font-bold p-3 rounded-xl hover:bg-muted text-muted-foreground hover:text-primary transition-all flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-current opacity-40"></div>
                          {t('nav.viewAll')}
                        </Link>
                      </SheetClose>
                      {categories?.map((cat) => (
                        <SheetClose asChild key={cat.id}>
                          <Link href={`/?category=${encodeURIComponent(cat.name)}`} className="text-xs font-bold p-3 rounded-xl hover:bg-muted text-muted-foreground hover:text-primary transition-all flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-current opacity-40"></div>
                            {cat.name}
                          </Link>
                        </SheetClose>
                      ))}
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="company" className="border-none">
                    <AccordionTrigger className="flex items-center gap-3 text-sm font-black p-4 rounded-2xl bg-muted/30 text-foreground hover:bg-primary/5 hover:text-primary transition-all uppercase tracking-widest border border-transparent hover:no-underline [&[data-state=open]]:bg-primary/5 [&[data-state=open]]:text-primary [&[data-state=open]]:border-primary/10">
                      <div className="flex items-center gap-3">
                        <Info className="w-4 h-4" /> {t('nav.company')}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-0 flex flex-col gap-1 pl-4 border-l-2 border-primary/10 ml-6">
                      <SheetClose asChild>
                        <Link href="/about" className="text-xs font-bold p-3 rounded-xl hover:bg-muted text-muted-foreground hover:text-primary transition-all flex items-center gap-3">
                          <Info className="w-3.5 h-3.5 opacity-60" /> {t('nav.about')}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/contact" className="text-xs font-bold p-3 rounded-xl hover:bg-muted text-muted-foreground hover:text-primary transition-all flex items-center gap-3">
                          <MessageSquare className="w-3.5 h-3.5 opacity-60" /> {t('nav.contact')}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/faq" className="text-xs font-bold p-3 rounded-xl hover:bg-muted text-muted-foreground hover:text-primary transition-all flex items-center gap-3">
                          <HelpCircle className="w-3.5 h-3.5 opacity-60" /> {t('nav.faq')}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/privacy" className="text-xs font-bold p-3 rounded-xl hover:bg-muted text-muted-foreground hover:text-primary transition-all flex items-center gap-3">
                          <ShieldCheck className="w-3.5 h-3.5 opacity-60" /> {t('nav.privacy')}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/terms" className="text-xs font-bold p-3 rounded-xl hover:bg-muted text-muted-foreground hover:text-primary transition-all flex items-center gap-3">
                          <FileText className="w-3.5 h-3.5 opacity-60" /> {t('nav.terms')}
                        </Link>
                      </SheetClose>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                <Separator className="my-4 opacity-50" />
                
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-4 mb-2">{t('nav.account')}</p>
                  <SheetClose asChild>
                    <Link href={user ? '/account' : '/login'} className="text-sm font-bold p-4 rounded-2xl bg-muted/20 hover:bg-muted text-foreground flex items-center gap-3 transition-all border border-transparent">
                      <div className="w-8 h-8 rounded-lg bg-background flex items-center justify-center border border-border shadow-sm">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      {user ? t('nav.profile') : t('nav.login')}
                    </Link>
                  </SheetClose>
                </div>
              </div>
              
              <div className="mt-auto pt-6 border-t border-border flex flex-col gap-4">
                <div className="px-2">
                  <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-3">{t('nav.preferences')}</p>
                  <div className="flex flex-col gap-3">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-3 h-14 rounded-2xl hover:bg-primary/5 hover:text-primary transition-all font-black text-[10px] uppercase tracking-widest border border-border/50 shadow-sm"
                      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    >
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4 text-primary" />}
                      </div>
                      {theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
                    </Button>

                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-3 h-14 rounded-2xl hover:bg-primary/5 hover:text-primary transition-all font-black text-[10px] uppercase tracking-widest border border-border/50 shadow-sm"
                      onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                    >
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <Languages className="w-4 h-4 text-primary" />
                      </div>
                      {t('nav.switchLanguage')}
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {/* Mobile Search Overlay */}
      {isSearchOpen && (
        <div className="lg:hidden p-4 bg-background border-b border-border animate-in slide-in-from-top duration-300">
          <div className="relative">
            <Input 
              placeholder={safeSearchPlaceholder} 
              className="bg-muted border-none h-12 pl-12 pr-10 rounded-xl text-sm shadow-inner w-full" 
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
