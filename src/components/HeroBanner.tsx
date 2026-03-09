
'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';

const banners = [
  {
    id: 1,
    title: 'Next Gen Vaping',
    subtitle: 'Experience the purest flavor with our new Mod collection.',
    image: 'https://picsum.photos/seed/vape7/1920/1080',
    hint: 'vape shop'
  },
  {
    id: 2,
    title: 'Smart Tech Gear',
    subtitle: 'The latest smartwatches and wireless audio at your fingertips.',
    image: 'https://picsum.photos/seed/gadget9/1920/1080',
    hint: 'gadgets technology'
  },
  {
    id: 3,
    title: 'Premium E-Juices',
    subtitle: 'Imported flavors for a smooth, consistent cloud.',
    image: 'https://picsum.photos/seed/juice4/1920/1080',
    hint: 'vape liquid'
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
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          {banners.map((banner) => (
            <CarouselItem key={banner.id}>
              <div className="relative h-[400px] md:h-[600px] w-full flex items-center justify-center">
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  className="object-cover brightness-[0.4]"
                  priority
                  data-ai-hint={banner.hint}
                />
                <div className="relative z-10 text-center px-4 max-w-4xl">
                  <h1 className="text-4xl md:text-7xl font-black uppercase tracking-tighter text-white mb-4 italic neon-text">
                    {banner.title}
                  </h1>
                  <p className="text-lg md:text-2xl text-slate-300 mb-8 max-w-2xl mx-auto">
                    {banner.subtitle}
                  </p>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-bold h-14 px-10 rounded-full neon-border">
                    Shop Now
                  </Button>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
