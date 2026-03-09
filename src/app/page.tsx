
'use client';

import React, { useState } from 'react';
import HeroBanner from '@/components/HeroBanner';
import ProductGrid from '@/components/ProductGrid';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles } from 'lucide-react';

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'];

  return (
    <div className="flex flex-col gap-12">
      <HeroBanner />
      
      <div className="container mx-auto px-4 pb-20">
        <div className="flex flex-col items-center gap-12">
          {/* Section Header */}
          <div className="relative text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              <span className="text-primary font-black tracking-[0.3em] uppercase text-xs">Premium Inventory</span>
              <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <h2 className="text-4xl md:text-6xl font-black neon-text text-primary uppercase italic tracking-tighter mb-4">
              COMMAND THE FUTURE
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto font-medium italic text-sm md:text-base">
              Experience next-generation vaping technology and premium smart gadgets curated for the elite enthusiast.
            </p>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full opacity-50"></div>
          </div>
          
          {/* Category Tabs */}
          <Tabs defaultValue="All" className="w-full flex justify-center mt-4" onValueChange={setActiveCategory}>
            <TabsList className="bg-slate-900/50 backdrop-blur-md border border-slate-800/50 p-1.5 h-auto rounded-2xl flex-wrap justify-center sm:flex-nowrap">
              {categories.map((category) => (
                <TabsTrigger 
                  key={category} 
                  value={category}
                  className="data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:neon-border font-black px-6 py-3 rounded-xl transition-all uppercase tracking-tighter italic text-xs md:text-sm"
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* Product Grid */}
          <ProductGrid category={activeCategory} />
        </div>
      </div>

      {/* Footer-like CTA */}
      <div className="bg-slate-900/30 border-y border-slate-800/50 py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-black text-white mb-4 italic tracking-tighter">JOIN THE DHAKA WINDOWS ELITE</h3>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">Get notified about exclusive drops and high-end hardware arrivals before anyone else.</p>
          <div className="flex max-w-sm mx-auto gap-2">
            <input className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 text-sm" placeholder="ENTER YOUR EMAIL" />
            <button className="bg-primary text-white px-6 py-3 rounded-xl font-black italic tracking-tighter hover:neon-border transition-all">SUBSCRIBE</button>
          </div>
        </div>
      </div>
    </div>
  );
}
