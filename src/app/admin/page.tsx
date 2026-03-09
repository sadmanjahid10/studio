
'use client';

import React, { useState } from 'react';
import { Lock, Package, ShoppingBag, Plus, Trash2, Edit2, LogOut, Loader2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  useFirestore, 
  useCollection, 
  useMemoFirebase,
  setDocumentNonBlocking,
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function AdminPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [pin, setPin] = useState('');
  const { toast } = useToast();
  const db = useFirestore();

  // Firestore Products Collection
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading: productsLoading } = useCollection(productsRef);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vapes',
    price: '',
    imageUrls: ['', '', '', ''],
    description: '',
    inStock: true
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1234') {
      setIsAuthorized(true);
      toast({ title: "Authorized", description: "Welcome back, Admin." });
    } else {
      toast({ variant: "destructive", title: "Access Denied", description: "Invalid PIN." });
      setPin('');
    }
  };

  const handleImageUrlChange = (index: number, value: string) => {
    const newUrls = [...formData.imageUrls];
    newUrls[index] = value;
    setFormData({ ...formData, imageUrls: newUrls });
  };

  const handleSaveProduct = () => {
    if (!formData.name || !formData.price || formData.imageUrls[0] === '') {
      toast({ variant: "destructive", title: "Error", description: "Please fill required fields (Name, Price, and at least 1st Image)." });
      return;
    }

    const validImageUrls = formData.imageUrls.filter(url => url.trim() !== '');

    const productData = {
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      imageUrls: validImageUrls,
      description: formData.description,
      stockStatus: formData.inStock ? 'In Stock' : 'Out of Stock',
      updatedAt: new Date().toISOString()
    };

    if (editingId) {
      const docRef = doc(db, 'products', editingId);
      updateDocumentNonBlocking(docRef, productData);
      toast({ title: "Updated", description: "Product updated successfully." });
    } else {
      const newId = crypto.randomUUID();
      const docRef = doc(db, 'products', newId);
      setDocumentNonBlocking(docRef, { ...productData, id: newId }, { merge: true });
      toast({ title: "Saved", description: "Product added to inventory." });
    }

    // Reset Form
    setEditingId(null);
    setFormData({ name: '', category: 'Vapes', price: '', imageUrls: ['', '', '', ''], description: '', inStock: true });
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    const urls = [...(product.imageUrls || [])];
    while (urls.length < 4) urls.push('');
    
    setFormData({
      name: product.name,
      category: product.category,
      price: String(product.price),
      imageUrls: urls.slice(0, 4),
      description: product.description || '',
      inStock: product.stockStatus === 'In Stock'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      const docRef = doc(db, 'products', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: "Deleted", description: "Product removed from database." });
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
            <CardDescription>Enter secure PIN</CardDescription>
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
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-primary neon-text">ADMIN DASHBOARD</h1>
          <p className="text-slate-400">Manage Dhaka Windows Inventory</p>
        </div>
        <Button variant="ghost" className="text-slate-400 hover:text-white" onClick={() => setIsAuthorized(false)}>
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </div>

      <Tabs defaultValue="products" className="space-y-6">
        <TabsList className="bg-slate-900 border border-slate-800">
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="bg-slate-900 border-slate-800 h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {editingId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Product Name*</Label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., GeekVape L200" 
                    className="bg-slate-800 border-slate-700" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                    <SelectTrigger className="bg-slate-800 border-slate-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700 text-white">
                      {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Price (BDT)*</Label>
                  <Input 
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="6500" 
                    className="bg-slate-800 border-slate-700" 
                  />
                </div>
                
                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" /> Product Images (URLs)
                  </Label>
                  {formData.imageUrls.map((url, index) => (
                    <div key={index} className="space-y-1">
                      <Label className="text-[10px] text-slate-500 uppercase">Image {index + 1} {index === 0 && '*'}</Label>
                      <Input 
                        value={url}
                        onChange={(e) => handleImageUrlChange(index, e.target.value)}
                        placeholder={`https://... (Image ${index + 1})`} 
                        className="bg-slate-800 border-slate-700 h-9 text-xs" 
                      />
                    </div>
                  ))}
                  <p className="text-[10px] text-slate-500 italic">Tip: Use ImgBB or Unsplash for image URLs.</p>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Product details..." 
                    className="bg-slate-800 border-slate-700" 
                  />
                </div>
                <div className="flex items-center gap-2 py-2">
                  <input 
                    type="checkbox" 
                    id="in-stock" 
                    checked={formData.inStock}
                    onChange={(e) => setFormData({...formData, inStock: e.target.checked})}
                    className="accent-primary h-4 w-4" 
                  />
                  <Label htmlFor="in-stock">In Stock</Label>
                </div>
                <div className="flex gap-2">
                  {editingId && (
                    <Button variant="outline" className="flex-1" onClick={() => {
                      setEditingId(null);
                      setFormData({ name: '', category: 'Vapes', price: '', imageUrls: ['', '', '', ''], description: '', inStock: true });
                    }}>Cancel</Button>
                  )}
                  <Button className="w-full bg-primary hover:bg-primary/90 font-bold" onClick={handleSaveProduct}>
                    {editingId ? 'Update Product' : 'Save Product'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-bold">Inventory List</h2>
              {productsLoading ? (
                <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" /></div>
              ) : !products || products.length === 0 ? (
                <p className="text-slate-500 text-center py-12">No products found.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {products.map((product) => (
                    <div key={product.id} className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-slate-800 rounded-md overflow-hidden flex-shrink-0">
                          {product.imageUrls && product.imageUrls[0] ? (
                            <img src={product.imageUrls[0]} className="object-cover w-full h-full" alt={product.name} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-6 h-6 text-slate-700" /></div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold">{product.name}</h4>
                          <p className="text-primary font-black">৳ {product.price.toLocaleString()}</p>
                          <div className="flex gap-1 mt-1">
                            <Badge className="bg-slate-800 text-[10px] h-5">{product.category}</Badge>
                            <Badge variant={product.stockStatus === 'In Stock' ? 'default' : 'destructive'} className="text-[10px] h-5">
                              {product.stockStatus}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary" onClick={() => handleEdit(product)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(product.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-slate-500">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-10" />
                <p>Order management feature is ready to be implemented.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
