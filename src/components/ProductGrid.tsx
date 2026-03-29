'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Zap, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useCart } from '@/hooks/use-cart';
import { useRouter, useSearchParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductGridProps {
  category: string;
  subCategory?: string;
  limitToId?: string;
  maxItems?: number;
}

function ProductSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 w-full">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="rounded-2xl md:rounded-[2.5rem] overflow-hidden border-border shadow-sm">
          <Skeleton className="aspect-square w-full" />
          <CardContent className="p-4 md:p-8 space-y-4">
            <Skeleton className="h-6 w-3/4 rounded-full" />
            <Skeleton className="h-4 w-1/2 rounded-full" />
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-12 flex-1 rounded-xl" />
              <Skeleton className="h-12 flex-1 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ProductGrid({ category, subCategory, limitToId, maxItems }: ProductGridProps) {
  const { toast } = useToast();
  const db = useFirestore();
  const { addToCart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('search')?.toLowerCase() || '';

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading } = useCollection(productsRef);

  if (isLoading || products === null) {
    return <ProductSkeleton />;
  }

  const filteredProducts = products.filter(p => {
    if (limitToId) return p.id === limitToId;
    
    const matchesCategory = category === 'All' ? true : p.category === category;
    const matchesSubCategory = subCategory && subCategory !== 'All' ? p.subCategory === subCategory : true;
    const matchesSearch = searchQuery 
      ? p.name.toLowerCase().includes(searchQuery) || 
        p.category.toLowerCase().includes(searchQuery) ||
        p.description?.toLowerCase().includes(searchQuery)
      : true;
    
    return matchesCategory && matchesSubCategory && matchesSearch;
  });

  const displayedProducts = maxItems ? filteredProducts.slice(0, maxItems) : filteredProducts;

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.imageUrls?.[0] || ''
    });
    toast({ title: "Added to Bag", description: `${product.name} is ready for checkout.` });
  };

  const handleBuyNow = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.imageUrls?.[0] || ''
    });
    router.push('/checkout');
  };

  if (filteredProducts.length === 0) {
    if (limitToId) return null;
    return (
      <div className="flex flex-col items-center justify-center py-20 w-full text-center animate-in fade-in duration-700">
        <div className="bg-muted/30 p-6 rounded-[2rem] border border-dashed border-border mb-4">
          <SearchX className="w-12 h-12 text-muted-foreground/20" />
        </div>
        <h3 className="text-lg font-black uppercase tracking-[0.1em] text-foreground opacity-80">No matches found</h3>
      </div>
    );
  }

  return (
    <div className={limitToId ? "w-full" : "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 w-full animate-in fade-in slide-in-from-bottom-2 duration-700"}>
      {displayedProducts.map((product) => (
        <Card key={product.id} className="bg-card border-border/60 shadow-lg rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden group hover:shadow-2xl hover:border-primary/30 transition-all duration-500 flex flex-col h-full">
          <Link href={`/products/${product.id}`} className="block relative aspect-square bg-muted/20 overflow-hidden border-b border-border/40">
            {product.imageUrls && product.imageUrls[0] ? (
              <img 
                src={product.imageUrls[0]} 
                alt={product.name}
                className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <span className="text-[9px] uppercase font-black tracking-[0.3em] opacity-20">No Visuals</span>
              </div>
            )}
            
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
              <Badge className="bg-white/90 dark:bg-black/90 backdrop-blur-md text-slate-900 dark:text-white text-[8px] font-black py-1 px-3 border-none shadow-sm rounded-full w-fit uppercase tracking-widest">
                {product.category}
              </Badge>
              {product.isFlashSale && (
                <Badge className="bg-amber-500 text-white text-[8px] font-black py-1 px-3 border-none shadow-lg rounded-full w-fit animate-pulse uppercase tracking-widest">
                  <Zap className="w-2.5 h-2.5 mr-1 fill-current" /> Flash
                </Badge>
              )}
            </div>

            {product.discountPercentage > 0 && (
              <div className="absolute top-3 right-3 z-10">
                <div className="bg-red-600 text-white text-[10px] font-black w-9 h-9 flex items-center justify-center rounded-full shadow-xl">
                  -{product.discountPercentage}%
                </div>
              </div>
            )}
            
            {product.stockStatus === 'Out of Stock' && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-[1px] flex items-center justify-center z-20">
                <Badge variant="destructive" className="font-black uppercase text-[10px] tracking-[0.2em] px-4 py-1.5 rounded-full shadow-xl">Sold Out</Badge>
              </div>
            )}
          </Link>

          <CardContent className="p-4 md:p-7 flex flex-col flex-1 relative bg-card/50">
            <Link href={`/products/${product.id}`} className="block mb-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[8px] font-black text-primary px-2.5 py-1.5 bg-primary/5 rounded-lg uppercase tracking-widest border border-primary/10">
                  {product.category}
                </span>
              </div>
              <h3 className="text-sm md:text-base font-black text-foreground line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors uppercase tracking-tight leading-tight">
                {product.name}
              </h3>
            </Link>
            
            <div className="mt-auto space-y-4 pt-4 border-t border-border/30">
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <p className="text-xl md:text-2xl font-black text-primary tracking-tighter">৳ {product.price.toLocaleString()}</p>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-[10px] md:text-xs text-muted-foreground line-through font-bold opacity-50">৳ {product.originalPrice.toLocaleString()}</span>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Button 
                  variant="outline"
                  className="h-10 md:h-12 border-border/60 rounded-xl font-black uppercase tracking-widest text-[9px] hover:bg-muted transition-all flex items-center justify-center gap-2 px-3 shadow-sm"
                  disabled={product.stockStatus === 'Out of Stock'}
                  onClick={(e) => handleAddToCart(e, product)}
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Add</span>
                </Button>
                <Button 
                  className={`h-10 md:h-12 ${product.isFlashSale ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20' : 'bg-slate-900 dark:bg-primary shadow-primary/20'} text-white rounded-xl font-black uppercase tracking-widest text-[9px] transition-all flex items-center justify-center gap-2 shadow-lg px-3`}
                  disabled={product.stockStatus === 'Out of Stock'}
                  onClick={(e) => handleBuyNow(e, product)}
                >
                  <Zap className="w-3.5 h-3.5" />
                  Buy Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
