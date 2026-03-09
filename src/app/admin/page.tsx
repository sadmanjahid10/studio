
'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Package, ShoppingBag, Plus, Trash2, Edit2, LogOut, Loader2, Image as ImageIcon, X, LayoutDashboard, Settings as SettingsIcon, Save, Facebook, Instagram, Twitter, Mail, Phone, MapPin, Monitor, CheckCircle2, Clock, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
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
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const db = useFirestore();

  // Firestore Refs
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading: productsLoading } = useCollection(productsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners, isLoading: bannersLoading } = useCollection(bannersRef);

  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders, isLoading: ordersLoading } = useCollection(ordersRef);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  // States
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vapes',
    price: '',
    imageUrls: ['', '', '', ''],
    description: '',
    inStock: true
  });

  const [bannerEditingId, setBannerEditingId] = useState<string | null>(null);
  const [bannerFormData, setBannerFormData] = useState({
    title: '',
    subtitle: '',
    imageUrl: ''
  });

  const [siteSettings, setSiteSettings] = useState({
    logoUrl: '',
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

  // Handlers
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

  const handleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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

  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setBannerFormData({ ...bannerFormData, imageUrl: base64String });
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setSiteSettings({ ...siteSettings, logoUrl: base64String });
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const saveAllSettings = () => {
    setIsProcessing(true);
    setDocumentNonBlocking(settingsRef, siteSettings, { merge: true });
    toast({ title: "Settings Synchronized", description: "Store brand assets and info updated." });
    setIsProcessing(false);
  };

  const clearImage = (index: number) => {
    const newUrls = [...formData.imageUrls];
    newUrls[index] = '';
    setFormData({ ...formData, imageUrls: newUrls });
  };

  const handleSaveProduct = () => {
    if (!formData.name || !formData.price || !formData.imageUrls.some(url => url !== '')) {
      toast({ variant: "destructive", title: "Information Missing", description: "Ensure name, price, and at least one image is provided." });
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
      toast({ title: "Product Updated" });
    } else {
      const newId = crypto.randomUUID();
      const docRef = doc(db, 'products', newId);
      setDocumentNonBlocking(docRef, { ...productData, id: newId }, { merge: true });
      toast({ title: "Product Created" });
    }

    setEditingId(null);
    setFormData({ name: '', category: 'Vapes', price: '', imageUrls: ['', '', '', ''], description: '', inStock: true });
  };

  const handleSaveBanner = () => {
    if (!bannerFormData.title || !bannerFormData.imageUrl) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Title and Image are required for banners." });
      return;
    }

    const bannerData = {
      title: bannerFormData.title,
      subtitle: bannerFormData.subtitle,
      imageUrl: bannerFormData.imageUrl,
      updatedAt: new Date().toISOString()
    };

    if (bannerEditingId) {
      const docRef = doc(db, 'banners', bannerEditingId);
      updateDocumentNonBlocking(docRef, bannerData);
      toast({ title: "Banner Updated" });
    } else {
      const newId = crypto.randomUUID();
      const docRef = doc(db, 'banners', newId);
      setDocumentNonBlocking(docRef, { ...bannerData, id: newId }, { merge: true });
      toast({ title: "Banner Added" });
    }

    setBannerEditingId(null);
    setBannerFormData({ title: '', subtitle: '', imageUrl: '' });
  };

  const handleOrderStatusUpdate = (orderId: string, newStatus: string) => {
    const docRef = doc(db, 'orders', orderId);
    updateDocumentNonBlocking(docRef, { status: newStatus });
    toast({ title: "Status Synchronized", description: `Order ${orderId.slice(0, 8)} updated to ${newStatus}.` });
  };

  const handleEditBanner = (banner: any) => {
    setBannerEditingId(banner.id);
    setBannerFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      imageUrl: banner.imageUrl
    });
  };

  const handleDeleteBanner = (id: string) => {
    if (confirm('Delete this banner?')) {
      const docRef = doc(db, 'banners', id);
      deleteDocumentNonBlocking(docRef);
      toast({ title: "Banner Removed" });
    }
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
      toast({ title: "Deleted" });
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-sm border-slate-200 shadow-2xl rounded-[2rem] overflow-hidden">
          <CardHeader className="text-center pb-8 pt-10 bg-white">
            <div className="mx-auto bg-primary/10 w-16 h-16 rounded-3xl flex items-center justify-center mb-6">
              <Shield className="text-primary w-8 h-8" />
            </div>
            <CardTitle className="text-3xl font-black tracking-tight text-slate-900">ADMIN ACCESS</CardTitle>
            <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-2">Authorization Required</CardDescription>
          </CardHeader>
          <CardContent className="p-8 bg-white">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="••••"
                  className="text-center text-3xl font-black tracking-[1em] bg-slate-50 border-slate-100 h-16 rounded-2xl focus:bg-white focus:ring-primary/20 transition-all"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  maxLength={4}
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full h-14 bg-slate-900 hover:bg-primary text-white font-black rounded-2xl uppercase tracking-widest transition-all shadow-lg shadow-slate-900/10">
                Unlock Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center">
            <LayoutDashboard className="text-white w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Control Center</h1>
            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Store Management Environment</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="text-slate-500 font-bold hover:text-red-600 transition-all rounded-xl px-6" onClick={() => setIsAuthorized(false)}>
            <LogOut className="w-4 h-4 mr-2" /> Log Out
          </Button>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="space-y-10">
        <TabsList className="bg-white border border-slate-200 p-1.5 rounded-2xl h-16 shadow-sm overflow-x-auto no-scrollbar">
          <TabsTrigger value="inventory" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white transition-all h-full flex items-center gap-2">
            <Package className="w-4 h-4" /> Inventory
          </TabsTrigger>
          <TabsTrigger value="banners" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white transition-all h-full flex items-center gap-2">
            <Monitor className="w-4 h-4" /> Banners
          </TabsTrigger>
          <TabsTrigger value="settings" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white transition-all h-full flex items-center gap-2">
            <SettingsIcon className="w-4 h-4" /> Branding & Logistics
          </TabsTrigger>
          <TabsTrigger value="orders" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white transition-all h-full flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" /> Orders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <Card className="bg-white border-slate-200 rounded-[2rem] shadow-sm sticky top-24 overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-200 p-8">
                <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-3">
                  {editingId ? <Edit2 className="w-5 h-5 text-primary" /> : <Plus className="w-5 h-5 text-primary" />}
                  {editingId ? 'Modify Record' : 'Create Entry'}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Product Name</Label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., GEEKVAPE L200" 
                    className="bg-slate-50 border-slate-100 h-12 rounded-xl font-semibold focus:bg-white" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Category</Label>
                    <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                      <SelectTrigger className="bg-slate-50 border-slate-100 h-12 rounded-xl font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200">
                        {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map(cat => (
                          <SelectItem key={cat} value={cat} className="font-bold">{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Price (BDT)</Label>
                    <Input 
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      placeholder="6500" 
                      className="bg-slate-50 border-slate-100 h-12 rounded-xl font-bold focus:bg-white" 
                    />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Visual Assets (Max 4)</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {formData.imageUrls.map((url, index) => (
                      <div key={index} className="relative aspect-square bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center overflow-hidden group/img">
                        {url ? (
                          <>
                            <img src={url} alt="Preview" className="object-cover w-full h-full" />
                            <button onClick={() => clearImage(index)} className="absolute inset-0 bg-red-600/80 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-all text-white"><X className="w-5 h-5" /></button>
                          </>
                        ) : (
                          <button onClick={() => document.getElementById(`file-${index}`)?.click()} className="text-slate-400 hover:text-primary transition-all"><Plus className="w-5 h-5" /></button>
                        )}
                        <input type="file" id={`file-${index}`} className="hidden" accept="image/*" onChange={(e) => handleFileChange(index, e)} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Description</Label>
                  <Textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Provide technical specifications..." 
                    className="bg-slate-50 border-slate-100 min-h-[100px] rounded-xl font-medium focus:bg-white" 
                  />
                </div>
                
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                  <input 
                    type="checkbox" 
                    id="in-stock" 
                    checked={formData.inStock}
                    onChange={(e) => setFormData({...formData, inStock: e.target.checked})}
                    className="accent-primary h-5 w-5 rounded-md" 
                  />
                  <Label htmlFor="in-stock" className="text-xs font-bold cursor-pointer text-slate-700">Item Currently in Stock</Label>
                </div>
                
                <div className="flex gap-3 pt-4">
                  {editingId && (
                    <Button variant="ghost" className="flex-1 rounded-xl font-bold text-xs" onClick={() => {
                      setEditingId(null);
                      setFormData({ name: '', category: 'Vapes', price: '', imageUrls: ['', '', '', ''], description: '', inStock: true });
                    }}>DISCARD</Button>
                  )}
                  <Button className="w-full bg-slate-900 hover:bg-primary text-white font-black rounded-xl text-xs uppercase h-14 tracking-widest shadow-lg shadow-slate-900/10 transition-all" onClick={handleSaveProduct} disabled={isProcessing}>
                    {isProcessing ? <Loader2 className="animate-spin w-5 h-5 mr-3" /> : null}
                    {editingId ? 'Commit Changes' : 'Initialize Record'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8">
            <Card className="bg-white border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-200 p-8 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900">Live Inventory</CardTitle>
                  <CardDescription className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-1">Real-time database records</CardDescription>
                </div>
                <Badge className="bg-white text-slate-900 border-slate-200 font-black px-4 py-1.5 rounded-full">{products?.length || 0} Total Units</Badge>
              </CardHeader>
              <CardContent className="p-8">
                {productsLoading ? (
                  <div className="flex flex-col items-center justify-center py-32">
                    <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Syncing Records...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {products?.map((product) => (
                      <div key={product.id} className="bg-white border border-slate-100 p-4 rounded-[1.5rem] flex items-center justify-between group hover:border-primary/30 transition-all hover:bg-slate-50/50">
                        <div className="flex items-center gap-6">
                          <div className="w-16 h-16 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200">
                            {product.imageUrls?.[0] ? (
                              <img src={product.imageUrls[0]} className="object-cover w-full h-full" alt="" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-6 h-6 text-slate-300" /></div>
                            )}
                          </div>
                          <div>
                            <h4 className="font-black text-sm text-slate-900 uppercase tracking-tight">{product.name}</h4>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-sm font-black text-primary">৳ {product.price.toLocaleString()}</span>
                              <Badge variant={product.stockStatus === 'In Stock' ? 'outline' : 'destructive'} className="text-[8px] h-4 py-0 px-2 rounded-full uppercase font-black">
                                {product.stockStatus}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white hover:text-primary hover:shadow-sm" onClick={() => handleEdit(product)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white hover:text-red-600 hover:shadow-sm" onClick={() => handleDelete(product.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="banners" className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <Card className="bg-white border-slate-200 rounded-[2rem] shadow-sm sticky top-24 overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-200 p-8">
                <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-3">
                  <Monitor className="w-5 h-5 text-primary" />
                  {bannerEditingId ? 'Modify Banner' : 'New Banner'}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Banner Title</Label>
                  <Input 
                    value={bannerFormData.title}
                    onChange={(e) => setBannerFormData({...bannerFormData, title: e.target.value})}
                    placeholder="e.g., The Future of Personal Tech" 
                    className="bg-slate-50 h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Subtitle</Label>
                  <Textarea 
                    value={bannerFormData.subtitle}
                    onChange={(e) => setBannerFormData({...bannerFormData, subtitle: e.target.value})}
                    placeholder="Discover high-performance gadgets..." 
                    className="bg-slate-50 h-20 rounded-xl"
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px) font-black uppercase text-slate-500 tracking-widest">Banner Image</Label>
                  <div className="relative aspect-video bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center overflow-hidden group">
                    {bannerFormData.imageUrl ? (
                      <>
                        <img src={bannerFormData.imageUrl} alt="Banner" className="object-cover w-full h-full" />
                        <button onClick={() => setBannerFormData({...bannerFormData, imageUrl: ''})} className="absolute inset-0 bg-red-600/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-white"><X className="w-5 h-5" /></button>
                      </>
                    ) : (
                      <button onClick={() => document.getElementById('banner-file')?.click()} className="text-slate-400 hover:text-primary transition-all flex flex-col items-center gap-2">
                        <Plus className="w-8 h-8" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Upload Image</span>
                      </button>
                    )}
                    <input type="file" id="banner-file" className="hidden" accept="image/*" onChange={handleBannerFileChange} />
                  </div>
                </div>
                <Button className="w-full h-14 bg-slate-900 hover:bg-primary text-white font-black rounded-xl uppercase tracking-widest transition-all" onClick={handleSaveBanner}>
                  {bannerEditingId ? 'Update Banner' : 'Publish Banner'}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8">
            <Card className="bg-white border-slate-200 rounded-[2rem] shadow-sm">
              <CardHeader className="p-8">
                <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900">Active Banners</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-4">
                {bannersLoading ? (
                  <Loader2 className="animate-spin mx-auto text-primary" />
                ) : (
                  banners?.map((banner) => (
                    <div key={banner.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                      <div className="flex items-center gap-4">
                        <div className="w-24 h-16 bg-white rounded-lg overflow-hidden border border-slate-200">
                          <img src={banner.imageUrl} alt="" className="object-cover w-full h-full" />
                        </div>
                        <div>
                          <h4 className="font-black text-sm text-slate-900">{banner.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-1">{banner.subtitle}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl" onClick={() => handleEditBanner(banner)}><Edit2 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-red-500 hover:text-red-600" onClick={() => handleDeleteBanner(banner.id)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <Card className="bg-white border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-200 p-8 text-center">
                <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight">Identity & Brand</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Store Logo</Label>
                  <div className="flex flex-col items-center gap-6 p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem]">
                    <div className="w-32 h-32 bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-lg flex items-center justify-center relative group">
                      {siteSettings.logoUrl ? (
                        <img src={siteSettings.logoUrl} alt="Store Logo" className="object-contain w-full h-full p-2" />
                      ) : (
                        <ImageIcon className="w-10 h-10 text-slate-200" />
                      )}
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                        <Button variant="ghost" className="text-white text-[10px] font-black" onClick={() => document.getElementById('logo-upload')?.click()}>REPLACE</Button>
                      </div>
                    </div>
                    <input type="file" id="logo-upload" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Store Name</Label>
                  <Input 
                    value={siteSettings.storeName || ''}
                    onChange={(e) => setSiteSettings({...siteSettings, storeName: e.target.value})}
                    placeholder="Dhaka Windows"
                    className="bg-slate-50 border-slate-100 rounded-xl"
                  />
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Footer Description</Label>
                  <Textarea 
                    value={siteSettings.footerDescription}
                    onChange={(e) => setSiteSettings({...siteSettings, footerDescription: e.target.value})}
                    placeholder="Short summary for your footer..."
                    className="bg-slate-50 border-slate-100 rounded-xl"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-200 p-8 text-center">
                <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight">Socials & Logistics</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Logistics Settings</Label>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Truck className="w-4 h-4 text-slate-400" />
                      <div className="flex-1 flex flex-col gap-1">
                        <Label className="text-[9px] font-bold text-slate-400">Delivery Charge (BDT) - Set 0 for Free</Label>
                        <Input 
                          type="number"
                          placeholder="60" 
                          value={siteSettings.deliveryCharge} 
                          onChange={(e) => setSiteSettings({...siteSettings, deliveryCharge: Number(e.target.value)})} 
                          className="bg-slate-50" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Social Media Links</Label>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Facebook className="w-4 h-4 text-slate-400" />
                      <Input placeholder="Facebook URL" value={siteSettings.facebookUrl} onChange={(e) => setSiteSettings({...siteSettings, facebookUrl: e.target.value})} className="bg-slate-50" />
                    </div>
                    <div className="flex items-center gap-3">
                      <Instagram className="w-4 h-4 text-slate-400" />
                      <Input placeholder="Instagram URL" value={siteSettings.instagramUrl} onChange={(e) => setSiteSettings({...siteSettings, instagramUrl: e.target.value})} className="bg-slate-50" />
                    </div>
                    <div className="flex items-center gap-3">
                      <Twitter className="w-4 h-4 text-slate-400" />
                      <Input placeholder="Twitter URL" value={siteSettings.twitterUrl} onChange={(e) => setSiteSettings({...siteSettings, twitterUrl: e.target.value})} className="bg-slate-50" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Contact Information</Label>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <Input placeholder="Store Address" value={siteSettings.address} onChange={(e) => setSiteSettings({...siteSettings, address: e.target.value})} className="bg-slate-50" />
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <Input placeholder="Phone Number" value={siteSettings.phone} onChange={(e) => setSiteSettings({...siteSettings, phone: e.target.value})} className="bg-slate-50" />
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <Input placeholder="Email Address" value={siteSettings.email} onChange={(e) => setSiteSettings({...siteSettings, email: e.target.value})} className="bg-slate-50" />
                    </div>
                  </div>
                </div>

                <Button 
                  className="w-full h-14 bg-slate-900 hover:bg-primary text-white font-black rounded-xl uppercase tracking-widest transition-all mt-4" 
                  onClick={saveAllSettings}
                  disabled={isProcessing}
                >
                  {isProcessing ? <Loader2 className="animate-spin w-5 h-5 mr-3" /> : <Save className="w-4 h-4 mr-3" />}
                  Save All Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="orders">
          {ordersLoading ? (
            <div className="flex flex-col items-center justify-center py-32">
              <Loader2 className="animate-spin text-primary w-10 h-10 mb-4" />
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Syncing Orders...</p>
            </div>
          ) : orders && orders.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((order) => (
                <Card key={order.id} className="bg-white border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="bg-slate-900 text-white w-12 h-12 rounded-xl flex items-center justify-center font-black">
                        #{order.id.slice(0, 4).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900 uppercase tracking-tight">{order.customerInfo.name}</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2">
                          <Clock className="w-3 h-3" /> {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Select 
                        value={order.status} 
                        onValueChange={(val) => handleOrderStatusUpdate(order.id, val)}
                      >
                        <SelectTrigger className="w-[140px] h-10 rounded-full font-black text-[10px] uppercase tracking-widest border-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                        </SelectContent>
                      </Select>
                      <Badge className={`${
                        order.status === 'delivered' ? 'bg-emerald-500' : 
                        order.status === 'pending' ? 'bg-amber-500' : 'bg-primary'
                      } text-white font-black text-[10px] py-1.5 px-4 rounded-full uppercase tracking-widest border-none`}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 block">Items Ordered</Label>
                        <div className="space-y-3">
                          {order.cartItems.map((item: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center text-sm">
                              <span className="font-bold text-slate-700">{item.name} <span className="text-slate-400 ml-2">x{item.quantity}</span></span>
                              <span className="font-black text-slate-900">৳ {item.price.toLocaleString()}</span>
                            </div>
                          ))}
                          <Separator className="bg-slate-100" />
                          <div className="flex justify-between items-center">
                            <span className="font-black text-slate-900 uppercase tracking-tight">Total Value</span>
                            <span className="text-xl font-black text-primary tracking-tighter">৳ {order.total.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div>
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 block">Customer Details</Label>
                        <div className="space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <p className="text-sm font-medium flex items-center gap-3"><Phone className="w-4 h-4 text-slate-400" /> {order.customerInfo.phone}</p>
                          <p className="text-sm font-medium flex items-center gap-3"><MapPin className="w-4 h-4 text-slate-400" /> {order.customerInfo.address}</p>
                          {order.customerInfo.note && (
                            <p className="text-sm font-medium italic text-slate-500 mt-2 p-2 border-l-2 border-primary/20 bg-white">"{order.customerInfo.note}"</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-32 bg-white border border-slate-200 rounded-[3rem] shadow-sm">
              <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-100 shadow-inner">
                <ShoppingBag className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Vault Empty</h3>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2 max-w-xs mx-auto">No transaction records have been logged in the system yet.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
