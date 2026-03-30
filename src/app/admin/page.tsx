
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Package, 
  ShoppingBag, 
  LogOut, 
  LayoutDashboard, 
  BarChart3,
  Layout,
  Shield,
  Loader2,
  Save,
  MapPin,
  Image as ImageIcon,
  PlusCircle,
  Upload,
  Trash2,
  Megaphone,
  MousePointer2,
  Tag,
  CreditCard,
  ChevronDown,
  Settings2,
  Type,
  Coins,
  FileText,
  Zap,
  Truck,
  LayoutGrid,
  Pencil,
  XCircle,
  TrendingUp,
  Users,
  Clock,
  CalendarDays,
  Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  useFirestore, 
  useCollection, 
  useDoc,
  useMemoFirebase,
  setDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
  useAuth
} from '@/firebase';
import { signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { clearAdminSessionAction, getAdminSessionAction, setAdminSessionAction } from '@/app/actions/auth';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type ModuleId = 'analytics' | 'inventory' | 'categories' | 'orders' | 'design' | 'banners' | 'popup' | 'landing' | 'brands' | 'payments';

const ALL_MODULES = [
  { id: 'analytics', name: 'Stats & Traffic', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'inventory', name: 'Product Inventory', icon: <Package className="w-4 h-4" /> },
  { id: 'categories', name: 'Manage Categories', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'orders', name: 'Customer Orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'design', name: 'Store Identity', icon: <Settings2 className="w-4 h-4" /> },
  { id: 'banners', name: 'Hero Banners', icon: <Layout className="w-4 h-4" /> },
  { id: 'popup', name: 'Entry Popup Ad', icon: <Megaphone className="w-4 h-4" /> },
  { id: 'landing', name: 'Campaign Pages', icon: <MousePointer2 className="w-4 h-4" /> },
  { id: 'brands', name: 'Partner Brands', icon: <Tag className="w-4 h-4" /> },
  { id: 'payments', name: 'Payment Icons', icon: <CreditCard className="w-4 h-4" /> },
];

export default function AdminPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();

  const [loggedUser, setLoggedUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<ModuleId>('analytics');
  
  // Forms State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(true);

  // Global Data
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const ordersRef = useMemoFirebase(() => query(collection(db, 'orders'), orderBy('createdAt', 'desc')), [db]);
  const { data: orders } = useCollection(ordersRef);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);

  const catsRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(catsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners } = useCollection(bannersRef);

  const landingRef = useMemoFirebase(() => collection(db, 'landing-pages'), [db]);
  const { data: landingPages } = useCollection(landingRef);

  const brandsRef = useMemoFirebase(() => collection(db, 'brands'), [db]);
  const { data: brands } = useCollection(brandsRef);

  const paymentsRef = useMemoFirebase(() => collection(db, 'payment-methods'), [db]);
  const { data: paymentMethods } = useCollection(paymentsRef);

  const popupRef = useMemoFirebase(() => doc(db, 'settings', 'popup'), [db]);
  const { data: popupConfig } = useDoc(popupRef);

  // Visitor Stats
  const todayStr = new Date().toISOString().split('T')[0];
  const monthStr = todayStr.substring(0, 7);
  const dailyStatsRef = useMemoFirebase(() => doc(db, 'stats', 'visitors', 'daily', todayStr), [db, todayStr]);
  const { data: dailyVisitors } = useDoc(dailyStatsRef);

  // Computed Stats
  const stats = useMemo(() => {
    if (!orders) return { todayRevenue: 0, todayOrders: 0, pendingOrders: 0, monthlyRevenue: 0, totalRevenue: 0 };
    
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    return orders.reduce((acc, order) => {
      const orderTime = new Date(order.createdAt).getTime();
      const orderTotal = order.total || 0;

      // Total
      acc.totalRevenue += orderTotal;

      // Today
      if (orderTime >= startOfToday) {
        acc.todayRevenue += orderTotal;
        acc.todayOrders += 1;
      }

      // This Month
      if (orderTime >= startOfMonth) {
        acc.monthlyRevenue += orderTotal;
      }

      // Pending
      if (order.status === 'pending') {
        acc.pendingOrders += 1;
      }

      return acc;
    }, { todayRevenue: 0, todayOrders: 0, pendingOrders: 0, monthlyRevenue: 0, totalRevenue: 0 });
  }, [orders]);

  // Sync Auth State
  useEffect(() => {
    const syncAuth = async () => {
      const session = await getAdminSessionAction();
      if (session) {
        setLoggedUser(session);
      }
      setIsSyncing(false);
    };
    syncAuth();
  }, []);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setAuthError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (settings?.ownerEmail && user.email === settings.ownerEmail) {
        const result = await setAdminSessionAction(user.email);
        if (result.success) {
          setLoggedUser({ role: 'admin' });
          toast({ title: "Authorized", description: "Welcome back, Admin." });
        } else {
          setAuthError(result.message || "Session error.");
          await firebaseSignOut(auth);
        }
      } else {
        setAuthError("Unauthorized: Access denied for this email.");
        await firebaseSignOut(auth);
      }
    } catch (err: any) {
      setAuthError("Invalid credentials.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLogout = async () => {
    await firebaseSignOut(auth);
    await clearAdminSessionAction();
    setLoggedUser(null);
  };

  // Image Upload Logic
  const [isUploading, setIsUploading] = useState<string | null>(null);

  const compressAndUpload = async (file: File, fieldId: string, callback: (url: string) => void) => {
    setIsUploading(fieldId);
    try {
      const optimizedFile = await compressImage(file);
      const formData = new FormData();
      formData.append('image', optimizedFile);
      
      const response = await fetch('https://api.imgbb.com/1/upload?key=6df8066be009faee0ef6906bf0600006', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      if (result.success) {
        callback(result.data.url);
        toast({ title: "Image Uploaded Successfully" });
      } else {
        throw new Error("API Upload failed");
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload image." });
    } finally {
      setIsUploading(null);
    }
  };

  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1200;
          let width = img.width;
          let height = img.height;
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          canvas.toBlob((blob) => resolve(blob as Blob), 'image/jpeg', 0.8);
        };
      };
    });
  };

  const [designForm, setDesignForm] = useState<any>(null);
  useEffect(() => { if (settings) setDesignForm(settings); }, [settings]);
  
  const saveSettings = () => {
    if (!designForm) return;
    setDocumentNonBlocking(doc(db, 'settings', 'general'), designForm, { merge: true });
    toast({ title: "Settings Updated", description: "Your changes are now live." });
  };

  // Inventory Form State
  const [productForm, setProductForm] = useState({
    id: '',
    name: '',
    price: '',
    originalPrice: '',
    category: '',
    subCategory: '',
    image: '',
    description: '',
    stockStatus: 'In Stock',
    isFlashSale: false,
    applyDeliveryCharge: true
  });

  const [isEditing, setIsEditing] = useState(false);

  const resetProductForm = () => {
    setProductForm({
      id: '',
      name: '',
      price: '',
      originalPrice: '',
      category: categories?.[0]?.name || 'Vapes',
      subCategory: '',
      image: '',
      description: '',
      stockStatus: 'In Stock',
      isFlashSale: false,
      applyDeliveryCharge: true
    });
    setIsEditing(false);
  };

  const startEditProduct = (p: any) => {
    setProductForm({
      id: p.id,
      name: p.name,
      price: p.price.toString(),
      originalPrice: (p.originalPrice || 0).toString(),
      category: p.category,
      subCategory: p.subCategory || '',
      image: p.imageUrls?.[0] || '',
      description: p.description || '',
      stockStatus: p.stockStatus || 'In Stock',
      isFlashSale: !!p.isFlashSale,
      applyDeliveryCharge: p.applyDeliveryCharge !== false
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publishProduct = () => {
    if (!productForm.name || !productForm.price || !productForm.image) {
      toast({ variant: "destructive", title: "Missing Data", description: "Please provide name, price, and image." });
      return;
    }
    const pid = isEditing ? productForm.id : crypto.randomUUID();
    const priceNum = parseInt(productForm.price);
    const originalPriceNum = productForm.originalPrice ? parseInt(productForm.originalPrice) : 0;
    
    let discountPercentage = 0;
    if (originalPriceNum > priceNum) {
      discountPercentage = Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100);
    }

    const payload = { 
      id: pid, 
      name: productForm.name, 
      price: priceNum, 
      originalPrice: originalPriceNum,
      discountPercentage,
      imageUrls: [productForm.image], 
      category: productForm.category || (categories?.[0]?.name || 'Vapes'), 
      subCategory: productForm.subCategory,
      stockStatus: productForm.stockStatus, 
      description: productForm.description, 
      isFlashSale: productForm.isFlashSale,
      applyDeliveryCharge: productForm.applyDeliveryCharge,
      updatedAt: new Date().toISOString()
    };

    if (!isEditing) {
      // @ts-ignore
      payload.createdAt = new Date().toISOString();
    }

    setDocumentNonBlocking(doc(db, 'products', pid), payload, { merge: true });
    
    toast({ title: isEditing ? "Product Updated" : "Product Deployed" });
    resetProductForm();
  };

  if (isSyncing) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>;

  if (!loggedUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-sm">
          <Card className="border border-border/50 shadow-2xl rounded-[2.5rem] bg-card/80 backdrop-blur-xl">
            <CardHeader className="text-center pt-12 pb-8">
              <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center text-primary">
                {isProcessing ? <Loader2 className="w-10 h-10 animate-spin" /> : <Shield className="w-10 h-10" />}
              </div>
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">Admin Login</CardTitle>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Verified Terminal Only</p>
            </CardHeader>
            <CardContent className="px-8 pb-12">
              {authError && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-[10px] font-bold text-red-600 uppercase">{authError}</div>}
              <form onSubmit={handleEmailAuth} className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase tracking-widest ml-1">Admin Email</Label>
                  <Input type="email" className="h-12 rounded-xl bg-muted/30" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase tracking-widest ml-1">Password</Label>
                  <Input type="password" className="h-12 rounded-xl bg-muted/30" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button className="w-full h-14 bg-primary font-black rounded-2xl uppercase text-xs" disabled={isProcessing}>
                  {isProcessing ? "Verifying..." : "Access Dashboard"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const activeModule = ALL_MODULES.find(m => m.id === activeTab);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl pb-32 md:pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-card p-6 md:p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">Dhaka Windows Terminal</h1>
            <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary bg-primary/5 mt-1">Super Admin Active</Badge>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="w-12 h-12 rounded-xl bg-muted/20 flex items-center justify-center text-muted-foreground relative">
              <Bell className="w-5 h-5" />
              {stats.pendingOrders > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-black animate-pulse shadow-lg shadow-red-500/20">
                  {stats.pendingOrders}
                </span>
              )}
            </div>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest h-12 rounded-xl px-6 bg-muted/20">
            <LogOut className="mr-2 w-4 h-4" /> Sign Out
          </Button>
        </div>
      </div>

      {/* Module Selector - DROP-UP SYSTEM */}
      <div className="sticky top-24 z-30 mb-8 max-w-sm mx-auto md:mx-0">
        <div className="p-1 bg-white/80 dark:bg-card/80 backdrop-blur-xl border border-primary/20 rounded-2xl shadow-2xl">
          <Label className="text-[8px] font-black uppercase tracking-[0.3em] text-primary px-4 py-2 block">Control Module</Label>
          <Select value={activeTab} onValueChange={(val) => setActiveTab(val as ModuleId)}>
            <SelectTrigger className="h-14 border-none bg-transparent shadow-none font-black uppercase text-xs tracking-widest focus:ring-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary relative">
                  {activeModule?.icon}
                  {activeTab !== 'orders' && stats.pendingOrders > 0 && activeModule?.id !== 'orders' && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                  )}
                </div>
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-primary/10 p-2 max-h-[60vh]">
              {ALL_MODULES.map(mod => (
                <SelectItem key={mod.id} value={mod.id} className="rounded-xl py-3 cursor-pointer font-black uppercase text-[10px] tracking-widest my-1 focus:bg-primary/5 focus:text-primary">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      {mod.icon} {mod.name}
                    </div>
                    {mod.id === 'orders' && stats.pendingOrders > 0 && (
                      <Badge className="bg-red-500 text-white border-none ml-2 text-[8px] px-1.5 h-4 min-w-4 flex items-center justify-center">{stats.pendingOrders}</Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Module Content */}
      <div className="min-h-[60vh] animate-in fade-in slide-in-from-bottom-2 duration-500">
        {activeTab === 'analytics' && (
          <div className="space-y-10">
            {/* Primary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="rounded-[2.5rem] bg-emerald-500/5 p-8 border border-emerald-500/10 shadow-sm relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                <h3 className="text-[10px] font-black uppercase text-emerald-600 mb-2 tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" /> Today's Sales
                </h3>
                <p className="text-3xl font-black text-emerald-900 tracking-tighter">৳ {stats.todayRevenue.toLocaleString()}</p>
                <p className="text-[9px] font-bold text-emerald-600/60 uppercase mt-2">{stats.todayOrders} Orders Total</p>
              </Card>

              <Card 
                onClick={() => setActiveTab('orders')}
                className="rounded-[2.5rem] bg-red-500/5 p-8 border border-red-500/10 shadow-sm relative overflow-hidden group cursor-pointer hover:bg-red-500/10 transition-all active:scale-95"
              >
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                <h3 className="text-[10px] font-black uppercase text-red-600 mb-2 tracking-widest flex items-center gap-2">
                  <Clock className="w-3 h-3" /> New Orders
                </h3>
                <p className="text-3xl font-black text-red-900 tracking-tighter">{stats.pendingOrders}</p>
                <p className="text-[9px] font-bold text-red-600/60 uppercase mt-2 flex items-center gap-2">
                  Awaiting Processing <ChevronDown className="w-2.5 h-2.5 -rotate-90" />
                </p>
              </Card>

              <Card className="rounded-[2.5rem] bg-blue-500/5 p-8 border border-blue-500/10 shadow-sm relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                <h3 className="text-[10px] font-black uppercase text-blue-600 mb-2 tracking-widest flex items-center gap-2">
                  <Users className="w-3 h-3" /> Live Visitors
                </h3>
                <p className="text-3xl font-black text-blue-900 tracking-tighter">{dailyVisitors?.count || 0}</p>
                <p className="text-[9px] font-bold text-blue-600/60 uppercase mt-2">Active Sessions Today</p>
              </Card>

              <Card className="rounded-[2.5rem] bg-purple-500/5 p-8 border border-purple-500/10 shadow-sm relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                <h3 className="text-[10px] font-black uppercase text-purple-600 mb-2 tracking-widest flex items-center gap-2">
                  <CalendarDays className="w-3 h-3" /> Monthly Target
                </h3>
                <p className="text-3xl font-black text-purple-900 tracking-tighter">৳ {stats.monthlyRevenue.toLocaleString()}</p>
                <p className="text-[9px] font-bold text-purple-600/60 uppercase mt-2">Revenue this Month</p>
              </Card>
            </div>

            {/* Lifetime Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="rounded-[2.5rem] border-border p-8 bg-muted/10 flex items-center justify-between">
                <div>
                  <h3 className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Lifetime Revenue</h3>
                  <p className="text-2xl font-black tracking-tighter">৳ {stats.totalRevenue.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-card border border-border flex items-center justify-center text-primary shadow-sm">
                  <Coins className="w-6 h-6" />
                </div>
              </Card>
              <Card className="rounded-[2.5rem] border-border p-8 bg-muted/10 flex items-center justify-between">
                <div>
                  <h3 className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">Global Inventory</h3>
                  <p className="text-2xl font-black tracking-tighter">{products?.length || 0} SKU's</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-card border border-border flex items-center justify-center text-primary shadow-sm">
                  <Package className="w-6 h-6" />
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="space-y-8">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><PlusCircle className="w-5 h-5 text-primary" /> Create New Category</CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 space-y-2 w-full">
                    <Label className="text-[10px] font-black uppercase">Category Name</Label>
                    <Input id="new-cat-name" className="h-12 rounded-xl" placeholder="e.g. Premium Mods" />
                  </div>
                  <Button onClick={() => {
                    const input = document.getElementById('new-cat-name') as HTMLInputElement;
                    if (!input.value) return;
                    const cid = crypto.randomUUID();
                    setDocumentNonBlocking(doc(db, 'categories', cid), { id: cid, name: input.value, order: (categories?.length || 0) + 1 }, { merge: true });
                    input.value = '';
                    toast({ title: "Category Created" });
                  }} className="bg-primary h-12 px-8 rounded-xl font-black uppercase text-[10px]">Create</Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories?.map(cat => (
                <Card key={cat.id} className="p-6 border-border rounded-2xl flex items-center justify-between bg-card hover:border-primary/20 transition-all">
                  <h5 className="font-black text-xs uppercase">{cat.name}</h5>
                  <Button variant="ghost" size="icon" onClick={() => {
                    if (confirm("Delete this category? This might affect existing products.")) deleteDocumentNonBlocking(doc(db, 'categories', cat.id));
                  }} className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-8">
            <Card className={`rounded-[2.5rem] border-border shadow-sm overflow-hidden transition-all ${isEditing ? 'ring-4 ring-primary/20 bg-primary/[0.02]' : ''}`}>
              <CardHeader className="p-8 bg-muted/10 border-b border-border flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3">
                  {isEditing ? <Pencil className="w-5 h-5 text-primary" /> : <PlusCircle className="w-5 h-5 text-primary" />}
                  {isEditing ? 'Update Product' : 'Create New Product'}
                </CardTitle>
                {isEditing && (
                  <Button variant="ghost" onClick={resetProductForm} className="text-[10px] font-black uppercase text-red-500 hover:bg-red-50 rounded-xl">
                    <XCircle className="w-4 h-4 mr-2" /> Cancel Edit
                  </Button>
                )}
              </CardHeader>
              <CardContent className="p-8 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Type className="w-3 h-3" /> Product Name</Label>
                    <Input value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} className="h-12 rounded-xl" placeholder="e.g. Caliburn GK3" />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Coins className="w-3 h-3" /> Current Price (BDT)</Label>
                    <Input type="number" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} className="h-12 rounded-xl" placeholder="Sale Price" />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 opacity-60">Original Price (Old Price)</Label>
                    <Input type="number" value={productForm.originalPrice} onChange={(e) => setProductForm({...productForm, originalPrice: e.target.value})} className="h-12 rounded-xl border-dashed" placeholder="Price before discount" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Main Category</Label>
                    <Select value={productForm.category} onValueChange={(val) => setProductForm({...productForm, category: val})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select Category" /></SelectTrigger>
                      <SelectContent>
                        {categories?.map(cat => (
                          <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                        ))}
                        {(!categories || categories.length === 0) && (
                          <SelectItem value="Vapes">Vapes</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Sub-category (Optional)</Label>
                    <Input value={productForm.subCategory} onChange={(e) => setProductForm({...productForm, subCategory: e.target.value})} className="h-12 rounded-xl" placeholder="e.g. Pod Systems" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><FileText className="w-3 h-3" /> Product Details (Description)</Label>
                  <Textarea value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} className="min-h-[120px] rounded-2xl" placeholder="Describe your product performance, battery, etc." />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Stock Status</Label>
                    <Select value={productForm.stockStatus} onValueChange={(val) => setProductForm({...productForm, stockStatus: val})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="In Stock">In Stock</SelectItem>
                        <SelectItem value="Out of Stock">Out of Stock</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                    <div className="flex flex-col">
                      <Label className="text-[9px] font-black uppercase flex items-center gap-2"><Zap className="w-3 h-3 text-amber-500" /> Flash Sale</Label>
                      <span className="text-[8px] font-bold text-muted-foreground uppercase">Show Offer Badge</span>
                    </div>
                    <Switch checked={productForm.isFlashSale} onCheckedChange={(val) => setProductForm({...productForm, isFlashSale: val})} />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/10 rounded-2xl">
                    <div className="flex flex-col">
                      <Label className="text-[9px] font-black uppercase flex items-center gap-2"><Truck className="w-3 h-3 text-primary" /> Delivery Charge</Label>
                      <span className="text-[8px] font-bold text-muted-foreground uppercase">Standard Charge Apply</span>
                    </div>
                    <Switch checked={productForm.applyDeliveryCharge} onCheckedChange={(val) => setProductForm({...productForm, applyDeliveryCharge: val})} />
                  </div>
                </div>

                <div className="pt-6 border-t border-border flex flex-col md:flex-row items-end gap-8">
                  <div className="flex-1 space-y-3 w-full">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Product Primary Image</Label>
                    <div className="flex gap-2">
                      <Input value={productForm.image} onChange={(e) => setProductForm({...productForm, image: e.target.value})} className="h-12 rounded-xl" placeholder="URL or Upload" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'p-add', (url) => setProductForm({...productForm, image: url}));
                        }} />
                        <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all">
                          {isUploading === 'p-add' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        </div>
                      </label>
                    </div>
                  </div>
                  <Button onClick={publishProduct} className={`w-full md:w-auto px-12 h-14 font-black uppercase text-xs rounded-2xl shadow-xl hover:scale-[1.02] transition-all ${isEditing ? 'bg-emerald-600' : 'bg-primary'}`}>
                    {isEditing ? 'Sync Product Updates' : 'Deploy to Live Inventory'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products?.map(p => (
                <Card key={p.id} className="rounded-2xl overflow-hidden group border-border relative bg-card shadow-sm hover:shadow-md transition-all">
                  <div className="aspect-square relative bg-muted/20">
                    <img src={p.imageUrls?.[0]} className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="secondary" size="icon" onClick={() => startEditProduct(p)} className="rounded-lg h-8 w-8 bg-white/90 backdrop-blur-sm shadow-lg text-primary hover:bg-primary hover:text-white">
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => {
                        if (confirm("Permanently delete this product?")) deleteDocumentNonBlocking(doc(db, 'products', p.id));
                      }} className="rounded-lg h-8 w-8 shadow-lg">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    {p.isFlashSale && <Badge className="absolute top-2 left-2 bg-amber-500 text-white border-none font-black text-[7px] uppercase h-5">Offer</Badge>}
                  </div>
                  <div className="p-4">
                    <h5 className="font-black text-[10px] uppercase line-clamp-1">{p.name}</h5>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-primary font-black text-xs">৳ {p.price}</p>
                      {p.originalPrice > p.price && <p className="text-[9px] text-muted-foreground line-through font-bold">৳ {p.originalPrice}</p>}
                    </div>
                    <Badge variant="outline" className={`mt-2 text-[7px] h-5 font-black uppercase ${p.stockStatus === 'In Stock' ? 'border-emerald-200 text-emerald-600 bg-emerald-50' : 'border-red-200 text-red-600 bg-red-50'}`}>{p.stockStatus}</Badge>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-black uppercase tracking-tight">Recent Orders</h2>
              {stats.pendingOrders > 0 && (
                <Badge className="bg-red-500 text-white animate-pulse uppercase text-[10px] font-black h-7 px-4">
                  {stats.pendingOrders} New Orders Awaiting
                </Badge>
              )}
            </div>
            {orders?.map(order => (
              <Card key={order.id} className={cn("rounded-[2rem] border-border overflow-hidden shadow-sm transition-all", order.status === 'pending' && "border-red-500/30 bg-red-500/[0.02] shadow-red-500/5")}>
                <div className="p-6 md:p-8 bg-muted/5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Ref: #{order.id.slice(0,8).toUpperCase()}</p>
                      {order.userId && <Badge className="bg-primary/5 text-primary text-[7px] h-5 border-primary/10">Member Order</Badge>}
                      {order.status === 'pending' && <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>}
                    </div>
                    <h4 className="text-lg font-black uppercase tracking-tight">{order.customerInfo?.name}</h4>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase flex items-center gap-2 mt-1">
                      <MapPin className="w-3 h-3" /> {order.customerInfo?.address}, {order.customerInfo?.district} | {order.customerInfo?.phone}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {order.cartItems?.map((item: any, i: number) => (
                        <Badge key={i} variant="secondary" className="text-[8px] font-bold h-6 rounded-lg">{item.name} x{item.quantity}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right mr-4">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Total Bill</p>
                      <p className="text-lg font-black text-primary">৳ {order.total?.toLocaleString()}</p>
                    </div>
                    <Select value={order.status} onValueChange={(val) => updateDocumentNonBlocking(doc(db, 'orders', order.id), { status: val })}>
                      <SelectTrigger className="w-36 h-12 rounded-xl text-[9px] font-black uppercase bg-white shadow-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'design' && designForm && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
                <CardHeader className="p-8 bg-muted/10 border-b border-border">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><ImageIcon className="w-5 h-5 text-primary" /> Visual Identity</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Store Logo URL</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.logoUrl || ''} onChange={(e) => setDesignForm({...designForm, logoUrl: e.target.value})} className="h-12 rounded-xl" />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'logo', (url) => setDesignForm({...designForm, logoUrl: url}));
                          }} />
                          <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                            {isUploading === 'logo' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Logo Display Width (px)</Label>
                      <Input type="number" value={designForm.logoWidth || 180} onChange={(e) => setDesignForm({...designForm, logoWidth: parseInt(e.target.value)})} className="h-12 rounded-xl" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">App Icon (Square)</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.appIconUrl || ''} onChange={(e) => setDesignForm({...designForm, appIconUrl: e.target.value})} className="h-12 rounded-xl" />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'appicon', (url) => setDesignForm({...designForm, appIconUrl: url}));
                          }} />
                          <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                            {isUploading === 'appicon' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Site Favicon</Label>
                      <Input value={designForm.faviconUrl || ''} onChange={(e) => setDesignForm({...designForm, faviconUrl: e.target.value})} className="h-12 rounded-xl" placeholder="32x32 Icon URL" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Primary Brand Color (HEX)</Label>
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-xl border border-border shadow-inner shrink-0" style={{ backgroundColor: designForm.primaryColor }}></div>
                      <Input value={designForm.primaryColor || '#2563eb'} onChange={(e) => setDesignForm({...designForm, primaryColor: e.target.value})} className="h-12 rounded-xl font-mono uppercase" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
                <CardHeader className="p-8 bg-muted/10 border-b border-border">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><MapPin className="w-5 h-5 text-primary" /> Store Information</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Legal Store Name</Label>
                      <Input value={designForm.storeName || ''} onChange={(e) => setDesignForm({...designForm, storeName: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Support Phone</Label>
                      <Input value={designForm.phone || ''} onChange={(e) => setDesignForm({...designForm, phone: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Public Contact Email</Label>
                      <Input value={designForm.email || ''} onChange={(e) => setDesignForm({...designForm, email: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Default Delivery Charge</Label>
                      <Input type="number" value={designForm.deliveryCharge || 0} onChange={(e) => setDesignForm({...designForm, deliveryCharge: parseInt(e.target.value)})} className="h-12 rounded-xl" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Office Address</Label>
                    <Input value={designForm.address || ''} onChange={(e) => setDesignForm({...designForm, address: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Footer Description (SEO)</Label>
                    <Textarea value={designForm.footerDescription || ''} onChange={(e) => setDesignForm({...designForm, footerDescription: e.target.value})} className="rounded-2xl min-h-[100px]" />
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] border-border shadow-sm sticky top-24 overflow-hidden">
                <div className="p-8 space-y-6">
                  <div className="text-center">
                    <h3 className="font-black text-sm uppercase tracking-widest text-primary mb-2">Cloud Sync</h3>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed">Publishing will update your storefront globally.</p>
                  </div>
                  <Button onClick={saveSettings} className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
                    <Save className="w-4 h-4 mr-2" /> Sync Changes
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'banners' && (
          <div className="space-y-8">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><Layout className="w-5 h-5 text-primary" /> New Hero Banner</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Headline</Label><Input id="b-title" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Image</Label>
                    <div className="flex gap-2">
                      <Input id="b-img" className="h-12 rounded-xl" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'b-add', (url) => {
                            const input = document.getElementById('b-img') as HTMLInputElement;
                            if (input) input.value = url;
                          });
                        }} />
                        <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                          {isUploading === 'b-add' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
                <Button onClick={() => {
                  const title = (document.getElementById('b-title') as HTMLInputElement).value;
                  const img = (document.getElementById('b-img') as HTMLInputElement).value;
                  if (!title || !img) return;
                  const bid = crypto.randomUUID();
                  setDocumentNonBlocking(doc(db, 'banners', bid), { id: bid, title, imageUrl: img, subtitle: '', order: 0 }, { merge: true });
                  toast({ title: "Banner Added" });
                  (document.getElementById('b-title') as HTMLInputElement).value = '';
                  (document.getElementById('b-img') as HTMLInputElement).value = '';
                }} className="bg-primary font-black uppercase text-[10px] rounded-xl px-10 h-12">Publish Banner</Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {banners?.map(b => (
                <Card key={b.id} className="rounded-2xl overflow-hidden border-border group relative bg-card">
                  <img src={b.imageUrl} className="w-full h-40 object-cover" />
                  <div className="p-4 flex justify-between items-center">
                    <h5 className="font-black text-[10px] uppercase truncate flex-1 mr-4">{b.title}</h5>
                    <Button variant="destructive" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))} className="h-8 w-8 rounded-lg shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'popup' && popupConfig && (
          <div className="max-w-2xl mx-auto">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden bg-card">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><Megaphone className="w-5 h-5 text-primary" /> Entry Popup Ad</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl">
                  <Label className="font-black text-[10px] uppercase tracking-widest">Popup Active</Label>
                  <Switch checked={popupConfig.isActive} onCheckedChange={(val) => updateDocumentNonBlocking(doc(db, 'settings', 'popup'), { isActive: val })} />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Popup Image</Label>
                  <div className="flex gap-2">
                    <Input value={popupConfig.imageUrl || ''} onChange={(e) => updateDocumentNonBlocking(doc(db, 'settings', 'popup'), { imageUrl: e.target.value })} className="h-12 rounded-xl" />
                    <label className="shrink-0 cursor-pointer">
                      <input type="file" className="hidden" onChange={(e) => {
                        if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'popup-img', (url) => updateDocumentNonBlocking(doc(db, 'settings', 'popup'), { imageUrl: url }));
                      }} />
                      <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        {isUploading === 'popup-img' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                      </div>
                    </label>
                  </div>
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Redirect Link (Optional)</Label>
                  <Input value={popupConfig.link || ''} onChange={(e) => updateDocumentNonBlocking(doc(db, 'settings', 'popup'), { link: e.target.value })} className="h-12 rounded-xl" placeholder="/products/..." />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Auto-Close Delay (Seconds)</Label>
                  <Input type="number" value={popupConfig.displayTime || 0} onChange={(e) => updateDocumentNonBlocking(doc(db, 'settings', 'popup'), { displayTime: parseInt(e.target.value) })} className="h-12 rounded-xl" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'landing' && (
          <div className="space-y-8">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden bg-card">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase">Campaign Landing Page</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black">Title</Label><Input id="l-title" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black">Slug (URL Name)</Label><Input id="l-slug" className="h-12 rounded-xl" placeholder="mega-sale" /></div>
                </div>
                <Button onClick={() => {
                  const title = (document.getElementById('l-title') as HTMLInputElement).value;
                  const slug = (document.getElementById('l-slug') as HTMLInputElement).value;
                  if (!title || !slug) return;
                  const lid = crypto.randomUUID();
                  setDocumentNonBlocking(doc(db, 'landing-pages', lid), { 
                    id: lid, title, slug, isActive: true, createdAt: new Date().toISOString() 
                  }, { merge: true });
                  toast({ title: "Landing Page Created" });
                  (document.getElementById('l-title') as HTMLInputElement).value = '';
                  (document.getElementById('l-slug') as HTMLInputElement).value = '';
                }} className="bg-primary font-black uppercase text-[10px] rounded-xl px-10 h-12">Generate Page</Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {landingPages?.map(lp => (
                <Card key={lp.id} className="p-6 flex items-center justify-between border-border rounded-2xl bg-card">
                  <div>
                    <h5 className="font-black text-sm uppercase">{lp.title}</h5>
                    <p className="text-[10px] text-muted-foreground font-bold">URL: /p/{lp.slug}</p>
                  </div>
                  <Button variant="destructive" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'landing-pages', lp.id))} className="h-8 w-8"><Trash2 className="w-3.5 h-3.5" /></Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'brands' && (
          <div className="space-y-8">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden bg-card">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase">Add Brand Logo</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Brand Name</Label><Input id="brand-name" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Logo URL</Label>
                    <div className="flex gap-2">
                      <Input id="brand-img" className="h-12 rounded-xl" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'br-add', (url) => {
                            const input = document.getElementById('brand-img') as HTMLInputElement;
                            if (input) input.value = url;
                          });
                        }} />
                        <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                          {isUploading === 'br-add' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
                <Button onClick={() => {
                  const name = (document.getElementById('brand-name') as HTMLInputElement).value;
                  const logoUrl = (document.getElementById('brand-img') as HTMLInputElement).value;
                  if (!name || !logoUrl) return;
                  const bid = crypto.randomUUID();
                  setDocumentNonBlocking(doc(db, 'brands', bid), { id: bid, name, logoUrl, order: 0 }, { merge: true });
                  toast({ title: "Brand Added" });
                  (document.getElementById('brand-name') as HTMLInputElement).value = '';
                  (document.getElementById('brand-img') as HTMLInputElement).value = '';
                }} className="bg-primary font-black uppercase text-[10px] rounded-xl px-10 h-12">Add to Carousel</Button>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-4">
              {brands?.map(b => (
                <Card key={b.id} className="p-4 border-border rounded-xl flex items-center gap-4 bg-muted/10 group">
                  <img src={b.logoUrl} className="h-8 w-auto grayscale group-hover:grayscale-0 transition-all" />
                  <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'brands', b.id))} className="h-6 w-6 text-red-500 hover:bg-red-50"><Trash2 className="w-3 h-3" /></Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-8">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden bg-card">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase">Payment Icon</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Method Name</Label><Input id="pay-name" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Logo URL</Label>
                    <div className="flex gap-2">
                      <Input id="pay-img" className="h-12 rounded-xl" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'pay-add', (url) => {
                            const input = document.getElementById('pay-img') as HTMLInputElement;
                            if (input) input.value = url;
                          });
                        }} />
                        <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                          {isUploading === 'pay-add' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
                <Button onClick={() => {
                  const name = (document.getElementById('pay-name') as HTMLInputElement).value;
                  const logoUrl = (document.getElementById('pay-img') as HTMLInputElement).value;
                  if (!name || !logoUrl) return;
                  const pid = crypto.randomUUID();
                  setDocumentNonBlocking(doc(db, 'payment-methods', pid), { id: pid, name, logoUrl, bgColor: '#ffffff', order: 0 }, { merge: true });
                  toast({ title: "Payment Icon Added" });
                  (document.getElementById('pay-name') as HTMLInputElement).value = '';
                  (document.getElementById('pay-img') as HTMLInputElement).value = '';
                }} className="bg-primary font-black uppercase text-[10px] rounded-xl px-10 h-12">Publish Icon</Button>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-4">
              {paymentMethods?.map(pm => (
                <Card key={pm.id} className="p-4 border-border rounded-xl flex items-center gap-4 bg-card">
                  <img src={pm.logoUrl} className="h-6 w-auto" />
                  <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'payment-methods', pm.id))} className="h-6 w-6"><Trash2 className="w-3 h-3" /></Button>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
