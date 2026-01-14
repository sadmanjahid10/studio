'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import HeroBanner from './HeroBanner';
import ProductGrid from './ProductGrid';

export default function AdminDashboard() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Forms */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Update Banner</CardTitle>
              <CardDescription>Update the hero banner on the homepage.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="banner-title">Banner Title</Label>
                <Input id="banner-title" placeholder="e.g., New Arrivals" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="banner-description">Description</Label>
                <Textarea id="banner-description" placeholder="e.g., Check out our latest products." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="banner-image">Image URL</Label>
                <Input id="banner-image" placeholder="https://example.com/image.png" />
              </div>
              <Button>Update Banner</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Add New Product</CardTitle>
              <CardDescription>Add a new product to your inventory.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="product-name">Product Name</Label>
                <Input id="product-name" placeholder="e.g., Vape Kit Pro" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-price">Price (BDT)</Label>
                <Input id="product-price" type="number" placeholder="e.g., 4500" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-category">Category</Label>
                <Select>
                  <SelectTrigger id="product-category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vapes">Vapes</SelectItem>
                    <SelectItem value="mods">Mods</SelectItem>
                    <SelectItem value="e-juice">E-Juice</SelectItem>
                    <SelectItem value="gadgets">Gadgets</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-image">Image URL</Label>
                <Input id="product-image" placeholder="https://example.com/product.png" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-description">Description</Label>
                <Textarea id="product-description" placeholder="Product details..." />
              </div>
              <Button>Add Product</Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Live Preview */}
        <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-4 text-center">Live Preview</h2>
          <div className="border rounded-lg overflow-hidden">
            <HeroBanner />
            <ProductGrid />
          </div>
        </div>
      </div>
    </div>
  );
}
