
'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronRight } from 'lucide-react';

const banners = [
  {
    id: 1,
    title: 'Precision Tech Collection',
    subtitle: 'High-performance gadgets and premium vaping hardware for the modern enthusiast.',
    image: 'https://picsum.photos/seed/tech1/1920/1080',
    hint: 'premium tech'
  },
  {
    id: 2,
    title: 'Smart Gadget Drops',
    subtitle: 'Experience the next level of smart home and personal electronics.',
    image: 'https://picsum.photos/seed/gadget2/1920/1080',
    hint: 'minimalist electronics'
  }
];

export default function HeroBanner() {
  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  return (
    <section className="relative w-full overflow-hidden">
      <Carousel 
        plugins={[plugin.current]}
        className="w-full"
      >
        <CarouselContent>
          {banners.map((banner) => (
            <CarouselItem key={banner.id}>
              <div className="relative h-[400px] md:h-[600px] w-full flex items-center">
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  className="object-cover brightness-[0.4]"
                  priority
                  data-ai-hint={banner.hint}
                />
                
                <div className="container mx-auto px-4 relative z-10">
                  <div className="max-w-2xl animate-fade-in">
                    <span className="text-primary font-bold tracking-widest uppercase text-xs mb-4 block">New Arrivals 2024</span>
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6 leading-tight">
                      {banner.title}
                    </h1>
                    <p className="text-base md:text-xl text-slate-400 mb-8 max-w-lg leading-relaxed">
                      {banner.subtitle}
                    </p>
                    <div className="flex items-center gap-4">
                      <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold rounded-full px-8 h-12">
                        Shop Now
                        <ChevronRight className="ml-2 w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="lg" className="text-white hover:text-primary transition-colors text-sm font-medium">
                        View Lookbook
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
