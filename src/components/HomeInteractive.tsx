'use client';

import React, { useState } from 'react';
import ProductGrid from '@/components/ProductGrid';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, Package, Zap, ChevronRight, Layers } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';

interface HomeInteractiveProps {
  initialCategory: string;
  initialSubCategory: string;
  initialSearch: string;
}

export default function HomeInteractive({ initialCategory, initialSubCategory, initialSearch }: HomeInteractiveProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeSubCategory, setActiveSubCategory] = useState(initialSubCategory);
  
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

  const handleCategoryChange = (val: string) => {
    setActiveCategory(val);
    setActiveSubCategory('All');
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

  return (
    <div className="flex flex-col gap-12 md:gap-24">
      {/* Flash Sale Section */}
      {flashSaleProducts.length > 0 && activeCategory === 'All' && (
        <div className="bg-amber-500/5 py-12 md:py-20 -mx-4 px-4 border-y border-amber-500/10 rounded-[3rem] md:rounded-[5rem] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 container mx-auto px-4 relative z-10">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-500 text-white text-[10px] font-black rounded-full uppercase tracking-[0.25em] mb-2 shadow-lg shadow-amber-500/20 animate-pulse">
                <Zap className="w-3.5 h-3.5 fill-current" /> Lightning Deals
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-foreground uppercase leading-none">
                Flash <span className="text-amber-500">Sale</span>
              </h2>
              <p className="text-muted-foreground font-bold text-sm uppercase tracking-[0.15em] opacity-70">Premium hardware at limited prices</p>
            </div>
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
              {flashSaleProducts.slice(0, 4).map((product) => (
                <ProductGrid key={product.id} category={product.category} limitToId={product.id} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modern Category Navigation */}
      <div className="sticky top-16 md:top-20 z-30 bg-background/95 backdrop-blur-xl py-6 border-b border-border -mx-4 px-4 shadow-sm">
        <div className="container mx-auto">
          <div className="flex items-center gap-4 mb-4 overflow-hidden">
            <div className="p-2 bg-primary/10 rounded-xl text-primary shrink-0"><Layers className="w-5 h-5" /></div>
            <h3 className="font-black text-[10px] uppercase tracking-[0.4em] text-muted-foreground whitespace-nowrap">Browse by Category</h3>
            <div className="h-px bg-border flex-1"></div>
          </div>
          <Tabs value={activeCategory} onValueChange={handleCategoryChange} className="w-full">
            <TabsList className="bg-muted/30 h-auto p-1.5 flex flex-nowrap w-full justify-start gap-2 overflow-x-auto no-scrollbar rounded-2xl md:rounded-[2rem]">
              {categories.map((cat) => (
                <TabsTrigger 
                  key={cat.id} 
                  value={cat.name}
                  className="
                    data-[state=active]:bg-primary data-[state=active]:text-primary-foreground 
                    data-[state=active]:shadow-xl data-[state=active]:scale-105
                    bg-card border border-border/50 font-black 
                    px-6 md:px-10 py-3 md:py-4 
                    rounded-xl md:rounded-[1.5rem] 
                    text-[10px] md:text-xs uppercase tracking-[0.2em]
                    transition-all duration-300 flex items-center gap-3 
                    whitespace-nowrap min-h-[48px] md:h-14
                    hover:bg-muted/80 hover:border-primary/20
                  "
                >
                  {cat.name === 'All' ? <LayoutGrid className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                  {cat.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="container mx-auto">
        {activeCategory === 'All' ? (
          /* HOMEPAGE VIEW: High-end Categorized Blocks */
          <div className="space-y-24 md:space-y-32 pb-20">
            {categoriesData?.map((cat) => (
              <section key={cat.id} className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <div className="p-8 md:p-16 bg-card/40 rounded-[3rem] md:rounded-[4.5rem] border border-border/60 shadow-2xl shadow-primary/5 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                  
                  <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-border/50 pb-10 mb-12 gap-8 relative z-10">
                    <div className="space-y-5">
                      <div className="flex items-center gap-3">
                        <span className="h-1 w-10 bg-primary rounded-full"></span>
                        <p className="text-[9px] md:text-[10px] font-black text-primary uppercase tracking-[0.5em]">Inventory Segment</p>
                      </div>
                      <div className="inline-flex px-10 py-5 bg-primary/5 border border-primary/10 rounded-[2rem] shadow-sm backdrop-blur-sm">
                        <h2 className="text-2xl md:text-5xl font-black uppercase tracking-tight text-slate-900 dark:text-foreground">
                          {cat.name}
                        </h2>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => handleCategoryChange(cat.name)}
                      className="font-black uppercase text-[10px] tracking-[0.25em] text-primary border-primary/20 hover:bg-primary hover:text-white rounded-2xl gap-3 h-14 px-10 transition-all group shadow-lg"
                    >
                      Explore All <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                  
                  <div className="relative z-10">
                    <ProductGrid category={cat.name} maxItems={4} />
                  </div>
                </div>
              </section>
            ))}
          </div>
        ) : (
          /* FILTERED VIEW: Detailed Category Display */
          <div className="space-y-12 pb-20 animate-in fade-in duration-700">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-border pb-10 gap-6">
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="h-1 w-10 bg-primary rounded-full"></span>
                    <p className="text-[9px] md:text-[10px] font-black text-primary uppercase tracking-[0.5em]">Collection Archive</p>
                  </div>
                  <div className="inline-flex px-12 py-6 bg-primary/5 border-2 border-primary/10 rounded-[2.5rem] shadow-sm">
                    <h2 className="text-3xl md:text-6xl font-black uppercase tracking-tight text-primary">
                      {activeCategory}
                    </h2>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={() => handleCategoryChange('All')}
                  className="font-black uppercase text-[10px] tracking-[0.3em] text-muted-foreground hover:text-primary rounded-xl h-12"
                >
                  Back to Home
                </Button>
              </div>

              {availableSubCategories.length > 0 && (
                <div className="bg-muted/20 p-5 rounded-[2.5rem] border border-border/50">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setActiveSubCategory('All')}
                      className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] transition-all ${
                        activeSubCategory === 'All' 
                          ? 'bg-primary text-white shadow-xl shadow-primary/30 scale-105' 
                          : 'bg-background text-muted-foreground hover:bg-muted border border-border'
                      }`}
                    >
                      All {activeCategory}
                    </button>
                    {availableSubCategories.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => setActiveSubCategory(sub.name)}
                        className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.25em] transition-all ${
                          activeSubCategory === sub.name 
                            ? 'bg-primary text-white shadow-xl shadow-primary/30 scale-105' 
                            : 'bg-background text-muted-foreground hover:bg-muted border border-border'
                      }`}
                      >
                        {sub.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <ProductGrid category={activeCategory} subCategory={activeSubCategory} />
          </div>
        )}
      </div>
    </div>
  );
}
