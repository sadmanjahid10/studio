
'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Package, ShoppingBag, Plus, Trash2, Edit2, LogOut, Loader2, Image as ImageIcon, X, LayoutDashboard, Settings as SettingsIcon, Save, Palette, MapPin, Monitor, Tags } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { 
  useFirestore, 
  useCollection, 
  useDoc,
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

  // Firestore Refs
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading: productsLoading } = useCollection(productsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners, isLoading: bannersLoading } = useCollection(bannersRef);

  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories, isLoading: categoriesLoading } = useCollection(categoriesRef);

  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders, isLoading: ordersLoading } = useCollection(ordersRef);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  // States
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    originalPrice: '',
    imageUrls: ['', '', '', ''],
    description: '',
    inStock: true
  });

  const [categoryName, setCategoryName] = useState('');
  const [bannerEditingId, setBannerEditingId] = useState<string | null>(null);
  const [bannerFormData, setBannerFormData] = useState({
    title: '',
    subtitle: '',
    imageUrl: ''
  });

  const [siteSettings, setSiteSettings] = useState({
    logoUrl: '',
    logoWidth: 120,
    primaryColor: '#3b82f6',
    storeName: 'Dhaka Windows',
    footerDescription: '',
    facebookUrl: '',
    instagramUrl: '',
    twitterUrl: '',
    address: '',
    phone: '',
    email: '',
    deliveryCharge: 0
  });

  useEffect(() => {
    if (settings) {
      setSiteSettings({
        logoUrl: settings.logoUrl || '',
        logoWidth: settings.logoWidth || 120,
        primaryColor: settings.primaryColor || '#3b82f6',
        storeName: settings.storeName || 'Dhaka Windows',
        footerDescription: settings.footerDescription || '',
        facebookUrl: settings.facebookUrl || '',
        instagramUrl: settings.instagramUrl || '',
        twitterUrl: settings.twitterUrl || '',
        address: settings.address || '',
        phone: settings.phone || '',
        email: settings.email || '',
        deliveryCharge: settings.deliveryCharge || 0
      });
    }
  }, [settings]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1234') {
      setIsAuthorized(true);
      toast({ title: "System Unlocked", description: "Admin session initiated." });
    } else {
      toast({ variant: "destructive", title: "Access Denied", description: "Invalid security PIN." });
      setPin('');
    }
  };

  const handleSaveCategory = () => {
    if (!categoryName) return;
    const newId = crypto.randomUUID();
    const docRef = doc(db, 'categories', newId);
    setDocumentNonBlocking(docRef, { id: newId, name: categoryName, order: Date.now() }, { merge: true });
    setCategoryName('');
    toast({ title: "Category Created" });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setSiteSettings({ ...siteSettings, logoUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleProductImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const newUrls = [...formData.imageUrls];
      newUrls[index] = reader.result as string;
      setFormData({ ...formData, imageUrls: newUrls });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = () => {
    if (!formData.name || !formData.price || !formData.category) {
      toast({ variant: "destructive", title: "Information Missing" });
      return;
    }
    const productData = {
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
      imageUrls: formData.imageUrls.filter(u => u !== ''),
      description: formData.description,
      stockStatus: formData.inStock ? 'In Stock' : 'Out of Stock'
    };
    if (editingId) {
      updateDocumentNonBlocking(doc(db, 'products', editingId), productData);
    } else {
      const newId = crypto.randomUUID();
      setDocumentNonBlocking(doc(db, 'products', newId), { ...productData, id: newId }, { merge: true });
    }
    setEditingId(null);
    setFormData({ name: '', category: '', price: '', originalPrice: '', imageUrls: ['', '', '', ''], description: '', inStock: true });
    toast({ title: "Product Saved" });
  };

  const handleSaveBanner = () => {
    if (!bannerFormData.title || !bannerFormData.imageUrl) return;
    const bannerData = { title: bannerFormData.title, subtitle: bannerFormData.subtitle, imageUrl: bannerFormData.imageUrl };
    if (bannerEditingId) {
      updateDocumentNonBlocking(doc(db, 'banners', bannerEditingId), bannerData);
    } else {
      const newId = crypto.randomUUID();
      setDocumentNonBlocking(doc(db, 'banners', newId), { ...bannerData, id: newId }, { merge: true });
    }
    setBannerEditingId(null);
    setBannerFormData({ title: '', subtitle: '', imageUrl: '' });
    toast({ title: "Banner Saved" });
  };

  if (!isAuthorized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Card className="w-full max-w-sm border-slate-200 shadow-2xl rounded-[2.5rem]">
          <CardHeader className="text-center pt-10">
            <div className="mx-auto bg-primary/10 w-16 h-16 rounded-3xl flex items-center justify-center mb-6">
              <Shield className="text-primary w-8 h-8" />
            </div>
            <CardTitle className="text-3xl font-black uppercase tracking-tight">Admin Access</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <Input type="password" placeholder="••••" className="text-center text-3xl font-black tracking-[1em] h-16 rounded-2xl" value={pin} onChange={(e) => setPin(e.target.value)} maxLength={4} autoFocus />
              <Button type="submit" className="w-full h-14 bg-slate-900 hover:bg-primary font-black rounded-2xl uppercase tracking-widest">Unlock</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-10 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white"><LayoutDashboard /></div>
          <div><h1 className="text-2xl font-black uppercase">Admin Dashboard</h1><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Store Orchestration</p></div>
        </div>
        <Button variant="ghost" onClick={() => setIsAuthorized(false)} className="font-bold text-slate-400 hover:text-red-500"><LogOut className="mr-2 w-4 h-4" /> Exit</Button>
      </div>

      <Tabs defaultValue="inventory" className="space-y-8">
        <TabsList className="bg-white border border-slate-200 p-1.5 rounded-2xl h-16 shadow-sm overflow-x-auto no-scrollbar">
          <TabsTrigger value="inventory" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2"><Package className="w-4 h-4" /> Products</TabsTrigger>
          <TabsTrigger value="categories" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2"><Tags className="w-4 h-4" /> Categories</TabsTrigger>
          <TabsTrigger value="banners" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2"><Monitor className="w-4 h-4" /> Banners</TabsTrigger>
          <TabsTrigger value="settings" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2"><SettingsIcon className="w-4 h-4" /> Branding</TabsTrigger>
          <TabsTrigger value="orders" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2"><ShoppingBag className="w-4 h-4" /> Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <Card className="rounded-[2rem] overflow-hidden border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50 border-b p-8"><CardTitle className="text-xl font-black uppercase">Add Category</CardTitle></CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Category Name</Label>
                  <Input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="e.g. Vapes" className="h-12 rounded-xl" />
                </div>
                <Button onClick={handleSaveCategory} className="w-full h-12 bg-slate-900 hover:bg-primary font-black uppercase rounded-xl">Add Category</Button>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-8">
            <Card className="rounded-[2rem] border-slate-200 shadow-sm p-8">
              <h3 className="text-xl font-black uppercase mb-6">Active Categories</h3>
              <div className="space-y-3">
                {categoriesLoading ? <Loader2 className="animate-spin" /> : categories?.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="font-bold text-slate-900">{cat.name}</span>
                    <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'categories', cat.id))} className="text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <Card className="rounded-[2rem] overflow-hidden border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50 border-b p-8"><CardTitle className="text-xl font-black uppercase">{editingId ? 'Edit Product' : 'Add Product'}</CardTitle></CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="h-12 rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Category</Label>
                    <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {categories?.map(cat => <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Current Price</Label>
                    <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Original Price (Old Price)</Label>
                  <Input type="number" value={formData.originalPrice} onChange={(e) => setFormData({...formData, originalPrice: e.target.value})} placeholder="e.g. 5000" className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Detailed Description</Label>
                  <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Write detailed product features..." className="min-h-[100px] rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Images (4 Max)</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {formData.imageUrls.map((url, i) => (
                      <div key={i} className="aspect-square relative bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                        {url ? <img src={url} className="w-full h-full object-cover" /> : <label className="cursor-pointer"><Plus className="w-4 h-4 text-slate-300"/><input type="file" className="hidden" accept="image/*" onChange={(e) => handleProductImageUpload(i, e)}/></label>}
                      </div>
                    ))}
                  </div>
                </div>
                <Button onClick={handleSaveProduct} className="w-full h-14 bg-slate-900 hover:bg-primary font-black uppercase rounded-xl">Save Product</Button>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-8">
            <Card className="rounded-[2rem] border-slate-200 shadow-sm p-8">
              <h3 className="text-xl font-black uppercase mb-6">Inventory</h3>
              <div className="space-y-3">
                {products?.map(p => (
                  <div key={p.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-4">
                      {p.imageUrls?.[0] ? <img src={p.imageUrls[0]} className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center"><Package className="w-4 h-4 text-slate-400"/></div>}
                      <div className="flex flex-col">
                        <span className="font-bold">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-primary">৳ {p.price.toLocaleString()}</span>
                          {p.originalPrice && <span className="text-[10px] text-slate-400 line-through">৳ {p.originalPrice.toLocaleString()}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => { setEditingId(p.id); setFormData({ name: p.name, category: p.category, price: String(p.price), originalPrice: p.originalPrice ? String(p.originalPrice) : '', imageUrls: [...(p.imageUrls || []), '', '', ''].slice(0,4), description: p.description || '', inStock: p.stockStatus === 'In Stock' }); }} className="hover:text-primary rounded-xl"><Edit2 className="w-4 h-4"/></Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'products', p.id))} className="text-red-400 rounded-xl"><Trash2 className="w-4 h-4"/></Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="banners">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="rounded-[2rem] overflow-hidden border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50 border-b p-8"><CardTitle className="text-xl font-black uppercase">Banner Studio</CardTitle></CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="aspect-video relative bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center overflow-hidden">
                    {bannerFormData.imageUrl ? <img src={bannerFormData.imageUrl} className="w-full h-full object-cover" /> : <label className="cursor-pointer"><ImageIcon className="w-8 h-8 text-slate-200"/><input type="file" className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f){ const r = new FileReader(); r.onloadend = () => setBannerFormData({...bannerFormData, imageUrl: r.result as string}); r.readAsDataURL(f); }}}/></label>}
                  </div>
                  <Input value={bannerFormData.title} onChange={(e) => setBannerFormData({...bannerFormData, title: e.target.value})} placeholder="Title" className="h-12 rounded-xl" />
                  <Button onClick={handleSaveBanner} className="w-full h-12 bg-slate-900 hover:bg-primary font-black uppercase rounded-xl">Save Banner</Button>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
              <div className="grid grid-cols-2 gap-4">
                {banners?.map(b => (
                  <div key={b.id} className="relative aspect-video rounded-3xl overflow-hidden group border border-slate-200">
                    <img src={b.imageUrl} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4">
                      <Button size="icon" variant="destructive" onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))}><Trash2 className="w-4 h-4"/></Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-[2rem] border-slate-200 shadow-sm p-8 space-y-8">
              <h3 className="text-xl font-black uppercase flex items-center gap-2"><Palette className="w-5 h-5 text-primary"/> Identity</h3>
              <div className="space-y-4">
                <div className="aspect-video bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center relative overflow-hidden">
                  {siteSettings.logoUrl ? <img src={siteSettings.logoUrl} style={{ width: `${siteSettings.logoWidth}px` }} className="object-contain" /> : <ImageIcon className="w-8 h-8 text-slate-200" />}
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleLogoUpload} />
                </div>
                <Label className="text-[10px] font-black uppercase text-slate-400">Logo Width: {siteSettings.logoWidth}px</Label>
                <Slider value={[siteSettings.logoWidth]} min={50} max={300} step={5} onValueChange={(v) => setSiteSettings({...siteSettings, logoWidth: v[0]})} />
                <div className="space-y-2 pt-4">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Brand Color</Label>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl border" style={{ backgroundColor: siteSettings.primaryColor }} />
                    <Input value={siteSettings.primaryColor} onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})} className="h-12 font-mono uppercase rounded-xl" />
                    <Input type="color" value={siteSettings.primaryColor} onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})} className="w-12 h-12 p-1 rounded-xl cursor-pointer" />
                  </div>
                </div>
              </div>
            </Card>
            <Card className="rounded-[2rem] border-slate-200 shadow-sm p-8 space-y-6">
              <h3 className="text-xl font-black uppercase flex items-center gap-2"><MapPin className="w-5 h-5 text-primary"/> Logistics</h3>
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase text-slate-400">Delivery Charge (BDT)</Label>
                <Input type="number" value={siteSettings.deliveryCharge} onChange={(e) => setSiteSettings({...siteSettings, deliveryCharge: Number(e.target.value)})} className="h-12 rounded-xl" />
                <Label className="text-[10px] font-black uppercase text-slate-400">Store Address</Label>
                <Input value={siteSettings.address} onChange={(e) => setSiteSettings({...siteSettings, address: e.target.value})} className="h-12 rounded-xl" />
                <Label className="text-[10px] font-black uppercase text-slate-400">Phone</Label>
                <Input value={siteSettings.phone} onChange={(e) => setSiteSettings({...siteSettings, phone: e.target.value})} className="h-12 rounded-xl" />
              </div>
              <Button onClick={() => setDocumentNonBlocking(settingsRef, siteSettings, { merge: true })} className="w-full h-14 bg-slate-900 hover:bg-primary font-black uppercase tracking-widest rounded-xl"><Save className="mr-2 w-4 h-4"/> Save All Settings</Button>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <div className="space-y-4">
            {orders?.map(order => (
              <Card key={order.id} className="p-8 rounded-[2rem] border-slate-200 shadow-sm bg-white">
                <div className="flex justify-between items-start mb-6">
                  <div><h3 className="text-xl font-black">ORDER #{order.id.slice(0,8).toUpperCase()}</h3><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(order.createdAt).toLocaleString()}</p></div>
                  <Badge className="bg-primary uppercase font-black text-[10px] px-4 py-1.5 rounded-full">{order.status}</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <p className="font-black text-slate-900 uppercase">{order.customerInfo.name}</p>
                    <p className="text-sm text-slate-500">{order.customerInfo.phone}</p>
                    <p className="text-sm text-slate-500">{order.customerInfo.address}</p>
                  </div>
                  <div className="space-y-2">
                    {order.cartItems.map((item: any, i: number) => <div key={i} className="flex justify-between text-sm"><span>{item.name} x{item.quantity}</span><span className="font-bold">৳ {(item.price * item.quantity).toLocaleString()}</span></div>)}
                    <Separator className="my-2" />
                    <div className="flex justify-between font-black text-lg"><span>Total</span><span className="text-primary">৳ {order.total.toLocaleString()}</span></div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
