
'use client';

import React, { useState } from 'react';
import { Shield, Package, ShoppingBag, Plus, Trash2, Edit2, LogOut, Loader2, Image as ImageIcon, X, Database } from 'lucide-react';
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
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const db = useFirestore();

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading: productsLoading } = useCollection(productsRef);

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
      toast({ title: "Authorized", description: "Welcome to Admin Dashboard." });
    } else {
      toast({ variant: "destructive", title: "Error", description: "Invalid PIN code." });
      setPin('');
    }
  };

  const handleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      toast({ variant: "destructive", title: "Limit Exceeded", description: "Max 500KB per image." });
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const newUrls = [...formData.imageUrls];
      newUrls[index] = base64String;
      setFormData({ ...formData, imageUrls: newUrls });
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = (index: number) => {
    const newUrls = [...formData.imageUrls];
    newUrls[index] = '';
    setFormData({ ...formData, imageUrls: newUrls });
  };

  const handleSaveProduct = () => {
    if (!formData.name || !formData.price || !formData.imageUrls.some(url => url !== '')) {
      toast({ variant: "destructive", title: "Required", description: "Please fill Name, Price and upload 1 image." });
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
      toast({ title: "Updated", description: "Product info saved." });
    } else {
      const newId = crypto.randomUUID();
      const docRef = doc(db, 'products', newId);
      setDocumentNonBlocking(docRef, { ...productData, id: newId }, { merge: true });
      toast({ title: "Created", description: "New product added." });
    }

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
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this product permanently?')) {
      const docRef = doc(db, 'products', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: "Deleted", description: "Product removed from system." });
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <Card className="w-full max-w-sm bg-slate-900 border-slate-800 shadow-2xl">
          <CardHeader className="text-center pb-8">
            <div className="mx-auto bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Shield className="text-primary w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-white uppercase">Admin Login</CardTitle>
            <CardDescription className="text-slate-500 font-medium">Enter your secure PIN to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="password"
                placeholder="0000"
                className="text-center text-2xl font-bold tracking-widest bg-slate-950 border-slate-800 h-14 rounded-lg"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={4}
                autoFocus
              />
              <Button type="submit" className="w-full h-12 bg-primary hover:bg-primary/90 font-bold rounded-lg uppercase tracking-tight">
                Unlock System
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight uppercase">Dashboard</h1>
          <p className="text-slate-500 font-medium">Manage your products and inventory feed.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" className="border-slate-800 text-slate-400 rounded-lg" onClick={() => setIsAuthorized(false)}>
            <LogOut className="w-3.5 h-3.5 mr-2" /> Logout
          </Button>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="space-y-8">
        <TabsList className="bg-slate-900 border border-slate-800 p-1 rounded-lg h-auto">
          <TabsTrigger value="inventory" className="px-6 py-2 rounded-md font-bold text-xs uppercase data-[state=active]:bg-primary">Inventory</TabsTrigger>
          <TabsTrigger value="orders" className="px-6 py-2 rounded-md font-bold text-xs uppercase data-[state=active]:bg-primary">Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Column */}
          <div className="lg:col-span-4">
            <Card className="bg-slate-900 border-slate-800 rounded-2xl sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg font-bold uppercase tracking-tight">
                  {editingId ? 'Edit Product' : 'Add Product'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase text-slate-500">Name</Label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., GEEKVAPE L200" 
                    className="bg-slate-950 border-slate-800 h-10 rounded-lg text-sm" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase text-slate-500">Class</Label>
                    <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                      <SelectTrigger className="bg-slate-950 border-slate-800 h-10 rounded-lg text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-800">
                        {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase text-slate-500">Price (BDT)</Label>
                    <Input 
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      placeholder="6500" 
                      className="bg-slate-950 border-slate-800 h-10 rounded-lg text-sm" 
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase text-slate-500">Visuals (Max 4)</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {formData.imageUrls.map((url, index) => (
                      <div key={index} className="relative aspect-square bg-slate-950 border border-dashed border-slate-800 rounded-lg flex items-center justify-center overflow-hidden">
                        {url ? (
                          <>
                            <img src={url} alt="Preview" className="object-cover w-full h-full" />
                            <button onClick={() => clearImage(index)} className="absolute top-1 right-1 bg-red-500 rounded-full p-0.5"><X className="w-3 h-3" /></button>
                          </>
                        ) : (
                          <button onClick={() => document.getElementById(`file-${index}`)?.click()}><Plus className="w-4 h-4 text-slate-600" /></button>
                        )}
                        <input type="file" id={`file-${index}`} className="hidden" accept="image/*" onChange={(e) => handleFileChange(index, e)} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold uppercase text-slate-500">Details</Label>
                  <Textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Brief description..." 
                    className="bg-slate-950 border-slate-800 min-h-[80px] rounded-lg text-sm" 
                  />
                </div>
                
                <div className="flex items-center gap-2 py-1">
                  <input 
                    type="checkbox" 
                    id="in-stock" 
                    checked={formData.inStock}
                    onChange={(e) => setFormData({...formData, inStock: e.target.checked})}
                    className="accent-primary h-4 w-4" 
                  />
                  <Label htmlFor="in-stock" className="text-xs font-medium cursor-pointer">Available in Stock</Label>
                </div>
                
                <div className="flex gap-2 pt-2">
                  {editingId && (
                    <Button variant="ghost" className="flex-1 rounded-lg text-xs" onClick={() => {
                      setEditingId(null);
                      setFormData({ name: '', category: 'Vapes', price: '', imageUrls: ['', '', '', ''], description: '', inStock: true });
                    }}>Cancel</Button>
                  )}
                  <Button className="flex-[2] bg-primary font-bold rounded-lg text-xs uppercase" onClick={handleSaveProduct} disabled={isProcessing}>
                    {isProcessing ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : null}
                    {editingId ? 'Save Changes' : 'Add to Inventory'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* List Column */}
          <div className="lg:col-span-8 space-y-4">
            {productsLoading ? (
              <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {products?.map((product) => (
                  <div key={product.id} className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-slate-950 rounded-lg overflow-hidden border border-slate-800">
                        {product.imageUrls?.[0] ? (
                          <img src={product.imageUrls[0]} className="object-cover w-full h-full" alt="" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-5 h-5 text-slate-800" /></div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white uppercase tracking-tight">{product.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold text-primary">৳ {product.price.toLocaleString()}</span>
                          <span className="text-[10px] text-slate-500">• {product.category}</span>
                          <Badge variant={product.stockStatus === 'In Stock' ? 'outline' : 'destructive'} className="text-[8px] h-4 py-0 px-1 rounded-sm uppercase">
                            {product.stockStatus}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary" onClick={() => handleEdit(product)}>
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500" onClick={() => handleDelete(product.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <div className="text-center py-24 bg-slate-900 border border-slate-800 rounded-2xl">
            <ShoppingBag className="w-12 h-12 mx-auto text-slate-800 mb-4" />
            <p className="text-slate-500 font-medium">No active orders found in the database.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
