'use client';

import React, { useState } from 'react';
import ProductGrid from '@/components/ProductGrid';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, Package, Zap, ChevronRight } from 'lucide-react';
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
    // Scroll back to shop section when changing category
    const shopSection = document.getElementById('shop-section');
    if (shopSection) {
      shopSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col gap-12 md:gap-20">
      {/* Flash Sale Section - Always on top when in 'All' view */}
      {flashSaleProducts.length > 0 && activeCategory === 'All' && (
        <div className="bg-amber-500/5 py-12 -mx-4 px-4 md:py-16 border-y border-amber-500/10 mb-4 rounded-[2.5rem] md:rounded-[4rem]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 container mx-auto px-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500 text-white text-[10px] font-black rounded-full uppercase tracking-widest mb-2 animate-pulse">
                <Zap className="w-3.5 h-3.5 fill-current" /> LIMITED TIME OFFER
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none">
                Flash <span className="text-amber-500">Deals</span>
              </h2>
            </div>
          </div>
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
              {flashSaleProducts.slice(0, 4).map((product) => (
                <ProductGrid key={product.id} category={product.category} limitToId={product.id} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Filter Tabs */}
      <div className="sticky top-16 md:top-24 z-30 bg-background/95 backdrop-blur-md py-4 border-b border-border -mx-4 px-4">
        <div className="container mx-auto">
          <Tabs value={activeCategory} onValueChange={handleCategoryChange} className="w-full">
            <TabsList className="bg-muted/50 h-auto p-1 flex flex-nowrap w-full justify-start gap-1 overflow-x-auto no-scrollbar rounded-2xl">
              {categories.map((cat) => (
                <TabsTrigger 
                  key={cat.id} 
                  value={cat.name}
                  className="
                    data-[state=active]:bg-primary data-[state=active]:text-primary-foreground 
                    data-[state=active]:shadow-lg 
                    bg-transparent font-bold 
                    px-4 md:px-8 py-2 md:py-3 
                    rounded-xl md:rounded-[1.25rem] 
                    text-[10px] md:text-xs 
                    transition-all flex items-center gap-2 
                    whitespace-nowrap min-h-[40px] md:h-12
                    hover:bg-background/50
                  "
                >
                  {cat.name === 'All' ? <LayoutGrid className="w-3.5 h-3.5 md:w-4 md:h-4" /> : <Package className="w-3.5 h-3.5 md:w-4 md:h-4" />}
                  {cat.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="container mx-auto">
        {activeCategory === 'All' ? (
          /* HOMEPAGE VIEW: Categorized Sections */
          <div className="space-y-24 pb-20">
            {categoriesData?.map((cat) => (
              <section key={cat.id} className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 p-6 md:p-10 bg-card/30 rounded-[2.5rem] border border-border/50 shadow-sm">
                <div className="flex items-end justify-between border-b border-border pb-8">
                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] opacity-70 ml-1">Hardware Category</p>
                    <div className="inline-flex px-6 py-3 bg-primary/5 border border-primary/10 rounded-[1.25rem] shadow-sm">
                      <h2 className="text-xl md:text-3xl font-black uppercase tracking-tight text-primary">
                        {cat.name}
                      </h2>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    onClick={() => handleCategoryChange(cat.name)}
                    className="font-black uppercase text-[10px] tracking-widest text-primary hover:bg-primary/5 rounded-xl gap-2 h-10 group mb-1"
                  >
                    See All <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
                <ProductGrid category={cat.name} maxItems={4} />
              </section>
            ))}
          </div>
        ) : (
          /* FILTERED VIEW: Show everything for selected category */
          <div className="space-y-10 pb-20">
            <div className="flex flex-col gap-6">
              <div className="flex items-end justify-between border-b border-border pb-8">
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] opacity-70 ml-1">Browsing Category</p>
                  <div className="inline-flex px-8 py-4 bg-primary/5 border border-primary/10 rounded-[1.5rem] shadow-sm">
                    <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-primary">
                      {activeCategory}
                    </h2>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => handleCategoryChange('All')}
                  className="font-black uppercase text-[10px] tracking-widest border-border rounded-xl h-10 mb-1"
                >
                  Back to All
                </Button>
              </div>

              {availableSubCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setActiveSubCategory('All')}
                    className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                      activeSubCategory === 'All' 
                        ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    All {activeCategory}
                  </button>
                  {availableSubCategories.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setActiveSubCategory(sub.name)}
                      className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeSubCategory === sub.name 
                          ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {sub.name}
                    </button>
                  ))}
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
