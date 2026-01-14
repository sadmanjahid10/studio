import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from './ui/button';

const banners = [
  {
    id: 1,
    image: 'https://picsum.photos/seed/gadget1/1200/500',
    title: 'Latest Gadgets Collection',
    description: 'Explore the future of tech today.',
    hint: 'gadgets technology'
  },
  {
    id: 2,
    image: 'https://picsum.photos/seed/vape1/1200/500',
    title: 'Premium Vape Kits',
    description: 'Experience the smoothest flavors.',
    hint: 'vape smoke'
  },
  {
    id: 3,
    image: 'https://picsum.photos/seed/ejuice1/1200/500',
    title: 'Exotic E-Juice Flavors',
    description: 'A new taste adventure awaits.',
    hint: 'liquid flavor'
  },
];

export default function HeroBanner() {
  return (
    <section className="w-full">
      <Carousel className="w-full">
        <CarouselContent>
          {banners.map((banner) => (
            <CarouselItem key={banner.id}>
              <div className="relative h-[300px] md:h-[500px]">
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  style={{ objectFit: 'cover' }}
                  className="brightness-50"
                  data-ai-hint={banner.hint}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4">
                  <h2 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg">{banner.title}</h2>
                  <p className="text-lg md:text-xl mb-6 max-w-2xl drop-shadow-md">{banner.description}</p>
                  <Button size="lg" variant="default" className="bg-primary hover:bg-primary/90 text-primary-foreground">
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
