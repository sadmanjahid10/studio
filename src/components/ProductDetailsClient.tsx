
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
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/hooks/use-cart';
import ReviewSection from '@/components/ReviewSection';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductDetailsClientProps {
  id: string;
}

export default function ProductDetailsClient({ id }: ProductDetailsClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { addToCart } = useCart();
  
  const productRef = useMemoFirebase(() => doc(db, 'products', id), [db, id]);
  const { data: product, isLoading } = useDoc(productRef);
  
  const reviewsRef = useMemoFirebase(() => collection(db, 'products', id, 'reviews'), [db, id]);
  const { data: reviews } = useCollection(reviewsRef);

  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (product?.name) {
      document.title = `${product.name} | Dhaka Windows`;
    }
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
      title: "Added to Cart",
      description: `${product.name} has been added to your bag.`,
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
            <Skeleton className="aspect-square w-full rounded-[2.5rem]" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
        <Package className="w-12 h-12 text-muted-foreground/20 mb-6" />
        <h2 className="text-2xl font-black uppercase tracking-tight">Record Not Found</h2>
        <Button variant="outline" className="mt-8 rounded-full" onClick={() => router.push('/')}>Back to Store</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors font-black text-[10px] uppercase tracking-widest mb-10 group"
      >
        <div className="w-8 h-8 rounded-full border border-slate-100 flex items-center justify-center group-hover:border-primary/30 group-hover:bg-primary/5 transition-all">
          <ChevronLeft className="w-4 h-4" />
        </div>
        Return to Inventory
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
        <div className="lg:col-span-7 space-y-6">
          <div className="relative aspect-square rounded-[2.5rem] overflow-hidden bg-slate-50 dark:bg-muted border border-slate-100 dark:border-border shadow-sm group">
            {product.imageUrls?.[activeImage] ? (
              <img src={product.imageUrls[activeImage]} alt={product.name} className="object-cover w-full h-full transition-transform duration-700 hover:scale-105" />
            ) : (
              <div className="w-full h-full flex items-center justify-center"><Package className="w-20 h-20 text-slate-100" /></div>
            )}
            <div className="absolute top-6 left-6 flex flex-col gap-3">
              <Badge className="bg-white/90 dark:bg-black/90 backdrop-blur-md text-slate-900 dark:text-white border-none font-black px-4 py-1.5 rounded-full shadow-sm uppercase text-[10px] tracking-widest w-fit">{product.category}</Badge>
              {product.isFlashSale && (
                <Badge className="bg-amber-500 text-white border-none font-black px-4 py-1.5 rounded-full shadow-lg uppercase text-[10px] tracking-widest animate-pulse flex items-center gap-2">
                  <Zap className="w-3 h-3 fill-current" /> FLASH SALE DEAL
                </Badge>
              )}
            </div>
          </div>
          {product.imageUrls && product.imageUrls.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {product.imageUrls.map((url, index) => (
                <button key={index} onClick={() => setActiveImage(index)} className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${activeImage === index ? 'border-primary shadow-lg' : 'border-slate-100 opacity-60 hover:opacity-100'}`}>
                  <img src={url} alt={`${product.name} ${index}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="sticky top-24">
            <div className="space-y-2 mb-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${product.stockStatus === 'In Stock' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{product.stockStatus}</span>
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-foreground uppercase tracking-tighter leading-none">{product.name}</h1>
              <div className="flex items-baseline gap-4 pt-2">
                <p className="text-primary font-black text-3xl md:text-5xl tracking-tighter">৳ {product.price.toLocaleString()}</p>
                {product.originalPrice && product.originalPrice > product.price && (
                  <p className="text-xl md:text-2xl text-slate-400 font-bold line-through">৳ {product.originalPrice.toLocaleString()}</p>
                )}
              </div>
            </div>

            <p className="text-slate-500 font-medium leading-relaxed mb-8">{product.description}</p>

            <Separator className="mb-8" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary"><Truck className="w-5 h-5" /></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Fast Transit</span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary"><ShieldCheck className="w-5 h-5" /></div>
                <span className="text-[10px] font-black uppercase tracking-widest">100% Authentic</span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary"><RefreshCcw className="w-5 h-5" /></div>
                <span className="text-[10px] font-black uppercase tracking-widest">24/7 Support</span>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <Button onClick={handleAddToCart} disabled={product.stockStatus === 'Out of Stock'} className="w-full h-16 bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-50 font-black rounded-2xl uppercase tracking-widest text-xs flex items-center justify-center gap-3">
                <ShoppingCart className="w-4 h-4" /> Add to Cart
              </Button>
              <Button onClick={handleBuyNow} disabled={product.stockStatus === 'Out of Stock'} className={`w-full h-16 ${product.isFlashSale ? 'bg-amber-500' : 'bg-slate-900'} text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-2xl flex items-center justify-center gap-3`}>
                <Zap className="w-4 h-4" /> Buy Now <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-24">
        <Separator className="mb-16" />
        <ReviewSection productId={id} />
      </div>
    </div>
  );
}
