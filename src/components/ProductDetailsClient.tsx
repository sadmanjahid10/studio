
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import { 
  ChevronLeft, 
  ShoppingCart, 
  ShieldCheck, 
  Truck, 
  RefreshCcw, 
  Package,
  ArrowRight,
  Zap,
  Star,
  Heart,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/hooks/use-cart';
import ReviewSection from '@/components/ReviewSection';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from './LanguageContext';

interface ProductDetailsClientProps {
  id: string;
}

export default function ProductDetailsClient({ id }: ProductDetailsClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { addToCart } = useCart();
  const { t } = useLanguage();
  
  const productRef = useMemoFirebase(() => doc(db, 'products', id), [db, id]);
  const { data: product, isLoading } = useDoc(productRef);
  
  const [activeImage, setActiveImage] = useState(0);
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <Skeleton className="aspect-square w-full rounded-[3rem]" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
        <Package className="w-16 h-16 text-muted-foreground/20 mb-6" />
        <h2 className="text-3xl font-black uppercase tracking-tight">{t('product.notFound')}</h2>
        <Button variant="outline" className="mt-8 rounded-full h-14 px-10" onClick={() => router.push('/')}>{t('nav.home')}</Button>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-6 md:py-12">
        {/* Breadcrumb / Back */}
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-all font-black text-[10px] uppercase tracking-widest group"
          >
            <div className="w-10 h-10 rounded-2xl border border-border flex items-center justify-center group-hover:bg-primary/5 group-hover:border-primary/20 transition-all">
              <ChevronLeft className="w-5 h-5" />
            </div>
            {t('nav.viewAll')}
          </button>
          
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-2xl border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all">
              <Share2 className="w-4 h-4" />
            </button>
            <button className="w-10 h-10 rounded-2xl border border-border flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-all">
              <Heart className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Left Column: Media */}
          <div className="lg:col-span-7 space-y-6">
            <div className="relative aspect-square rounded-[2.5rem] md:rounded-[4rem] overflow-hidden bg-muted/20 border border-border shadow-2xl group">
              {product.imageUrls?.[activeImage] ? (
                <img 
                  src={product.imageUrls[activeImage]} 
                  alt={product.name} 
                  className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-110" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Package className="w-24 h-24 text-muted-foreground/10" /></div>
              )}
              
              <div className="absolute top-8 left-8 flex flex-col gap-3">
                <Badge className="bg-white/90 dark:bg-black/90 backdrop-blur-md text-foreground border-none font-black px-5 py-2 rounded-2xl shadow-xl uppercase text-[10px] tracking-widest w-fit">
                  {product.category}
                </Badge>
                {product.isFlashSale && (
                  <Badge className="bg-amber-500 text-white border-none font-black px-5 py-2 rounded-2xl shadow-xl uppercase text-[10px] tracking-widest animate-pulse flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 fill-current" /> {t('home.flashSale.badge')}
                  </Badge>
                )}
              </div>
            </div>

            {product.imageUrls && product.imageUrls.length > 1 && (
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {product.imageUrls.map((url, index) => (
                  <button 
                    key={index} 
                    onClick={() => setActiveImage(index)} 
                    className={`shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all ${activeImage === index ? 'border-primary shadow-xl scale-95' : 'border-border opacity-60 hover:opacity-100'}`}
                  >
                    <img src={url} alt={`${product.name} ${index}`} className="object-cover w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Content */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full flex items-center gap-2 ${product.stockStatus === 'In Stock' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${product.stockStatus === 'In Stock' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">{product.stockStatus}</span>
                  </div>
                  {product.subCategory && (
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">/ {product.subCategory}</span>
                  )}
                </div>

                <h1 className="text-4xl md:text-6xl font-black text-foreground uppercase tracking-tighter leading-[0.9] lg:max-w-md">
                  {product.name}
                </h1>

                <div className="flex items-center gap-6 pt-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Elite Price</span>
                    <div className="flex items-baseline gap-3">
                      <p className="text-primary font-black text-4xl md:text-5xl tracking-tighter">৳ {product.price.toLocaleString()}</p>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <p className="text-xl md:text-2xl text-muted-foreground/40 font-bold line-through">৳ {product.originalPrice.toLocaleString()}</p>
                      )}
                    </div>
                  </div>
                  {product.discountPercentage > 0 && (
                    <div className="bg-red-500 text-white font-black px-4 py-2 rounded-2xl text-xs uppercase shadow-lg">
                      {product.discountPercentage}% OFF
                    </div>
                  )}
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-4 top-0 bottom-0 w-1 bg-primary/20 rounded-full"></div>
                <p className="text-muted-foreground font-medium leading-relaxed pl-4 italic">
                  {product.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-card border border-border p-4 rounded-2xl text-center flex flex-col items-center gap-2 hover:border-primary/20 transition-all group">
                  <Truck className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Fast Transit</span>
                </div>
                <div className="bg-card border border-border p-4 rounded-2xl text-center flex flex-col items-center gap-2 hover:border-primary/20 transition-all group">
                  <ShieldCheck className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Authentic</span>
                </div>
                <div className="bg-card border border-border p-4 rounded-2xl text-center flex flex-col items-center gap-2 hover:border-primary/20 transition-all group">
                  <RefreshCcw className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">24/7 Care</span>
                </div>
              </div>

              <div className="hidden lg:grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <Button 
                  onClick={handleAddToCart} 
                  disabled={product.stockStatus === 'Out of Stock'} 
                  variant="outline"
                  className="h-16 border-2 border-foreground hover:bg-foreground hover:text-background rounded-[1.5rem] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all"
                >
                  <ShoppingCart className="w-4 h-4" /> {t('product.add')}
                </Button>
                <Button 
                  onClick={handleBuyNow} 
                  disabled={product.stockStatus === 'Out of Stock'} 
                  className={`h-16 ${product.isFlashSale ? 'bg-amber-500 hover:bg-amber-600' : 'bg-primary'} text-white font-black rounded-[1.5rem] uppercase tracking-widest text-xs shadow-2xl shadow-primary/20 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all`}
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
              className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest border-2 border-foreground"
            >
              <ShoppingCart className="w-4 h-4 mr-2" /> {t('product.add')}
            </Button>
            <Button 
              onClick={handleBuyNow}
              className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-xl shadow-primary/20"
            >
              <Zap className="w-4 h-4 mr-2" /> {t('product.buyNow')}
            </Button>
          </div>
        </div>

        <div className="mt-24 md:mt-32">
          <Separator className="mb-16 opacity-50" />
          <ReviewSection productId={id} />
        </div>
      </div>
    </div>
  );
}
