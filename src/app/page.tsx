
'use client';

import React, { useState } from 'react';
import HeroBanner from '@/components/HeroBanner';
import ProductGrid from '@/components/ProductGrid';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'];

  return (
    <div className="flex flex-col">
      <HeroBanner />
      
      <div className="container mx-auto px-4 mt-16">
        <div className="flex flex-col gap-10">
          {/* Header Section */}
          <div className="text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-900 pb-8">
            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white uppercase">Featured Inventory</h2>
              <p className="text-slate-500 text-sm font-medium">Curated selection of high-end gadgets and hardware.</p>
            </div>
            
            {/* Category Tabs */}
            <Tabs defaultValue="All" onValueChange={setActiveCategory}>
              <TabsList className="bg-slate-900/50 p-1 h-10 rounded-lg">
                {categories.map((category) => (
                  <TabsTrigger 
                    key={category} 
                    value={category}
                    className="data-[state=active]:bg-white data-[state=active]:text-slate-950 font-bold px-4 rounded-md text-xs transition-all"
                  >
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Product Grid */}
          <ProductGrid category={activeCategory} />
        </div>
      </div>

      {/* Footer-like CTA */}
      <div className="bg-slate-900/20 border-t border-slate-900 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-xl">
            <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">Stay Connected</h3>
            <p className="text-slate-500 mb-6 text-sm">Join our network for exclusive hardware drops and tech insights.</p>
            <div className="flex gap-2 max-w-sm">
              <input className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 text-xs h-10" placeholder="your@email.com" />
              <button className="bg-white text-slate-950 px-6 rounded-lg font-bold text-xs hover:bg-primary hover:text-white transition-all">SIGN UP</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
