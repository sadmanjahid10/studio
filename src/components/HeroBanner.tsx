
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronRight, ArrowUpRight, ChevronLeft } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from './LanguageContext';

export default function HeroBanner() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const { t } = useLanguage();

  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  const db = useFirestore();
  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners, isLoading } = useCollection(bannersRef);

  useEffect(() => {
    if (!api) return;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  const handleGetStarted = () => {
    const shopSection = document.getElementById('shop-section');
    if (shopSection) {
      shopSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="h-[450px] md:h-[650px] w-full bg-muted/10 relative overflow-hidden">
        <div className="container mx-auto px-4 h-full flex flex-col justify-center gap-6">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-20 md:h-32 w-full md:w-2/3 rounded-2xl" />
          <Skeleton className="h-10 w-1/2 md:w-1/3 rounded-xl" />
          <div className="flex gap-4">
            <Skeleton className="h-16 w-40 rounded-2xl" />
            <Skeleton className="h-16 w-40 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const displayBanners = banners && banners.length > 0 ? banners : [
    {
      id: 'default-1',
      title: 'Premium Gadget Collection',
      subtitle: 'Experience high-performance hardware and exclusive tech curated for you.',
      imageUrl: 'https://picsum.photos/seed/tech1/1920/1080'
    }
  ];

  return (
    <section className="relative w-full overflow-hidden bg-background group">
      <Carousel 
        setApi={setApi}
        plugins={[plugin.current]}
        className="w-full"
      >
        <CarouselContent>
          {displayBanners.map((banner, index) => (
            <CarouselItem key={banner.id}>
              <div className="relative h-[450px] md:h-[650px] w-full flex items-center">
                <div className="absolute inset-0 z-0">
                  <Image
                    src={banner.imageUrl}
                    alt={banner.title}
                    fill
                    priority={index === 0}
                    className="object-cover opacity-70 dark:opacity-40"
                    sizes="100vw"
                    data-ai-hint="luxury tech banner"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent"></div>
                </div>
                
                <div className="container mx-auto px-4 relative z-10">
                  <div className="max-w-2xl animate-in fade-in slide-in-from-left-8 duration-1000">
                    <div className="flex items-center gap-3 mb-6">
                      <span className="h-1 w-12 bg-primary rounded-full"></span>
                      <span className="text-primary font-black tracking-[0.3em] uppercase text-[10px]">{t('home.hero.badge')}</span>
                    </div>
                    <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-foreground mb-6 leading-[0.9] uppercase">
                      {banner.title}
                    </h1>
                    <p className="text-sm md:text-xl text-muted-foreground mb-10 max-w-lg leading-relaxed font-bold border-l-4 border-primary pl-6">
                      {banner.subtitle}
                    </p>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <Button 
                        size="lg" 
                        onClick={handleGetStarted}
                        className="bg-primary hover:scale-105 text-primary-foreground font-black rounded-2xl px-10 h-16 text-sm transition-all shadow-2xl shadow-primary/30 uppercase tracking-widest"
                      >
                        {t('home.hero.getStarted')}
                        <ChevronRight className="ml-2 w-4 h-4" />
                      </Button>
                      <Link href="/about">
                        <Button variant="ghost" size="lg" className="text-foreground hover:text-primary transition-all text-sm font-black flex items-center gap-2 uppercase tracking-widest">
                          {t('home.hero.learnMore')}
                          <ArrowUpRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {count > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
            {displayBanners.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "h-1.5 transition-all duration-300 rounded-full",
                  current === index ? "w-10 bg-primary" : "w-2 bg-muted-foreground/30 hover:bg-primary/50"
                )}
              />
            ))}
          </div>
        )}

        {count > 1 && (
          <>
            <button 
              onClick={() => api?.scrollPrev()}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-background/20 backdrop-blur-md border border-white/10 flex items-center justify-center text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={() => api?.scrollNext()}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-background/20 backdrop-blur-md border border-white/10 flex items-center justify-center text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </Carousel>
    </section>
  );
}
