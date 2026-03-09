
'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Loader2, Plus, Info, ArrowUpRight } from 'lucide-react';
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

  const handleAddToCart = (e: React.MouseEvent, productName: string) => {
    e.preventDefault();
    e.stopPropagation();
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
        <Card key={product.id} className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden group hover:shadow-xl hover:border-primary/20 transition-all duration-500 flex flex-col">
          <Link href={`/products/${product.id}`} className="block relative aspect-square bg-slate-50 overflow-hidden">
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

            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="bg-white text-slate-900 h-12 w-12 rounded-full flex items-center justify-center shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                <ArrowUpRight className="w-5 h-5" />
              </div>
            </div>
            
            {product.stockStatus === 'Out of Stock' && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
                <Badge variant="destructive" className="font-bold uppercase tracking-widest px-4 py-1.5 rounded-full">Sold Out</Badge>
              </div>
            )}
          </Link>

          <CardContent className="p-5 flex flex-col flex-1">
            <Link href={`/products/${product.id}`} className="block mb-2">
              <h3 className="text-base font-bold text-slate-900 line-clamp-1 mb-1 group-hover:text-primary transition-colors uppercase tracking-tight">
                {product.name}
              </h3>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-3">
                {product.category} Collection
              </p>
            </Link>
            
            <div className="mt-auto flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Acquisition Value</span>
                <p className="text-xl font-black text-slate-900 tracking-tight">
                  ৳ {product.price.toLocaleString()}
                </p>
              </div>
              <Button 
                className="h-10 w-10 rounded-full shadow-lg shadow-primary/10 hover:shadow-primary/30 transition-all"
                disabled={product.stockStatus === 'Out of Stock'}
                onClick={(e) => handleAddToCart(e, product.name)}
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
