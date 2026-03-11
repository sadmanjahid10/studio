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
    <div className="bg-muted/30 py-16 md:py-24 border-y border-border overflow-hidden">
      <div className="container mx-auto px-4 text-center mb-12">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-primary mb-3">Authorised Retailer</p>
        <h3 className="text-2xl md:text-4xl font-black uppercase tracking-tight">World Class <span className="text-primary">Brands</span></h3>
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
                <div className="flex items-center justify-center p-4 h-32 md:h-44 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-500 bg-white/50 dark:bg-white/5 rounded-[2rem] border border-transparent hover:border-primary/10 hover:shadow-xl hover:shadow-primary/5">
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="max-h-full max-w-full object-contain p-2"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </div>
  );
}
