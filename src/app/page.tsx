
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
      
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center gap-6">
          <h2 className="text-3xl font-bold neon-text text-primary">Explore Our Collection</h2>
          
          <Tabs defaultValue="All" className="w-full flex justify-center" onValueChange={setActiveCategory}>
            <TabsList className="bg-slate-900 border border-slate-800">
              {categories.map((category) => (
                <TabsTrigger 
                  key={category} 
                  value={category}
                  className="data-[state=active]:bg-primary data-[state=active]:text-white"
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
