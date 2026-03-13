'use client';

import React from 'react';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

export default function BrandShowcase() {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false })
  );

  const db = useFirestore();
  const brandsRef = useMemoFirebase(() => collection(db, 'brands'), [db]);
  const { data: brands, isLoading } = useCollection(brandsRef);

  if (isLoading) {
    return (
      <div className="bg-muted/30 py-16 border-y border-border flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary/30" />
      </div>
    );
  }

  if (!brands || brands.length === 0) {
    return null;
  }

  return (
    <div className="bg-muted/10 py-12 md:py-16 border-y border-border overflow-hidden">
      <div className="container mx-auto px-4 text-center mb-8">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-primary mb-2">Authorised Retailer</p>
        <h3 className="text-xl md:text-3xl font-black uppercase tracking-tight">World Class <span className="text-primary">Brands</span></h3>
      </div>
      
      <div className="container mx-auto px-4">
        <Carousel
          plugins={[plugin.current]}
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4 md:-ml-8">
            {brands.sort((a, b) => (a.order || 0) - (b.order || 0)).map((brand) => (
              <CarouselItem key={brand.id} className="pl-4 md:pl-8 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
                {/* Updated height to make boxes smaller as requested */}
                <div className="flex items-center justify-center p-4 h-24 md:h-32 transition-all duration-500 bg-white dark:bg-card rounded-2xl border border-border shadow-sm hover:shadow-lg hover:shadow-primary/5 hover:scale-105 active:scale-95 cursor-pointer group overflow-hidden relative">
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="max-h-[75%] max-w-[85%] object-contain p-1 relative z-10"
                  />
                  {/* Subtle background glow on hover */}
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </div>
  );
}
