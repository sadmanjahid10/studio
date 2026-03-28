
'use client';

import React, { useState, useEffect } from 'react';
import ProductGrid from '@/components/ProductGrid';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, Package, Zap, ArrowRight } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import Link from 'next/link';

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
  };

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      {/* Flash Sale Section Inside Interactive */}
      {flashSaleProducts.length > 0 && activeCategory === 'All' && (
        <div className="bg-amber-500/5 py-12 -mx-4 px-4 md:py-16 border-y border-amber-500/10 mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500 text-white text-[10px] font-black rounded-full uppercase tracking-widest mb-2 animate-pulse">
                <Zap className="w-3.5 h-3.5 fill-current" /> LIMITED TIME OFFER
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-foreground uppercase leading-none">
                Flash <span className="text-amber-500">Deals</span>
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {flashSaleProducts.slice(0, 4).map((product) => (
              <ProductGrid key={product.id} category={product.category} limitToId={product.id} />
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-6 pb-6 md:pb-10 border-b border-border">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-block px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-widest mb-2">
              Curated Selection
            </div>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-foreground uppercase leading-none">
              Featured <span className="text-primary">Inventory</span>
            </h2>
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
  );
}
