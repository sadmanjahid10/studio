
'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Loader2, Info, Zap, SearchX } from 'lucide-react';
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
  limitToId?: string; // Optional: Only show one specific product
}

function ProductSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-8 w-full">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Card key={i} className="rounded-xl md:rounded-2xl overflow-hidden border-border">
          <Skeleton className="aspect-square w-full" />
          <CardContent className="p-3 md:p-5 space-y-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <div className="flex gap-2">
              <Skeleton className="h-8 md:h-11 flex-1 rounded-xl" />
              <Skeleton className="h-8 md:h-11 flex-1 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ProductGrid({ category, subCategory, limitToId }: ProductGridProps) {
  const { toast } = useToast();
  const db = useFirestore();
  const { addToCart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('search')?.toLowerCase() || '';

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading } = useCollection(productsRef);

  const filteredProducts = products?.filter(p => {
    if (limitToId) return p.id === limitToId;
    
    const matchesCategory = category === 'All' ? true : p.category === category;
    
    const matchesSubCategory = subCategory && subCategory !== 'All' 
      ? p.subCategory === subCategory 
      : true;

    const matchesSearch = searchQuery 
      ? p.name.toLowerCase().includes(searchQuery) || 
        p.category.toLowerCase().includes(searchQuery) ||
        p.description?.toLowerCase().includes(searchQuery)
      : true;
    
    return matchesCategory && matchesSubCategory && matchesSearch;
  });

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
    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your bag.`,
    });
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

  if (isLoading) {
    return <ProductSkeleton />;
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    if (limitToId) return null;
    return (
      <div className="flex flex-col items-center justify-center py-32 w-full text-center animate-in fade-in duration-700">
        <div className="bg-muted/50 p-8 rounded-[2.5rem] border border-dashed border-border mb-6">
          <SearchX className="w-16 h-16 text-muted-foreground/30" />
        </div>
        <h3 className="text-xl font-black uppercase tracking-tight text-foreground">No matches found</h3>
        <p className="text-muted-foreground text-sm font-medium mt-2 max-w-xs mx-auto">
          We couldn't find any items matching your current filters.
        </p>
        <Button 
          variant="outline" 
          onClick={() => router.push('/', { scroll: false })}
          className="mt-8 rounded-xl font-black uppercase text-[10px] tracking-widest border-primary/20 text-primary hover:bg-primary/5"
        >
          Reset Filters
        </Button>
      </div>
    );
  }

  return (
    <div className={limitToId ? "w-full" : "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-8 w-full pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700"}>
      {filteredProducts.map((product) => (
        <Card key={product.id} className="bg-card border-border shadow-sm rounded-xl md:rounded-2xl overflow-hidden group hover:shadow-xl hover:border-primary/20 transition-all duration-500 flex flex-col">
          <Link href={`/products/${product.id}`} className="block relative aspect-square bg-muted overflow-hidden border-b border-border/50">
            {product.imageUrls && product.imageUrls[0] ? (
              <img 
                src={product.imageUrls[0]} 
                alt={product.name}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <span className="text-[10px] uppercase font-bold tracking-widest">No Visuals</span>
              </div>
            )}
            
            <div className="absolute top-2 left-2 md:top-3 md:left-3 flex flex-col gap-2">
              <Badge className="bg-background/90 backdrop-blur-md text-foreground text-[8px] md:text-[10px] font-bold py-0.5 px-2 md:py-1 md:px-3 border-border shadow-sm rounded-full w-fit">
                {product.category}
              </Badge>
              {product.isFlashSale && (
                <Badge className="bg-amber-500 text-white text-[8px] md:text-[10px] font-black py-0.5 px-2 md:py-1 md:px-3 border-none shadow-lg shadow-amber-500/20 rounded-full w-fit animate-pulse">
                  <Zap className="w-2.5 h-2.5 mr-1 fill-current" /> FLASH SALE
                </Badge>
              )}
            </div>

            {product.discountPercentage > 0 && (
              <div className="absolute top-2 right-2 md:top-3 md:right-3">
                <div className="bg-red-600 text-white text-[10px] md:text-xs font-black w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full shadow-lg shadow-red-600/20 border-2 border-white/20">
                  -{product.discountPercentage}%
                </div>
              </div>
            )}
            
            {product.stockStatus === 'Out of Stock' && (
              <div className="absolute inset-0 bg-background/70 backdrop-blur-[1px] flex items-center justify-center z-10">
                <Badge variant="destructive" className="font-black uppercase text-[8px] md:text-[10px] tracking-widest px-2 md:px-4 py-1 rounded-full">Sold Out</Badge>
              </div>
            )}
          </Link>

          <CardContent className="p-3 md:p-5 flex flex-col flex-1">
            <Link href={`/products/${product.id}`} className="block mb-1 md:mb-2">
              <h3 className="text-xs md:text-base font-bold text-foreground line-clamp-1 mb-0.5 md:mb-1 group-hover:text-primary transition-colors uppercase tracking-tight">
                {product.name}
              </h3>
              <p className="text-muted-foreground text-[8px] md:text-[10px] font-bold uppercase tracking-widest mb-2 md:mb-3">
                {product.category} {product.subCategory && `• ${product.subCategory}`}
              </p>
            </Link>
            
            <div className="mt-auto space-y-3 md:space-y-4">
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1 md:gap-2">
                  <p className="text-sm md:text-xl font-black text-foreground tracking-tight">
                    ৳ {product.price.toLocaleString()}
                  </p>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-[10px] md:text-xs text-muted-foreground line-through font-bold">৳ {product.originalPrice.toLocaleString()}</span>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 md:gap-2">
                <Button 
                  variant="outline"
                  className="h-8 md:h-11 border-border rounded-lg md:rounded-xl font-black uppercase tracking-widest text-[8px] md:text-[9px] hover:bg-muted transition-all flex items-center justify-center gap-1.5 md:gap-2 px-2"
                  disabled={product.stockStatus === 'Out of Stock'}
                  onClick={(e) => handleAddToCart(e, product)}
                >
                  <ShoppingCart className="w-3 md:w-3.5 h-3 md:h-3.5" />
                  <span className="hidden xs:inline">Cart</span>
                </Button>
                <Button 
                  className={`h-8 md:h-11 ${product.isFlashSale ? 'bg-amber-500 hover:bg-amber-600' : 'bg-slate-900 dark:bg-primary'} text-white rounded-lg md:rounded-xl font-black uppercase tracking-widest text-[8px] md:text-[9px] transition-all flex items-center justify-center gap-3 shadow-lg px-2`}
                  disabled={product.stockStatus === 'Out of Stock'}
                  onClick={(e) => handleBuyNow(e, product)}
                >
                  <Zap className="w-3 md:w-3.5 h-3 md:h-3.5" />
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
