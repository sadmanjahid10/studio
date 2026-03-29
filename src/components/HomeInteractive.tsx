
'use client';

import React, { useState, useEffect } from 'react';
import ProductGrid from '@/components/ProductGrid';
import { LayoutGrid, Package, Zap, ChevronRight, Layers, Filter } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useLanguage } from './LanguageContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface HomeInteractiveProps {
  initialCategory: string;
  initialSubCategory: string;
  initialSearch: string;
}

// Premium color schemes for rotating category sections
const sectionColors = [
  { 
    bg: 'bg-blue-500/5', 
    border: 'border-blue-500/20', 
    text: 'text-blue-600', 
    accent: 'bg-blue-500', 
    iconBg: 'bg-blue-500/10',
    btn: 'border-blue-500/30 text-blue-600 hover:bg-blue-600 hover:text-white'
  },
  { 
    bg: 'bg-emerald-500/5', 
    border: 'border-emerald-500/20', 
    text: 'text-emerald-600', 
    accent: 'bg-emerald-500', 
    iconBg: 'bg-emerald-500/10',
    btn: 'border-emerald-500/30 text-emerald-600 hover:bg-emerald-600 hover:text-white'
  },
  { 
    bg: 'bg-amber-500/5', 
    border: 'border-amber-500/20', 
    text: 'text-amber-600', 
    accent: 'bg-amber-500', 
    iconBg: 'bg-amber-500/10',
    btn: 'border-amber-500/30 text-amber-600 hover:bg-amber-600 hover:text-white'
  },
  { 
    bg: 'bg-purple-500/5', 
    border: 'border-purple-500/20', 
    text: 'text-purple-600', 
    accent: 'bg-purple-500', 
    iconBg: 'bg-purple-500/10',
    btn: 'border-purple-500/30 text-purple-600 hover:bg-purple-600 hover:text-white'
  },
  { 
    bg: 'bg-rose-500/5', 
    border: 'border-rose-500/20', 
    text: 'text-rose-600', 
    accent: 'bg-rose-500', 
    iconBg: 'bg-rose-500/10',
    btn: 'border-rose-500/30 text-rose-600 hover:bg-rose-600 hover:text-white'
  },
];

