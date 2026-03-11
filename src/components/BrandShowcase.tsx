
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
      <div className="bg-muted/30 py-12 border-y border-border flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary/30" />
      </div>
    );
  }

  // If no brands are added yet, don't show the section or show a subtle message
  if (!brands || brands.length === 0) {
    return null;
  }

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
            {brands.sort((a, b) => (a.order || 0) - (b.order || 0)).map((brand) => (
              <CarouselItem key={brand.id} className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6">
                <div className="flex items-center justify-center p-6 h-24 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="max-h-full max-w-full object-contain"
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
