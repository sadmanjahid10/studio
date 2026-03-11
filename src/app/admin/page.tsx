
'use client';

import React, { useState, useEffect } from 'react';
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
  Key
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
import { Slider } from '@/components/ui/slider';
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

  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders, isLoading: ordersLoading } = useCollection(ordersRef);

  const moderatorsRef = useMemoFirebase(() => collection(db, 'moderators'), [db]);
  const { data: moderators, isLoading: moderatorsLoading } = useCollection(moderatorsRef);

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

  const [bannerEditingId, setBannerEditingId] = useState<string | null>(null);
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

  /**
   * Automatic Image Optimization Utility
   * Resizes image and converts to WebP for maximum performance
   */
  const optimizeImage = (file: File, maxWidth = 1200, maxHeight = 1200, quality = 0.75): Promise<string> => {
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

          // Preserve aspect ratio
          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Convert to WebP format with specified quality
          const optimizedBase64 = canvas.toDataURL('image/webp', quality);
          resolve(optimizedBase64);
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  // Auto-calculate price when discount % is changed
  useEffect(() => {
    if (formData.isFlashSale && formData.discountPercentage && formData.originalPrice) {
      const original = Number(formData.originalPrice);
      const discount = Number(formData.discountPercentage);
      if (!isNaN(original) && !isNaN(discount)) {
        const discountedPrice = Math.round(original - (original * discount / 100));
        setFormData(prev => ({ ...prev, price: String(discountedPrice) }));
      }
    }
  }, [formData.discountPercentage, formData.originalPrice, formData.isFlashSale]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const isMainAdmin = pin === siteSettings.adminPin;
    const isModerator = moderators?.some(m => m.pin === pin);

    if (isMainAdmin || isModerator) {
      setIsAuthorized(true);
      toast({ 
        title: isMainAdmin ? "Admin Unlocked" : "Moderator Unlocked", 
        description: "Dashboard access granted." 
      });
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

  const handleDeleteOrder = (orderId: string) => {
    if (confirm("Are you sure you want to delete this order? This action cannot be undone.")) {
      const orderRef = doc(db, 'orders', orderId);
      deleteDocumentNonBlocking(orderRef);
      toast({ title: "Order Deleted", description: "The order has been removed from the system." });
    }
  };

  const handleSaveModerator = () => {
    if (!moderatorFormData.name || moderatorFormData.pin.length !== 4) {
      toast({ variant: "destructive", title: "Invalid Input", description: "Name and a 4-digit PIN are required." });
      return;
    }
    const newId = crypto.randomUUID();
    const docRef = doc(db, 'moderators', newId);
    setDocumentNonBlocking(docRef, { 
      id: newId, 
      ...moderatorFormData, 
      createdAt: new Date().toISOString() 
    }, { merge: true });
    setModeratorFormData({ name: '', pin: '' });
    toast({ title: "Moderator Added", description: "New access credentials registered." });
  };

  const copyOrderToClipboard = (order: any) => {
    const text = `Customer: ${order.customerInfo.name}\nPhone: ${order.customerInfo.phone}\nAddress: ${order.customerInfo.address}\nTotal: ৳${order.total}\nItems: ${order.cartItems.map((i: any) => i.name).join(', ')}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Customer details copied for courier booking." });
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
        toast({ title: "Success!", description: "Order sent to Steadfast Courier successfully." });
        handleUpdateOrderStatus(order.id, 'processing');
      } else {
        throw new Error(response.message || 'Failed to send order');
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Courier Error", description: error.message || "Could not connect to Steadfast API." });
    } finally {
      setIsCourierLoading(null);
    }
  };

  const sendWhatsAppNotification = (order: any) => {
    const phone = order.customerInfo.phone.startsWith('0') ? '88' + order.customerInfo.phone : order.customerInfo.phone;
    const msg = `Hello ${order.customerInfo.name}, your order #${order.id.slice(0,8).toUpperCase()} from ${siteSettings.storeName} is now ${order.status}. Total amount: ৳${order.total}. Thank you!`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleSaveCategory = () => {
    if (!categoryName) return;
    const newId = crypto.randomUUID();
    const docRef = doc(db, 'categories', newId);
    setDocumentNonBlocking(docRef, { id: newId, name: categoryName, order: Date.now() }, { merge: true });
    setCategoryName('');
    toast({ title: "Category Created" });
  };

  const handleSaveBrand = () => {
    if (!brandFormData.name || !brandFormData.logoUrl) {
      toast({ variant: "destructive", title: "Missing Data", description: "Brand name and logo are required." });
      return;
    }
    const newId = crypto.randomUUID();
    const docRef = doc(db, 'brands', newId);
    setDocumentNonBlocking(docRef, { id: newId, ...brandFormData, order: Date.now() }, { merge: true });
    setBrandFormData({ name: '', logoUrl: '' });
    toast({ title: "Brand Added", description: "Brand will now appear in the showcase." });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await optimizeImage(file, 400, 400);
      setSiteSettings({ ...siteSettings, logoUrl: optimized });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    }
  };

  const handleBrandLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await optimizeImage(file, 600, 300);
      setBrandFormData({ ...brandFormData, logoUrl: optimized });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    }
  };

  const handleProductImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await optimizeImage(file, 1000, 1000);
      const newUrls = [...formData.imageUrls];
      newUrls[index] = optimized;
      setFormData({ ...formData, imageUrls: newUrls });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    }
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
      stockStatus: formData.inStock ? 'In Stock' : 'Out of Stock',
      applyDeliveryCharge: formData.applyDeliveryCharge,
      isFlashSale: formData.isFlashSale,
      discountPercentage: formData.isFlashSale ? Number(formData.discountPercentage) : null
    };
    if (editingId) {
      updateDocumentNonBlocking(doc(db, 'products', editingId), productData);
    } else {
      const newId = crypto.randomUUID();
      setDocumentNonBlocking(doc(db, 'products', newId), { ...productData, id: newId }, { merge: true });
    }
    setEditingId(null);
    setFormData({ name: '', category: '', price: '', originalPrice: '', imageUrls: ['', '', '', ''], description: '', inStock: true, applyDeliveryCharge: true, isFlashSale: false, discountPercentage: '' });
    toast({ title: "Product Saved" });
  };

  const handleSaveBanner = () => {
    if (!bannerFormData.title || !bannerFormData.imageUrl) {
      toast({ variant: "destructive", title: "Incomplete Banner", description: "Please provide both a title and an image." });
      return;
    }
    const bannerData = { title: bannerFormData.title, subtitle: bannerFormData.subtitle, imageUrl: bannerFormData.imageUrl };
    if (bannerEditingId) {
      updateDocumentNonBlocking(doc(db, 'banners', bannerEditingId), bannerData);
    } else {
      const newId = crypto.randomUUID();
      setDocumentNonBlocking(doc(db, 'banners', newId), { ...bannerData, id: newId }, { merge: true });
    }
    setBannerEditingId(null);
    setBannerFormData({ title: '', subtitle: '', imageUrl: '' });
    toast({ title: "Banner Saved", description: "The banner will now be visible on the home page." });
  };

  const handleBannerEdit = (banner: any) => {
    setBannerEditingId(banner.id);
    setBannerFormData({
      title: banner.title,
      subtitle: banner.subtitle || '',
      imageUrl: banner.imageUrl
    });
    window.scrollTo({ top: 200, behavior: 'smooth' });
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const optimized = await optimizeImage(file, 1920, 1080);
      setBannerFormData({ ...bannerFormData, imageUrl: optimized });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    }
  };

  // Filter & Sort Orders
  const filteredOrders = orders ? orders.filter(order => {
    const matchesSearch = 
      order.customerInfo.name.toLowerCase().includes(orderSearchTerm.toLowerCase()) ||
      order.customerInfo.phone.includes(orderSearchTerm) ||
      order.id.toLowerCase().includes(orderSearchTerm.toLowerCase());
    
    const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
    
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  if (!isAuthorized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background p-6">
        <Card className="w-full max-w-md border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="text-center pt-10">
            <div className="mx-auto mb-6">
              {siteSettings.logoUrl ? (
                <img src={siteSettings.logoUrl} alt="Store Logo" className="w-20 h-20 object-contain mx-auto animate-pulse" />
              ) : (
                <div className="bg-primary/10 w-16 h-16 rounded-3xl flex items-center justify-center">
                  <Shield className="text-primary w-8 h-8" />
                </div>
              )}
            </div>
            <CardTitle className="text-3xl font-black uppercase tracking-tight">Admin Unlock</CardTitle>
            <CardDescription className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground mt-2">Enter Security Pin</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <Input 
                type="password" 
                placeholder="••••" 
                className="text-center text-3xl font-black tracking-[1em] h-16 rounded-2xl bg-muted/30 border-none focus:ring-2 focus:ring-primary/20" 
                value={pin} 
                onChange={(e) => setPin(e.target.value)} 
                maxLength={4} 
                autoFocus 
              />
              <Button type="submit" className="w-full h-14 bg-slate-900 dark:bg-primary hover:bg-primary/90 font-black rounded-2xl uppercase tracking-widest text-white shadow-xl shadow-primary/20">Access Dashboard</Button>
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
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
            <LayoutDashboard />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase">{siteSettings.storeName} Admin</h1>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Store Orchestration Panel</p>
          </div>
        </div>
        <Button variant="ghost" onClick={() => setIsAuthorized(false)} className="font-bold text-muted-foreground hover:text-red-500 rounded-xl">
          <LogOut className="mr-2 w-4 h-4" /> End Session
        </Button>
      </div>

      {(productsLoading || bannersLoading || categoriesLoading || ordersLoading || brandsLoading || moderatorsLoading) ? (
        <div className="flex items-center justify-center py-32">
          <LoadingSpinner />
        </div>
      ) : (
        <Tabs defaultValue="inventory" className="space-y-8">
          <TabsList className="bg-card border border-border p-1.5 rounded-2xl h-16 shadow-sm overflow-x-auto no-scrollbar w-full justify-start">
            <TabsTrigger value="inventory" className={tabTriggerClass}>
              <Package className="w-3.5 h-3.5" /> Products
            </TabsTrigger>
            <TabsTrigger value="categories" className={tabTriggerClass}>
              <Tags className="w-3.5 h-3.5" /> Categories
            </TabsTrigger>
            <TabsTrigger value="brands" className={tabTriggerClass}>
              <Award className="w-3.5 h-3.5" /> Brands
            </TabsTrigger>
            <TabsTrigger value="banners" className={tabTriggerClass}>
              <Monitor className="w-3.5 h-3.5" /> Banners
            </TabsTrigger>
            <TabsTrigger value="settings" className={tabTriggerClass}>
              <SettingsIcon className="w-3.5 h-3.5" /> Branding
            </TabsTrigger>
            <TabsTrigger value="orders" className={tabTriggerClass}>
              <ShoppingBag className="w-3.5 h-3.5" /> Orders
            </TabsTrigger>
            <TabsTrigger value="moderators" className={tabTriggerClass}>
              <Users className="w-3.5 h-3.5" /> Moderators
            </TabsTrigger>
          </TabsList>

          <TabsContent value="moderators" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] overflow-hidden border-border shadow-sm">
                <CardHeader className="bg-muted/30 border-b p-8">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-primary" /> Add Moderator
                  </CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Assign sub-admin access</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Moderator Name</Label>
                    <Input 
                      value={moderatorFormData.name} 
                      onChange={(e) => setModeratorFormData({...moderatorFormData, name: e.target.value})} 
                      placeholder="e.g. Rahul Hasan" 
                      className="h-12 rounded-xl" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Assign 4-Digit PIN</Label>
                    <Input 
                      type="password" 
                      maxLength={4}
                      value={moderatorFormData.pin} 
                      onChange={(e) => setModeratorFormData({...moderatorFormData, pin: e.target.value})} 
                      placeholder="••••" 
                      className="h-12 rounded-xl text-xl font-black tracking-widest" 
                    />
                  </div>
                  <Button onClick={handleSaveModerator} className="w-full h-12 bg-primary text-primary-foreground font-black uppercase rounded-xl tracking-widest text-[10px]">Create Access</Button>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <h3 className="text-xl font-black uppercase mb-6 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" /> Active Moderators
                </h3>
                <div className="space-y-3">
                  {moderators?.map(mod => (
                    <div key={mod.id} className="flex items-center justify-between p-5 bg-muted/20 rounded-2xl border border-border group hover:border-primary/20 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-black text-sm uppercase tracking-tight">{mod.name}</p>
                          <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            <Clock className="w-3 h-3" /> Added: {new Date(mod.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="h-8 rounded-lg font-mono text-xs px-3 border-primary/20 text-primary">
                          <Key className="w-3 h-3 mr-2" /> PIN: ****
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => deleteDocumentNonBlocking(doc(db, 'moderators', mod.id))} 
                          className="text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {(!moderators || moderators.length === 0) && (
                    <div className="py-12 text-center border-2 border-dashed border-border rounded-3xl">
                      <Users className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em]">No moderators assigned</p>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="categories" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] overflow-hidden border-border shadow-sm">
                <CardHeader className="bg-muted/30 border-b p-8"><CardTitle className="text-xl font-black uppercase">Create Category</CardTitle></CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Category Name</Label>
                    <Input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="e.g. Vapes" className="h-12 rounded-xl" />
                  </div>
                  <Button onClick={handleSaveCategory} className="w-full h-12 bg-primary text-primary-foreground font-black uppercase rounded-xl">Add Category</Button>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <h3 className="text-xl font-black uppercase mb-6">Active Categories</h3>
                <div className="space-y-3">
                  {categories?.map(cat => (
                    <div key={cat.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-border">
                      <span className="font-bold text-foreground">{cat.name}</span>
                      <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'categories', cat.id))} className="text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="brands" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] overflow-hidden border-border shadow-sm">
                <CardHeader className="bg-muted/30 border-b p-8"><CardTitle className="text-xl font-black uppercase">Add Brand Logo</CardTitle></CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Brand Name</Label>
                    <Input value={brandFormData.name} onChange={(e) => setBrandFormData({...brandFormData, name: e.target.value})} placeholder="e.g. Apple" className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Brand Logo</Label>
                    <div className="aspect-[2/1] relative bg-muted/20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center overflow-hidden group">
                      {brandFormData.logoUrl ? (
                        <>
                          <img src={brandFormData.logoUrl} className="max-h-full max-w-full object-contain p-4" />
                          <Button size="icon" variant="destructive" className="absolute top-2 right-2 w-6 h-6 rounded-lg opacity-0 group-hover:opacity-100" onClick={() => setBrandFormData({...brandFormData, logoUrl: ''})}><X className="w-3 h-3"/></Button>
                        </>
                      ) : (
                        <label className="cursor-pointer text-center flex flex-col items-center gap-2 p-4">
                          <ImageIcon className="w-8 h-8 text-muted-foreground/30" />
                          <span className="text-[9px] font-black uppercase text-muted-foreground">Upload Logo</span>
                          <input type="file" className="hidden" accept="image/*" onChange={handleBrandLogoUpload} />
                        </label>
                      )}
                    </div>
                  </div>
                  <Button onClick={handleSaveBrand} className="w-full h-12 bg-primary text-primary-foreground font-black uppercase rounded-xl">Register Brand</Button>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <h3 className="text-xl font-black uppercase mb-6">Showcased Brands</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                  {brands?.map(brand => (
                    <div key={brand.id} className="relative group p-6 bg-muted/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all flex flex-col items-center gap-4">
                      <div className="h-24 flex items-center justify-center">
                        <img src={brand.logoUrl} alt={brand.name} className="max-h-full max-w-full object-contain grayscale group-hover:grayscale-0 transition-all" />
                      </div>
                      <span className="text-xs font-bold uppercase text-muted-foreground">{brand.name}</span>
                      <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'brands', brand.id))} className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white hover:bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg"><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inventory" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] overflow-hidden border-border shadow-sm">
                <CardHeader className="bg-muted/30 border-b p-8"><CardTitle className="text-xl font-black uppercase">{editingId ? 'Edit Product' : 'Add Product'}</CardTitle></CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Product Title</Label>
                    <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground">Category</Label>
                      <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                          {categories?.map(cat => <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground">Original Price (Old Price)</Label>
                      <Input type="number" value={formData.originalPrice} onChange={(e) => setFormData({...formData, originalPrice: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                  </div>

                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-[10px] font-black uppercase flex items-center gap-2"><Zap className="w-3 h-3 text-primary" /> Flash Sale / Deal of Day</Label>
                        <p className="text-[9px] text-muted-foreground">Highlight this product with a special offer badge.</p>
                      </div>
                      <Switch 
                        checked={formData.isFlashSale} 
                        onCheckedChange={(checked) => setFormData({...formData, isFlashSale: checked})} 
                      />
                    </div>
                    {formData.isFlashSale && (
                      <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">Discount Percentage (%)</Label>
                        <Input 
                          type="number" 
                          placeholder="e.g. 20" 
                          value={formData.discountPercentage} 
                          onChange={(e) => setFormData({...formData, discountPercentage: e.target.value})} 
                          className="h-10 rounded-xl"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Sale Price (Calculated BDT)</Label>
                    <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="h-12 rounded-xl font-black text-primary" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Full Description</Label>
                    <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Detailed specifications..." className="min-h-[100px] rounded-xl" />
                  </div>
                  
                  <div className="p-4 bg-muted/20 rounded-2xl border border-border space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-[10px] font-black uppercase">Shipping Logistics</Label>
                        <p className="text-[9px] text-muted-foreground">Apply default delivery charges?</p>
                      </div>
                      <Switch 
                        checked={formData.applyDeliveryCharge} 
                        onCheckedChange={(checked) => setFormData({...formData, applyDeliveryCharge: checked})} 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Visual Assets (4 Max - Optimized to WebP)</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {formData.imageUrls.map((url, i) => (
                        <div key={i} className="aspect-square relative bg-muted/20 rounded-xl border-2 border-dashed border-border flex items-center justify-center overflow-hidden group">
                          {url ? <img src={url} className="w-full h-full object-cover" /> : <label className="cursor-pointer"><Plus className="w-4 h-4 text-muted-foreground/30"/><input type="file" className="hidden" accept="image/*" onChange={(e) => handleProductImageUpload(i, e)}/></label>}
                          {url && <Button size="icon" variant="destructive" className="absolute top-1 right-1 w-6 h-6 rounded-lg opacity-0 group-hover:opacity-100 transition-all" onClick={() => { const newUrls = [...formData.imageUrls]; newUrls[i] = ''; setFormData({...formData, imageUrls: newUrls}); }}><X className="w-3 h-3"/></Button>}
                        </div>
                      ))}
                    </div>
                  </div>
                  <Button onClick={handleSaveProduct} className="w-full h-14 bg-primary text-primary-foreground font-black uppercase rounded-2xl tracking-widest text-xs shadow-xl shadow-primary/20">Save Product Record</Button>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <h3 className="text-xl font-black uppercase mb-6">Inventory List</h3>
                <div className="space-y-3">
                  {products?.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-4 bg-muted/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all">
                      <div className="flex items-center gap-4">
                        {p.imageUrls?.[0] ? <img src={p.imageUrls[0]} className="w-12 h-12 rounded-xl object-cover" /> : <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center"><Package className="w-5 h-5 text-muted-foreground/30"/></div>}
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm uppercase tracking-tight">{p.name}</span>
                            {p.isFlashSale && <Badge className="bg-amber-500 text-white border-none text-[8px] h-4 uppercase px-1"><Zap className="w-2 h-2 mr-0.5 fill-current"/>Flash Sale</Badge>}
                            {!p.applyDeliveryCharge && <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[8px] h-4 uppercase">Free Shipping</Badge>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-primary">৳ {p.price.toLocaleString()}</span>
                            {p.originalPrice && <span className="text-[9px] text-muted-foreground line-through">৳ {p.originalPrice.toLocaleString()}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { setEditingId(p.id); setFormData({ name: p.name, category: p.category, price: String(p.price), originalPrice: p.originalPrice ? String(p.originalPrice) : '', imageUrls: [...(p.imageUrls || []), '', '', ''].slice(0,4), description: p.description || '', inStock: p.stockStatus === 'In Stock', applyDeliveryCharge: p.applyDeliveryCharge ?? true, isFlashSale: p.isFlashSale ?? false, discountPercentage: p.discountPercentage ? String(p.discountPercentage) : '' }); window.scrollTo({ top: 200, behavior: 'smooth' }); }} className="hover:text-primary rounded-xl"><Edit2 className="w-4 h-4"/></Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'products', p.id))} className="text-red-400 hover:text-red-500 rounded-xl"><Trash2 className="w-4 h-4"/></Button>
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
                <Card className="rounded-[2.5rem] overflow-hidden border-border shadow-sm sticky top-24">
                  <CardHeader className="bg-muted/30 border-b p-8">
                    <CardTitle className="text-xl font-black uppercase">{bannerEditingId ? 'Edit Banner' : 'Banner Studio'}</CardTitle>
                    <CardDescription>Upload multiple banners for the home slider. Automatically optimized.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                    <div className="aspect-video relative bg-muted/10 border-2 border-dashed border-border rounded-2xl flex items-center justify-center overflow-hidden group">
                      {bannerFormData.imageUrl ? (
                        <>
                          <img src={bannerFormData.imageUrl} className="w-full h-full object-cover" />
                          <Button 
                            size="icon" 
                            variant="destructive" 
                            className="absolute top-2 right-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => setBannerFormData({...bannerFormData, imageUrl: ''})}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <label className="cursor-pointer text-center flex flex-col items-center gap-2 p-4">
                          <ImageIcon className="w-10 h-10 text-muted-foreground/30" />
                          <span className="text-[10px] font-black uppercase text-muted-foreground">Select Banner Image</span>
                          <input type="file" className="hidden" accept="image/*" onChange={handleBannerImageUpload}/>
                        </label>
                      )}
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">Headline</Label>
                        <Input value={bannerFormData.title} onChange={(e) => setBannerFormData({...bannerFormData, title: e.target.value})} placeholder="Main Title" className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">Subtitle</Label>
                        <Input value={bannerFormData.subtitle} onChange={(e) => setBannerFormData({...bannerFormData, subtitle: e.target.value})} placeholder="Short Description" className="h-12 rounded-xl" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {bannerEditingId && (
                        <Button variant="outline" onClick={() => { setBannerEditingId(null); setBannerFormData({title: '', subtitle: '', imageUrl: ''}); }} className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px]">Cancel</Button>
                      )}
                      <Button onClick={handleSaveBanner} className="flex-[2] h-14 bg-primary text-primary-foreground font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl shadow-primary/20">
                        {bannerEditingId ? 'Update Banner' : 'Deploy Banner'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="lg:col-span-8">
                <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                  <h3 className="text-xl font-black uppercase mb-6 flex items-center gap-2"><Monitor className="w-5 h-5 text-primary"/> Banner Gallery</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {banners?.map(b => (
                      <div key={b.id} className="relative aspect-video rounded-[1.5rem] overflow-hidden group border border-border shadow-sm bg-muted">
                        <img src={b.imageUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center p-6 text-center gap-4">
                          <h4 className="font-black text-white text-sm uppercase leading-tight">{b.title}</h4>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleBannerEdit(b)} className="bg-white text-black hover:bg-white/90 rounded-xl font-black uppercase text-[9px] px-4"><Edit2 className="w-3 h-3 mr-2"/> Edit</Button>
                            <Button size="sm" variant="destructive" className="rounded-xl font-black uppercase text-[9px] px-4" onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))}><Trash2 className="w-3 h-3 mr-2"/> Delete</Button>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8 space-y-8">
                <h3 className="text-xl font-black uppercase flex items-center gap-2"><Palette className="w-5 h-5 text-primary"/> Identity & Security</h3>
                <div className="space-y-4">
                  <div className="aspect-video bg-muted/10 rounded-2xl border-2 border-dashed border-border flex items-center justify-center relative overflow-hidden">
                    {siteSettings.logoUrl ? <img src={siteSettings.logoUrl} style={{ width: `${siteSettings.logoWidth}px` }} className="object-contain" /> : <ImageIcon className="w-8 h-8 text-muted-foreground/20" />}
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleLogoUpload} />
                  </div>
                  <Label className="text-[10px] font-black uppercase text-muted-foreground">Logo Width: {siteSettings.logoWidth}px</Label>
                  <Slider value={[siteSettings.logoWidth]} min={50} max={300} step={5} onValueChange={(v) => setSiteSettings({...siteSettings, logoWidth: v[0]})} />
                  <div className="space-y-2 pt-4">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Brand Primary Color</Label>
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl border border-border" style={{ backgroundColor: siteSettings.primaryColor }} />
                      <Input value={siteSettings.primaryColor} onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})} className="h-12 font-mono uppercase rounded-xl" />
                      <Input type="color" value={siteSettings.primaryColor} onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})} className="w-12 h-12 p-1 rounded-xl cursor-pointer border-none" />
                    </div>
                  </div>
                  <Separator className="my-6" />
                  <div className="space-y-4 bg-muted/20 p-6 rounded-2xl border border-border">
                    <h4 className="font-black text-sm uppercase flex items-center gap-2 text-foreground"><Lock className="w-4 h-4 text-primary" /> Access Control</h4>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground">Admin Login PIN (4 Digits)</Label>
                      <Input 
                        type="password" 
                        value={siteSettings.adminPin} 
                        onChange={(e) => setSiteSettings({...siteSettings, adminPin: e.target.value.slice(0,4)})} 
                        className="h-12 text-xl font-black tracking-widest rounded-xl" 
                        maxLength={4}
                      />
                      <p className="text-[9px] font-bold text-muted-foreground uppercase italic">Default is 1234. Change it for better security.</p>
                    </div>
                  </div>
                </div>
              </Card>
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8 space-y-6">
                <h3 className="text-xl font-black uppercase flex items-center gap-2"><MapPin className="w-5 h-5 text-primary"/> Logistics</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Delivery Charge (BDT)</Label>
                    <Input type="number" value={siteSettings.deliveryCharge} onChange={(e) => setSiteSettings({...siteSettings, deliveryCharge: Number(e.target.value)})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Store Location</Label>
                    <Input value={siteSettings.address} onChange={(e) => setSiteSettings({...siteSettings, address: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Contact Hotline</Label>
                    <Input value={siteSettings.phone} onChange={(e) => setSiteSettings({...siteSettings, phone: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">Facebook URL</Label>
                    <Input value={siteSettings.facebookUrl} onChange={(e) => setSiteSettings({...siteSettings, facebookUrl: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                </div>
                <Button onClick={() => {
                  setDocumentNonBlocking(settingsRef, siteSettings, { merge: true });
                  toast({ title: "Settings Updated", description: "Identity and security changes saved." });
                }} className="w-full h-14 bg-slate-900 dark:bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-primary/20"><Save className="mr-2 w-4 h-4"/> Commit Global Settings</Button>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="mb-8 space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <h3 className="text-xl font-black uppercase flex items-center gap-3">
                  <ShoppingBag className="text-primary" /> Recent Orders
                  <Badge className="ml-2 bg-primary/10 text-primary border-none">{filteredOrders.length} Found</Badge>
                </h3>
                
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <div className="relative group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input 
                      placeholder="Search Name, Phone or ID..." 
                      className="pl-10 h-12 w-full sm:w-[300px] rounded-xl border-border bg-card shadow-sm"
                      value={orderSearchTerm}
                      onChange={(e) => setOrderSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="relative">
                    <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
                      <SelectTrigger className="pl-10 h-12 w-full sm:w-[180px] rounded-xl border-border bg-card shadow-sm">
                        <SelectValue placeholder="Status Filter" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="all">All Orders</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {filteredOrders?.map((order, index) => (
                <Card key={order.id} className="rounded-[2rem] border-border shadow-sm bg-card overflow-hidden">
                  <div className="p-8 border-b border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-muted/5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black">
                        {filteredOrders.length - index}
                      </div>
                      <div>
                        <h3 className="text-xl font-black uppercase tracking-tight">ORDER #{order.id.slice(0,8).toUpperCase()}</h3>
                        <div className="flex items-center gap-2 text-muted-foreground text-[10px] font-black uppercase tracking-widest">
                          <Clock className="w-3 h-3" />
                          {new Date(order.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-xl border-primary/20 hover:bg-primary/5 text-[10px] font-black uppercase tracking-widest h-10"
                        onClick={() => copyOrderToClipboard(order)}
                      >
                        <Copy className="w-3 h-3 mr-2 text-primary" /> Copy
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        disabled={isCourierLoading === order.id}
                        className="rounded-xl border-primary/20 hover:bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest h-10"
                        onClick={() => sendToSteadfast(order)}
                      >
                        {isCourierLoading === order.id ? <Loader2 className="w-3 h-3 animate-spin mr-2"/> : <Send className="w-3 h-3 mr-2" />} 
                        Send to Steadfast
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-xl border-emerald-500/20 hover:bg-emerald-500/5 text-emerald-600 text-[10px] font-black uppercase tracking-widest h-10"
                        onClick={() => sendWhatsAppNotification(order)}
                      >
                        <MessageCircle className="w-3 h-3 mr-2" /> Notify
                      </Button>
                      <Select 
                        defaultValue={order.status} 
                        onValueChange={(val) => handleUpdateOrderStatus(order.id, val)}
                      >
                        <SelectTrigger className="w-36 h-10 rounded-xl font-black uppercase text-[10px] tracking-widest">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 h-10 w-10"
                        onClick={() => handleDeleteOrder(order.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="p-6 bg-muted/10 rounded-2xl border border-border/50">
                        <p className="font-black text-primary uppercase text-[10px] tracking-[0.2em] mb-4 flex items-center gap-2">
                          <MapPin className="w-3 h-3" /> Delivery Logistics
                        </p>
                        <p className="font-black text-lg text-foreground mb-1">{order.customerInfo.name}</p>
                        <p className="font-black text-primary text-sm mb-3">{order.customerInfo.phone}</p>
                        <p className="text-xs text-muted-foreground font-medium leading-relaxed">{order.customerInfo.address}</p>
                        {order.customerInfo.note && (
                          <div className="mt-4 p-3 bg-primary/5 rounded-xl border border-primary/10 italic text-xs text-primary">
                            Note: {order.customerInfo.note}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="p-6 bg-muted/10 rounded-2xl border border-border/50">
                        <p className="font-black text-primary uppercase text-[10px] tracking-[0.2em] mb-4 flex items-center gap-2">
                          <Package className="w-3 h-3" /> Package Summary
                        </p>
                        <div className="space-y-3 mb-4">
                          {order.cartItems.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between items-center text-xs">
                              <span className="font-bold text-foreground">{item.name} <span className="text-muted-foreground ml-1">x{item.quantity}</span></span>
                              <span className="font-black">৳ {(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                        <Separator className="my-4 bg-border/50" />
                        <div className="flex justify-between items-center font-black text-xl">
                          <span className="uppercase tracking-tight">Total Bill</span>
                          <span className="text-primary tracking-tighter">৳ {order.total.toLocaleString()}</span>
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
