
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { 
  ChevronLeft, 
  ShoppingCart, 
  ShieldCheck, 
  Truck, 
  RefreshCcw, 
  Package,
  Zap,
  Star,
  Heart,
  Share2,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/hooks/use-cart';
import ReviewSection from '@/components/ReviewSection';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from './LanguageContext';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from '@/lib/utils';

interface ProductDetailsClientProps {
  id: string;
}

/**
 * Helper component to render formatted text.
 * Supports: 
 * - **bold**
 * - - Bullet points
 * - \n line breaks
 */
function FormattedDescription({ text }: { text: string }) {
  if (!text) return null;

  // Split by double stars for bolding
  const parts = text.split(/(\*\*.*?\*\*)/g);

  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        // Handle Bullet Points
        const isBullet = line.trim().startsWith('- ');
        const cleanLine = isBullet ? line.trim().substring(2) : line;

        // Parse bold within the line
        const boldParts = cleanLine.split(/(\*\*.*?\*\*)/g);

        const content = boldParts.map((part, index) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <span key={index} className="font-black text-foreground underline decoration-primary/30">
                {part.slice(2, -2)}
              </span>
            );
          Part}
          return part;
        });

        if (isBullet) {
          return (
            <div key={i} className="flex gap-2 items-start py-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0 shadow-sm" />
              <p className="flex-1 text-muted-foreground text-xs md:text-sm font-medium leading-relaxed">
                {content}
              </p>
            </div>
          );
        }

        return (
          <p key={i} className="text-muted-foreground text-xs md:text-sm font-medium leading-relaxed min-h-[1.2em]">
            {content}
          </p>
        );
      })}
    </div>
  );
}

