
'use client';

import React from 'react';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function BrandShowcase() {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false })
  );

  const db = useFirestore();
  const brandsRef = useMemoFirebase(() => collection(db, 'brands'), [db]);
  const { data: brands, isLoading } = useCollection(brandsRef);

  if (isLoading) {
    return (
      <div className="bg-muted/5 py-8 md:py-12 border-y border-border">
        <div className="container mx-auto px-4 flex justify-center gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-20 w-32 md:h-24 md:w-48 rounded-xl shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  if (!brands || brands.length === 0) {
    return null;
  }

  return (
    <div className="bg-muted/5 py-8 md:py-12 border-y border-border overflow-hidden">
      <div className="container mx-auto px-4 text-center mb-6">
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-primary mb-1">Authorised Retailer</p>
        <h3 className="text-lg md:text-2xl font-black uppercase tracking-tight">World Class <span className="text-primary">Brands</span></h3>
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
          <CarouselContent className="-ml-2 md:-ml-4">
            {brands.sort((a, b) => (a.order || 0) - (b.order || 0)).map((brand) => (
              <CarouselItem key={brand.id} className="pl-2 md:pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
                <div className="flex items-center justify-center p-2 h-20 md:h-24 transition-all duration-500 bg-white dark:bg-card rounded-xl border border-border shadow-sm hover:shadow-md hover:shadow-primary/5 hover:scale-105 active:scale-95 cursor-pointer group overflow-hidden relative">
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="max-h-[85%] max-w-[90%] object-contain p-0.5 relative z-10"
                    loading="eager"
                  />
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
