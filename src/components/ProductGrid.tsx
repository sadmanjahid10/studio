
'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingCart, Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading } = useCollection(productsRef);

  const filteredProducts = products?.filter(p => 
    category === 'All' ? true : p.category === category
  );

  const handleAddToCart = (productName: string) => {
    toast({
      title: "Success",
      description: `${productName} added to cart.`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 w-full">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 w-full text-center">
        <p className="text-slate-500 font-medium">No products found in this category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full pb-20">
      {filteredProducts.map((product) => (
        <Card key={product.id} className="bg-slate-900/40 border-slate-800/60 rounded-xl overflow-hidden group hover:border-primary/30 transition-all duration-300">
          <div className="relative aspect-[4/5] bg-slate-900">
            {product.imageUrls && product.imageUrls[0] ? (
              <Image 
                src={product.imageUrls[0]} 
                alt={product.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                data-ai-hint="gadget vape"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-700">
                <span className="text-[10px] uppercase font-bold tracking-widest">No Image</span>
              </div>
            )}
            
            <div className="absolute top-2 left-2">
              <Badge className="bg-slate-950/80 backdrop-blur-sm text-[10px] font-bold py-0.5 px-2 border-slate-800 rounded-md">
                {product.category}
              </Badge>
            </div>
            
            {product.stockStatus === 'Out of Stock' && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center">
                <span className="text-xs font-bold uppercase tracking-widest text-white/80">Out of Stock</span>
              </div>
            )}
          </div>

          <CardContent className="p-4 flex flex-col justify-between h-32">
            <div>
              <h3 className="text-sm font-bold text-white line-clamp-1 mb-1 group-hover:text-primary transition-colors">
                {product.name}
              </h3>
              <p className="text-slate-500 text-[11px] line-clamp-1 italic mb-2">
                {product.description || "Premium quality hardware."}
              </p>
            </div>
            <div className="flex items-center justify-between mt-auto">
              <p className="text-lg font-bold text-white tracking-tight">
                ৳ {product.price.toLocaleString()}
              </p>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 rounded-lg border-slate-800 hover:bg-primary hover:text-white transition-all"
                disabled={product.stockStatus === 'Out of Stock'}
                onClick={() => handleAddToCart(product.name)}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
