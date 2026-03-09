
'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingCart, Loader2, Sparkles, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

interface ProductGridProps {
  category: string;
}

export default function ProductGrid({ category }: ProductGridProps) {
  const { toast } = useToast();
  const db = useFirestore();

  // Firestore Data
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading } = useCollection(productsRef);

  const filteredProducts = products?.filter(p => 
    category === 'All' ? true : p.category === category
  );

  const handleAddToCart = (productName: string) => {
    toast({
      title: "Item Added!",
      description: `${productName} is now in your cart.`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 w-full">
        <div className="relative">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-secondary animate-pulse" />
        </div>
        <p className="mt-6 text-slate-400 font-bold tracking-widest uppercase text-sm">Initializing Inventory...</p>
      </div>
    );
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 w-full glass-card rounded-3xl">
        <div className="bg-slate-800/50 p-6 rounded-full mb-6">
          <ShoppingCart className="w-12 h-12 text-slate-600" />
        </div>
        <p className="text-slate-400 text-xl font-bold">No products in this category yet.</p>
        <p className="text-slate-600 text-sm mt-2">Check back later for new arrivals.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 w-full py-12">
      {filteredProducts.map((product) => (
        <Card key={product.id} className="glass-card group relative overflow-hidden flex flex-col h-full rounded-2xl">
          {/* Card Shine Effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          
          <div className="relative aspect-[4/5] overflow-hidden bg-slate-800/50">
            {product.imageUrls && product.imageUrls[0] ? (
              <Image 
                src={product.imageUrls[0]} 
                alt={product.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                data-ai-hint="gadget vape"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-700">
                <Sparkles className="w-8 h-8 mb-2 opacity-20" />
                <span className="text-xs uppercase font-bold tracking-tighter">No Preview</span>
              </div>
            )}
            
            {/* Status Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
              <Badge className="bg-slate-950/90 backdrop-blur-md text-primary border-primary/30 font-bold px-3 py-1 rounded-lg">
                {product.category}
              </Badge>
              {product.stockStatus === 'Out of Stock' && (
                <Badge variant="destructive" className="bg-red-500/90 backdrop-blur-md text-white font-black px-3 py-1 rounded-lg uppercase text-[10px]">
                  Sold Out
                </Badge>
              )}
            </div>
            
            {/* Hover Quick Action */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button 
                className="bg-primary text-white rounded-full h-14 w-14 p-0 neon-border scale-90 group-hover:scale-100 transition-transform"
                disabled={product.stockStatus === 'Out of Stock'}
                onClick={() => handleAddToCart(product.name)}
              >
                <Plus className="w-6 h-6" />
              </Button>
            </div>
          </div>

          <CardContent className="p-6 flex-1 flex flex-col justify-between relative">
            <div>
              <h3 className="text-xl font-black text-white leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2 uppercase italic tracking-tighter">
                {product.name}
              </h3>
              <p className="text-slate-400 text-xs line-clamp-2 mb-4 font-medium italic">
                {product.description || "Premium quality hardware for the ultimate experience."}
              </p>
            </div>
            <div className="flex items-end justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">Price</span>
                <p className="text-2xl font-black text-white tracking-tighter">
                  ৳ {product.price.toLocaleString()}
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-xl bg-slate-800/50 hover:bg-primary hover:text-white h-12 w-12 transition-all"
                disabled={product.stockStatus === 'Out of Stock'}
                onClick={() => handleAddToCart(product.name)}
              >
                <ShoppingCart className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
