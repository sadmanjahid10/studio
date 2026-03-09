
'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronRight, Sparkles } from 'lucide-react';

const banners = [
  {
    id: 1,
    title: 'FUTURE OF VAPING',
    subtitle: 'EXPERIENCE THE PUREST FLAVOR WITH OUR NEXT-GEN COLLECTION.',
    image: 'https://picsum.photos/seed/vape7/1920/1080',
    hint: 'vape technology'
  },
  {
    id: 2,
    title: 'SMART TECH GEAR',
    subtitle: 'PREMIUM GADGETS FOR THE MODERN DIGITAL ARCHITECT.',
    image: 'https://picsum.photos/seed/gadget9/1920/1080',
    hint: 'tech lifestyle'
  }
];

export default function HeroBanner() {
  const plugin = React.useRef(
    Autoplay({ delay: 6000, stopOnInteraction: true })
  );

  return (
    <section className="relative w-full overflow-hidden border-b border-slate-800/50">
      <Carousel 
        plugins={[plugin.current]}
        className="w-full"
      >
        <CarouselContent>
          {banners.map((banner) => (
            <CarouselItem key={banner.id}>
              <div className="relative h-[500px] md:h-[750px] w-full flex items-center justify-center">
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  className="object-cover brightness-[0.35] contrast-125"
                  priority
                  data-ai-hint={banner.hint}
                />
                
                {/* Overlay Gradients */}
                <div className="absolute inset-0 hero-gradient"></div>
                <div className="absolute inset-0 bg-primary/5 mix-blend-overlay"></div>

                <div className="relative z-10 text-center px-4 max-w-5xl animate-in fade-in zoom-in duration-1000">
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <div className="h-px w-12 bg-primary"></div>
                    <Sparkles className="w-5 h-5 text-primary" />
                    <span className="text-primary font-black tracking-[0.4em] uppercase text-xs">Exclusive Collection</span>
                    <Sparkles className="w-5 h-5 text-primary" />
                    <div className="h-px w-12 bg-primary"></div>
                  </div>
                  
                  <h1 className="text-5xl md:text-9xl font-black uppercase tracking-tighter text-white mb-6 italic neon-text leading-tight">
                    {banner.title}
                  </h1>
                  
                  <p className="text-lg md:text-2xl text-slate-300 mb-10 max-w-2xl mx-auto font-medium italic tracking-tight opacity-90">
                    {banner.subtitle}
                  </p>
                  
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-black h-16 px-12 rounded-2xl neon-border text-lg tracking-tighter italic group">
                      EXPLORE NOW
                      <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <Button variant="outline" size="lg" className="border-slate-700 hover:bg-white/5 text-white font-black h-16 px-12 rounded-2xl text-lg tracking-tighter italic">
                      LATEST DROPS
                    </Button>
                  </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-10 left-10 hidden lg:block">
                  <div className="text-slate-500 font-black text-[10px] tracking-[0.5em] rotate-90 origin-left uppercase">
                    EST. 2024 / DHAKA WINDOWS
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
