
'use client';

import React, { useState } from 'react';
import HeroBanner from '@/components/HeroBanner';
import ProductGrid from '@/components/ProductGrid';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'];

  return (
    <div className="flex flex-col gap-8">
      <HeroBanner />
      
      <div className="container mx-auto px-4 pb-12">
        <div className="flex flex-col items-center gap-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-5xl font-black neon-text text-primary uppercase italic mb-2">
              Dhaka Windows Collection
            </h2>
            <div className="h-1 w-24 bg-primary mx-auto rounded-full neon-border"></div>
          </div>
          
          <Tabs defaultValue="All" className="w-full flex justify-center" onValueChange={setActiveCategory}>
            <TabsList className="bg-slate-900 border border-slate-800 p-1">
              {categories.map((category) => (
                <TabsTrigger 
                  key={category} 
                  value={category}
                  className="data-[state=active]:bg-primary data-[state=active]:text-white font-bold px-4 py-2"
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <ProductGrid category={activeCategory} />
        </div>
      </div>
    </div>
  );
}
