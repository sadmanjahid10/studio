
'use client';

import React, { useState } from 'react';
import { Lock, Package, ShoppingBag, Plus, Trash2, Edit2, LogOut, Loader2, Image as ImageIcon, X, LayoutDashboard, Database, TrendingUp } from 'lucide-react';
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
      toast({ title: "AUTHENTICATED", description: "Welcome to the Command Center." });
    } else {
      toast({ variant: "destructive", title: "ACCESS DENIED", description: "Invalid Credentials." });
      setPin('');
    }
  };

  const handleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      toast({ variant: "destructive", title: "FILE TOO LARGE", description: "Limit: 500KB per image." });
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
      toast({ variant: "destructive", title: "INPUT ERROR", description: "Name, Price, and at least 1 image are required." });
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
      toast({ title: "UPDATED", description: "Product specs modified." });
    } else {
      const newId = crypto.randomUUID();
      const docRef = doc(db, 'products', newId);
      setDocumentNonBlocking(docRef, { ...productData, id: newId }, { merge: true });
      toast({ title: "INITIALIZED", description: "New hardware added to grid." });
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Permanently remove this hardware from database?')) {
      const docRef = doc(db, 'products', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: "DELETED", description: "Hardware wiped from system." });
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <Card className="w-full max-w-md glass-card border-primary/20">
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary w-16 h-16 rounded-2xl flex items-center justify-center mb-6 neon-border transform -rotate-6">
              <Lock className="text-white w-8 h-8" />
            </div>
            <CardTitle className="text-3xl font-black neon-text text-primary italic tracking-tighter">COMMAND CENTER</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">Authorization Required</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <Input
                type="password"
                placeholder="ENTER PIN"
                className="text-center text-3xl font-black tracking-[0.5em] bg-slate-900 border-slate-800 h-20 rounded-2xl"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={4}
                autoFocus
              />
              <Button type="submit" className="w-full h-16 bg-primary hover:bg-primary/90 font-black text-xl italic tracking-tighter rounded-2xl">
                SYSTEM UNLOCK
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <LayoutDashboard className="w-5 h-5 text-primary" />
            <span className="text-primary font-black uppercase tracking-widest text-xs">Admin Console</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white italic tracking-tighter uppercase neon-text">Control Room</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-500 font-black uppercase">Inventory Status</span>
              <span className="text-white font-bold">{products?.length || 0} Units</span>
            </div>
            <Database className="w-8 h-8 text-primary opacity-50" />
          </div>
          <Button variant="ghost" className="text-slate-400 hover:text-white rounded-xl h-12" onClick={() => setIsAuthorized(false)}>
            <LogOut className="w-4 h-4 mr-2" /> EXIT
          </Button>
        </div>
      </div>

      <Tabs defaultValue="products" className="space-y-8">
        <TabsList className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-1.5 rounded-2xl h-auto">
          <TabsTrigger value="products" className="px-8 py-3 rounded-xl font-black italic uppercase text-xs data-[state=active]:bg-primary">Hardware</TabsTrigger>
          <TabsTrigger value="orders" className="px-8 py-3 rounded-xl font-black italic uppercase text-xs data-[state=active]:bg-primary">Incoming Feed</TabsTrigger>
          <TabsTrigger value="stats" className="px-8 py-3 rounded-xl font-black italic uppercase text-xs data-[state=active]:bg-primary">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="glass-card sticky top-28 rounded-3xl border-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-xl font-black italic tracking-tighter uppercase">
                    {editingId ? <Edit2 className="w-5 h-5 text-primary" /> : <Plus className="w-5 h-5 text-primary" />}
                    {editingId ? 'Modify Specs' : 'Deploy Hardware'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Hardware Designation</Label>
                    <Input 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="e.g., GEEKVAPE L200" 
                      className="bg-slate-900 border-slate-800 h-12 rounded-xl" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Class</Label>
                      <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                        <SelectTrigger className="bg-slate-900 border-slate-800 h-12 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-800 text-white">
                          {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Value (BDT)</Label>
                      <Input 
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                        placeholder="6500" 
                        className="bg-slate-900 border-slate-800 h-12 rounded-xl" 
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Visual Identity (Max 4)
                    </Label>
                    <div className="grid grid-cols-4 gap-2">
                      {formData.imageUrls.map((url, index) => (
                        <div key={index} className="relative group aspect-square bg-slate-900 border-2 border-dashed border-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
                          {url ? (
                            <>
                              <img src={url} alt="Preview" className="object-cover w-full h-full" />
                              <Button 
                                variant="destructive" 
                                size="icon" 
                                className="absolute top-1 right-1 h-6 w-6 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => clearImage(index)}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </>
                          ) : (
                            <div className="flex flex-col items-center gap-1 cursor-pointer w-full h-full justify-center" onClick={() => document.getElementById(`file-${index}`)?.click()}>
                              <Plus className="w-4 h-4 text-slate-600" />
                            </div>
                          )}
                          <input 
                            type="file" 
                            id={`file-${index}`} 
                            className="hidden" 
                            accept="image/*" 
                            onChange={(e) => handleFileChange(index, e)} 
                          />
                        </div>
                      ))}
                    </div>
                    {isProcessing && <p className="text-[10px] text-primary animate-pulse font-bold">UPLOADING DATA...</p>}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Intelligence / Intel</Label>
                    <Textarea 
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Enter technical specifications..." 
                      className="bg-slate-900 border-slate-800 min-h-[100px] rounded-xl" 
                    />
                  </div>
                  
                  <div className="flex items-center gap-3 py-2 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                    <input 
                      type="checkbox" 
                      id="in-stock" 
                      checked={formData.inStock}
                      onChange={(e) => setFormData({...formData, inStock: e.target.checked})}
                      className="accent-primary h-5 w-5 rounded" 
                    />
                    <Label htmlFor="in-stock" className="font-bold cursor-pointer italic text-sm">HARDWARE AVAILABLE FOR DEPLOYMENT</Label>
                  </div>
                  
                  <div className="flex gap-3">
                    {editingId && (
                      <Button variant="outline" className="flex-1 rounded-xl h-14 font-bold border-slate-800" onClick={() => {
                        setEditingId(null);
                        setFormData({ name: '', category: 'Vapes', price: '', imageUrls: ['', '', '', ''], description: '', inStock: true });
                      }}>CANCEL</Button>
                    )}
                    <Button className="flex-[2] bg-primary hover:bg-primary/90 font-black italic tracking-tighter h-14 rounded-xl text-lg" onClick={handleSaveProduct} disabled={isProcessing}>
                      {isProcessing ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : null}
                      {editingId ? 'COMMIT CHANGES' : 'DEPLOY UNIT'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center justify-between bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-3">
                  <Package className="w-6 h-6 text-primary" />
                  <h2 className="text-xl font-black italic tracking-tighter uppercase">Deployed Inventory</h2>
                </div>
                <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 rounded-full font-bold">
                  {products?.length || 0} ACTIVE UNITS
                </Badge>
              </div>

              {productsLoading ? (
                <div className="flex flex-col items-center justify-center py-24 glass-card rounded-3xl">
                  <Loader2 className="animate-spin text-primary w-12 h-12 mb-4" />
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Accessing Database...</p>
                </div>
              ) : !products || products.length === 0 ? (
                <div className="text-center py-24 glass-card rounded-3xl">
                  <Database className="w-16 h-16 mx-auto mb-4 text-slate-700 opacity-20" />
                  <p className="text-slate-500 font-bold">No hardware records found in memory.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {products.map((product) => (
                    <div key={product.id} className="glass-card p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 group">
                      <div className="flex flex-col md:flex-row items-center gap-6 w-full">
                        <div className="w-24 h-24 bg-slate-800 rounded-2xl overflow-hidden flex-shrink-0 neon-border-purple border-transparent transition-all">
                          {product.imageUrls && product.imageUrls[0] ? (
                            <img src={product.imageUrls[0]} className="object-cover w-full h-full group-hover:scale-110 transition-transform" alt={product.name} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-8 h-8 text-slate-700" /></div>
                          )}
                        </div>
                        <div className="text-center md:text-left flex-1">
                          <div className="flex flex-col md:flex-row md:items-center gap-2 mb-1">
                            <h4 className="text-xl font-black italic tracking-tighter text-white uppercase">{product.name}</h4>
                            <Badge className="w-fit mx-auto md:mx-0 bg-slate-800 text-[10px] h-5 rounded-lg font-bold">{product.category}</Badge>
                          </div>
                          <p className="text-primary font-black text-2xl tracking-tighter">৳ {product.price.toLocaleString()}</p>
                          <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
                            <Badge variant={product.stockStatus === 'In Stock' ? 'default' : 'destructive'} className="text-[10px] px-3 py-0.5 rounded-full uppercase font-black">
                              {product.stockStatus}
                            </Badge>
                            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">ID: {product.id.slice(0,8)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3 w-full md:w-auto">
                        <Button variant="ghost" className="flex-1 md:flex-none h-12 w-12 rounded-xl bg-slate-800/50 hover:bg-primary hover:text-white transition-all" onClick={() => handleEdit(product)}>
                          <Edit2 className="w-5 h-5" />
                        </Button>
                        <Button variant="ghost" className="flex-1 md:flex-none h-12 w-12 rounded-xl bg-slate-800/50 hover:bg-red-500 hover:text-white transition-all" onClick={() => handleDelete(product.id)}>
                          <Trash2 className="w-5 h-5" />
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
          <div className="flex flex-col items-center justify-center py-32 glass-card rounded-3xl border-slate-800">
            <div className="bg-slate-900 p-8 rounded-full mb-8 neon-border">
              <ShoppingBag className="w-16 h-16 text-primary" />
            </div>
            <h3 className="text-2xl font-black italic tracking-tighter uppercase text-white mb-2">Feed Connection Active</h3>
            <p className="text-slate-500 font-medium italic">Monitoring for new purchase signals from the grid...</p>
          </div>
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Network Reach', val: '12.4K', icon: TrendingUp },
              { label: 'Total Volume', val: '৳ 2.4M', icon: ShoppingBag },
              { label: 'Active Sessions', val: '142', icon: Database }
            ].map((stat, i) => (
              <Card key={i} className="glass-card p-8 rounded-3xl">
                <stat.icon className="w-8 h-8 text-primary mb-4" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{stat.label}</span>
                <p className="text-4xl font-black text-white italic tracking-tighter mt-1">{stat.val}</p>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
