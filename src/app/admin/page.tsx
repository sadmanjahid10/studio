
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Package, 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Edit2, 
  LogOut, 
  Loader2, 
  Image as ImageIcon, 
  X, 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  Save, 
  Palette, 
  MapPin, 
  Monitor, 
  Tags, 
  Search, 
  Filter, 
  Copy, 
  Check, 
  MessageCircle, 
  Send, 
  Lock, 
  Clock, 
  Award, 
  Zap,
  Users,
  UserPlus,
  Key,
  CreditCard,
  Target,
  BarChart3,
  TrendingUp,
  Calendar,
  Upload,
  UploadCloud
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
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
import { createSteadfastOrder } from '@/app/actions/courier';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AdminPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [pin, setPin] = useState('');
  const [isCourierLoading, setIsCourierLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const db = useFirestore();

  // Order Search & Filter States
  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Firestore Refs
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products, isLoading: productsLoading } = useCollection(productsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners, isLoading: bannersLoading } = useCollection(bannersRef);

  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories, isLoading: categoriesLoading } = useCollection(categoriesRef);

  const brandsRef = useMemoFirebase(() => collection(db, 'brands'), [db]);
  const { data: brands, isLoading: brandsLoading } = useCollection(brandsRef);

  const paymentsRef = useMemoFirebase(() => collection(db, 'payment-methods'), [db]);
  const { data: paymentMethods, isLoading: paymentsLoading } = useCollection(paymentsRef);

  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders, isLoading: ordersLoading } = useCollection(ordersRef);

  const moderatorsRef = useMemoFirebase(() => collection(db, 'moderators'), [db]);
  const { data: moderators, isLoading: moderatorsLoading } = useCollection(moderatorsRef);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  // Stats Logic
  const today = new Date().toISOString().split('T')[0];
  const thisMonth = today.substring(0, 7);
  
  const dailyStatsRef = useMemoFirebase(() => doc(db, 'stats', 'visitors', 'daily', today), [db, today]);
  const { data: dailyStats } = useDoc(dailyStatsRef);
  
  const monthlyStatsRef = useMemoFirebase(() => doc(db, 'stats', 'visitors', 'monthly', thisMonth), [db, thisMonth]);
  const { data: monthlyStats } = useDoc(monthlyStatsRef);

  // Helper for image compression to ~200-300KB
  const compressImage = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Limit max dimension to 1200px for balance between quality and size
          const maxDim = 1200;
          if (width > height) {
            if (width > maxDim) {
              height *= maxDim / width;
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width *= maxDim / height;
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Quality 0.7 usually results in 150-300KB for 1200px images
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve(dataUrl);
        };
      };
      reader.onerror = (err) => reject(err);
    });
  };

  // States for Editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    originalPrice: '',
    imageUrls: ['', '', '', ''],
    description: '',
    inStock: true,
    applyDeliveryCharge: true,
    isFlashSale: false,
    discountPercentage: ''
  });

  const [categoryName, setCategoryName] = useState('');
  
  const [brandFormData, setBrandFormData] = useState({
    name: '',
    logoUrl: ''
  });

  const [paymentFormData, setPaymentFormData] = useState({
    name: '',
    logoUrl: '',
    bgColor: '#ffffff'
  });

  const [bannerFormData, setBannerFormData] = useState({
    title: '',
    subtitle: '',
    imageUrl: ''
  });

  const [moderatorFormData, setModeratorFormData] = useState({
    name: '',
    pin: ''
  });

  const [siteSettings, setSiteSettings] = useState({
    logoUrl: '',
    faviconUrl: '',
    logoWidth: 120,
    primaryColor: '#3b82f6',
    storeName: 'Dhaka Windows',
    footerDescription: '',
    facebookUrl: 'https://www.facebook.com/share/1XkiaQXQPM/',
    instagramUrl: '',
    twitterUrl: '',
    address: 'Dhaka, Bangladesh',
    phone: '01646161530',
    email: 'info@dhakawindows.com',
    deliveryCharge: 120,
    adminPin: '1234'
  });

  useEffect(() => {
    if (settings) {
      setSiteSettings({
        logoUrl: settings.logoUrl || '',
        faviconUrl: settings.faviconUrl || '',
        logoWidth: settings.logoWidth || 120,
        primaryColor: settings.primaryColor || '#3b82f6',
        storeName: settings.storeName || 'Dhaka Windows',
        footerDescription: settings.footerDescription || '',
        facebookUrl: settings.facebookUrl || 'https://www.facebook.com/share/1XkiaQXQPM/',
        instagramUrl: settings.instagramUrl || '',
        twitterUrl: settings.twitterUrl || '',
        address: settings.address || 'Dhaka, Bangladesh',
        phone: settings.phone || '01646161530',
        email: settings.email || 'info@dhakawindows.com',
        deliveryCharge: settings.deliveryCharge || 120,
        adminPin: settings.adminPin || '1234'
      });
    }
  }, [settings]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const isMainAdmin = pin === siteSettings.adminPin;
    const isModerator = moderators?.some(m => m.pin === pin);

    if (isMainAdmin || isModerator) {
      setIsAuthorized(true);
      toast({ title: isMainAdmin ? "Admin Unlocked" : "Moderator Unlocked", description: "Dashboard access granted." });
    } else {
      toast({ variant: "destructive", title: "Access Denied", description: "Invalid security PIN." });
      setPin('');
    }
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: string) => {
    const orderRef = doc(db, 'orders', orderId);
    updateDocumentNonBlocking(orderRef, { status: newStatus });
    toast({ title: `Order ${newStatus}`, description: `Order status has been updated.` });
  };

  const handleSaveProduct = () => {
    if (!formData.name || !formData.price || !formData.category) {
      toast({ variant: "destructive", title: "Incomplete Form", description: "Please fill Name, Price, and Category." });
      return;
    }
    const productData = {
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
      imageUrls: formData.imageUrls.filter(u => u.trim() !== ''),
      description: formData.description,
      stockStatus: formData.inStock ? 'In Stock' : 'Out of Stock',
      applyDeliveryCharge: formData.applyDeliveryCharge,
      isFlashSale: formData.isFlashSale,
      discountPercentage: formData.isFlashSale ? Number(formData.discountPercentage) : null
    };
    if (editingId) {
      updateDocumentNonBlocking(doc(db, 'products', editingId), productData);
      toast({ title: "Product Updated" });
    } else {
      const newId = crypto.randomUUID();
      setDocumentNonBlocking(doc(db, 'products', newId), { ...productData, id: newId }, { merge: true });
      toast({ title: "Product Created" });
    }
    setEditingId(null);
    setFormData({ name: '', category: '', price: '', originalPrice: '', imageUrls: ['', '', '', ''], description: '', inStock: true, applyDeliveryCharge: true, isFlashSale: false, discountPercentage: '' });
  };

  const handleSaveCategory = () => {
    if (!categoryName) return;
    const id = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'categories', id), { id, name: categoryName }, { merge: true });
    setCategoryName('');
    toast({ title: "Category Added" });
  };

  const handleSaveBanner = () => {
    if (!bannerFormData.imageUrl || !bannerFormData.title) return;
    const id = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'banners', id), { id, ...bannerFormData }, { merge: true });
    setBannerFormData({ title: '', subtitle: '', imageUrl: '' });
    toast({ title: "Banner Added" });
  };

  const handleSavePayment = () => {
    if (!paymentFormData.name || !paymentFormData.logoUrl) return;
    const id = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'payment-methods', id), { id, ...paymentFormData }, { merge: true });
    setPaymentFormData({ name: '', logoUrl: '', bgColor: '#ffffff' });
    toast({ title: "Payment Method Added" });
  };

  const handleSaveGlobalSettings = () => {
    setDocumentNonBlocking(settingsRef, siteSettings, { merge: true });
    toast({ title: "Settings Updated" });
  };

  const handleSaveModerator = () => {
    if (!moderatorFormData.name || moderatorFormData.pin.length !== 4) return;
    const id = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'moderators', id), { id, ...moderatorFormData, createdAt: new Date().toISOString() }, { merge: true });
    setModeratorFormData({ name: '', pin: '' });
    toast({ title: "Moderator Added" });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'product' | 'banner' | 'brand' | 'payment' | 'logo' | 'favicon', index?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      toast({ title: "Processing Image...", description: "Compressing for optimized performance." });
      const compressed = await compressImage(file);
      
      if (target === 'product' && typeof index === 'number') {
        const newUrls = [...formData.imageUrls];
        newUrls[index] = compressed;
        setFormData({ ...formData, imageUrls: newUrls });
      } else if (target === 'banner') {
        setBannerFormData({ ...bannerFormData, imageUrl: compressed });
      } else if (target === 'brand') {
        setBrandFormData({ ...brandFormData, logoUrl: compressed });
      } else if (target === 'payment') {
        setPaymentFormData({ ...paymentFormData, logoUrl: compressed });
      } else if (target === 'logo') {
        setSiteSettings({ ...siteSettings, logoUrl: compressed });
      } else if (target === 'favicon') {
        setSiteSettings({ ...siteSettings, faviconUrl: compressed });
      }
      
      toast({ title: "Image Uploaded Successfully" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not process image." });
    }
  };

  const copyOrderToClipboard = (order: any) => {
    const text = `Customer: ${order.customerInfo.name}\nPhone: ${order.customerInfo.phone}\nAddress: ${order.customerInfo.address}\nTotal: ৳${order.total}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!" });
  };

  const sendToSteadfast = async (order: any) => {
    setIsCourierLoading(order.id);
    try {
      const response = await createSteadfastOrder({
        invoice: order.id.slice(0, 8),
        recipient_name: order.customerInfo.name,
        recipient_address: order.customerInfo.address,
        recipient_phone: order.customerInfo.phone,
        cod_amount: order.total,
        note: order.customerInfo.note || 'No note'
      });
      if (response.success) {
        toast({ title: "Success!", description: "Sent to Steadfast Courier." });
        handleUpdateOrderStatus(order.id, 'processing');
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Courier Error", description: error.message });
    } finally {
      setIsCourierLoading(null);
    }
  };

  const filteredOrders = orders ? orders.filter(order => {
    const matchesSearch = order.customerInfo.name.toLowerCase().includes(orderSearchTerm.toLowerCase()) || order.customerInfo.phone.includes(orderSearchTerm) || order.id.toLowerCase().includes(orderSearchTerm.toLowerCase());
    const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  if (!isAuthorized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background p-6">
        <Card className="w-full max-w-md border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="text-center pt-10">
            <div className="mx-auto mb-6">
              {siteSettings.logoUrl ? <img src={siteSettings.logoUrl} className="w-20 h-20 object-contain mx-auto" /> : <Shield className="text-primary w-12 h-12 mx-auto" />}
            </div>
            <CardTitle className="text-3xl font-black uppercase">Admin Unlock</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <Input type="password" placeholder="••••" className="text-center text-3xl font-black tracking-[1em] h-16 rounded-2xl" value={pin} onChange={(e) => setPin(e.target.value)} maxLength={4} autoFocus />
              <Button type="submit" className="w-full h-14 font-black rounded-2xl uppercase tracking-widest">Access Dashboard</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const tabTriggerClass = "px-6 py-2 rounded-xl font-black text-[10px] uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground h-full flex items-center gap-2";

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-card p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20"><LayoutDashboard /></div>
          <div><h1 className="text-2xl font-black uppercase">{siteSettings.storeName} Admin</h1><p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Store Orchestration Panel</p></div>
        </div>
        <Button variant="ghost" onClick={() => setIsAuthorized(false)} className="font-bold text-muted-foreground hover:text-red-500 rounded-xl"><LogOut className="mr-2 w-4 h-4" /> End Session</Button>
      </div>

      {(productsLoading || bannersLoading || categoriesLoading || ordersLoading || brandsLoading || moderatorsLoading || paymentsLoading) ? (
        <div className="flex items-center justify-center py-32"><LoadingSpinner /></div>
      ) : (
        <Tabs defaultValue="inventory" className="space-y-8">
          <TabsList className="bg-card border border-border p-1.5 rounded-2xl h-16 shadow-sm overflow-x-auto no-scrollbar w-full justify-start">
            <TabsTrigger value="analytics" className={tabTriggerClass}><BarChart3 className="w-3.5 h-3.5" /> Analytics</TabsTrigger>
            <TabsTrigger value="inventory" className={tabTriggerClass}><Package className="w-3.5 h-3.5" /> Products</TabsTrigger>
            <TabsTrigger value="orders" className={tabTriggerClass}><ShoppingBag className="w-3.5 h-3.5" /> Orders</TabsTrigger>
            <TabsTrigger value="settings" className={tabTriggerClass}><SettingsIcon className="w-3.5 h-3.5" /> Branding</TabsTrigger>
            <TabsTrigger value="moderators" className={tabTriggerClass}><Users className="w-3.5 h-3.5" /> Moderators</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="rounded-[2.5rem] border-none shadow-sm bg-blue-500/5 p-8 border border-blue-500/10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center shadow-lg"><TrendingUp /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-blue-600">Daily Visitors</h3>
                </div>
                <p className="text-4xl font-black text-blue-900 tracking-tighter">{(dailyStats?.count || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-blue-500 uppercase mt-2">Active Today ({today})</p>
              </Card>

              <Card className="rounded-[2.5rem] border-none shadow-sm bg-emerald-500/5 p-8 border border-emerald-500/10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg"><Calendar /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-emerald-600">Monthly Visitors</h3>
                </div>
                <p className="text-4xl font-black text-emerald-900 tracking-tighter">{(monthlyStats?.count || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-emerald-500 uppercase mt-2">Cycle: {thisMonth}</p>
              </Card>

              <Card className="rounded-[2.5rem] border-none shadow-sm bg-purple-500/5 p-8 border border-purple-500/10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500 text-white flex items-center justify-center shadow-lg"><ShoppingBag /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-purple-600">Total Orders</h3>
                </div>
                <p className="text-4xl font-black text-purple-900 tracking-tighter">{(orders?.length || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-purple-500 uppercase mt-2">Lifetime Fulfillment</p>
              </Card>

              <Card className="rounded-[2.5rem] border-none shadow-sm bg-amber-500/5 p-8 border border-amber-500/10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg"><Zap /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-amber-600">Active Products</h3>
                </div>
                <p className="text-4xl font-black text-amber-900 tracking-tighter">{(products?.length || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-amber-500 uppercase mt-2">Inventory Depth</p>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inventory" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left side: Product Form */}
            <div className="lg:col-span-5">
              <Card className="rounded-[2.5rem] overflow-hidden border-border shadow-sm">
                <CardHeader className="bg-muted/30 border-b p-8">
                  <CardTitle className="text-xl font-black uppercase">{editingId ? 'Edit Product' : 'Add Product'}</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Product Title</Label>
                    <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground">Category</Label>
                      <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {categories?.map(cat => <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground">Original Price</Label>
                      <Input type="number" value={formData.originalPrice} onChange={(e) => setFormData({...formData, originalPrice: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Sale Price</Label>
                    <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="h-12 rounded-xl font-black text-primary" />
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Upload Images (Up to 4)</Label>
                    <div className="grid grid-cols-2 gap-4">
                      {formData.imageUrls.map((url, i) => (
                        <div key={i} className="relative group aspect-square rounded-2xl border-2 border-dashed border-muted-foreground/20 hover:border-primary/50 transition-all overflow-hidden bg-muted/5">
                          {url ? (
                            <>
                              <img src={url} className="w-full h-full object-cover" />
                              <button 
                                onClick={() => {
                                  const newUrls = [...formData.imageUrls];
                                  newUrls[i] = '';
                                  setFormData({...formData, imageUrls: newUrls});
                                }}
                                className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <label className="flex flex-col items-center justify-center h-full w-full cursor-pointer hover:bg-primary/5 transition-colors">
                              <UploadCloud className="w-6 h-6 text-muted-foreground/40 mb-2" />
                              <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">Upload Photo {i+1}</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => handleFileUpload(e, 'product', i)} 
                              />
                            </label>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Description</Label>
                    <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="min-h-[100px] rounded-xl" />
                  </div>

                  <div className="flex flex-wrap gap-6 pt-2">
                    <div className="flex items-center space-x-2">
                      <Switch checked={formData.inStock} onCheckedChange={(val) => setFormData({...formData, inStock: val})} />
                      <Label className="text-[10px] font-black uppercase">In Stock</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch checked={formData.applyDeliveryCharge} onCheckedChange={(val) => setFormData({...formData, applyDeliveryCharge: val})} />
                      <Label className="text-[10px] font-black uppercase">Apply Delivery Charge</Label>
                    </div>
                  </div>

                  <div className="p-6 bg-amber-500/5 rounded-2xl border border-amber-500/10 space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch checked={formData.isFlashSale} onCheckedChange={(val) => setFormData({...formData, isFlashSale: val})} />
                      <Label className="text-[10px] font-black uppercase text-amber-600">Flash Sale Active</Label>
                    </div>
                    {formData.isFlashSale && (
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase">Discount Percentage</Label>
                        <Input type="number" value={formData.discountPercentage} onChange={(e) => setFormData({...formData, discountPercentage: e.target.value})} className="h-10 rounded-xl" />
                      </div>
                    )}
                  </div>

                  <Button onClick={handleSaveProduct} className="w-full h-14 bg-primary text-primary-foreground font-black uppercase rounded-2xl tracking-widest text-xs shadow-xl">
                    {editingId ? 'Update Product' : 'Save Product Record'}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right side: Product List & Categories */}
            <div className="lg:col-span-7 space-y-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black uppercase">Inventory List</h3>
                  <Badge variant="outline">{products?.length || 0} Items</Badge>
                </div>
                <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2 no-scrollbar">
                  {products?.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-4 bg-muted/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all">
                      <div className="flex items-center gap-4">
                        {p.imageUrls?.[0] ? <img src={p.imageUrls[0]} className="w-12 h-12 rounded-xl object-cover" /> : <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center"><Package className="w-5 h-5 text-muted-foreground/30"/></div>}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm uppercase tracking-tight">{p.name}</span>
                            {p.isFlashSale && <Badge className="bg-amber-500 text-white border-none text-[8px] h-4 uppercase px-1">Flash Sale</Badge>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-primary">৳ {p.price.toLocaleString()}</span>
                            {p.originalPrice && <span className="text-[9px] text-muted-foreground line-through">৳ {p.originalPrice.toLocaleString()}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { 
                          setEditingId(p.id); 
                          setFormData({ 
                            name: p.name, 
                            category: p.category, 
                            price: String(p.price), 
                            originalPrice: p.originalPrice ? String(p.originalPrice) : '', 
                            imageUrls: [...(p.imageUrls || []), '', '', ''].slice(0,4), 
                            description: p.description || '', 
                            inStock: p.stockStatus === 'In Stock', 
                            applyDeliveryCharge: p.applyDeliveryCharge ?? true, 
                            isFlashSale: p.isFlashSale ?? false, 
                            discountPercentage: p.discountPercentage ? String(p.discountPercentage) : '' 
                          }); 
                          window.scrollTo({ top: 200, behavior: 'smooth' }); 
                        }} className="hover:text-primary rounded-xl"><Edit2 className="w-4 h-4"/></Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(confirm('Delete this product?')) deleteDocumentNonBlocking(doc(db, 'products', p.id)) }} className="text-red-400 hover:text-red-500 rounded-xl"><Trash2 className="w-4 h-4"/></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Quick Add Section for Categories, Brands, Banners */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="rounded-[2rem] p-6 space-y-4">
                  <h4 className="text-sm font-black uppercase">Categories</h4>
                  <div className="flex gap-2">
                    <Input placeholder="Category Name" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} className="h-10" />
                    <Button size="icon" onClick={handleSaveCategory}><Plus className="w-4 h-4"/></Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories?.map(c => (
                      <Badge key={c.id} variant="secondary" className="pl-3 pr-1 flex items-center gap-2 h-8">
                        {c.name}
                        <button onClick={() => deleteDocumentNonBlocking(doc(db, 'categories', c.id))} className="text-muted-foreground hover:text-red-500"><X className="w-3 h-3"/></button>
                      </Badge>
                    ))}
                  </div>
                </Card>

                <Card className="rounded-[2rem] p-6 space-y-4">
                  <h4 className="text-sm font-black uppercase">Store Banners</h4>
                  <div className="space-y-3">
                    <Input placeholder="Banner Title" value={bannerFormData.title} onChange={(e) => setBannerFormData({...bannerFormData, title: e.target.value})} className="h-9 text-xs" />
                    <div className="flex gap-2 items-center">
                      <label className="flex-1 h-9 border rounded-md flex items-center px-3 cursor-pointer hover:bg-muted transition-colors text-[10px] font-bold text-muted-foreground overflow-hidden">
                        <Upload className="w-3 h-3 mr-2 shrink-0" />
                        {bannerFormData.imageUrl ? 'Image Selected' : 'Upload Banner Image'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'banner')} />
                      </label>
                      {bannerFormData.imageUrl && <img src={bannerFormData.imageUrl} className="w-9 h-9 object-cover rounded" />}
                    </div>
                    <Button onClick={handleSaveBanner} className="w-full h-9 text-xs">Add Banner</Button>
                  </div>
                  <div className="space-y-2">
                    {banners?.map(b => (
                      <div key={b.id} className="flex items-center justify-between p-2 bg-muted/20 rounded-lg">
                        <span className="text-xs font-bold truncate max-w-[100px]">{b.title}</span>
                        <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))} className="h-6 w-6"><Trash2 className="w-3 h-3"/></Button>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8 space-y-8">
                <h3 className="text-xl font-black uppercase">Store Identity</h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Store Display Name</Label>
                    <Input value={siteSettings.storeName} onChange={(e) => setSiteSettings({...siteSettings, storeName: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Store Logo</Label>
                    <div className="flex gap-4 items-center">
                      <label className="flex-1 h-14 rounded-2xl border-2 border-dashed border-muted-foreground/20 flex items-center justify-center cursor-pointer hover:bg-muted transition-all">
                        <UploadCloud className="w-5 h-5 mr-3 text-muted-foreground/40" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Logo File</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'logo')} />
                      </label>
                      {siteSettings.logoUrl && (
                        <div className="w-16 h-16 rounded-2xl border flex items-center justify-center p-2 bg-muted/20 overflow-hidden">
                          <img src={siteSettings.logoUrl} className="max-w-full max-h-full object-contain" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Tab Favicon</Label>
                    <div className="flex gap-4 items-center">
                      <label className="flex-1 h-14 rounded-2xl border-2 border-dashed border-muted-foreground/20 flex items-center justify-center cursor-pointer hover:bg-muted transition-all">
                        <ImageIcon className="w-5 h-5 mr-3 text-muted-foreground/40" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Favicon File</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'favicon')} />
                      </label>
                      {siteSettings.faviconUrl && (
                        <div className="w-16 h-16 rounded-2xl border flex items-center justify-center p-2 bg-muted/20 overflow-hidden">
                          <img src={siteSettings.faviconUrl} className="max-w-full max-h-full object-contain" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Logo Width (px)</Label>
                      <Input type="number" value={siteSettings.logoWidth} onChange={(e) => setSiteSettings({...siteSettings, logoWidth: Number(e.target.value)})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Delivery Charge (BDT)</Label>
                      <Input type="number" value={siteSettings.deliveryCharge} onChange={(e) => setSiteSettings({...siteSettings, deliveryCharge: Number(e.target.value)})} className="h-12 rounded-xl" />
                    </div>
                  </div>

                  <Button onClick={handleSaveGlobalSettings} className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl shadow-lg">Commit Global Settings</Button>
                </div>
              </Card>

              <Card className="rounded-[2.5rem] border-border shadow-sm p-8 space-y-8">
                <h3 className="text-xl font-black uppercase">Payment Methods</h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4">
                    <Input placeholder="Method Name (e.g. bKash)" value={paymentFormData.name} onChange={(e) => setPaymentFormData({...paymentFormData, name: e.target.value})} />
                    
                    <div className="flex gap-4 items-center">
                      <label className="flex-1 h-10 border rounded-md flex items-center justify-center cursor-pointer hover:bg-muted transition-all text-[10px] font-bold text-muted-foreground">
                        <Upload className="w-3 h-3 mr-2" />
                        {paymentFormData.logoUrl ? 'Logo Selected' : 'Upload Method Logo'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'payment')} />
                      </label>
                      {paymentFormData.logoUrl && <img src={paymentFormData.logoUrl} className="h-10 w-10 object-contain rounded border" />}
                    </div>

                    <div className="flex gap-4 items-center">
                      <Label className="text-xs">Card Color:</Label>
                      <Input type="color" value={paymentFormData.bgColor} onChange={(e) => setPaymentFormData({...paymentFormData, bgColor: e.target.value})} className="w-16 h-10 p-1" />
                    </div>
                    <Button onClick={handleSavePayment}>Add Payment Method</Button>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4">
                    {paymentMethods?.map(p => (
                      <div key={p.id} className="p-4 rounded-xl border flex items-center justify-between" style={{ backgroundColor: p.bgColor + '10' }}>
                        <img src={p.logoUrl} className="h-6 object-contain" />
                        <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'payment-methods', p.id))} className="h-8 w-8 text-red-400"><Trash2 className="w-4 h-4"/></Button>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <h3 className="text-xl font-black uppercase">Recent Orders <Badge className="ml-2">{filteredOrders.length}</Badge></h3>
              <div className="flex gap-3 w-full md:w-auto">
                <Input placeholder="Search orders..." className="h-12 w-full md:w-64 rounded-xl" value={orderSearchTerm} onChange={(e) => setOrderSearchTerm(e.target.value)} />
                <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
                  <SelectTrigger className="h-12 w-44 rounded-xl">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-6">
              {filteredOrders?.map((order) => (
                <Card key={order.id} className="rounded-[2rem] overflow-hidden">
                  <div className="p-8 border-b border-border flex flex-col md:flex-row justify-between items-center gap-4 bg-muted/5">
                    <div>
                      <h3 className="text-xl font-black uppercase">ORDER #{order.id.slice(0,8).toUpperCase()}</h3>
                      <p className="text-[10px] font-black text-muted-foreground uppercase">{new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-3">
                      <Button variant="outline" onClick={() => copyOrderToClipboard(order)} className="rounded-xl h-10">Copy</Button>
                      <Button variant="outline" disabled={isCourierLoading === order.id} onClick={() => sendToSteadfast(order)} className="rounded-xl h-10">
                        {isCourierLoading === order.id ? <Loader2 className="animate-spin w-4 h-4"/> : <Send className="w-4 h-4 mr-2" />} Steadfast
                      </Button>
                      <Select defaultValue={order.status} onValueChange={(val) => handleUpdateOrderStatus(order.id, val)}>
                        <SelectTrigger className="w-36 h-10 rounded-xl font-black uppercase text-[10px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <CardContent className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <MapPin className="w-4 h-4 text-primary shrink-0 mt-1" />
                          <div>
                            <p className="text-[10px] font-black uppercase text-muted-foreground">Shipping Address</p>
                            <p className="font-bold">{order.customerInfo.name}</p>
                            <p className="text-sm">{order.customerInfo.address}</p>
                            <p className="text-sm font-bold text-primary">{order.customerInfo.phone}</p>
                          </div>
                        </div>
                        {order.customerInfo.note && (
                          <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/10">
                            <p className="text-[10px] font-black uppercase text-amber-600">Note:</p>
                            <p className="text-xs italic">{order.customerInfo.note}</p>
                          </div>
                        )}
                      </div>
                      <div className="bg-muted/10 p-6 rounded-2xl">
                        <p className="text-[10px] font-black uppercase text-muted-foreground mb-4">Cart Items</p>
                        <div className="space-y-2">
                          {order.cartItems.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between text-sm">
                              <span>{item.name} x{item.quantity}</span>
                              <span className="font-bold">৳{(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                          ))}
                          <Separator className="my-2" />
                          <div className="flex justify-between font-black text-lg text-primary">
                            <span>Total</span>
                            <span>৳{order.total.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="moderators" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] overflow-hidden border-border shadow-sm">
                <CardHeader className="bg-muted/30 border-b p-8"><CardTitle className="text-xl font-black uppercase">Add Moderator</CardTitle></CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Moderator Name</Label>
                    <Input value={moderatorFormData.name} onChange={(e) => setModeratorFormData({...moderatorFormData, name: e.target.value})} placeholder="e.g. Rahul Hasan" className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Assign 4-Digit PIN</Label>
                    <Input type="password" maxLength={4} value={moderatorFormData.pin} onChange={(e) => setModeratorFormData({...moderatorFormData, pin: e.target.value})} placeholder="••••" className="h-12 rounded-xl text-xl font-black tracking-widest" />
                  </div>
                  <Button onClick={handleSaveModerator} className="w-full h-12 bg-primary text-primary-foreground font-black uppercase rounded-xl tracking-widest text-[10px]">Create Access</Button>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
               <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <h3 className="text-xl font-black uppercase mb-6">Active Moderators</h3>
                <div className="space-y-3">
                  {moderators?.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-4 bg-muted/10 rounded-2xl">
                      <div>
                        <p className="font-black uppercase text-sm">{m.name}</p>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">PIN: **** | Added: {new Date(m.createdAt).toLocaleDateString()}</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'moderators', m.id))} className="text-red-400"><Trash2 className="w-4 h-4"/></Button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
