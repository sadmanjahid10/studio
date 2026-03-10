
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronRight, ArrowUpRight, Loader2, Image as ImageIcon } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

export default function HeroBanner() {
  const plugin = React.useRef(
    Autoplay({ delay: 6000, stopOnInteraction: true })
  );

  const db = useFirestore();
  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners, isLoading } = useCollection(bannersRef);

  if (isLoading) {
    return (
      <div className="h-[450px] md:h-[650px] w-full flex items-center justify-center bg-muted/20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Fallback banners if none uploaded
  const displayBanners = banners && banners.length > 0 ? banners : [
    {
      id: 'default-1',
      title: 'The Future of Tech is Here',
      subtitle: 'Experience high-performance gadgets and premium hardware curated for modern enthusiasts.',
      imageUrl: 'https://picsum.photos/seed/tech/1920/1080'
    }
  ];

  return (
    <section className="relative w-full overflow-hidden bg-background">
      <Carousel 
        plugins={[plugin.current]}
        className="w-full"
      >
        <CarouselContent>
          {displayBanners.map((banner) => (
            <CarouselItem key={banner.id}>
              <div className="relative h-[450px] md:h-[650px] w-full flex items-center">
                {/* Background Image Layer */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="object-cover w-full h-full opacity-60 dark:opacity-40"
                    data-ai-hint="tech banner"
                  />
                  {/* Dynamic Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent"></div>
                </div>
                
                {/* Content Layer */}
                <div className="container mx-auto px-4 relative z-10">
                  <div className="max-w-xl animate-in fade-in slide-in-from-left-4 duration-1000">
                    <div className="flex items-center gap-2 mb-6">
                      <span className="h-px w-8 bg-primary"></span>
                      <span className="text-primary font-black tracking-[0.2em] uppercase text-[10px]">Premium Collection 2024</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-foreground mb-6 leading-[0.95] uppercase">
                      {banner.title}
                    </h1>
                    <p className="text-base md:text-lg text-muted-foreground mb-10 max-w-md leading-relaxed font-bold">
                      {banner.subtitle}
                    </p>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-black rounded-2xl px-10 h-16 text-sm transition-all shadow-2xl shadow-primary/20 uppercase tracking-widest">
                        Explore Now
                        <ChevronRight className="ml-2 w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="lg" className="text-foreground hover:text-primary transition-colors text-sm font-black flex items-center gap-2 uppercase tracking-widest">
                        Our Vision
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