export default function HomeInteractive({ initialCategory, initialSubCategory, initialSearch }: HomeInteractiveProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeSubCategory, setActiveSubCategory] = useState(initialSubCategory);
  const { t } = useLanguage();
  
  const db = useFirestore();
  
  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categoriesData } = useCollection(categoriesRef);

  const subCategoriesRef = useMemoFirebase(() => collection(db, 'subcategories'), [db]);
  const { data: subCategoriesData } = useCollection(subCategoriesRef);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: allProducts } = useCollection(productsRef);

  useEffect(() => {
    if (initialCategory !== activeCategory) {
      setActiveCategory(initialCategory);
      setActiveSubCategory('All');
      
      if (initialCategory !== 'All') {
        scrollToShop();
      }
    }
  }, [initialCategory]);

  useEffect(() => {
    setActiveSubCategory(initialSubCategory);
  }, [initialSubCategory]);

  const flashSaleProducts = allProducts?.filter(p => p.isFlashSale && p.stockStatus !== 'Out of Stock') || [];

  const categories = categoriesData ? [
    { id: 'all', name: 'All' },
    ...categoriesData
  ] : [{ id: 'all', name: 'All' }];

  const currentCategory = categoriesData?.find(c => c.name === activeCategory);
  const availableSubCategories = subCategoriesData?.filter(s => s.categoryId === currentCategory?.id) || [];

  const scrollToShop = () => {
    const shopSection = document.getElementById('shop-section');
    if (shopSection) {
      const offset = 100;
      const elementPosition = shopSection.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleCategoryChange = (val: string) => {
    setActiveCategory(val);
    setActiveSubCategory('All');
    scrollToShop();
  };

  const handleSubCategoryChange = (val: string) => {
    setActiveSubCategory(val);
    scrollToShop();
  };

  return (
    <div className="flex flex-col gap-10 md:gap-20">
      {/* Flash Sale Section */}
      {flashSaleProducts.length > 0 && activeCategory === 'All' && (
        <div className="bg-amber-500/5 py-10 md:py-16 -mx-4 px-4 border-y border-amber-500/10 rounded-[2.5rem] md:rounded-[4rem] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 container mx-auto px-4 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500 text-white text-[9px] font-black rounded-full uppercase tracking-[0.2em] mb-1 shadow-lg shadow-amber-500/20 animate-pulse">
                <Zap className="w-3 h-3 fill-current" /> {t('home.flashSale.badge')}
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none">
                {t('home.flashSale.title')} <span className="text-amber-500">{t('home.flashSale.subtitle')}</span>
              </h2>
            </div>
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {flashSaleProducts.slice(0, 4).map((product) => (
                <ProductGrid key={product.id} category={product.category} limitToId={product.id} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Dropdown Navigation - Premium Colorful Design */}
      <div className="py-10 mb-4 bg-gradient-to-br from-primary/10 via-background to-primary/5 rounded-[2.5rem] px-8 shadow-2xl shadow-primary/5 border border-primary/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="container mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-5 w-full lg:w-auto">
              <div className="w-14 h-14 bg-primary rounded-[1.25rem] flex items-center justify-center text-white shadow-xl shadow-primary/20 shrink-0 transform -rotate-3 hover:rotate-0 transition-transform">
                <Layers className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-black text-[10px] uppercase tracking-[0.4em] text-primary/60 mb-1">{t('home.category.segments')}</h3>
                <p className="font-black text-2xl uppercase tracking-tighter leading-none text-foreground">{t('nav.products')}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto flex-1 justify-end">
              {/* Main Category Dropdown */}
              <div className="w-full sm:w-[280px] space-y-2">
                <label className="text-[10px] font-black uppercase text-primary/70 tracking-[0.2em] pl-2">{t('footer.categories')}</label>
                <Select value={activeCategory} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="h-16 rounded-2xl bg-white/80 dark:bg-card/80 backdrop-blur-md border-primary/20 shadow-xl shadow-primary/5 font-black uppercase text-[11px] tracking-widest px-6 focus:ring-primary/30 hover:border-primary transition-all group">
                    <div className="flex items-center gap-3">
                      <LayoutGrid className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                      <SelectValue placeholder="All Categories" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-[1.5rem] border-primary/10 shadow-2xl p-2 bg-white/95 dark:bg-card/95 backdrop-blur-xl">
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name} className="font-black uppercase text-[10px] tracking-widest py-4 rounded-xl mb-1 focus:bg-primary focus:text-white cursor-pointer transition-colors">
                        {cat.name === 'All' ? t('nav.viewAll') : cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sub Category Dropdown - Only shows when a specific category is selected */}
              {activeCategory !== 'All' && availableSubCategories.length > 0 && (
                <div className="w-full sm:w-[280px] space-y-2 animate-in fade-in slide-in-from-right-4 duration-500">
                  <label className="text-[10px] font-black uppercase text-primary/70 tracking-[0.2em] pl-2">Filter Sub-category</label>
                  <Select value={activeSubCategory} onValueChange={handleSubCategoryChange}>
                    <SelectTrigger className="h-16 rounded-2xl bg-white/80 dark:bg-card/80 backdrop-blur-md border-primary/20 shadow-xl shadow-primary/5 font-black uppercase text-[11px] tracking-widest px-6 focus:ring-primary/30 hover:border-primary transition-all group">
                      <div className="flex items-center gap-3">
                        <Filter className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                        <SelectValue placeholder="All Sub-categories" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-[1.5rem] border-primary/10 shadow-2xl p-2 bg-white/95 dark:bg-card/95 backdrop-blur-xl">
                      <SelectItem value="All" className="font-black uppercase text-[10px] tracking-widest py-4 rounded-xl mb-1 focus:bg-primary focus:text-white cursor-pointer transition-colors">
                        {t('nav.viewAll')}
                      </SelectItem>
                      {availableSubCategories.map((sub) => (
                        <SelectItem key={sub.id} value={sub.name} className="font-black uppercase text-[10px] tracking-widest py-4 rounded-xl mb-1 focus:bg-primary focus:text-white cursor-pointer transition-colors">
                          {sub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto">
        {activeCategory === 'All' ? (
          <div className="space-y-16 md:space-y-24 pb-20">
            {categoriesData?.map((cat, i) => {
              const color = sectionColors[i % sectionColors.length];
              return (
                <section key={cat.id} className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
                  <div className={cn(
                    "p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border shadow-xl shadow-primary/[0.02] relative overflow-hidden group",
                    color.bg,
                    color.border
                  )}>
                    <div className={cn(
                      "absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700",
                      "dark:from-white/5"
                    )}></div>
                    
                    <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-black/5 dark:border-white/5 pb-6 mb-8 gap-6 relative z-10">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className={cn("h-0.5 w-8 rounded-full", color.accent)}></span>
                          <p className={cn("text-[8px] md:text-[9px] font-black uppercase tracking-[0.4em]", color.text)}>{t('home.category.archive')}</p>
                        </div>
                        <div className={cn(
                          "inline-flex px-6 py-3 border rounded-xl md:rounded-2xl shadow-sm backdrop-blur-sm",
                          "bg-white/80 dark:bg-black/40",
                          color.border
                        )}>
                          <h2 className={cn("text-xl md:text-3xl font-black uppercase tracking-tight", color.text)}>
                            {cat.name}
                          </h2>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={() => handleCategoryChange(cat.name)}
                        className={cn(
                          "font-black uppercase text-[9px] tracking-[0.2em] rounded-xl gap-2.5 h-12 px-8 transition-all group shadow-md bg-white dark:bg-card",
                          color.btn
                        )}
                      >
                        {t('home.category.exploreAll')} <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                    
                    <div className="relative z-10">
                      <ProductGrid category={cat.name} maxItems={4} />
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="space-y-10 pb-20 animate-in fade-in duration-700">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-border pb-8 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-0.5 w-8 bg-primary rounded-full"></span>
                    <p className="text-[8px] md:text-[9px] font-black text-primary/60 uppercase tracking-[0.4em]">{t('home.category.archive')}</p>
                  </div>
                  <div className="inline-flex px-8 py-4 bg-primary/5 border-2 border-primary/10 rounded-2xl shadow-sm">
                    <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-primary">
                      {activeCategory} {activeSubCategory !== 'All' && ` > ${activeSubCategory}`}
                    </h2>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={() => handleCategoryChange('All')}
                  className="font-black uppercase text-[9px] tracking-[0.2em] text-muted-foreground hover:text-primary rounded-xl h-10"
                >
                  {t('nav.home')}
                </Button>
              </div>
            </div>
            <ProductGrid category={activeCategory} subCategory={activeSubCategory} />
          </div>
        )}
      </div>
    </div>
  );
}
