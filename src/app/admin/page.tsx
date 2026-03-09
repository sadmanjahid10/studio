
'use client';

import React, { useState } from 'react';
import { Lock, Package, ShoppingBag, Plus, Trash2, Edit2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function AdminPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [pin, setPin] = useState('');
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1234') {
      setIsAuthorized(true);
      toast({ title: "Authorized", description: "Welcome to Dhaka Windows Admin." });
    } else {
      toast({ variant: "destructive", title: "Access Denied", description: "Incorrect PIN. Please try again." });
      setPin('');
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <Card className="w-full max-w-md bg-slate-900 border-slate-800">
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary w-12 h-12 rounded-full flex items-center justify-center mb-4">
              <Lock className="text-white w-6 h-6" />
            </div>
            <CardTitle className="text-2xl neon-text text-primary">Admin Access</CardTitle>
            <CardDescription>Enter the secure PIN to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="password"
                placeholder="****"
                className="text-center text-2xl tracking-widest bg-slate-800 border-slate-700 h-14"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={4}
                autoFocus
              />
              <Button type="submit" className="w-full h-12 bg-primary hover:bg-primary/90 font-bold">
                Unlock Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-primary neon-text">ADMIN DASHBOARD</h1>
          <p className="text-slate-400">Manage your store inventory and customer orders.</p>
        </div>
        <Button variant="ghost" className="text-slate-400 hover:text-white" onClick={() => setIsAuthorized(false)}>
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </div>

      <Tabs defaultValue="products" className="space-y-6">
        <TabsList className="bg-slate-900 border border-slate-800">
          <TabsTrigger value="products" className="data-[state=active]:bg-primary">
            <Package className="w-4 h-4 mr-2" /> Products
          </TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-secondary">
            <ShoppingBag className="w-4 h-4 mr-2" /> Orders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Product Form */}
            <Card className="bg-slate-900 border-slate-800 lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" /> Add New Product
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Product Name</Label>
                  <Input placeholder="e.g., GeekVape L200" className="bg-slate-800 border-slate-700" />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select>
                    <SelectTrigger className="bg-slate-800 border-slate-700">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700 text-white">
                      <SelectItem value="vapes">Vapes</SelectItem>
                      <SelectItem value="mods">Mods</SelectItem>
                      <SelectItem value="e-juices">E-Juices</SelectItem>
                      <SelectItem value="gadgets">Gadgets</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Price (BDT)</Label>
                  <Input type="number" placeholder="6500" className="bg-slate-800 border-slate-700" />
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input placeholder="https://..." className="bg-slate-800 border-slate-700" />
                </div>
                <div className="flex items-center gap-2 py-2">
                  <input type="checkbox" id="in-stock" className="accent-primary h-4 w-4" defaultChecked />
                  <Label htmlFor="in-stock">In Stock</Label>
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90 font-bold">Save Product</Button>
              </CardContent>
            </Card>

            {/* Product List */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-bold">Inventory List</h2>
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-800 rounded-md overflow-hidden flex-shrink-0">
                      <img src={`https://picsum.photos/seed/${i}/100/100`} className="object-cover w-full h-full" alt="product" />
                    </div>
                    <div>
                      <h4 className="font-bold">Sample Product {i}</h4>
                      <p className="text-primary font-black">৳ 4,500</p>
                      <Badge className="bg-slate-800 text-xs">Vapes</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="hover:bg-slate-800 text-slate-400">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="hover:bg-destructive/20 text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Recent Customer Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-slate-500">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-10" />
                <p>No orders received yet.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { Badge } from '@/components/ui/badge';
