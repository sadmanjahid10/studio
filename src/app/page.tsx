'use client';

import React, { useState, useEffect, Suspense } from 'react';
import HeroBanner from '@/components/HeroBanner';
import ProductGrid from '@/components/ProductGrid';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, Package } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useSearchParams } from 'next/navigation';
import LoadingSpinner from '@/components/LoadingSpinner';

function HomeContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || 'All';
  const [activeCategory, setActiveCategory] = useState(categoryParam);
  
  const db = useFirestore();
  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categoriesData } = useCollection(categoriesRef);

  const categories = categoriesData ? [
    { id: 'all', name: 'All' },
    ...categoriesData
  ] : [{ id: 'all', name: 'All' }];

  // Sync state with URL search parameters
  useEffect(() => {
    setActiveCategory(categoryParam);
  }, [categoryParam]);

  return (
    <div className="flex flex-col bg-background">
      <HeroBanner />
      
      <div id="shop-section" className="container mx-auto px-4 mt-12 md:mt-20">
        <div className="flex flex-col gap-8 md:gap-12">
          <div className="flex flex-col gap-6 pb-6 md:pb-10 border-b border-border">
            <div className="space-y-2">
              <div className="inline-block px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-widest mb-2">
                Curated Selection
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight text-foreground uppercase">
                Featured <span className="text-primary">Inventory</span>
              </h2>
              <p className="text-muted-foreground text-sm font-medium">Browse our exclusive range of precision hardware.</p>
            </div>
            
            <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
              <div className="w-full">
                <TabsList className="bg-card border border-border p-1.5 h-auto md:h-14 rounded-2xl shadow-sm flex flex-wrap md:flex-nowrap w-full justify-start gap-2">
                  {categories.map((cat) => (
                    <TabsTrigger 
                      key={cat.id} 
                      value={cat.name}
                      className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold px-4 md:px-6 py-2 md:py-0 rounded-xl text-[10px] md:text-xs transition-all flex items-center gap-2 whitespace-nowrap min-h-[40px] md:h-full flex-1 md:flex-initial justify-center"
                    >
                      {cat.name === 'All' ? <LayoutGrid className="w-3.5 h-3.5" /> : <Package className="w-3.5 h-3.5" />}
                      {cat.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
            </Tabs>
          </div>

          <ProductGrid category={activeCategory} />
        </div>
      </div>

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
