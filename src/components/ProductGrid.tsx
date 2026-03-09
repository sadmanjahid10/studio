
'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface ProductGridProps {
  category: string;
}

const dummyProducts = [
  { id: 1, name: 'GeekVape L200', price: 6500, category: 'Mods', image: 'https://picsum.photos/seed/vape1/400/400', inStock: true },
  { id: 2, name: 'Caliburn G3', price: 3200, category: 'Vapes', image: 'https://picsum.photos/seed/vape2/400/400', inStock: true },
  { id: 3, name: 'Apple Watch Series 9', price: 42000, category: 'Gadgets', image: 'https://picsum.photos/seed/watch1/400/400', inStock: true },
  { id: 4, name: 'Nasty Juice Gold', price: 1500, category: 'E-Juices', image: 'https://picsum.photos/seed/liquid1/400/400', inStock: true },
  { id: 5, name: 'Voopoo Drag 4', price: 5800, category: 'Mods', image: 'https://picsum.photos/seed/vape3/400/400', inStock: false },
  { id: 6, name: 'Sony WH-1000XM5', price: 35000, category: 'Gadgets', image: 'https://picsum.photos/seed/audio1/400/400', inStock: true },
  { id: 7, name: 'Vaporesso XROS 3', price: 2800, category: 'Vapes', image: 'https://picsum.photos/seed/vape4/400/400', inStock: true },
  { id: 8, name: 'Cotton Bacon Prime', price: 450, category: 'Accessories', image: 'https://picsum.photos/seed/acc1/400/400', inStock: true },
];

export default function ProductGrid({ category }: ProductGridProps) {
  const { toast } = useToast();

  const filteredProducts = category === 'All' 
    ? dummyProducts 
    : dummyProducts.filter(p => p.category === category);

  const handleAddToCart = (productName: string) => {
    toast({
      title: "Added to Cart!",
      description: `${productName} has been added to your shopping cart.`,
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full py-8">
      {filteredProducts.map((product) => (
        <Card key={product.id} className="bg-slate-900 border-slate-800 overflow-hidden hover:border-primary/50 transition-all group">
          <div className="relative aspect-square overflow-hidden">
            <Image 
              src={product.image} 
              alt={product.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-500"
              data-ai-hint="gadget vape"
            />
            {!product.inStock && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <Badge variant="destructive" className="text-lg">Out of Stock</Badge>
              </div>
            )}
            <Badge className="absolute top-2 left-2 bg-slate-950/80 text-primary border-primary/50">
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
              disabled={!product.inStock}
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
