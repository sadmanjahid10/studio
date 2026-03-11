
'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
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
import LoadingSpinner from '@/components/LoadingSpinner';
import ReviewSection from '@/components/ReviewSection';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { addToCart } = useCart();
  
  const productRef = useMemoFirebase(() => doc(db, 'products', id as string), [db, id]);
  const { data: product, isLoading } = useDoc(productRef);
  
  const reviewsRef = useMemoFirebase(() => collection(db, 'products', id as string, 'reviews'), [db, id]);
  const { data: reviews } = useCollection(reviewsRef);

  const [activeImage, setActiveImage] = useState(0);

  // Synchronize document title with product name for client-side SEO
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

  if (isLoading || product === null && !isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-background px-4 text-center">
        <div className="bg-slate-50 dark:bg-muted p-6 rounded-full mb-6">
          <Package className="w-12 h-12 text-slate-200" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-foreground uppercase tracking-tight">Record Not Found</h2>
        <p className="text-slate-500 mt-2 max-w-xs mx-auto">The requested product could not be found in our database.</p>
        <Button 
          variant="outline" 
          className="mt-8 rounded-full px-8 border-slate-200 font-black uppercase text-[10px] tracking-widest"
          onClick={() => router.push('/')}
        >
          <ChevronLeft className="w-4 h-4 mr-2" /> Back to Store
        </Button>
      </div>
    );
  }

  const averageRating = reviews && reviews.length > 0 
    ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length 
    : 0;

  // Structured Data for SEO (JSON-LD)
  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "image": product.imageUrls || [],
    "description": product.description || `Buy ${product.name} at the best price in Bangladesh from Dhaka Windows.`,
    "sku": product.id,
    "brand": {
      "@type": "Brand",
      "name": "Dhaka Windows"
    },
    "aggregateRating": reviews && reviews.length > 0 ? {
      "@type": "AggregateRating",
      "ratingValue": averageRating.toFixed(1),
      "reviewCount": reviews.length,
      "bestRating": "5",
      "worstRating": "1"
    } : undefined,
    "offers": {
      "@type": "Offer",
      "url": `https://dhakawindows.com/products/${product.id}`,
      "priceCurrency": "BDT",
      "price": product.price,
      "priceValidUntil": "2025-12-31",
      "availability": product.stockStatus === "In Stock" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@type": "Organization",
        "name": "Dhaka Windows"
      }
    }
  };

  return (
    <div className="bg-white dark:bg-background min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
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
                <img 
                  src={product.imageUrls[activeImage]} 
                  alt={product.name}
                  className="object-cover w-full h-full transition-transform duration-700 hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-20 h-20 text-slate-100" />
                </div>
              )}
              <div className="absolute top-6 left-6 flex flex-col gap-3">
                <Badge className="bg-white/90 dark:bg-black/90 backdrop-blur-md text-slate-900 dark:text-white border-none font-black px-4 py-1.5 rounded-full shadow-sm uppercase text-[10px] tracking-widest w-fit">
                  {product.category}
                </Badge>
                {product.isFlashSale && (
                  <Badge className="bg-amber-500 text-white border-none font-black px-4 py-1.5 rounded-full shadow-lg shadow-amber-500/20 uppercase text-[10px] tracking-widest animate-pulse flex items-center gap-2">
                    <Zap className="w-3 h-3 fill-current" /> FLASH SALE DEAL
                  </Badge>
                )}
              </div>
              {product.discountPercentage > 0 && (
                <div className="absolute top-6 right-6">
                  <div className="bg-red-600 text-white w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-2xl border-4 border-white/20 rotate-12">
                    <span className="text-[10px] font-bold uppercase leading-none">Save</span>
                    <span className="text-xl font-black">{product.discountPercentage}%</span>
                  </div>
                </div>
              )}
            </div>
            
            {product.imageUrls && product.imageUrls.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.imageUrls.map((url, index) => (
                  <button 
                    key={index}
                    onClick={() => setActiveImage(index)}
                    className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                      activeImage === index ? 'border-primary shadow-lg shadow-primary/10' : 'border-slate-100 dark:border-border hover:border-slate-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`${product.name} view ${index + 1}`} className="object-cover w-full h-full" />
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
                  {reviews && reviews.length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3 h-3 ${s <= Math.round(averageRating) ? 'fill-primary text-primary' : 'text-slate-200'}`} />
                        ))}
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">({reviews.length} Reviews)</span>
                    </div>
                  )}
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-foreground uppercase tracking-tighter leading-none">
                  {product.name}
                </h1>
                <div className="flex items-baseline gap-4 pt-2">
                  <p className="text-primary font-black text-3xl md:text-5xl tracking-tighter">
                    ৳ {product.price.toLocaleString()}
                  </p>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <p className="text-xl md:text-2xl text-slate-400 font-bold line-through">
                      ৳ {product.originalPrice.toLocaleString()}
                    </p>
                  )}
                </div>
                {product.isFlashSale && product.discountPercentage > 0 && (
                  <p className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-full w-fit mt-2">
                    You save ৳ {(product.originalPrice - product.price).toLocaleString()} with this deal!
                  </p>
                )}
              </div>

              <p className="text-slate-500 font-medium leading-relaxed mb-8">
                {product.description || "Experience the next level of precision hardware with this high-performance gadget, curated exclusively for the Dhaka Windows collection."}
              </p>

              <Separator className="bg-slate-100 dark:bg-border mb-8" />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                <div className="flex flex-col gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-muted flex items-center justify-center text-primary border border-slate-100 dark:border-border">
                    <Truck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase text-slate-900 dark:text-foreground tracking-widest">Fast Transit</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">Global Coverage</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-muted flex items-center justify-center text-primary border border-slate-100 dark:border-border">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase text-slate-900 dark:text-foreground tracking-widest">Certified</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">100% Authentic</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-muted flex items-center justify-center text-primary border border-slate-100 dark:border-border">
                    <RefreshCcw className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase text-slate-900 dark:text-foreground tracking-widest">Support</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase leading-none">24/7 Hotline</span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <Button 
                  onClick={handleAddToCart}
                  disabled={product.stockStatus === 'Out of Stock'}
                  className="w-full h-16 bg-white dark:bg-background border-2 border-slate-900 dark:border-foreground text-slate-900 dark:text-foreground hover:bg-slate-50 dark:hover:bg-muted font-black rounded-2xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 group"
                >
                  <ShoppingCart className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Add to Cart
                </Button>

                <Button 
                  onClick={handleBuyNow}
                  disabled={product.stockStatus === 'Out of Stock'}
                  className={`w-full h-16 ${product.isFlashSale ? 'bg-amber-500 hover:bg-amber-600' : 'bg-slate-900 dark:bg-primary hover:bg-primary'} dark:hover:bg-primary/90 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-2xl shadow-slate-900/10 transition-all flex items-center justify-center gap-3 group`}
                >
                  <Zap className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Buy Now
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Review Section */}
        <div className="mt-24">
          <Separator className="mb-16 bg-slate-100 dark:bg-border" />
          <ReviewSection productId={id as string} />
        </div>
      </div>
    </div>
  );
}
