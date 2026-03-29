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

// Subtle, elegant color schemes for category sections
const sectionColors = [
  { 
    bg: 'bg-muted/20', 
    border: 'border-border/50', 
    text: 'text-foreground', 
    accent: 'bg-primary', 
    iconBg: 'bg-primary/5',
    btn: 'border-border hover:border-primary hover:text-primary'
  },
  { 
    bg: 'bg-muted/20', 
    border: 'border-border/50', 
    text: 'text-foreground', 
    accent: 'bg-primary', 
    iconBg: 'bg-primary/5',
    btn: 'border-border hover:border-primary hover:text-primary'
  }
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
    <div className="flex flex-col gap-10 md:gap-16">
      {/* Flash Sale Section */}
      {flashSaleProducts.length > 0 && activeCategory === 'All' && (
        <div className="bg-amber-500/[0.03] py-10 md:py-16 -mx-4 px-4 border-y border-amber-500/10 rounded-[2rem] md:rounded-[3rem] relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 container mx-auto px-4 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500 text-white text-[9px] font-black rounded-full uppercase tracking-[0.2em] mb-1 shadow-lg shadow-amber-500/10">
                <Zap className="w-3 h-3 fill-current" /> {t('home.flashSale.badge')}
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tighter text-foreground uppercase leading-none">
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

      {/* Premium Minimalist Filter Bar - RESTORED VIBRANCY */}
      <div className="py-8 mb-4 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent backdrop-blur-sm rounded-[2rem] px-6 md:px-10 border border-primary/10 shadow-sm">
        <div className="container mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 w-full lg:w-auto">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-[9px] uppercase tracking-[0.3em] text-primary/60 mb-0.5">{t('home.category.segments')}</h3>
                <p className="font-black text-xl uppercase tracking-tighter text-foreground">{t('nav.products')}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto flex-1 justify-end">
              {/* Main Category Select */}
              <div className="w-full sm:w-[240px]">
                <Select value={activeCategory} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="h-14 rounded-2xl bg-white/80 dark:bg-card/80 border-primary/20 font-black uppercase text-[10px] tracking-widest px-5 hover:border-primary transition-all shadow-xl shadow-primary/5">
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="w-4 h-4 text-primary" />
                      <SelectValue placeholder="Category" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-primary/10">
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name} className="font-bold uppercase text-[10px] tracking-widest py-3 cursor-pointer">
                        {cat.name === 'All' ? t('nav.viewAll') : cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sub Category Select */}
              {activeCategory !== 'All' && availableSubCategories.length > 0 && (
                <div className="w-full sm:w-[240px] animate-in fade-in slide-in-from-right-2 duration-300">
                  <Select value={activeSubCategory} onValueChange={handleSubCategoryChange}>
                    <SelectTrigger className="h-14 rounded-2xl bg-white/80 dark:bg-card/80 border-primary/20 font-black uppercase text-[10px] tracking-widest px-5 hover:border-primary transition-all shadow-xl shadow-primary/5">
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-primary" />
                        <SelectValue placeholder="Sub-category" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-primary/10">
                      <SelectItem value="All" className="font-bold uppercase text-[10px] tracking-widest py-3 cursor-pointer">
                        {t('nav.viewAll')}
                      </SelectItem>
                      {availableSubCategories.map((sub) => (
                        <SelectItem key={sub.id} value={sub.name} className="font-bold uppercase text-[10px] tracking-widest py-3 cursor-pointer">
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
          <div className="space-y-16 md:space-y-20 pb-20">
            {categoriesData?.map((cat, i) => {
              const color = sectionColors[i % sectionColors.length] || sectionColors[0];
              return (
                <section key={cat.id} className="animate-in fade-in duration-700">
                  <div className={cn(
                    "p-6 md:p-8 rounded-[2rem] border border-border/40 shadow-sm relative overflow-hidden bg-card/30 group",
                  )}>
                    <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-border/20 pb-6 mb-8 gap-6 relative z-10">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="h-0.5 w-6 rounded-full bg-primary/40"></span>
                          <p className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground">{t('home.category.archive')}</p>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-foreground">
                          {cat.name}
                        </h2>
                      </div>
                      <Button 
                        variant="ghost" 
                        onClick={() => handleCategoryChange(cat.name)}
                        className="font-black uppercase text-[9px] tracking-[0.2em] rounded-xl gap-2 h-10 px-6 transition-all hover:bg-primary/5 hover:text-primary"
                      >
                        {t('home.category.exploreAll')} <ChevronRight className="w-3.5 h-3.5" />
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
          <div className="space-y-10 pb-20 animate-in fade-in duration-500">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-border pb-8 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="h-0.5 w-6 bg-primary/40 rounded-full"></span>
                    <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.3em]">{t('home.category.archive')}</p>
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-foreground">
                    {activeCategory} {activeSubCategory !== 'All' && <span className="text-primary/40 mx-2">/</span>} {activeSubCategory !== 'All' && activeSubCategory}
                  </h2>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={() => handleCategoryChange('All')}
                  className="font-black uppercase text-[9px] tracking-[0.2em] text-muted-foreground hover:text-primary h-10 px-4"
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