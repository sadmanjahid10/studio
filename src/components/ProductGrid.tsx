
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
      title: "কার্টে যোগ করা হয়েছে (Added to Cart)",
      description: `${product.name} আপনার ব্যাগে যোগ করা হয়েছে।`,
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
        <p className="mt-4 text-slate-400 font-medium text-sm">পণ্য লোড হচ্ছে (Fetching inventory)...</p>
      </div>
    );
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 w-full text-center">
        <div className="bg-slate-100 p-4 rounded-full mb-4">
          <Info className="w-8 h-8 text-slate-400" />
        </div>
        <p className="text-slate-500 font-bold text-lg">কোনো পণ্য পাওয়া যায়নি (No Products Found)</p>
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
            
            {product.stockStatus === 'Out of Stock' && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center z-10">
                <Badge variant="destructive" className="font-black uppercase tracking-widest px-4 py-1.5 rounded-full">স্টক আউট (Sold Out)</Badge>
              </div>
            )}
          </Link>

          <CardContent className="p-5 flex flex-col flex-1">
            <Link href={`/products/${product.id}`} className="block mb-2">
              <h3 className="text-base font-bold text-slate-900 line-clamp-1 mb-1 group-hover:text-primary transition-colors uppercase tracking-tight">
                {product.name}
              </h3>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-3">
                {product.category}
              </p>
            </Link>
            
            <div className="mt-auto space-y-4">
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <p className="text-xl font-black text-slate-900 tracking-tight">
                    ৳ {product.price.toLocaleString()}
                  </p>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-xs text-slate-400 line-through font-bold">৳ {product.originalPrice.toLocaleString()}</span>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline"
                  className="h-11 border-slate-200 rounded-xl font-black uppercase tracking-widest text-[9px] hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                  disabled={product.stockStatus === 'Out of Stock'}
                  onClick={(e) => handleAddToCart(e, product)}
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  কার্টে
                </Button>
                <Button 
                  className="h-11 bg-slate-900 hover:bg-primary text-white rounded-xl font-black uppercase tracking-widest text-[9px] transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                  disabled={product.stockStatus === 'Out of Stock'}
                  onClick={(e) => handleBuyNow(e, product)}
                >
                  <Zap className="w-3.5 h-3.5" />
                  এখনই
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
