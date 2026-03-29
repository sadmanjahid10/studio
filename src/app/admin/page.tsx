
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  MapPin, 
  Send, 
  Zap,
  Users,
  TrendingUp,
  Calendar,
  UploadCloud,
  BarChart3,
  Search,
  Copy,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Bell,
  Award,
  Link as LinkIcon,
  Layout,
  Smartphone,
  Lock,
  Mail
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
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { 
  useFirestore, 
  useCollection, 
  useDoc,
  useMemoFirebase,
  useUser,
  useAuth,
  setDocumentNonBlocking,
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { createSteadfastOrder } from '@/app/actions/courier';
import { verifyPinAction, authorizeAdminEmailAction, clearAdminSessionAction } from '@/app/actions/auth';
import LoadingSpinner from '@/components/LoadingSpinner';

const ADMIN_EMAIL = 'dhakawindows@gmail.com';

type UserRole = 'admin' | 'moderator';

interface LoggedUser {
  role: UserRole;
  name?: string;
  permissions: string[];
}

const ALL_MODULES = [
  { id: 'analytics', name: 'Stats & Traffic', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'inventory', name: 'Product Inventory', icon: <Package className="w-4 h-4" /> },
  { id: 'orders', name: 'Order Fulfillment', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'landing', name: 'Campaign Pages', icon: <Layout className="w-4 h-4" /> },
  { id: 'branding', name: 'Store Branding', icon: <SettingsIcon className="w-4 h-4" />, adminOnly: true },
  { id: 'moderators', name: 'Team Management', icon: <Users className="w-4 h-4" />, adminOnly: true },
];

export default function AdminPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loggedUser, setLoggedUser] = useState<LoggedUser | null>(null);
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');
  const [isCourierLoading, setIsCourierLoading] = useState<string | null>(null);
  
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();

  // Auto-authorize ONLY if logged in with the specific admin email
  useEffect(() => {
    if (user?.email === ADMIN_EMAIL) {
      authorizeAdminEmailAction(user.email).then((res) => {
        if (res.success) {
          setIsAuthorized(true);
          setLoggedUser({ 
            role: 'admin', 
            permissions: ALL_MODULES.map(m => m.id) 
          });
          setActiveTab('analytics');
        }
      });
    }
  }, [user]);

  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners } = useCollection(bannersRef);

  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(categoriesRef);

  const subCategoriesRef = useMemoFirebase(() => collection(db, 'subcategories'), [db]);
  const { data: subCategories } = useCollection(subCategoriesRef);

  const landingPagesRef = useMemoFirebase(() => collection(db, 'landing-pages'), [db]);
  const { data: landingPages } = useCollection(landingPagesRef);

  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders } = useCollection(ordersRef);

  const moderatorsRef = useMemoFirebase(() => collection(db, 'moderators'), [db]);
  const { data: moderators } = useCollection(moderatorsRef);

  const paymentsRef = useMemoFirebase(() => collection(db, 'payment-methods'), [db]);
  const { data: paymentMethods } = useCollection(paymentsRef);

  const brandsRef = useMemoFirebase(() => collection(db, 'brands'), [db]);
  const { data: brands } = useCollection(brandsRef);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const popupSettingsRef = useMemoFirebase(() => doc(db, 'settings', 'popup'), [db]);
  const { data: popupSettings } = useDoc(popupSettingsRef);

  const [todayStr, setTodayStr] = useState('');
  const [thisMonthStr, setThisMonthStr] = useState('');
  useEffect(() => {
    const now = new Date();
    const d = now.toISOString().split('T')[0];
    setTodayStr(d);
    setThisMonthStr(d.substring(0, 7));
  }, []);

  const dailyStatsRef = useMemoFirebase(() => todayStr ? doc(db, 'stats', 'visitors', 'daily', todayStr) : null, [db, todayStr]);
  const { data: dailyStats } = useDoc(dailyStatsRef);
  const monthlyStatsRef = useMemoFirebase(() => thisMonthStr ? doc(db, 'stats', 'visitors', 'monthly', thisMonthStr) : null, [db, thisMonthStr]);
  const { data: monthlyStats } = useDoc(monthlyStatsRef);

  const compressImage = async (file: File, targetWidth = 800): Promise<string> => {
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
          if (width > height) {
            if (width > targetWidth) {
              height *= targetWidth / width;
              width = targetWidth;
            }
          } else {
            if (height > targetWidth) {
              width *= targetWidth / height;
              height = targetWidth;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          resolve(dataUrl);
        };
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const removeBackground = async (dataUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = dataUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(dataUrl);
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          if (r > 245 && g > 245 && b > 245) {
            data[i + 3] = 0;
          }
        }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
    });
  };

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    subCategory: '',
    price: '',
    originalPrice: '',
    imageUrls: ['', '', '', ''],
    description: '',
    inStock: true,
    applyDeliveryCharge: true,
    isFlashSale: false,
    discountPercentage: ''
  });

  const [landingFormData, setLandingFormData] = useState({
    title: '',
    slug: '',
    description: '',
    bannerUrl: '',
    category: '',
    isActive: true
  });
  const [editingLandingId, setEditingLandingId] = useState<string | null>(null);

  const [categoryName, setCategoryName] = useState('');
  const [subCategoryName, setSubCategoryName] = useState('');
  const [selectedCategoryIdForSub, setSelectedCategoryIdForSub] = useState('');
  
  const [bannerFormData, setBannerFormData] = useState({ title: '', subtitle: '', imageUrl: '' });
  const [paymentFormData, setPaymentFormData] = useState({ name: '', logoUrl: '', bgColor: '#ffffff' });
  const [brandFormData, setBrandFormData] = useState({ name: '', logoUrl: '' });
  
  // Moderator Management
  const [moderatorFormData, setModeratorFormData] = useState({ 
    name: '', 
    pin: '',
    permissions: ['inventory', 'orders'] as string[]
  });

  const [siteSettings, setSiteSettings] = useState({
    logoUrl: '',
    appIconUrl: '',
    faviconUrl: '',
    logoWidth: 180,
    storeName: 'Dhaka Windows',
    footerDescription: '',
    facebookUrl: '',
    phone: '',
    email: '',
    address: '',
    deliveryCharge: 120
  });

  const [popupData, setPopupData] = useState({
    imageUrl: '',
    isActive: false,
    link: '',
    displayTime: 5
  });

  useEffect(() => {
    if (settings) {
      setSiteSettings({
        logoUrl: settings.logoUrl || '',
        appIconUrl: settings.appIconUrl || '',
        faviconUrl: settings.faviconUrl || '',
        logoWidth: settings.logoWidth || 180,
        storeName: settings.storeName || 'Dhaka Windows',
        footerDescription: settings.footerDescription || '',
        facebookUrl: settings.facebookUrl || '',
        phone: settings.phone || '',
        email: settings.email || '',
        address: settings.address || '',
        deliveryCharge: settings.deliveryCharge || 120
      });
    }
  }, [settings]);

  useEffect(() => {
    if (popupSettings) {
      setPopupData({
        imageUrl: popupSettings.imageUrl || '',
        isActive: popupSettings.isActive ?? false,
        link: popupSettings.link || '',
        displayTime: popupSettings.displayTime || 5
      });
    }
  }, [popupSettings]);

  /**
   * Handles PIN login securely via Server Action
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || pin.length < 4) return;

    setIsVerifying(true);
    try {
      const result = await verifyPinAction(pin);
      if (result.success) {
        setIsAuthorized(true);
        setLoggedUser({ 
          role: result.role as UserRole, 
          name: result.name,
          permissions: result.permissions 
        });
        setActiveTab(result.permissions[0] || 'analytics');
        toast({ title: "Authorized", description: "Secure Session Established." });
      } else {
        toast({ variant: "destructive", title: "Denied", description: result.message });
        setPin('');
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Verification system failure." });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: string, index?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      toast({ title: "Optimizing...", description: "Processing high-quality visuals." });
      let compressed = await compressImage(file, target === 'popup' || target === 'landing' ? 1200 : 800);
      
      if (target === 'logo' || target === 'favicon' || target === 'appIcon') {
        toast({ title: "Refining...", description: "Removing background for transparency." });
        compressed = await removeBackground(compressed);
      }

      if (target === 'product' && typeof index === 'number') {
        const newUrls = [...formData.imageUrls];
        newUrls[index] = compressed;
        setFormData({ ...formData, imageUrls: newUrls });
      } else if (target === 'banner') {
        setBannerFormData({ ...bannerFormData, imageUrl: compressed });
      } else if (target === 'landing') {
        setLandingFormData({ ...landingFormData, bannerUrl: compressed });
      } else if (target === 'payment') {
        setPaymentFormData({ ...paymentFormData, logoUrl: compressed });
      } else if (target === 'brand') {
        setBrandFormData({ ...brandFormData, logoUrl: compressed });
      } else if (target === 'logo') {
        setSiteSettings({ ...siteSettings, logoUrl: compressed });
      } else if (target === 'appIcon') {
        setSiteSettings({ ...siteSettings, appIconUrl: compressed });
      } else if (target === 'favicon') {
        setSiteSettings({ ...siteSettings, faviconUrl: compressed });
      } else if (target === 'popup') {
        setPopupData({ ...popupData, imageUrl: compressed });
      }
      toast({ title: "Success", description: "Visual assets optimized." });
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to process image." });
    }
  };

  const handleSaveProduct = () => {
    if (!formData.name || !formData.price || !formData.category) {
      toast({ variant: "destructive", title: "Missing Information", description: "Title, Price, and Category are required." });
      return;
    }
    const productData = {
      name: formData.name,
      category: formData.category,
      subCategory: formData.subCategory,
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
      toast({ title: "Inventory Updated" });
    } else {
      const newId = crypto.randomUUID();
      setDocumentNonBlocking(doc(db, 'products', newId), { ...productData, id: newId }, { merge: true });
      toast({ title: "Inventory Created" });
    }
    setEditingId(null);
    setFormData({ name: '', category: '', subCategory: '', price: '', originalPrice: '', imageUrls: ['', '', '', ''], description: '', inStock: true, applyDeliveryCharge: true, isFlashSale: false, discountPercentage: '' });
  };

  const handleSaveLandingPage = () => {
    if (!landingFormData.title || !landingFormData.slug) {
      toast({ variant: "destructive", title: "Missing Information", description: "Title and Slug are required." });
      return;
    }
    const pageData = {
      ...landingFormData,
      createdAt: new Date().toISOString()
    };
    if (editingLandingId) {
      updateDocumentNonBlocking(doc(db, 'landing-pages', editingLandingId), pageData);
      toast({ title: "Landing Page Updated" });
    } else {
      const newId = crypto.randomUUID();
      setDocumentNonBlocking(doc(db, 'landing-pages', newId), { ...pageData, id: newId }, { merge: true });
      toast({ title: "Landing Page Created" });
    }
    setEditingLandingId(null);
    setLandingFormData({ title: '', slug: '', description: '', bannerUrl: '', category: '', isActive: true });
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
        toast({ title: "Courier Notified", description: "Order sent to Steadfast." });
        updateDocumentNonBlocking(doc(db, 'orders', order.id), { status: 'processing' });
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setIsCourierLoading(null);
    }
  };

  const filteredOrders = orders ? orders.filter(o => 
    (orderStatusFilter === 'all' || o.status === orderStatusFilter) &&
    (o.customerInfo.name.toLowerCase().includes(orderSearchTerm.toLowerCase()) || o.customerInfo.phone.includes(orderSearchTerm))
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  const activeSubCategories = subCategories?.filter(s => s.categoryId === categories?.find(c => c.name === formData.category)?.id) || [];

  const allowedModules = ALL_MODULES.filter(mod => {
    if (loggedUser?.role === 'admin') return true;
    return loggedUser?.permissions.includes(mod.id);
  });

  const handleLogout = async () => {
    await clearAdminSessionAction(); // Clear server session
    if (user) {
      await signOut(auth); // Sign out from Firebase if needed
    }
    setIsAuthorized(false);
    setLoggedUser(null);
    router.push('/');
  };

  if (!isAuthorized) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-6">
        <Card className="w-full max-w-md rounded-[2.5rem] shadow-2xl border-none">
          <CardHeader className="text-center pt-10">
            <div className="mx-auto w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mb-6">
              <Shield className="w-10 h-10" />
            </div>
            <CardTitle className="text-3xl font-black uppercase tracking-tighter">Admin Access</CardTitle>
            <CardDescription className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground mt-2">Enter your 4-digit security PIN</CardDescription>
          </CardHeader>
          <CardContent className="p-10 space-y-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <input 
                type="password" 
                maxLength={4} 
                className="w-full text-center text-4xl font-black tracking-[1em] h-20 rounded-2xl bg-muted/50 border-none outline-none focus:ring-2 focus:ring-primary/20" 
                value={pin} 
                onChange={(e) => setPin(e.target.value)} 
                disabled={isVerifying}
                autoFocus 
              />
              <Button type="submit" disabled={isVerifying || pin.length < 4} className="w-full h-16 font-black rounded-2xl uppercase tracking-widest text-sm shadow-xl shadow-primary/20">
                {isVerifying ? <Loader2 className="animate-spin" /> : "Verify Access"}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><Separator className="w-full" /></div>
              <div className="relative flex justify-center text-[8px] uppercase font-black">
                <span className="bg-card px-4 text-muted-foreground tracking-[0.4em]">Main Authority</span>
              </div>
            </div>

            <Button 
              onClick={() => router.push('/login')}
              variant="outline" 
              className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[9px] border-primary/20 hover:bg-primary/5 text-primary flex items-center justify-center gap-3"
            >
              <Mail className="w-4 h-4" /> Owner Email Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-card p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">{siteSettings.storeName} Dashboard</h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-primary/5 text-[8px] font-black uppercase border-primary/20 text-primary">
                {loggedUser?.role === 'admin' ? 'Super Admin' : `Moderator: ${loggedUser?.name}`}
              </Badge>
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Management & Orchestration</p>
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest rounded-xl">
          <LogOut className="mr-2 w-4 h-4" /> Sign Out
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex justify-center mb-10">
          <div className="w-full max-w-sm">
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger className="h-16 rounded-[1.5rem] bg-card border-border font-black uppercase text-[11px] tracking-widest px-8 shadow-md hover:border-primary/30 transition-all focus:ring-2 focus:ring-primary/10">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    {ALL_MODULES.find(m => m.id === activeTab)?.icon}
                  </div>
                  <SelectValue placeholder="Select Module" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border p-2">
                {allowedModules.map(mod => (
                  <SelectItem key={mod.id} value={mod.id} className="rounded-xl font-bold uppercase text-[10px] tracking-widest py-4 cursor-pointer focus:bg-primary/5 focus:text-primary">
                    <div className="flex items-center gap-3">
                      {mod.icon} {mod.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loggedUser?.permissions.includes('analytics') && (
          <TabsContent value="analytics" className="animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="rounded-[2.5rem] border-none bg-blue-500/5 p-8 border border-blue-500/10 hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center shadow-lg"><TrendingUp /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-blue-600">Today's Traffic</h3>
                </div>
                <p className="text-4xl font-black text-blue-900 tracking-tighter">{(dailyStats?.count || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-blue-500 uppercase mt-2">Active Sessions Today</p>
              </Card>

              <Card className="rounded-[2.5rem] border-none bg-emerald-500/5 p-8 border border-emerald-500/10 hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg"><Calendar /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-emerald-600">This Month</h3>
                </div>
                <p className="text-4xl font-black text-emerald-900 tracking-tighter">{(monthlyStats?.count || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-emerald-500 uppercase mt-2">Monthly Visitor Peak</p>
              </Card>

              <Card className="rounded-[2.5rem] border-none bg-purple-500/5 p-8 border border-purple-500/10 hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500 text-white flex items-center justify-center shadow-lg"><ShoppingBag /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-purple-600">Orders</h3>
                </div>
                <p className="text-4xl font-black text-purple-900 tracking-tighter">{(orders?.length || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-purple-500 uppercase mt-2">Total Sales Volume</p>
              </Card>

              <Card className="rounded-[2.5rem] border-none bg-amber-500/5 p-8 border border-amber-500/10 hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-lg"><Zap /></div>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-amber-600">Inventory</h3>
                </div>
                <p className="text-4xl font-black text-amber-900 tracking-tighter">{(products?.length || 0).toLocaleString()}</p>
                <p className="text-[9px] font-bold text-amber-500 uppercase mt-2">Active Product SKU</p>
              </Card>
            </div>
          </TabsContent>
        )}

        {loggedUser?.permissions.includes('inventory') && (
          <TabsContent value="inventory" className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in duration-500">
            <div className="lg:col-span-5 space-y-6">
              <Card className="rounded-[2.5rem] shadow-sm overflow-hidden border-border sticky top-28">
                <CardHeader className="bg-muted/30 border-b p-8">
                  <CardTitle className="text-xl font-black uppercase tracking-tight">{editingId ? 'Edit Product' : 'Add New Record'}</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Hardware specifications and details</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Product Title</Label>
                    <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="h-12 rounded-xl" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Main Category</Label>
                      <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val, subCategory: ''})}>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Sub Category</Label>
                      <Select value={formData.subCategory} onValueChange={(val) => setFormData({...formData, subCategory: val})} disabled={!formData.category}>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {activeSubCategories.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Sale Price</Label>
                      <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="h-12 rounded-xl font-black text-primary" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Old Price (Regular)</Label>
                      <Input type="number" value={formData.originalPrice} onChange={(e) => setFormData({...formData, originalPrice: e.target.value})} className="h-12 rounded-xl font-bold text-muted-foreground/60 line-through" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Hardware Visuals (Max 4)</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {formData.imageUrls.map((url, i) => (
                        <div key={i} className="relative aspect-square rounded-2xl border-2 border-dashed border-muted-foreground/20 hover:border-primary/50 transition-all bg-muted/5 group overflow-hidden">
                          {url ? (
                            <>
                              <img src={url} className="w-full h-full object-cover" />
                              <button onClick={() => {
                                const newUrls = [...formData.imageUrls];
                                newUrls[i] = '';
                                setFormData({...formData, imageUrls: newUrls});
                              }} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <label className="flex flex-col items-center justify-center h-full w-full cursor-pointer hover:bg-primary/5 transition-colors">
                              <UploadCloud className="w-6 h-6 text-muted-foreground/40 mb-2" />
                              <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">Upload {i+1}</span>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'product', i)} />
                            </label>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Specifications</Label>
                    <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="min-h-[100px] rounded-xl" />
                  </div>

                  <div className="flex gap-6">
                    <div className="flex items-center space-x-2">
                      <Switch checked={formData.inStock} onCheckedChange={(val) => setFormData({...formData, inStock: val})} />
                      <Label className="text-[10px] font-black uppercase">In Stock</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch checked={formData.applyDeliveryCharge} onCheckedChange={(val) => setFormData({...formData, applyDeliveryCharge: val})} />
                      <Label className="text-[10px] font-black uppercase">Charge Delivery</Label>
                    </div>
                  </div>

                  <div className="p-6 bg-amber-500/5 rounded-2xl border border-amber-500/10 space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch checked={formData.isFlashSale} onCheckedChange={(val) => setFormData({...formData, isFlashSale: val})} />
                      <Label className="text-[10px] font-black uppercase text-amber-600">Flash Sale Deal</Label>
                    </div>
                    {formData.isFlashSale && (
                      <Input placeholder="Discount %" type="number" value={formData.discountPercentage} onChange={(e) => setFormData({...formData, discountPercentage: e.target.value})} className="h-10 rounded-xl" />
                    )}
                  </div>

                  <Button onClick={handleSaveProduct} className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl shadow-xl tracking-widest text-xs">
                    {editingId ? 'Update Inventory' : 'Commit to Database'}
                  </Button>
                  {editingId && (
                    <Button variant="ghost" onClick={() => {
                      setEditingId(null);
                      setFormData({ name: '', category: '', subCategory: '', price: '', originalPrice: '', imageUrls: ['', '', '', ''], description: '', inStock: true, applyDeliveryCharge: true, isFlashSale: false, discountPercentage: '' });
                    }} className="w-full">Cancel Editing</Button>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-black uppercase tracking-tight">Active Inventory</h3>
                  <Badge variant="outline" className="px-4 py-1 rounded-full">{products?.length || 0} Records</Badge>
                </div>
                <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2 no-scrollbar">
                  {products?.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-4 bg-muted/10 rounded-2xl border border-transparent hover:border-primary/20 transition-all group">
                      <div className="flex items-center gap-4">
                        {p.imageUrls?.[0] ? <img src={p.imageUrls[0]} className="w-14 h-14 rounded-xl object-cover" /> : <div className="w-14 h-14 bg-muted rounded-xl flex items-center justify-center"><ImageIcon className="w-6 h-6 text-muted-foreground/30"/></div>}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm uppercase tracking-tight">{p.name}</span>
                            {p.isFlashSale && <Badge className="bg-amber-500 text-white text-[8px] h-4 uppercase px-1">Flash</Badge>}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-[10px] font-black text-primary uppercase tracking-widest">{p.category} {p.subCategory && `> ${p.subCategory}`}</p>
                            <p className="text-xs font-black text-primary">৳ {p.price.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => {
                          setEditingId(p.id);
                          setFormData({
                            name: p.name,
                            category: p.category,
                            subCategory: p.subCategory || '',
                            price: String(p.price),
                            originalPrice: p.originalPrice ? String(p.originalPrice) : '',
                            imageUrls: [...(p.imageUrls || []), '', '', ''].slice(0,4),
                            description: p.description || '',
                            inStock: p.stockStatus === 'In Stock',
                            applyDeliveryCharge: p.applyDeliveryCharge ?? true,
                            isFlashSale: p.isFlashSale ?? false,
                            discountPercentage: p.discountPercentage ? String(p.discountPercentage) : ''
                          });
                          window.scrollTo({ top: 150, behavior: 'smooth' });
                        }} className="hover:bg-primary/10 hover:text-primary rounded-xl transition-all">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => { if(confirm('Erase this record?')) deleteDocumentNonBlocking(doc(db, 'products', p.id)) }} className="hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-all">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {loggedUser?.role === 'admin' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="rounded-[2rem] p-8 space-y-6 shadow-sm">
                    <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Category Manager</h4>
                    <div className="flex gap-2">
                      <Input placeholder="Category Name" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} className="h-12 rounded-xl" />
                      <Button onClick={() => {
                        if(!categoryName) return;
                        const id = crypto.randomUUID();
                        setDocumentNonBlocking(doc(db, 'categories', id), { id, name: categoryName }, { merge: true });
                        setCategoryName('');
                      }} className="h-12 w-12 rounded-xl"><Plus /></Button>
                    </div>
                    <div className="space-y-4">
                      {categories?.map(c => (
                        <div key={c.id} className="p-4 bg-muted/5 rounded-2xl border border-border">
                          <div className="flex justify-between items-center mb-4">
                            <span className="font-black text-[10px] uppercase tracking-widest">{c.name}</span>
                            <button onClick={() => { if(confirm('Erase category?')) deleteDocumentNonBlocking(doc(db, 'categories', c.id)) }} className="text-muted-foreground hover:text-red-500"><X className="w-3 h-3"/></button>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex gap-2">
                              <Input placeholder="Add Sub-category" className="h-9 text-[10px] rounded-lg" value={selectedCategoryIdForSub === c.id ? subCategoryName : ''} onChange={(e) => {
                                setSelectedCategoryIdForSub(c.id);
                                setSubCategoryName(e.target.value);
                              }} />
                              <Button size="sm" className="h-9 px-3 rounded-lg" onClick={() => {
                                if(!subCategoryName || selectedCategoryIdForSub !== c.id) return;
                                const id = crypto.randomUUID();
                                setDocumentNonBlocking(doc(db, 'subcategories', id), { id, name: subCategoryName, categoryId: c.id }, { merge: true });
                                setSubCategoryName('');
                              }}><Plus className="w-3 h-3"/></Button>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {subCategories?.filter(s => s.categoryId === c.id).map(s => (
                                <Badge key={s.id} variant="secondary" className="px-2 py-0.5 rounded-lg flex items-center gap-1.5 text-[9px] font-bold">
                                  {s.name}
                                  <button onClick={() => { if(confirm('Erase sub-category?')) deleteDocumentNonBlocking(doc(db, 'subcategories', s.id)) }} className="hover:text-red-500"><X className="w-2.5 h-2.5"/></button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="rounded-[2rem] p-8 space-y-6 shadow-sm">
                    <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Hero Banners</h4>
                    <div className="space-y-3">
                      <Input placeholder="Banner Title" value={bannerFormData.title} onChange={(e) => setBannerFormData({...bannerFormData, title: e.target.value})} className="h-10 rounded-xl text-xs" />
                      <label className="flex h-12 border-2 border-dashed rounded-xl items-center justify-center cursor-pointer hover:bg-muted/50 transition-all text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        {bannerFormData.imageUrl ? 'Photo Loaded' : 'Upload Graphic'}
                        <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'banner')} />
                      </label>
                      <Button onClick={() => {
                        if(!bannerFormData.imageUrl || !bannerFormData.title) return;
                        const id = crypto.randomUUID();
                        setDocumentNonBlocking(doc(db, 'banners', id), { id, ...bannerFormData }, { merge: true });
                        setBannerFormData({ title: '', subtitle: '', imageUrl: '' });
                      }} className="w-full h-11 rounded-xl text-xs font-black uppercase">Add Banner</Button>
                    </div>
                    <div className="space-y-2">
                      {banners?.map(b => (
                        <div key={b.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-xl border border-transparent hover:border-border transition-all">
                          <span className="text-[10px] font-black uppercase truncate max-w-[120px]">{b.title}</span>
                          <button onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))} className="text-muted-foreground hover:text-red-500 transition-all"><Trash2 className="w-3.5 h-3.5"/></button>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}
            </div>
          </TabsContent>
        )}

        {loggedUser?.permissions.includes('orders') && (
          <TabsContent value="orders" className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-card p-6 rounded-[2rem] border border-border shadow-sm">
              <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                Fulfillment <Badge className="bg-primary/10 text-primary border-none">{filteredOrders.length}</Badge>
              </h3>
              <div className="flex gap-3 w-full md:auto">
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Find order..." className="h-11 pl-12 rounded-xl" value={orderSearchTerm} onChange={(e) => setOrderSearchTerm(e.target.value)} />
                </div>
                <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
                  <SelectTrigger className="w-40 h-11 rounded-xl">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All States</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {filteredOrders.map(order => (
                <Card key={order.id} className="rounded-[2.5rem] overflow-hidden border-border group hover:border-primary/20 transition-all">
                  <div className="p-8 border-b border-border flex flex-col md:flex-row justify-between items-center gap-6 bg-muted/5">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                        <ShoppingBag className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black uppercase tracking-tighter">ORDER #{order.id.slice(0, 8).toUpperCase()}</h3>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{new Date(order.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      <Button variant="outline" onClick={() => {
                        const text = `Customer: ${order.customerInfo.name}\nPhone: ${order.customerInfo.phone}\nAddress: ${order.customerInfo.address}\nTotal: ৳${order.total}`;
                        navigator.clipboard.writeText(text);
                        toast({ title: "Copied to clipboard" });
                      }} className="h-11 rounded-xl font-black uppercase text-[10px] tracking-widest px-6"><Copy className="w-3.5 h-3.5 mr-2" /> Details</Button>
                      <Button disabled={isCourierLoading === order.id} onClick={() => sendToSteadfast(order)} className="h-11 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-black uppercase text-[10px] tracking-widest px-6">
                        {isCourierLoading === order.id ? <Loader2 className="animate-spin" /> : <Send className="w-3.5 h-3.5 mr-2" />} Steadfast
                      </Button>
                      <Select defaultValue={order.status} onValueChange={(val) => updateDocumentNonBlocking(doc(db, 'orders', order.id), { status: val })}>
                        <SelectTrigger className="w-40 h-11 rounded-xl font-black uppercase text-[10px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <CardContent className="p-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-muted rounded-2xl"><MapPin className="w-5 h-5 text-primary" /></div>
                        <div>
                          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Shipping Logistics</p>
                          <p className="font-black text-lg">{order.customerInfo.name}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">{order.customerInfo.address}</p>
                          <p className="text-primary font-black mt-2 text-lg">{order.customerInfo.phone}</p>
                        </div>
                      </div>
                      {order.customerInfo.note && (
                        <div className="p-6 bg-amber-500/5 rounded-[1.5rem] border border-amber-500/10 italic text-sm text-amber-700">
                          "{order.customerInfo.note}"
                        </div>
                      )}
                    </div>
                    <div className="bg-muted/10 p-8 rounded-[2rem] border border-border/50">
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-6 flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> Manifest Details</p>
                      <div className="space-y-4">
                        {order.cartItems.map((item: any, i: number) => (
                          <div key={i} className="flex justify-between items-center text-sm">
                            <span className="font-bold text-muted-foreground">{item.name} <span className="text-primary ml-1">x{item.quantity}</span></span>
                            <span className="font-black">৳{(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                        <Separator className="bg-border" />
                        <div className="flex justify-between items-center pt-2">
                          <span className="text-lg font-black uppercase tracking-tight">Total Payable</span>
                          <span className="text-3xl font-black text-primary tracking-tighter">৳{order.total.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        )}

        {loggedUser?.permissions.includes('landing') && (
          <TabsContent value="landing" className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in duration-500">
            <div className="lg:col-span-5 space-y-6">
              <Card className="rounded-[2.5rem] shadow-sm overflow-hidden border-border sticky top-28">
                <CardHeader className="bg-muted/30 border-b p-8">
                  <CardTitle className="text-xl font-black uppercase tracking-tight">{editingLandingId ? 'Edit Page' : 'Create Landing Page'}</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Custom campaign or category page</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Page Title</Label>
                    <Input value={landingFormData.title} onChange={(e) => setLandingFormData({...landingFormData, title: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">URL Slug (e.g., summer-sale)</Label>
                    <Input value={landingFormData.slug} onChange={(e) => setLandingFormData({...landingFormData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Display Category</Label>
                    <Select value={landingFormData.category} onValueChange={(val) => setLandingFormData({...landingFormData, category: val})}>
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Products</SelectItem>
                        {categories?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Page Hero Banner</Label>
                    <div className="relative aspect-video rounded-2xl border-2 border-dashed border-muted-foreground/20 hover:border-primary/50 transition-all bg-muted/5 group overflow-hidden">
                      {landingFormData.bannerUrl ? (
                        <>
                          <img src={landingFormData.bannerUrl} className="w-full h-full object-cover" />
                          <button onClick={() => setLandingFormData({...landingFormData, bannerUrl: ''})} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-full w-full cursor-pointer hover:bg-primary/5 transition-colors">
                          <UploadCloud className="w-8 h-8 text-muted-foreground/40 mb-2" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Upload Campaign Banner</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'landing')} />
                        </label>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Short Description</Label>
                    <Textarea value={landingFormData.description} onChange={(e) => setLandingFormData({...landingFormData, description: e.target.value})} className="min-h-[100px] rounded-xl" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch checked={landingFormData.isActive} onCheckedChange={(val) => setLandingFormData({...landingFormData, isActive: val})} />
                    <Label className="text-[10px] font-black uppercase">Publish Page</Label>
                  </div>
                  <Button onClick={handleSaveLandingPage} className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl shadow-xl tracking-widest text-xs">
                    {editingLandingId ? 'Update Page' : 'Generate Landing Page'}
                  </Button>
                  {editingLandingId && (
                    <Button variant="ghost" onClick={() => {
                      setEditingLandingId(null);
                      setLandingFormData({ title: '', slug: '', description: '', bannerUrl: '', category: '', isActive: true });
                    }} className="w-full">Cancel</Button>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <Card className="rounded-[2.5rem] border-border shadow-sm p-8">
                <h3 className="text-xl font-black uppercase tracking-tight mb-8">Campaign Landing Pages</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {landingPages?.map(page => (
                    <div key={page.id} className="bg-muted/5 border border-border rounded-2xl overflow-hidden group hover:border-primary/20 transition-all">
                      {page.bannerUrl && <img src={page.bannerUrl} className="w-full h-32 object-cover" />}
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-black text-sm uppercase">{page.title}</h4>
                            <p className="text-[10px] font-black text-primary uppercase">/p/{page.slug}</p>
                          </div>
                          <Badge variant={page.isActive ? "default" : "secondary"} className="text-[8px] uppercase">
                            {page.isActive ? "Live" : "Draft"}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => window.open(`/p/${page.slug}`, '_blank')} className="flex-1 h-9 rounded-lg text-[10px] font-black uppercase">View</Button>
                          <Button size="icon" variant="ghost" onClick={() => {
                            setEditingLandingId(page.id);
                            setLandingFormData({
                              title: page.title,
                              slug: page.slug,
                              description: page.description || '',
                              bannerUrl: page.bannerUrl || '',
                              category: page.category || 'All',
                              isActive: page.isActive ?? true
                            });
                            window.scrollTo({ top: 150, behavior: 'smooth' });
                          }} className="h-9 w-9 rounded-lg"><Edit2 className="w-3.5 h-3.5"/></Button>
                          <Button size="icon" variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'landing-pages', page.id))} className="h-9 w-9 rounded-lg hover:text-red-500"><Trash2 className="w-3.5 h-3.5"/></Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>
        )}

        {loggedUser?.role === 'admin' && (
          <>
            <TabsContent value="branding" className="animate-in fade-in duration-500 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <Card className="rounded-[2.5rem] p-10 space-y-8 shadow-sm">
                  <h3 className="text-xl font-black uppercase tracking-tight">Store Identity</h3>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Display Name</Label>
                      <Input value={siteSettings.storeName} onChange={(e) => setSiteSettings({...siteSettings, storeName: e.target.value})} className="h-14 rounded-2xl" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Logo Width (px)</Label>
                      <Input type="number" min={50} max={450} value={siteSettings.logoWidth} onChange={(e) => setSiteSettings({...siteSettings, logoWidth: Number(e.target.value)})} className="h-14 rounded-2xl" />
                    </div>
                    
                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-4">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Main Website Logo</Label>
                        <div className="h-32 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-4 bg-muted/20 relative group overflow-hidden">
                          {siteSettings.logoUrl ? (
                            <>
                              <img src={siteSettings.logoUrl} className="max-w-full max-h-full object-contain" />
                              <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer text-white text-[8px] font-black uppercase tracking-widest">
                                Change <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'logo')} />
                              </label>
                            </>
                          ) : (
                            <label className="cursor-pointer text-center p-4">
                              <UploadCloud className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                              <span className="text-[8px] font-black uppercase">Upload Logo</span>
                              <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'logo')} />
                            </label>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Smartphone className="w-3 h-3" /> App Icon (PWA)
                          </Label>
                          <div className="aspect-square rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-4 bg-primary/5 relative group overflow-hidden">
                            {siteSettings.appIconUrl ? (
                              <>
                                <img src={siteSettings.appIconUrl} className="max-w-full max-h-full object-contain rounded-xl" />
                                <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer text-white text-[8px] font-black uppercase tracking-widest">
                                  Change <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'appIcon')} />
                                </label>
                              </>
                            ) : (
                              <label className="cursor-pointer text-center p-4">
                                <Smartphone className="w-8 h-8 text-primary/30 mx-auto mb-2" />
                                <span className="text-[8px] font-black uppercase">Square Icon</span>
                                <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'appIcon')} />
                              </label>
                            )}
                          </div>
                          <p className="text-[8px] font-bold text-muted-foreground uppercase leading-tight">Recommended: Square 512x512px PNG</p>
                        </div>

                        <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Favicon (Tab)</Label>
                          <div className="aspect-square rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-4 bg-muted/20 relative group overflow-hidden">
                            {siteSettings.faviconUrl ? (
                              <>
                                <img src={siteSettings.faviconUrl} className="w-12 h-12 object-contain" />
                                <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer text-white text-[8px] font-black uppercase tracking-widest">
                                  Change <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'favicon')} />
                                </label>
                              </>
                            ) : (
                              <label className="cursor-pointer text-center p-4">
                                <ImageIcon className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                                <span className="text-[8px] font-black uppercase">Upload Icon</span>
                                <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'favicon')} />
                              </label>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => {
                      setDocumentNonBlocking(settingsRef, siteSettings, { merge: true });
                      toast({ title: "Identity Updated" });
                    }} className="w-full h-16 rounded-2xl font-black uppercase shadow-xl">Apply Changes</Button>
                  </div>
                </Card>

                <Card className="rounded-[2.5rem] p-10 space-y-8 shadow-sm border-primary/20 bg-primary/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl text-primary"><Bell className="w-5 h-5" /></div>
                    <h3 className="text-xl font-black uppercase tracking-tight">Popup Ad (Entry)</h3>
                  </div>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-background rounded-2xl border border-border">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Active Status</Label>
                      <Switch checked={popupData.isActive} onCheckedChange={(val) => setPopupData({...popupData, isActive: val})} />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Popup Graphic</Label>
                      <div className="aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-4 bg-background relative group overflow-hidden">
                        {popupData.imageUrl ? (
                          <>
                            <img src={popupData.imageUrl} className="max-w-full max-h-full object-contain" />
                            <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer text-white text-[8px] font-black uppercase tracking-widest">
                              Change <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'popup')} />
                            </label>
                          </>
                        ) : (
                          <label className="cursor-pointer text-center p-4">
                            <UploadCloud className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                            <span className="text-[8px] font-black uppercase">Upload Ad Image</span>
                            <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'popup')} />
                          </label>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Target Link (Optional)</Label>
                      <Input value={popupData.link} onChange={(e) => setPopupData({...popupData, link: e.target.value})} placeholder="https://..." className="h-12 rounded-xl" />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Auto-Close Delay (Seconds)</Label>
                      <Input type="number" value={popupData.displayTime} onChange={(e) => setPopupData({...popupData, displayTime: Number(e.target.value)})} className="h-12 rounded-xl" />
                    </div>

                    <Button onClick={() => {
                      setDocumentNonBlocking(popupSettingsRef, popupData, { merge: true });
                      toast({ title: "Popup Config Updated" });
                    }} className="w-full h-16 rounded-2xl font-black bg-primary text-white uppercase shadow-xl tracking-widest text-xs">
                      Save Popup Settings
                    </Button>
                  </div>
                </Card>

                <Card className="rounded-[2.5rem] p-10 space-y-8 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl text-primary"><Award className="w-5 h-5" /></div>
                    <h3 className="text-xl font-black uppercase tracking-tight">Partner Brands</h3>
                  </div>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 p-6 bg-muted/10 rounded-[2rem] border border-border">
                      <Input placeholder="Brand Name" value={brandFormData.name} onChange={(e) => setBrandFormData({...brandFormData, name: e.target.value})} className="h-11 rounded-xl" />
                      <label className="flex h-12 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer hover:bg-white transition-all text-[10px] font-black uppercase text-muted-foreground">
                        {brandFormData.logoUrl ? 'Logo Selected' : 'Upload Brand Logo'}
                        <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'brand')} />
                      </label>
                      <Button onClick={() => {
                        if(!brandFormData.name || !brandFormData.logoUrl) return;
                        const id = crypto.randomUUID();
                        setDocumentNonBlocking(doc(db, 'brands', id), { id, ...brandFormData }, { merge: true });
                        setBrandFormData({ name: '', logoUrl: '' });
                        toast({ title: "Brand Added" });
                      }} className="h-11 rounded-xl">Add to Showcase</Button>
                    </div>
                    <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto no-scrollbar">
                      {brands?.map(b => (
                        <div key={b.id} className="p-2 h-16 rounded-xl border border-border flex items-center justify-between bg-card group relative overflow-hidden">
                          <img src={b.logoUrl} className="h-full max-w-[70%] object-contain" alt={b.name} />
                          <button onClick={() => deleteDocumentNonBlocking(doc(db, 'brands', b.id))} className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all absolute right-2">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                <Card className="rounded-[2.5rem] p-10 space-y-8 shadow-sm">
                  <h3 className="text-xl font-black uppercase tracking-tight">Payment Logistics</h3>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 p-6 bg-muted/10 rounded-[2rem] border border-border">
                      <Input placeholder="Method Name" value={paymentFormData.name} onChange={(e) => setPaymentFormData({...paymentFormData, name: e.target.value})} className="h-11 rounded-xl" />
                      <div className="flex items-center gap-4">
                        <label className="flex-1 h-11 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer hover:bg-white transition-all text-[10px] font-black uppercase text-muted-foreground">
                          {paymentFormData.logoUrl ? 'Logo Selected' : 'Upload Logo'}
                          <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'payment')} />
                        </label>
                        <Input type="color" value={paymentFormData.bgColor} onChange={(e) => setPaymentFormData({...paymentFormData, bgColor: e.target.value})} className="w-16 h-11 p-1 rounded-xl" />
                      </div>
                      <Button onClick={() => {
                        if(!paymentFormData.name || !paymentFormData.logoUrl) return;
                        const id = crypto.randomUUID();
                        setDocumentNonBlocking(doc(db, 'payment-methods', id), { id, ...paymentFormData }, { merge: true });
                        setPaymentFormData({ name: '', logoUrl: '', bgColor: '#ffffff' });
                        toast({ title: "Method Added" });
                      }} className="h-11 rounded-xl">Add Payment Method</Button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {paymentMethods?.map(p => (
                        <div key={p.id} className="p-4 rounded-2xl border flex items-center justify-between" style={{ backgroundColor: p.bgColor + '15' }}>
                          <img src={p.logoUrl} className="h-6 object-contain" />
                          <button onClick={() => deleteDocumentNonBlocking(doc(db, 'payment-methods', p.id))} className="text-red-400 hover:text-red-600 transition-all"><X className="w-4 h-4" /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="moderators" className="animate-in fade-in duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-4">
                  <Card className="rounded-[2.5rem] p-10 space-y-8 shadow-sm border-primary/10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-xl text-primary"><Lock className="w-5 h-5" /></div>
                      <h3 className="text-xl font-black uppercase tracking-tight">Add Moderator</h3>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">Full Name</Label>
                        <Input value={moderatorFormData.name} onChange={(e) => setModeratorFormData({...moderatorFormData, name: e.target.value})} className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">Access PIN (4 Digits)</Label>
                        <input type="password" maxLength={4} value={moderatorFormData.pin} onChange={(e) => setModeratorFormData({...moderatorFormData, pin: e.target.value})} className="w-full h-12 rounded-xl text-2xl font-black tracking-widest text-center bg-muted/50 border-none outline-none focus:ring-2 focus:ring-primary/20" />
                      </div>
                      
                      <div className="space-y-4 pt-4 border-t border-border">
                        <Label className="text-[10px] font-black uppercase text-primary tracking-widest">Assigned Permissions</Label>
                        <div className="grid grid-cols-1 gap-3">
                          {[
                            { id: 'inventory', label: 'Product Inventory' },
                            { id: 'orders', label: 'Order Fulfillment' },
                            { id: 'landing', label: 'Campaign Pages' },
                            { id: 'analytics', label: 'Stats & Traffic' },
                          ].map((perm) => (
                            <div key={perm.id} className="flex items-center space-x-3 bg-muted/20 p-3 rounded-xl border border-transparent hover:border-primary/10 transition-all">
                              <Checkbox 
                                id={`perm-${perm.id}`} 
                                checked={moderatorFormData.permissions.includes(perm.id)}
                                onCheckedChange={(checked) => {
                                  const newPerms = checked 
                                    ? [...moderatorFormData.permissions, perm.id]
                                    : moderatorFormData.permissions.filter(p => p !== perm.id);
                                  setModeratorFormData({...moderatorFormData, permissions: newPerms});
                                }}
                              />
                              <label htmlFor={`perm-${perm.id}`} className="text-[10px] font-bold uppercase cursor-pointer flex-1">{perm.label}</label>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Button onClick={() => {
                        if(!moderatorFormData.name || moderatorFormData.pin.length !== 4) return;
                        const id = crypto.randomUUID();
                        setDocumentNonBlocking(doc(db, 'moderators', id), { id, ...moderatorFormData, createdAt: new Date().toISOString() }, { merge: true });
                        setModeratorFormData({ name: '', pin: '', permissions: ['inventory', 'orders'] });
                        toast({ title: "Team Member Added", description: "Permissions granted successfully." });
                      }} className="w-full h-14 rounded-2xl font-black uppercase text-xs shadow-xl shadow-primary/10">Authorize Member</Button>
                    </div>
                  </Card>
                </div>
                <div className="lg:col-span-8">
                  <Card className="rounded-[2.5rem] p-10 shadow-sm">
                    <h3 className="text-xl font-black uppercase tracking-tight mb-8">Access Control</h3>
                    <div className="space-y-4">
                      {moderators?.map(m => (
                        <div key={m.id} className="flex items-center justify-between p-6 bg-muted/10 rounded-2xl group border border-transparent hover:border-border transition-all">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black uppercase">{m.name.charAt(0)}</div>
                            <div>
                              <p className="font-black uppercase tracking-tight">{m.name}</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {m.permissions?.map((p: string) => (
                                  <Badge key={p} variant="outline" className="text-[7px] h-4 uppercase bg-background px-1.5 font-bold border-muted-foreground/20">{p}</Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => { if(confirm('Revoke access?')) deleteDocumentNonBlocking(doc(db, 'moderators', m.id)) }} className="text-muted-foreground hover:text-red-500 rounded-xl">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
