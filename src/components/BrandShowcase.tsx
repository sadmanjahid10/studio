
'use client';

import React from 'react';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import placeholderData from '@/app/lib/placeholder-images.json';

export default function BrandShowcase() {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false })
  );

  const brands = placeholderData.brands || [];

  return (
    <div className="bg-muted/30 py-12 border-y border-border">
      <div className="container mx-auto px-4 text-center mb-8">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-2">Authorised Retailer</p>
        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight">World Class <span className="text-primary">Brands</span></h3>
      </div>
      
      <div className="container mx-auto px-4 overflow-hidden">
        <Carousel
          plugins={[plugin.current]}
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {brands.map((brand) => (
              <CarouselItem key={brand.id} className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6">
                <div className="flex items-center justify-center p-6 h-24 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                  <img
                    src={brand.url}
                    alt={brand.hint}
                    className="max-h-full max-w-full object-contain"
                    data-ai-hint={brand.hint}
                  />
                </div>
              </CarouselItem>
            ))}
            {/* Duplicate for infinite feel if needed, but carousel handles loop */}
          </CarouselContent>
        </Carousel>
      </div>
    </div>
  );
}
