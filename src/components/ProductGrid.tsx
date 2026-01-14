import Image from 'next/image';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { ShoppingCart } from 'lucide-react';

const products = [
  { id: 1, name: 'Vape Kit Pro', price: '4500', category: 'Vapes', imageUrl: 'https://picsum.photos/seed/vape2/400/400', hint: 'vape device' },
  { id: 2, name: 'Advanced Mod', price: '6000', category: 'Mods', imageUrl: 'https://picsum.photos/seed/mod1/400/400', hint: 'vape mod' },
  { id: 3, name: 'Blueberry Blast E-Juice', price: '1200', category: 'E-Juice', imageUrl: 'https://picsum.photos/seed/juice1/400/400', hint: 'liquid bottle' },
  { id: 4, name: 'Smart Watch X', price: '8500', category: 'Gadgets', imageUrl: 'https://picsum.photos/seed/watch1/400/400', hint: 'smart watch' },
  { id: 5, name: 'Wireless Earbuds', price: '3500', category: 'Gadgets', imageUrl: 'https://picsum.photos/seed/earbuds1/400/400', hint: 'wireless earbuds' },
  { id: 6, name: 'Compact Vape Pen', price: '2500', category: 'Vapes', imageUrl: 'https://picsum.photos/seed/vape3/400/400', hint: 'vape pen' },
];

export default function ProductGrid() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="text-3xl font-bold text-center mb-8">Our Products</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="bg-card/50 border-border/50 overflow-hidden transform hover:scale-105 transition-transform duration-300">
            <CardHeader className="p-0">
              <Image src={product.imageUrl} alt={product.name} width={400} height={400} className="object-cover" data-ai-hint={product.hint} />
            </CardHeader>
            <CardContent className="p-4">
              <CardTitle className="text-lg font-semibold mb-2">{product.name}</CardTitle>
              <p className="text-primary font-bold text-xl">BDT {product.price}</p>
            </CardContent>
            <CardFooter className="p-4 pt-0">
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