export default function ProductDetailsClient({ id }: ProductDetailsClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { addToCart } = useCart();
  const { t, language } = useLanguage();
  const isBN = language === 'bn';
  
  const productRef = useMemoFirebase(() => doc(db, 'products', id), [db, id]);
  const { data: product, isLoading } = useDoc(productRef);
  
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (product?.name) {
      document.title = `${product.name} | Dhaka Windows`;
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [product]);

  useEffect(() => {
    if (!api) return;
    
    setCurrent(api.selectedScrollSnap());
    
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.imageUrls?.[0] || ''
    });
    toast({
      title: t('cart.title'),
      description: `${product.name} ${t('nav.products')} added.`,
    });
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.imageUrls?.[0] || ''
    });
    router.push('/checkout');
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <Skeleton className="aspect-square w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
        <Package className="w-12 h-12 text-muted-foreground/20 mb-4" />
        <h2 className="text-xl font-black uppercase tracking-tight">{t('product.notFound')}</h2>
        <Button variant="outline" className="mt-6 rounded-full h-12 px-8" onClick={() => router.push('/')}>{t('nav.home')}</Button>
      </div>
    );
  }

  const stockText = product.stockStatus === 'In Stock' 
    ? (isBN ? 'স্টক আছে' : 'In Stock')
    : (isBN ? 'স্টক শেষ' : 'Out of Stock');

  const totalImages = product.imageUrls?.length || 0;

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-4 md:py-8">
        {/* Breadcrumb / Back */}
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-all font-black text-[9px] uppercase tracking-widest group"
          >
            <div className="w-8 h-8 rounded-xl border border-border flex items-center justify-center group-hover:bg-primary/5 group-hover:border-primary/20 transition-all">
              <ChevronLeft className="w-4 h-4" />
            </div>
            {t('nav.viewAll')}
          </button>
          
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all">
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button className="w-8 h-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-red-50 hover:bg-red-50 transition-all">
              <Heart className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Media */}
          <div className="lg:col-span-7 space-y-6">
            <div className="relative">
              <Carousel setApi={setApi} className="w-full">
                <CarouselContent>
                  {product.imageUrls?.map((url, index) => (
                    <CarouselItem key={index}>
                      <div className="relative aspect-square rounded-xl md:rounded-3xl overflow-hidden bg-muted/20 border border-border shadow-xl group cursor-zoom-in">
                        <img 
                          src={url} 
                          alt={`${product.name} ${index + 1}`} 
                          className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-105" 
                        />
                      </div>
                    </CarouselItem>
                  ))}
                  {(!product.imageUrls || product.imageUrls.length === 0) && (
                    <CarouselItem>
                      <div className="aspect-square rounded-xl md:rounded-3xl bg-muted/20 border border-border flex items-center justify-center">
                        <Package className="w-16 h-16 text-muted-foreground/10" />
                      </div>
                    </CarouselItem>
                  )}
                </CarouselContent>
                
                {/* Desktop Arrows */}
                <div className="hidden md:block">
                  <button 
                    onClick={() => api?.scrollPrev()}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-black/80 backdrop-blur-md border border-border flex items-center justify-center text-foreground shadow-lg opacity-0 group-hover:opacity-100 transition-all z-20 hover:bg-primary hover:text-white"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button 
                    onClick={() => api?.scrollNext()}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-black/80 backdrop-blur-md border border-border flex items-center justify-center text-foreground shadow-lg opacity-0 group-hover:opacity-100 transition-all z-20 hover:bg-primary hover:text-white"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>

                {/* Tags Overlays (Static) */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                  <Badge className="bg-white/90 dark:bg-black/90 backdrop-blur-md text-foreground border-none font-black px-3 py-1.5 rounded-xl shadow-lg uppercase text-[8px] tracking-widest w-fit">
                    {product.category}
                  </Badge>
                  {product.isFlashSale && (
                    <Badge className="bg-amber-500 text-white border-none font-black px-3 py-1.5 rounded-xl shadow-lg uppercase text-[8px] tracking-widest animate-pulse flex items-center gap-1.5">
                      <Zap className="w-2.5 h-2.5 fill-current" /> {t('home.flashSale.badge')}
                    </Badge>
                  )}
                </div>

                {/* Counter Badge */}
                {totalImages > 1 && (
                  <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white font-black text-[9px] px-3 py-1.5 rounded-full z-10 tracking-widest uppercase">
                    {current + 1} / {totalImages}
                  </div>
                )}
              </Carousel>
            </div>

            {/* Thumbnails */}
            {product.imageUrls && product.imageUrls.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {product.imageUrls.map((url, index) => (
                  <button 
                    key={index} 
                    onClick={() => api?.scrollTo(index)} 
                    className={cn(
                      "shrink-0 w-16 h-16 md:w-24 md:h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300",
                      current === index ? "border-primary shadow-xl scale-95 ring-4 ring-primary/10" : "border-border opacity-50 hover:opacity-100"
                    )}
                  >
                    <img src={url} alt={`${product.name} thumb ${index}`} className="object-cover w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Content */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className={`px-2 py-0.5 rounded-full flex items-center gap-1.5 ${product.stockStatus === 'In Stock' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                    <div className={`w-1 h-1 rounded-full ${product.stockStatus === 'In Stock' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                    <span className="text-[8px] font-black uppercase tracking-widest">{stockText}</span>
                  </div>
                  {product.subCategory && (
                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">/ {product.subCategory}</span>
                  )}
                </div>

                <h1 className="text-xl md:text-3xl font-black text-foreground uppercase tracking-tight leading-tight">
                  {product.name}
                </h1>

                <div className="flex items-center gap-4 pt-1">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-0.5">{isBN ? 'সেরা দাম' : 'Elite Price'}</span>
                    <div className="flex items-baseline gap-2">
                      <p className="text-primary font-black text-xl md:text-3xl tracking-tighter">৳ {product.price.toLocaleString()}</p>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <p className="text-xs md:text-sm text-muted-foreground/40 font-bold line-through">৳ {product.originalPrice.toLocaleString()}</p>
                      )}
                    </div>
                  </div>
                  {product.discountPercentage > 0 && (
                    <div className="bg-red-500 text-white font-black px-2 py-1.5 rounded-xl text-[10px] uppercase shadow-lg">
                      {product.discountPercentage}% {isBN ? 'ছাড়' : 'OFF'}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <div className="w-1 h-3 bg-primary rounded-full" />
                  {isBN ? 'পণ্যের বিবরণ' : 'Description'}
                </h4>
                <div className="bg-muted/5 rounded-[2rem] border border-border/50 p-6 shadow-inner">
                  <FormattedDescription text={product.description} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-card border border-border p-3 rounded-2xl text-center flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all group">
                  <Truck className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[7px] font-black uppercase tracking-widest text-muted-foreground">{isBN ? 'দ্রুত ডেলিভারি' : 'Fast Transit'}</span>
                </div>
                <div className="bg-card border border-border p-3 rounded-2xl text-center flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all group">
                  <ShieldCheck className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[7px] font-black uppercase tracking-widest text-muted-foreground">{isBN ? '১০০% আসল' : 'Authentic'}</span>
                </div>
                <div className="bg-card border border-border p-3 rounded-2xl text-center flex flex-col items-center gap-1.5 hover:border-primary/20 transition-all group">
                  <RefreshCcw className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[7px] font-black uppercase tracking-widest text-muted-foreground">{isBN ? 'সাপোর্ট' : '24/7 Care'}</span>
                </div>
              </div>

              <div className="hidden lg:grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <Button 
                  onClick={handleAddToCart} 
                  disabled={product.stockStatus === 'Out of Stock'} 
                  variant="outline"
                  className="h-14 border-2 border-foreground hover:bg-foreground hover:text-background rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all"
                >
                  <ShoppingCart className="w-4 h-4" /> {t('product.add')}
                </Button>
                <Button 
                  onClick={handleBuyNow} 
                  disabled={product.stockStatus === 'Out of Stock'} 
                  className={cn(
                    "h-14 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] shadow-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all",
                    product.isFlashSale ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20" : "bg-primary shadow-primary/20"
                  )}
                >
                  <Zap className="w-4 h-4" /> {t('product.buyNow')}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Mobile Action Bar */}
        <div className={`fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/80 backdrop-blur-xl border-t border-border lg:hidden transition-all duration-500 transform ${isScrolled ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="flex gap-3 max-w-lg mx-auto">
            <Button 
              onClick={handleAddToCart}
              variant="outline"
              className="flex-1 h-12 rounded-2xl font-black uppercase text-[9px] tracking-widest border-2 border-foreground"
            >
              <ShoppingCart className="w-4 h-4 mr-1.5" /> {t('product.add')}
            </Button>
            <Button 
              onClick={handleBuyNow}
              className="flex-1 h-12 rounded-2xl font-black uppercase text-[9px] tracking-widest bg-primary text-white shadow-xl shadow-primary/20"
            >
              <Zap className="w-4 h-4 mr-1.5" /> {t('product.buyNow')}
            </Button>
          </div>
        </div>

        <div className="mt-12 md:mt-24">
          <Separator className="mb-12 opacity-50" />
          <ReviewSection productId={id} />
        </div>
      </div>
    </div>
  );
}
