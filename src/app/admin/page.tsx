
'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Phone,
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
  Bell,
  Monitor,
  CheckCircle2,
  ExternalLink,
  Copy,
  Link as LinkIcon,
  Globe,
  ChevronUp,
  User as UserIcon,
  MoreVertical,
  Menu as MenuIcon,
  Grid,
  ShieldAlert,
  History,
  Search,
  Activity,
  X,
  Plus,
  Bold,
  List as ListIcon,
  Eye,
  EyeOff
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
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
import { collection, doc, query, orderBy, deleteDoc } from 'firebase/firestore';
import { supabase } from '@/lib/supabase';
import { clearAdminSessionAction, getAdminSessionAction, setAdminSessionAction } from '@/app/actions/auth';
import { createSteadfastOrder } from '@/app/actions/courier';
import { getCustomerTrustScore } from '@/app/actions/trust';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type ModuleId = 'analytics' | 'inventory' | 'categories' | 'orders' | 'trustCheck' | 'design' | 'banners' | 'popup' | 'landing' | 'brands' | 'payments';

const ALL_MODULES = [
  { id: 'analytics', name: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'inventory', name: 'Inventory', icon: <Package className="w-4 h-4" /> },
  { id: 'categories', name: 'Categories', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'orders', name: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'trustCheck', name: 'Trust Check', icon: <ShieldAlert className="w-4 h-4" /> },
  { id: 'design', name: 'Identity', icon: <Settings2 className="w-4 h-4" /> },
  { id: 'banners', name: 'Banners', icon: <Layout className="w-4 h-4" /> },
  { id: 'popup', name: 'Popup Ads', icon: <Megaphone className="w-4 h-4" /> },
  { id: 'landing', name: 'Campaigns', icon: <MousePointer2 className="w-4 h-4" /> },
  { id: 'brands', name: 'Brands', icon: <Tag className="w-4 h-4" /> },
  { id: 'payments', name: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
];

export default function AdminPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [loggedUser, setLoggedUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<ModuleId>('analytics');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(true);
  
  const [trustLoading, setTrustLoading] = useState<Record<string, boolean>>({});
  const [trustResults, setTrustResults] = useState<Record<string, any>>({});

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

  const todayStr = new Date().toISOString().split('T')[0];
  const dailyStatsRef = useMemoFirebase(() => doc(db, 'stats', 'visitors', 'daily', todayStr), [db, todayStr]);
  const { data: dailyVisitors } = useDoc(dailyStatsRef);

  const stats = useMemo(() => {
    if (!orders) return { todayRevenue: 0, todayOrders: 0, pendingOrders: 0, monthlyRevenue: 0, totalRevenue: 0 };
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return orders.reduce((acc, order) => {
      const orderTime = new Date(order.createdAt).getTime();
      const orderTotal = order.total || 0;
      acc.totalRevenue += orderTotal;
      if (orderTime >= startOfToday) {
        acc.todayRevenue += orderTotal;
        acc.todayOrders += 1;
      }
      if (orderTime >= startOfMonth) {
        acc.monthlyRevenue += orderTotal;
      }
      if (order.status === 'pending') {
        acc.pendingOrders += 1;
      }
      return acc;
    }, { todayRevenue: 0, todayOrders: 0, pendingOrders: 0, monthlyRevenue: 0, totalRevenue: 0 });
  }, [orders]);

  useEffect(() => {
    const syncAuth = async () => {
      const session = await getAdminSessionAction();
      if (session) setLoggedUser(session);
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
          toast({ title: "Authorized", description: "Terminal Secure." });
        } else {
          setAuthError(result.message || "Auth Error.");
          await firebaseSignOut(auth);
        }
      } else {
        setAuthError("Unauthorized Entry.");
        await firebaseSignOut(auth);
      }
    } catch (err: any) {
      setAuthError("Identity Verification Failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLogout = async () => {
    await firebaseSignOut(auth);
    await clearAdminSessionAction();
    setLoggedUser(null);
  };

  const handleOrderDelete = (e: React.MouseEvent, orderId: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!orderId) return;
    
    if (window.confirm("আপনি কি নিশ্চিতভাবে এই অর্ডার রেকর্ডটি মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।")) {
      const orderDoc = doc(db, 'orders', orderId);
      deleteDoc(orderDoc)
        .then(() => {
          toast({ 
            title: "অর্ডার মুছে ফেলা হয়েছে", 
            description: "অর্ডার রেকর্ডটি সফলভাবে ডাটাবেজ থেকে ডিলিট করা হয়েছে।" 
          });
        })
        .catch((err) => {
          toast({ variant: "destructive", title: "এরর", description: "ডিলিট করতে সমস্যা হয়েছে।" });
        });
    }
  };

  /**
   * Powerful Delete Function for Products.
   */
  const handleProductDelete = async (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!productId) return;
    
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই প্রোডাক্টটি মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।")) return;

    const productToDelete = products?.find(p => p.id === productId);
    
    try {
      if (productToDelete?.imageUrls && productToDelete.imageUrls.length > 0) {
        const pathsToDelete = productToDelete.imageUrls
          .map((url: string) => {
            try {
              const parts = url.split('/');
              return parts[parts.length - 1];
            } catch (e) { return null; }
          })
          .filter((p: string | null) => p !== null);

        if (pathsToDelete.length > 0) {
          const { error: storageError } = await supabase.storage
            .from(BUCKET_NAME)
            .remove(pathsToDelete);
          
          if (storageError) {
            console.error("Supabase Storage Delete Error:", storageError);
            toast({ 
              variant: "destructive", 
              title: "Storage Error", 
              description: "সার্ভার থেকে ছবি মুছতে সমস্যা হয়েছে।" 
            });
          }
        }
      }

      const productDoc = doc(db, 'products', productId);
      await deleteDoc(productDoc);
      
      toast({ 
        title: "সফলভাবে মুছে ফেলা হয়েছে", 
        description: "ইনভেন্টরি এবং স্টোরেজ থেকে প্রোডাক্টটি সফলভাবে ডিলিট করা হয়েছে।" 
      });
    } catch (err: any) {
      console.error("Critical Deletion Error:", err);
      toast({ 
        variant: "destructive", 
        title: "Database Error", 
        description: `মুছে ফেলতে ব্যর্থ হয়েছে: ${err.message || "RLS Policy বা কানেকশন এরর"}` 
      });
    }
  };

  const [isUploadingBatch, setIsUploadingBatch] = useState<number[]>([]); 
  const BUCKET_NAME = 'inventory-images';
  
  const handleMultipleUploads = async (files: FileList | null) => {
    if (!files) return;
    const filesArray = Array.from(files);
    
    for (const file of filesArray) {
      if (productForm.imageUrls.length >= 5) {
        toast({ variant: "destructive", title: "Limit Reached", description: "Max 5 assets allowed." });
        break;
      }

      const nextIdx = productForm.imageUrls.length;
      setIsUploadingBatch(prev => [...prev, nextIdx]);
      
      try {
        const optimizedFile = await compressImage(file);
        const fileName = `product-${Date.now()}-${Math.floor(Math.random()*1000)}.jpg`;
        
        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(fileName, optimizedFile, { 
            contentType: 'image/jpeg',
            upsert: false
          });

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
        
        setProductForm(prev => ({
          ...prev, 
          imageUrls: [...prev.imageUrls, publicUrl]
        }));
        toast({ title: "Asset Synced (Compressed)" });
      } catch (error: any) {
        console.error("Supabase Storage Error:", error);
        toast({ 
          variant: "destructive", 
          title: "Storage Error", 
          description: error.message || "সুপাবেস স্টোরেজ কানেক্ট হতে পারছে না।"
        });
      } finally {
        setIsUploadingBatch(prev => prev.filter(i => i !== nextIdx));
      }
    }
  };

  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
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
          
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
          }

          canvas.toBlob((blob) => resolve(blob as Blob), 'image/jpeg', 0.7);
        };
      };
    });
  };

  const [productForm, setProductForm] = useState({ 
    id: '', 
    name: '', 
    price: '', 
    originalPrice: '', 
    category: '', 
    subCategory: '', 
    tags: '',
    imageUrls: [] as string[], 
    description: '', 
    stockStatus: 'In Stock', 
    isActive: true,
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
      tags: '',
      imageUrls: [], 
      description: '', 
      stockStatus: 'In Stock', 
      isActive: true,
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
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
      imageUrls: p.imageUrls || [], 
      description: p.description || '', 
      stockStatus: p.stockStatus || 'In Stock', 
      isActive: p.isActive !== false,
      isFlashSale: !!p.isFlashSale, 
      applyDeliveryCharge: p.applyDeliveryCharge !== false 
    });
    setIsEditing(true); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const publishProduct = () => {
    if (!productForm.name || !productForm.price || productForm.imageUrls.length === 0) { 
      toast({ variant: "destructive", title: "Error", description: "Missing Data (Name, Price or Image)." }); 
      return; 
    }
    const pid = isEditing ? productForm.id : crypto.randomUUID();
    const priceNum = parseInt(productForm.price);
    const originalPriceNum = productForm.originalPrice ? parseInt(productForm.originalPrice) : 0;
    let discountPercentage = 0;
    if (originalPriceNum > priceNum) discountPercentage = Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100);
    
    const tagsArray = productForm.tags.split(',').map(t => t.trim()).filter(t => t !== '');

    const payload = { 
      id: pid, 
      name: productForm.name, 
      price: priceNum, 
      originalPrice: originalPriceNum, 
      discountPercentage, 
      imageUrls: productForm.imageUrls, 
      category: productForm.category || (categories?.[0]?.name || 'Vapes'), 
      subCategory: productForm.subCategory, 
      tags: tagsArray,
      stockStatus: productForm.stockStatus, 
      isActive: productForm.isActive,
      description: productForm.description, 
      isFlashSale: productForm.isFlashSale, 
      applyDeliveryCharge: productForm.applyDeliveryCharge, 
      updatedAt: new Date().toISOString() 
    };
    if (!isEditing) (payload as any).createdAt = new Date().toISOString();
    setDocumentNonBlocking(doc(db, 'products', pid), payload, { merge: true });
    toast({ title: isEditing ? "Updated" : "Deployed" }); resetProductForm();
  };

  const insertTag = (tag: 'bold' | 'list' | 'br') => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const text = productForm.description;
    const selectedText = text.substring(start, end);
    
    let replacement = '';
    if (tag === 'bold') replacement = `**${selectedText || 'Bold Text'}**`;
    else if (tag === 'list') replacement = `\n- ${selectedText || 'List Item'}`;
    else if (tag === 'br') replacement = `\n`;

    const newText = text.substring(0, start) + replacement + text.substring(end);
    setProductForm({ ...productForm, description: newText });
    
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(start + replacement.length, start + replacement.length);
      }
    }, 0);
  };

  const toggleOrder = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const toggleProductActive = (productId: string, currentStatus: boolean) => {
    const productDoc = doc(db, 'products', productId);
    updateDocumentNonBlocking(productDoc, { isActive: !currentStatus });
    toast({ title: !currentStatus ? "Product Activated" : "Product Deactivated" });
  };

  if (isSyncing) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950"><LoadingSpinner /></div>;
  if (!loggedUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-sm:p-2 max-w-sm">
          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-[3rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl">
            <CardHeader className="text-center pt-12 pb-8">
              <div className="mx-auto mb-6 bg-primary/10 w-24 h-24 rounded-[2rem] flex items-center justify-center text-primary shadow-inner">{isProcessing ? <Loader2 className="w-12 h-12 animate-spin" /> : <Monitor className="w-12 h-12" />}</div>
              <CardTitle className="text-3xl font-black uppercase tracking-tighter text-slate-900 dark:text-white">Admin <span className="text-primary">App</span></CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-2">Authorized Access Only</p>
            </CardHeader>
            <CardContent className="px-10 pb-16">
              {authError && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-[10px] font-bold text-red-600 uppercase text-center">{authError}</div>}
              <form onSubmit={handleEmailAuth} className="space-y-6">
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Identity</Label><Input type="email" className="h-14 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none focus:ring-2 focus:ring-primary/20" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Email Address" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Key</Label><Input type="password" className="h-14 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none focus:ring-2 focus:ring-primary/20" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" /></div>
                <Button className="w-full h-16 bg-primary font-black rounded-2xl uppercase text-sm shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all text-white" disabled={isProcessing}>{isProcessing ? "Connecting..." : "Open Terminal"}</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-32">
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="container mx-auto px-4 max-w-5xl h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20"><LayoutDashboard className="w-5 h-5" /></div>
            <div className="hidden xs:block">
              <h1 className="text-sm font-black uppercase tracking-tighter leading-none text-slate-900 dark:text-white">Admin <span className="text-primary">Terminal</span></h1>
              <div className="flex items-center gap-1.5 mt-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div><span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Connected</span></div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              onClick={() => setActiveTab('orders')}
              className="w-10 h-10 p-0 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-primary transition-all active:scale-90 relative"
            >
              <Bell className="w-5 h-5" />
              {stats.pendingOrders > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] font-black shadow-lg animate-bounce">
                  {stats.pendingOrders}
                </span>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-10 h-10 p-0 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-primary transition-colors relative">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-[2rem] bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-2 shadow-2xl mt-2 overflow-hidden">
                <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground px-4 py-3">Navigation</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800 mx-2" />
                <div className="grid grid-cols-1 gap-1 max-h-[60vh] overflow-y-auto no-scrollbar">
                  {ALL_MODULES.map(mod => (
                    <DropdownMenuItem 
                      key={mod.id} 
                      onClick={() => setActiveTab(mod.id as ModuleId)}
                      className={cn(
                        "rounded-2xl py-3 px-4 cursor-pointer font-black uppercase text-[10px] tracking-widest transition-all",
                        activeTab === mod.id ? "bg-primary text-white" : "text-muted-foreground hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-foreground"
                      )}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
                            activeTab === mod.id ? "bg-white/20 text-white" : "bg-slate-100 dark:bg-slate-800 text-primary"
                          )}>
                            {mod.icon}
                          </div>
                          <span>{mod.name}</span>
                        </div>
                        {mod.id === 'orders' && stats.pendingOrders > 0 && (
                          <Badge className="bg-red-500 text-white border-none text-[8px] px-2 h-5 flex items-center justify-center rounded-lg">{stats.pendingOrders}</Badge>
                        )}
                      </div>
                    </DropdownMenuItem>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" onClick={handleLogout} className="w-10 h-10 p-0 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-500 transition-colors"><LogOut className="w-5 h-5" /></Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8 max-w-5xl">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 relative overflow-hidden group"><div className="absolute -right-4 -top-4 w-20 h-20 bg-emerald-500/10 rounded-full blur-2xl"></div><h3 className="text-[9px] font-black uppercase text-emerald-600 mb-2 tracking-widest flex items-center gap-2"><TrendingUp className="w-3 h-3" /> Today's Sales</h3><p className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">৳ {stats.todayRevenue.toLocaleString()}</p><p className="text-[8px] font-bold text-muted-foreground uppercase mt-1">{stats.todayOrders} Orders</p></Card>
                <Card onClick={() => setActiveTab('orders')} className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 relative overflow-hidden group cursor-pointer active:scale-95 transition-all"><div className="absolute -right-4 -top-4 w-20 h-20 bg-red-500/10 rounded-full blur-2xl"></div><h3 className="text-[9px] font-black uppercase text-red-600 mb-2 tracking-widest flex items-center gap-2"><Clock className="w-3 h-3" /> New Orders</h3><p className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">{stats.pendingOrders}</p><p className="text-[8px] font-bold text-muted-foreground uppercase mt-1">Awaiting Pick</p></Card>
                <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 relative overflow-hidden group"><div className="absolute -right-4 -top-4 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl"></div><h3 className="text-[9px] font-black uppercase text-blue-600 mb-2 tracking-widest flex items-center gap-2"><Users className="w-3 h-3" /> Daily Traffic</h3><p className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">{dailyVisitors?.count || 0}</p><p className="text-[8px] font-bold text-muted-foreground uppercase mt-1">Unique Users</p></Card>
                <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 relative overflow-hidden group"><div className="absolute -right-4 -top-4 w-20 h-20 bg-purple-500/10 rounded-full blur-2xl"></div><h3 className="text-[9px] font-black uppercase text-purple-600 mb-2 tracking-widest flex items-center gap-2"><CalendarDays className="w-3 h-3" /> Month Sales</h3><p className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">৳ {stats.monthlyRevenue.toLocaleString()}</p><p className="text-[8px] font-bold text-muted-foreground uppercase mt-1">Target Tracker</p></Card>
              </div>
              <Card className="rounded-[3rem] border-none shadow-xl bg-slate-950 p-10 flex flex-col items-center justify-center text-center space-y-4"><div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-primary"><Coins className="w-8 h-8" /></div><div><h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-1">Lifetime Portfolio</h3><p className="text-4xl font-black text-white tracking-tighter">৳ {stats.totalRevenue.toLocaleString()}</p></div><div className="h-px w-20 bg-white/10"></div><div className="grid grid-cols-2 gap-10 w-full pt-4"><div className="text-center"><p className="text-[8px] font-black uppercase text-white/30 tracking-widest mb-1">SKU Count</p><p className="text-xl font-black text-white">{products?.length || 0}</p></div><div className="text-center"><p className="text-[8px] font-black uppercase text-white/30 tracking-widest mb-1">Total Sales</p><p className="text-xl font-black text-white">{orders?.length || 0}</p></div></div></Card>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-8">
              <Card className={cn("rounded-[2.5rem] border-none shadow-2xl overflow-hidden transition-all bg-white dark:bg-slate-900", isEditing && "ring-4 ring-primary/20")}>
                <CardHeader className="p-8 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-3 text-slate-900 dark:text-white">
                    {isEditing ? <Pencil className="w-5 h-5 text-primary" /> : <PlusCircle className="w-5 h-5 text-primary" />}
                    {isEditing ? 'Sync Changes' : 'New Product'}
                  </CardTitle>
                  {isEditing && (
                    <Button variant="ghost" onClick={resetProductForm} className="h-10 text-[9px] font-black uppercase text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl">
                      <XCircle className="w-4 h-4 mr-2" /> Cancel
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="p-8 space-y-10">
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Asset Name</Label>
                        <Input value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="e.g. Razer Kraken V3" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Current Price</Label>
                          <Input type="number" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-black" placeholder="৳" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Original Price</Label>
                          <Input type="number" value={productForm.originalPrice} onChange={(e) => setProductForm({...productForm, originalPrice: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-bold opacity-50" placeholder="৳" />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Segment</Label>
                        <Select value={productForm.category} onValueChange={(val) => setProductForm({...productForm, category: val})}>
                          <SelectTrigger className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-bold">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            {categories?.map(cat => (
                              <SelectItem key={cat.id} value={cat.name} className="py-3 rounded-xl font-bold uppercase text-[10px]">{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Sub-Tag (Optional)</Label>
                        <Input value={productForm.subCategory} onChange={(e) => setProductForm({...productForm, subCategory: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="e.g. Wireless" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1 flex items-center gap-2">
                        <Tag className="w-3 h-3 text-primary" /> Product Tags (Comma Separated)
                      </Label>
                      <Input 
                        value={productForm.tags} 
                        onChange={(e) => setProductForm({...productForm, tags: e.target.value})} 
                        className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" 
                        placeholder="e.g. New, Premium, Best Seller" 
                      />
                      <p className="text-[8px] font-medium text-muted-foreground uppercase ml-1">Use commas to separate multiple tags.</p>
                    </div>

                    <div className="pt-6 space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
                          Asset Gallery ({productForm.imageUrls.length}/5) <span className="text-red-500">*</span>
                        </Label>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {[...Array(5)].map((_, idx) => {
                          const imageUrl = productForm.imageUrls[idx];
                          const isUploading = isUploadingBatch.includes(idx);

                          return (
                            <div key={idx} className={cn(
                              "relative aspect-square rounded-2xl overflow-hidden border-2 transition-all group",
                              imageUrl ? "border-slate-200 dark:border-slate-800 shadow-sm" : 
                              isUploading ? "border-primary border-dashed bg-primary/5 animate-pulse" :
                              "border-slate-100 dark:border-slate-900 border-dashed bg-slate-50/50 dark:bg-slate-900/50"
                            )}>
                              {imageUrl ? (
                                <>
                                  <img src={imageUrl} className="w-full h-full object-cover" alt={`Slot ${idx}`} />
                                  <button 
                                    onClick={() => setProductForm({ ...productForm, imageUrls: productForm.imageUrls.filter((_, i) => i !== idx) })}
                                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-90 transition-all z-20"
                                  >
                                    <X className="w-3.5 h-3.5 stroke-[3]" />
                                  </button>
                                  {idx === 0 && (
                                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-md py-1 text-center">
                                      <span className="text-[7px] font-black text-white uppercase tracking-widest">কভার</span>
                                    </div>
                                  )}
                                </>
                              ) : isUploading ? (
                                <div className="flex flex-col items-center justify-center h-full gap-1">
                                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                  <span className="text-[6px] font-black uppercase text-primary tracking-widest">Syncing</span>
                                </div>
                              ) : idx <= productForm.imageUrls.length ? (
                                <label className="flex flex-col items-center justify-center h-full cursor-pointer hover:bg-primary/5 transition-colors">
                                  <input type="file" className="hidden" accept="image/*" multiple onChange={(e) => handleMultipleUploads(e.target.files)} />
                                  <Plus className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                                </label>
                              ) : (
                                <div className="flex items-center justify-center h-full opacity-20">
                                  <ImageIcon className="w-5 h-5 text-slate-400" />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-3 pt-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Core Intel (Description)</Label>
                        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => insertTag('bold')}><Bold className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => insertTag('list')}><ListIcon className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => insertTag('br')}><Type className="w-3.5 h-3.5" /></Button>
                        </div>
                      </div>
                      <Textarea 
                        ref={textareaRef}
                        value={productForm.description} 
                        onChange={(e) => setProductForm({...productForm, description: e.target.value})} 
                        className="min-h-[180px] rounded-[2rem] bg-slate-50 dark:bg-slate-800 border-none text-xs leading-relaxed" 
                        placeholder="Technical specifications..." 
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                        <div className="flex flex-col"><Label className="text-[9px] font-black uppercase flex items-center gap-2"><Eye className="w-3 h-3 text-blue-500" /> Visibility</Label><span className="text-[8px] font-bold text-muted-foreground uppercase">Show to Public</span></div>
                        <Switch checked={productForm.isActive} onCheckedChange={(val) => setProductForm({...productForm, isActive: val})} />
                      </div>
                      <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                        <div className="flex flex-col"><Label className="text-[9px] font-black uppercase flex items-center gap-2"><Zap className="w-3 h-3 text-amber-500" /> Offer Status</Label><span className="text-[8px] font-bold text-muted-foreground uppercase">Show Discount Badge</span></div>
                        <Switch checked={productForm.isFlashSale} onCheckedChange={(val) => setProductForm({...productForm, isFlashSale: val})} />
                      </div>
                      <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                        <div className="flex flex-col"><Label className="text-[9px] font-black uppercase flex items-center gap-2"><Truck className="w-3 h-3 text-primary" /> Delivery Logic</Label><span className="text-[8px] font-bold text-muted-foreground uppercase">Apply Transit Fees</span></div>
                        <Switch checked={productForm.applyDeliveryCharge} onCheckedChange={(val) => setProductForm({...productForm, applyDeliveryCharge: val})} />
                      </div>
                    </div>
                    
                    <Button onClick={publishProduct} className="w-full h-16 bg-primary font-black uppercase text-sm rounded-[1.5rem] shadow-2xl text-white">
                      {isEditing ? 'Sync Changes to Cloud' : 'Deploy to Inventory'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              <div className="grid grid-cols-2 gap-4">
                {products?.map(p => (
                  <Card key={p.id} className="rounded-[2.5rem] overflow-hidden border-none bg-white dark:bg-slate-900 shadow-xl group relative">
                    <div className="aspect-square relative bg-slate-100 dark:bg-slate-800">
                      <img src={p.imageUrls?.[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute top-3 right-3 flex flex-col gap-2 z-50 pointer-events-auto">
                        <button 
                          onClick={(e) => { e.stopPropagation(); startEditProduct(p); }} 
                          className="rounded-xl h-9 w-9 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-xl text-primary flex items-center justify-center cursor-pointer hover:bg-primary hover:text-white transition-all"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleProductActive(p.id, p.isActive !== false); }} 
                          className={cn(
                            "rounded-xl h-9 w-9 backdrop-blur-md shadow-xl flex items-center justify-center cursor-pointer transition-all",
                            p.isActive !== false ? "bg-blue-500/90 text-white hover:bg-blue-600" : "bg-slate-500/90 text-white hover:bg-slate-600"
                          )}
                        >
                          {p.isActive !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={(e) => handleProductDelete(e, p.id)} 
                          className="rounded-xl h-9 w-9 bg-red-500/90 backdrop-blur-md shadow-xl text-white flex items-center justify-center cursor-pointer hover:bg-red-600 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h5 className="font-black text-[10px] uppercase line-clamp-1 opacity-80 text-slate-900 dark:text-white flex-1">{p.name}</h5>
                        <Badge variant="outline" className={cn(
                          "text-[6px] h-4 font-black uppercase border-none px-1.5 rounded-full",
                          p.isActive !== false ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-500/10 text-slate-600"
                        )}>
                          {p.isActive !== false ? "Active" : "Hidden"}
                        </Badge>
                      </div>
                      <p className="text-primary font-black text-sm mt-1 tracking-tighter">৳ {p.price.toLocaleString()}</p>
                      <div className="flex flex-wrap gap-1 mt-3">
                        <Badge variant="outline" className={`text-[7px] h-5 font-black uppercase border-none px-2 rounded-full ${p.stockStatus === 'In Stock' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>{p.stockStatus}</Badge>
                        {Array.isArray(p.tags) && p.tags.map((tag: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-[7px] h-5 font-black uppercase border-none px-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-primary" /> Order Queue
                </h2>
                <Badge className="bg-slate-950 dark:bg-white dark:text-slate-950 text-white border-none font-black text-[8px] tracking-widest h-6 px-3">{orders?.length || 0} Total</Badge>
              </div>
              
              <div className="space-y-3">
                {orders?.map(order => {
                  const isExpanded = expandedOrderId === order.id;

                  return (
                    <Card 
                      key={order.id} 
                      className={cn(
                        "rounded-[1.5rem] border-none overflow-hidden transition-all duration-300 bg-white dark:bg-slate-900",
                        isExpanded ? "shadow-2xl ring-1 ring-primary/20 scale-[1.01]" : "shadow-sm hover:shadow-md cursor-pointer"
                      )}
                      onClick={() => toggleOrder(order.id)}
                    >
                      <div className="p-5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center shrink-0", isExpanded ? "bg-primary text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400")}>
                            <UserIcon className="w-5 h-5" />
                          </div>
                          <div className="truncate">
                            <h4 className="font-black text-sm uppercase tracking-tight text-slate-900 dark:text-white truncate">{order.customerInfo?.name}</h4>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase flex items-center gap-1.5 mt-0.5">#{order.id.slice(0,8).toUpperCase()} • {new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={cn("text-[7px] font-black uppercase h-5 px-2 border-none rounded-full", order.status === 'pending' ? "bg-red-500/10 text-red-600" : "bg-emerald-500/10 text-emerald-600")}>{order.status}</Badge>
                          <button className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-500 transition-colors z-50" onClick={(e) => handleOrderDelete(e, order.id)}><Trash2 className="w-4 h-4" /></button>
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="px-5 pb-6 pt-2 space-y-6 animate-in slide-in-from-top-2 duration-300" onClick={(e) => e.stopPropagation()}>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                            <div className="space-y-4">
                              <p className="text-[10px] font-black text-muted-foreground uppercase">Phone: {order.customerInfo?.phone}</p>
                              <p className="text-[10px] font-black text-muted-foreground uppercase leading-relaxed">Address: {order.customerInfo?.fullAddress || order.customerInfo?.address}</p>
                            </div>
                            <div className="space-y-2">
                              <p className="text-[10px] font-black text-muted-foreground uppercase">Items:</p>
                              {order.cartItems?.map((item: any, i: number) => (
                                <p key={i} className="text-[9px] font-bold">{item.name} x{item.quantity}</p>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
