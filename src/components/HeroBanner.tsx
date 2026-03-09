
'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronRight, ArrowUpRight } from 'lucide-react';

const banners = [
  {
    id: 1,
    title: 'The Future of Personal Tech',
    subtitle: 'Discover high-performance gadgets and premium hardware curated for modern enthusiasts.',
    image: 'https://picsum.photos/seed/techwhite/1920/1080',
    hint: 'modern technology'
  },
  {
    id: 2,
    title: 'Precision Engineered Mods',
    subtitle: 'Experience the next level of smart electronics and elite vaping hardware.',
    image: 'https://picsum.photos/seed/gadgetwhite/1920/1080',
    hint: 'luxury electronics'
  }
];

export default function HeroBanner() {
  const plugin = React.useRef(
    Autoplay({ delay: 6000, stopOnInteraction: true })
  );

  return (
    <section className="relative w-full overflow-hidden bg-white">
      <Carousel 
        plugins={[plugin.current]}
        className="w-full"
      >
        <CarouselContent>
          {banners.map((banner) => (
            <CarouselItem key={banner.id}>
              <div className="relative h-[450px] md:h-[650px] w-full flex items-center bg-slate-50">
                <div className="absolute inset-0 z-0">
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="object-cover w-full h-full opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent"></div>
                </div>
                
                <div className="container mx-auto px-4 relative z-10">
                  <div className="max-w-xl animate-fade-in">
                    <div className="flex items-center gap-2 mb-6">
                      <span className="h-px w-8 bg-primary"></span>
                      <span className="text-primary font-bold tracking-[0.2em] uppercase text-[10px]">Premium Inventory 2024</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 mb-6 leading-[0.95]">
                      {banner.title}
                    </h1>
                    <p className="text-base md:text-lg text-slate-600 mb-10 max-w-md leading-relaxed font-medium">
                      {banner.subtitle}
                    </p>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <Button size="lg" className="bg-slate-900 hover:bg-primary text-white font-bold rounded-full px-10 h-14 text-sm transition-all shadow-xl shadow-slate-900/10">
                        Explore Collection
                        <ChevronRight className="ml-2 w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="lg" className="text-slate-900 hover:text-primary transition-colors text-sm font-bold flex items-center gap-2">
                        View Lookbook
                        <ArrowUpRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
