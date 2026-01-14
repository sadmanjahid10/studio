'use client';

import React, { useState } from 'react';
import { useFirebase } from '@/firebase/provider';
import { collection, addDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function AdminPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Firestore is not initialized.',
      });
      return;
    }
    if (!productName || !price || !imageUrl) {
        toast({
            variant: "destructive",
            title: "Validation Error",
            description: "Please fill in all fields.",
        });
        return;
    }

    setLoading(true);

    try {
      const productsCollection = collection(firestore, 'products');
      await addDocumentNonBlocking(productsCollection, {
        name: productName,
        price: parseFloat(price),
        imageUrl: imageUrl,
        createdAt: new Date(),
      });

      toast({
        title: 'Success!',
        description: 'Product has been added successfully.',
      });

      // Clear form fields
      setProductName('');
      setPrice('');
      setImageUrl('');
    } catch (error: any) {
        // Errors are handled by the non-blocking update function's catch block
        // and the global error listener. We can add a generic toast here if needed.
        toast({
            variant: "destructive",
            title: "Something went wrong",
            description: "Could not add the product. Please check console for details.",
        });
        console.error("Error adding document: ", error);
    } finally {
        setLoading(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-8 flex justify-center">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Add New Product</CardTitle>
          <CardDescription>Fill in the details below to add a new product to your store.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name</Label>
              <Input
                id="product-name"
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g., Smart Watch X"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price (BDT)</Label>
              <Input
                id="price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., 8500"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image-url">Image URL</Label>
              <Input
                id="image-url"
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.png"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Adding...' : 'Add Product'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
