
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import HeroBanner from '@/components/HeroBanner';
import ProductGrid from '@/components/ProductGrid';
import BrandShowcase from '@/components/BrandShowcase';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, Package, Zap, ArrowRight, ChevronRight } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useSearchParams } from 'next/navigation';
import LoadingSpinner from '@/components/LoadingSpinner';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

function HomeContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || 'All';
  const subCategoryParam = searchParams.get('subcategory') || 'All';
  
  const [activeCategory, setActiveCategory] = useState(categoryParam);
  const [activeSubCategory, setActiveSubCategory] = useState(subCategoryParam);
  
  const db = useFirestore();
  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categoriesData } = useCollection(categoriesRef);

  const subCategoriesRef = useMemoFirebase(() => collection(db, 'subcategories'), [db]);
  const { data: subCategoriesData } = useCollection(subCategoriesRef);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: allProducts } = useCollection(productsRef);

  const flashSaleProducts = allProducts?.filter(p => p.isFlashSale && p.stockStatus !== 'Out of Stock') || [];

  const categories = categoriesData ? [
    { id: 'all', name: 'All' },
    ...categoriesData
  ] : [{ id: 'all', name: 'All' }];

  const currentCategory = categoriesData?.find(c => c.name === activeCategory);
  const availableSubCategories = subCategoriesData?.filter(s => s.categoryId === currentCategory?.id) || [];

  // Sync state with URL search parameters
  useEffect(() => {
    setActiveCategory(categoryParam);
    setActiveSubCategory(subCategoryParam);
  }, [categoryParam, subCategoryParam]);

  const handleCategoryChange = (val: string) => {
    setActiveCategory(val);
    setActiveSubCategory('All');
    // We don't necessarily need to update the URL here unless we want to persist it across reloads
  };

  return (
    <div className="flex flex-col bg-background">
      <HeroBanner />
      
      <BrandShowcase />

      {/* Flash Sale Section */}
      {flashSaleProducts.length > 0 && (
        <div className="bg-amber-500/5 py-16 md:py-24 border-y border-amber-500/10 overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500 text-white text-[10px] font-black rounded-full uppercase tracking-widest mb-2 animate-pulse">
                  <Zap className="w-3.5 h-3.5 fill-current" /> LIMITED TIME OFFER
                </div>
                <h2 className="text-3xl md:text-6xl font-black tracking-tighter text-foreground uppercase leading-none">
                  Flash <span className="text-amber-500">Deals</span>
                </h2>
                <p className="text-muted-foreground text-sm md:text-lg font-medium">Grab these high-performance gadgets before they're gone!</p>
              </div>
              <Link href="/?category=All" className="group flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-600 hover:text-amber-700 transition-colors">
                View All Deals <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
              {flashSaleProducts.slice(0, 4).map((product) => (
                <ProductGrid key={product.id} category={product.category} limitToId={product.id} />
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div id="shop-section" className="container mx-auto px-4 mt-12 md:mt-20">
        <div className="flex flex-col gap-8 md:gap-12">
          <div className="flex flex-col gap-6 pb-6 md:pb-10 border-b border-border">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-block px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-widest mb-2">
                  Curated Selection
                </div>
                <h2 className="text-3xl md:text-5xl font-black tracking-tight text-foreground uppercase leading-none">
                  Featured <span className="text-primary">Inventory</span>
                </h2>
                <p className="text-muted-foreground text-sm font-medium">Browse our exclusive range of precision hardware.</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <Tabs value={activeCategory} onValueChange={handleCategoryChange} className="w-full">
                <TabsList className="bg-transparent h-auto p-0 flex flex-wrap w-full justify-start gap-2 md:gap-3">
                  {categories.map((cat) => (
                    <TabsTrigger 
                      key={cat.id} 
                      value={cat.name}
                      className="
                        data-[state=active]:bg-primary data-[state=active]:text-primary-foreground 
                        data-[state=active]:shadow-lg data-[state=active]:shadow-primary/20
                        bg-card border border-border font-bold 
                        px-4 md:px-8 py-3 md:py-0 
                        rounded-xl md:rounded-2xl 
                        text-[10px] md:text-xs 
                        transition-all flex items-center gap-2 
                        whitespace-nowrap min-h-[48px] md:h-14 
                        basis-[calc(33.333%-8px)] sm:basis-auto
                        hover:border-primary/50 hover:bg-muted/50
                      "
                    >
                      {cat.name === 'All' ? <LayoutGrid className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              {/* Sub-category chips */}
              {availableSubCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 animate-in fade-in slide-in-from-left-4 duration-500">
                  <button
                    onClick={() => setActiveSubCategory('All')}
                    className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                      activeSubCategory === 'All' 
                        ? 'bg-primary text-white shadow-md' 
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    All {activeCategory}
                  </button>
                  {availableSubCategories.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setActiveSubCategory(sub.name)}
                      className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeSubCategory === sub.name 
                          ? 'bg-primary text-white shadow-md' 
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <ProductGrid category={activeCategory} subCategory={activeSubCategory} />
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="bg-card border-t border-border py-16 md:py-24 mt-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-slate-950 dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-20 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10 text-center flex flex-col items-center">
              <h3 className="text-2xl md:text-5xl font-black text-white mb-4 uppercase tracking-tighter">Stay Ahead of the Curve</h3>
              <p className="text-slate-400 mb-8 md:mb-10 text-sm md:text-lg max-w-lg mx-auto">Join our inner circle for exclusive early-access drops and elite tech updates.</p>
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <input 
                  className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-6 text-sm text-white placeholder:text-slate-500 h-14 outline-none focus:border-primary transition-all" 
                  placeholder="Enter your email address" 
                />
                <button className="bg-primary text-white px-8 rounded-2xl font-black text-sm hover:scale-105 active:scale-95 transition-all h-14 shadow-xl shadow-primary/20">
                  SUBSCRIBE
                </button>
              </div>
              <p className="mt-6 text-[10px] text-slate-500 font-bold uppercase tracking-widest">No Spam. Just Pure Performance.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[80vh] bg-background">
        <LoadingSpinner />
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
