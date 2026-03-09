
'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingCart, Loader2 } from 'lucide-react';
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
      title: "Added to Cart!",
      description: `${productName} has been added to your shopping cart.`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 w-full">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading Dhaka Windows Collection...</p>
      </div>
    );
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="text-center py-20 w-full">
        <p className="text-slate-500 text-xl">No products found in this category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full py-8">
      {filteredProducts.map((product) => (
        <Card key={product.id} className="bg-slate-900 border-slate-800 overflow-hidden hover:border-primary/50 transition-all group">
          <div className="relative aspect-square overflow-hidden bg-slate-800">
            {product.imageUrls && product.imageUrls[0] ? (
              <Image 
                src={product.imageUrls[0]} 
                alt={product.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                data-ai-hint="gadget vape"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-700">No Image</div>
            )}
            
            {product.stockStatus === 'Out of Stock' && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                <Badge variant="destructive" className="text-lg px-4 py-1">Out of Stock</Badge>
              </div>
            )}
            <Badge className="absolute top-2 left-2 bg-slate-950/80 text-primary border-primary/50 z-10">
              {product.category}
            </Badge>
          </div>
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-white line-clamp-1 mb-1">{product.name}</h3>
            <p className="text-2xl font-black text-primary">৳ {product.price.toLocaleString()}</p>
          </CardContent>
          <CardFooter className="p-4 pt-0">
            <Button 
              className="w-full bg-slate-800 hover:bg-primary hover:text-white transition-colors gap-2"
              disabled={product.stockStatus === 'Out of Stock'}
              onClick={() => handleAddToCart(product.name)}
            >
              <ShoppingCart className="w-4 h-4" /> Add to Cart
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
