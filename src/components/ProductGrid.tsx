
'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Loader2, Info, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useCart } from '@/hooks/use-cart';
import { useRouter } from 'next/navigation';

interface ProductGridProps {
  category: string;
}

export default function ProductGrid({ category }: ProductGridProps) {
  const { toast } = useToast();
  const db = useFirestore();
  const { addToCart } = useCart();
  const router = useRouter();

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading } = useCollection(productsRef);

  const filteredProducts = products?.filter(p => 
    category === 'All' ? true : p.category === category
  );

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
    return (
      <div className="flex flex-col items-center justify-center py-24 w-full">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="mt-4 text-muted-foreground font-medium text-sm">Fetching inventory...</p>
      </div>
    );
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 w-full text-center">
        <div className="bg-muted p-4 rounded-full mb-4">
          <Info className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground font-bold text-lg">No Products Found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-8 w-full pb-20">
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
            
            <div className="absolute top-2 left-2 md:top-3 md:left-3">
              <Badge className="bg-background/90 backdrop-blur-md text-foreground text-[8px] md:text-[10px] font-bold py-0.5 px-2 md:py-1 md:px-3 border-border shadow-sm rounded-full">
                {product.category}
              </Badge>
            </div>
            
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
                {product.category}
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
                  className="h-8 md:h-11 bg-slate-900 dark:bg-primary text-white rounded-lg md:rounded-xl font-black uppercase tracking-widest text-[8px] md:text-[9px] transition-all flex items-center justify-center gap-1.5 md:gap-2 shadow-lg px-2"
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
