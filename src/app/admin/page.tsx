
'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Package, ShoppingBag, Plus, Trash2, Edit2, LogOut, Loader2, Image as ImageIcon, X, LayoutDashboard, Settings as SettingsIcon, Save, Facebook, Instagram, Twitter, Mail, Phone, MapPin, Monitor, Palette, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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

  const handleProductImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const newUrls = [...formData.imageUrls];
      newUrls[index] = base64String;
      setFormData({ ...formData, imageUrls: newUrls });
    };
    reader.readAsDataURL(file);
  };

  const saveAllSettings = () => {
    setIsProcessing(true);
    setDocumentNonBlocking(settingsRef, siteSettings, { merge: true });
    toast({ title: "Settings Synchronized", description: "Store brand assets and info updated." });
    setIsProcessing(false);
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
        <Button variant="ghost" className="text-slate-500 font-bold hover:text-red-600 transition-all rounded-xl px-6" onClick={() => setIsAuthorized(false)}>
          <LogOut className="w-4 h-4 mr-2" /> Log Out
        </Button>
      </div>

      {!isAuthorized ? (
        <div className="flex items-center justify-center py-20">
          <Card className="w-full max-w-sm border-slate-200 shadow-2xl rounded-[2rem] overflow-hidden">
            <CardHeader className="text-center pb-8 pt-10 bg-white">
              <div className="mx-auto bg-primary/10 w-16 h-16 rounded-3xl flex items-center justify-center mb-6">
                <Shield className="text-primary w-8 h-8" />
              </div>
              <CardTitle className="text-3xl font-black tracking-tight text-slate-900">ADMIN ACCESS</CardTitle>
            </CardHeader>
            <CardContent className="p-8 bg-white">
              <form onSubmit={handleLogin} className="space-y-6">
                <Input
                  type="password"
                  placeholder="••••"
                  className="text-center text-3xl font-black tracking-[1em] bg-slate-50 h-16 rounded-2xl"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  maxLength={4}
                  autoFocus
                />
                <Button type="submit" className="w-full h-14 bg-slate-900 hover:bg-primary text-white font-black rounded-2xl uppercase tracking-widest transition-all">
                  Unlock Dashboard
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Tabs defaultValue="inventory" className="space-y-10">
          <TabsList className="bg-white border border-slate-200 p-1.5 rounded-2xl h-16 shadow-sm overflow-x-auto no-scrollbar">
            <TabsTrigger value="inventory" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2">
              <Package className="w-4 h-4" /> Inventory
            </TabsTrigger>
            <TabsTrigger value="banners" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2">
              <Monitor className="w-4 h-4" /> Banners
            </TabsTrigger>
            <TabsTrigger value="settings" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2">
              <SettingsIcon className="w-4 h-4" /> Branding & Logistics
            </TabsTrigger>
            <TabsTrigger value="orders" className="px-8 py-2 rounded-xl font-black text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-white h-full flex items-center gap-2">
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
                    <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g., GEEKVAPE L200" className="h-12 rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Category</Label>
                      <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Price (BDT)</Label>
                      <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} placeholder="6500" className="h-12 rounded-xl" />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Product Assets (Max 4)</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {formData.imageUrls.map((url, idx) => (
                        <div key={idx} className="relative aspect-square bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden group">
                          {url ? (
                            <>
                              <img src={url} className="w-full h-full object-cover" />
                              <button onClick={() => {
                                const newUrls = [...formData.imageUrls];
                                newUrls[idx] = '';
                                setFormData({...formData, imageUrls: newUrls});
                              }} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <label className="cursor-pointer w-full h-full flex items-center justify-center">
                              <Plus className="w-4 h-4 text-slate-400" />
                              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleProductImageUpload(idx, e)} />
                            </label>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Description</Label>
                    <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Product features..." className="rounded-xl min-h-[100px]" />
                  </div>

                  <Button className="w-full h-14 bg-slate-900 hover:bg-primary text-white font-black rounded-xl uppercase tracking-widest" onClick={handleSaveProduct} disabled={isProcessing}>
                    {editingId ? 'Commit Changes' : 'Initialize Record'}
                  </Button>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
              <Card className="bg-white border-slate-200 rounded-[2rem] shadow-sm overflow-hidden p-8">
                 <h3 className="text-xl font-black mb-6 uppercase">Inventory List</h3>
                 <div className="space-y-4">
                   {productsLoading ? (
                     <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                   ) : products?.map(product => (
                     <div key={product.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-primary/20 transition-all">
                       <div className="flex items-center gap-4">
                         {product.imageUrls?.[0] ? (
                           <img src={product.imageUrls[0]} className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                         ) : (
                           <div className="w-12 h-12 rounded-lg bg-slate-200 flex items-center justify-center"><ImageIcon className="w-4 h-4 text-slate-400" /></div>
                         )}
                         <div>
                           <span className="font-bold block text-slate-900">{product.name}</span>
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{product.category}</span>
                         </div>
                       </div>
                       <div className="flex gap-2">
                         <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary rounded-lg" onClick={() => {
                           setEditingId(product.id);
                           setFormData({
                             name: product.name,
                             category: product.category,
                             price: String(product.price),
                             imageUrls: [...(product.imageUrls || []), '', '', '', ''].slice(0, 4),
                             description: product.description || '',
                             inStock: product.stockStatus === 'In Stock'
                           });
                         }}><Edit2 className="w-4 h-4" /></Button>
                         <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-500 rounded-lg" onClick={() => deleteDocumentNonBlocking(doc(db, 'products', product.id))}><Trash2 className="w-4 h-4" /></Button>
                       </div>
                     </div>
                   ))}
                 </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="banners">
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
               <div className="lg:col-span-4">
                 <Card className="bg-white rounded-[2rem] border-slate-200 shadow-sm overflow-hidden">
                   <CardHeader className="bg-slate-50 p-8 border-b border-slate-200">
                     <CardTitle className="text-xl font-black uppercase">Banner Studio</CardTitle>
                   </CardHeader>
                   <CardContent className="p-8 space-y-6">
                      <div className="space-y-4">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Banner Visual</Label>
                        <div className="aspect-video bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex items-center justify-center relative overflow-hidden group">
                           {bannerFormData.imageUrl ? (
                             <>
                               <img src={bannerFormData.imageUrl} className="w-full h-full object-cover" />
                               <button onClick={() => setBannerFormData({...bannerFormData, imageUrl: ''})} className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-4 h-4"/></button>
                             </>
                           ) : (
                             <label className="cursor-pointer flex flex-col items-center gap-3">
                               <ImageIcon className="w-8 h-8 text-slate-300" />
                               <span className="text-[10px] font-black uppercase text-slate-400">Upload Banner Image</span>
                               <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                 const file = e.target.files?.[0];
                                 if (file) {
                                   const reader = new FileReader();
                                   reader.onloadend = () => setBannerFormData({...bannerFormData, imageUrl: reader.result as string});
                                   reader.readAsDataURL(file);
                                 }
                               }} />
                             </label>
                           )}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <Input placeholder="Banner Title" value={bannerFormData.title} onChange={(e) => setBannerFormData({...bannerFormData, title: e.target.value})} className="h-12 rounded-xl" />
                        <Textarea placeholder="Banner Subtitle" value={bannerFormData.subtitle} onChange={(e) => setBannerFormData({...bannerFormData, subtitle: e.target.value})} className="rounded-xl" />
                      </div>
                      <Button className="w-full h-14 bg-slate-900 hover:bg-primary font-black uppercase tracking-widest rounded-xl" onClick={handleSaveBanner}>
                        {bannerEditingId ? 'Sync Banner' : 'Publish Banner'}
                      </Button>
                   </CardContent>
                 </Card>
               </div>
               <div className="lg:col-span-8">
                 <Card className="p-8 rounded-[2rem]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {banners?.map(banner => (
                        <div key={banner.id} className="group relative aspect-video rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
                          <img src={banner.imageUrl} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-slate-900/60 p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all">
                             <h4 className="text-white font-black uppercase">{banner.title}</h4>
                             <div className="flex gap-2 mt-4">
                               <Button size="sm" variant="outline" className="bg-white border-none rounded-lg" onClick={() => {
                                 setBannerEditingId(banner.id);
                                 setBannerFormData({
                                   title: banner.title,
                                   subtitle: banner.subtitle || '',
                                   imageUrl: banner.imageUrl
                                 });
                               }}><Edit2 className="w-3 h-3 mr-2" /> Edit</Button>
                               <Button size="sm" variant="destructive" className="rounded-lg" onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', banner.id))}><Trash2 className="w-3 h-3 mr-2" /> Delete</Button>
                             </div>
                          </div>
                        </div>
                      ))}
                    </div>
                 </Card>
               </div>
             </div>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <Card className="bg-white border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50 border-b border-slate-200 p-8">
                  <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <Palette className="w-5 h-5 text-primary" /> Identity & Brand
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Store Logo & Size</Label>
                    <div className="flex flex-col items-center gap-6 p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem]">
                      <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-lg flex items-center justify-center relative group" style={{ width: '200px', height: '150px' }}>
                        {siteSettings.logoUrl ? (
                          <img src={siteSettings.logoUrl} alt="Store Logo" className="object-contain p-2" style={{ width: `${siteSettings.logoWidth}px` }} />
                        ) : (
                          <ImageIcon className="w-10 h-10 text-slate-200" />
                        )}
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                          <Button variant="ghost" className="text-white text-[10px] font-black" onClick={() => document.getElementById('logo-upload')?.click()}>REPLACE</Button>
                        </div>
                      </div>
                      <input type="file" id="logo-upload" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                      
                      <div className="w-full space-y-3">
                        <div className="flex justify-between">
                          <Label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Logo Width: {siteSettings.logoWidth}px</Label>
                        </div>
                        <Slider 
                          value={[siteSettings.logoWidth]} 
                          min={50} 
                          max={300} 
                          step={5} 
                          onValueChange={(val) => setSiteSettings({...siteSettings, logoWidth: val[0]})}
                          className="py-4"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Brand Primary Color</Label>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl border border-slate-200 shadow-sm" style={{ backgroundColor: siteSettings.primaryColor }}></div>
                      <Input 
                        type="text" 
                        value={siteSettings.primaryColor} 
                        onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})}
                        placeholder="#3b82f6"
                        className="flex-1 h-12 rounded-xl font-mono uppercase"
                      />
                      <Input 
                        type="color" 
                        value={siteSettings.primaryColor} 
                        onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})}
                        className="w-12 h-12 p-1 rounded-xl cursor-pointer border-none"
                      />
                    </div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">This color will affect buttons, accents, and links across the site.</p>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Store Name (Text Version)</Label>
                    <Input value={siteSettings.storeName} onChange={(e) => setSiteSettings({...siteSettings, storeName: e.target.value})} className="h-12 rounded-xl font-black text-slate-900 uppercase" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50 border-b border-slate-200 p-8">
                  <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-primary" /> Logistics & Contact
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Delivery Charge (BDT)</Label>
                    <Input type="number" value={siteSettings.deliveryCharge} onChange={(e) => setSiteSettings({...siteSettings, deliveryCharge: Number(e.target.value)})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Address & Contact</Label>
                    <Input placeholder="Store Address" value={siteSettings.address} onChange={(e) => setSiteSettings({...siteSettings, address: e.target.value})} className="h-12 rounded-xl mb-3" />
                    <Input placeholder="Phone Number" value={siteSettings.phone} onChange={(e) => setSiteSettings({...siteSettings, phone: e.target.value})} className="h-12 rounded-xl mb-3" />
                    <Input placeholder="Email Address" value={siteSettings.email} onChange={(e) => setSiteSettings({...siteSettings, email: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <Button className="w-full h-16 bg-slate-900 hover:bg-primary text-white font-black rounded-xl uppercase tracking-widest mt-6" onClick={saveAllSettings}>
                    <Save className="w-4 h-4 mr-3" /> Save All Branding Settings
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="orders">
             <div className="space-y-6">
               {orders?.length === 0 ? (
                 <div className="py-20 text-center bg-white rounded-[2rem] border border-slate-200">
                    <ShoppingBag className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No orders detected in the system.</p>
                 </div>
               ) : orders?.map(order => (
                 <Card key={order.id} className="p-8 rounded-[2rem] border-slate-200 shadow-sm bg-white hover:border-primary/20 transition-all">
                   <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                     <div>
                       <h3 className="font-black text-xl tracking-tighter">ORDER #{order.id.slice(0,8).toUpperCase()}</h3>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(order.createdAt).toLocaleString()}</p>
                     </div>
                     <div className="flex items-center gap-3">
                       <Badge className="bg-primary h-8 px-4 font-black uppercase tracking-widest text-[10px]">{order.status}</Badge>
                       <Select value={order.status} onValueChange={(val) => updateDocumentNonBlocking(doc(db, 'orders', order.id), { status: val })}>
                         <SelectTrigger className="w-32 h-8 rounded-lg text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                         <SelectContent>
                           <SelectItem value="pending">Pending</SelectItem>
                           <SelectItem value="processing">Processing</SelectItem>
                           <SelectItem value="shipped">Shipped</SelectItem>
                           <SelectItem value="delivered">Delivered</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                     <div className="space-y-4">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Customer Intelligence</h4>
                       <div>
                         <p className="font-black text-slate-900 uppercase tracking-tight">{order.customerInfo.name}</p>
                         <p className="text-sm font-medium text-slate-500">{order.customerInfo.phone}</p>
                         <p className="text-sm font-medium text-slate-500 mt-2">{order.customerInfo.address}</p>
                         {order.customerInfo.note && <p className="text-xs bg-slate-50 p-3 rounded-xl mt-3 border border-slate-100 italic">"{order.customerInfo.note}"</p>}
                       </div>
                     </div>
                     
                     <div className="md:col-span-2 space-y-4">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Hardware Inventory</h4>
                       <div className="space-y-3">
                         {order.cartItems.map((item: any, idx: number) => (
                           <div key={idx} className="flex justify-between items-center text-sm">
                             <span className="font-bold text-slate-700">{item.name} <span className="text-slate-400 font-black ml-2">x{item.quantity}</span></span>
                             <span className="font-black text-slate-900">৳ {(item.price * item.quantity).toLocaleString()}</span>
                           </div>
                         ))}
                         <Separator className="bg-slate-100" />
                         <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                           <span>Subtotal</span>
                           <span>৳ {(order.total - (order.deliveryCharge || 0)).toLocaleString()}</span>
                         </div>
                         <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                           <span>Transit Fee</span>
                           <span>৳ {order.deliveryCharge?.toLocaleString() || 0}</span>
                         </div>
                         <div className="flex justify-between items-center pt-2">
                           <span className="font-black text-slate-900 uppercase tracking-tighter">Total Revenue</span>
                           <span className="text-2xl font-black text-primary tracking-tighter">৳ {order.total.toLocaleString()}</span>
                         </div>
                       </div>
                     </div>
                   </div>
                 </Card>
               ))}
             </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
