
'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingCart, Loader2, Plus, Info } from 'lucide-react';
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
      title: "Added to Cart",
      description: `${productName} is now in your bag.`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 w-full">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="mt-4 text-slate-400 font-medium text-sm">Fetching inventory...</p>
      </div>
    );
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 w-full text-center">
        <div className="bg-slate-100 p-4 rounded-full mb-4">
          <Info className="w-8 h-8 text-slate-400" />
        </div>
        <p className="text-slate-500 font-bold text-lg">No Products Found</p>
        <p className="text-slate-400 text-sm max-w-xs mx-auto mt-1">We couldn't find any products in this category at the moment.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 w-full pb-20">
      {filteredProducts.map((product) => (
        <Card key={product.id} className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden group hover:shadow-xl hover:border-primary/20 transition-all duration-500">
          <div className="relative aspect-[1/1] bg-slate-50 overflow-hidden">
            {product.imageUrls && product.imageUrls[0] ? (
              <img 
                src={product.imageUrls[0]} 
                alt={product.name}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <span className="text-[10px] uppercase font-bold tracking-widest">No Visuals</span>
              </div>
            )}
            
            <div className="absolute top-3 left-3">
              <Badge className="bg-white/90 backdrop-blur-md text-slate-900 text-[10px] font-bold py-1 px-3 border-slate-100 shadow-sm rounded-full">
                {product.category}
              </Badge>
            </div>
            
            {product.stockStatus === 'Out of Stock' && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
                <Badge variant="destructive" className="font-bold uppercase tracking-widest px-4 py-1.5 rounded-full">Sold Out</Badge>
              </div>
            )}
          </div>

          <CardContent className="p-5 flex flex-col justify-between h-40">
            <div>
              <h3 className="text-base font-bold text-slate-900 line-clamp-1 mb-1.5 group-hover:text-primary transition-colors">
                {product.name}
              </h3>
              <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed mb-3">
                {product.description || "Premium quality hardware for enthusiasts."}
              </p>
            </div>
            <div className="flex items-center justify-between mt-auto">
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-tighter">Starting at</span>
                <p className="text-xl font-black text-slate-900 tracking-tight">
                  ৳ {product.price.toLocaleString()}
                </p>
              </div>
              <Button 
                className="h-10 w-10 rounded-full shadow-lg shadow-primary/10 hover:shadow-primary/30 transition-all"
                disabled={product.stockStatus === 'Out of Stock'}
                onClick={() => handleAddToCart(product.name)}
              >
                <Plus className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
