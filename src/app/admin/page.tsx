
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
  EyeOff,
  Languages,
  ImageIcon as LucideImageIcon,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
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
import { collection, doc, query, orderBy, deleteDoc, addDoc, getDoc } from 'firebase/firestore';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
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

  // Firestore Refs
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

  const popupRef = useMemoFirebase(() => doc(db, 'settings', 'popup'), [db]);
  const { data: popupConfig } = useDoc(popupRef);

  const todayStr = new Date().toISOString().split('T')[0];
  const dailyStatsRef = useMemoFirebase(() => doc(db, 'stats', 'visitors', 'daily', todayStr), [db, todayStr]);
  const { data: dailyVisitors } = useDoc(dailyStatsRef);

  // Stats calculation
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
      
      const settingsDoc = await getDoc(settingsRef);
      const dbOwnerEmail = settingsDoc.data()?.ownerEmail;

      if (dbOwnerEmail && user.email === dbOwnerEmail) {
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

  // --- SUPABASE IMAGE UPLOAD & COMPRESSION ---
  const [isUploadingBatch, setIsUploadingBatch] = useState<number[]>([]); 
  const [isGenericUploading, setIsGenericUploading] = useState(false);
  const BUCKET_NAME = 'inventory-images';
  
  const compressImage = (file: File, maxWidth = 1200, quality = 0.7): Promise<Blob> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
          }
          canvas.toBlob((blob) => resolve(blob as Blob), 'image/jpeg', quality);
        };
      };
    });
  };

  const handleSingleFileUpload = async (file: File | null, onComplete: (url: string) => void) => {
    if (!file) return;
    if (!isSupabaseConfigured()) {
      toast({ variant: "destructive", title: "Supabase Not Configured", description: "Please check your Supabase URL and Key in environment settings." });
      return;
    }
    setIsGenericUploading(true);
    try {
      const optimizedFile = await compressImage(file);
      const fileName = `upload-${Date.now()}-${Math.floor(Math.random()*1000)}.jpg`;
      const { data, error } = await supabase.storage.from(BUCKET_NAME).upload(fileName, optimizedFile, { 
        contentType: 'image/jpeg',
        upsert: false
      });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
      onComplete(publicUrl);
      toast({ title: "Image Uploaded Successfully" });
    } catch (error: any) {
      console.error("Upload Error:", error);
      toast({ variant: "destructive", title: "Connection Error", description: error.message || "Failed to reach Supabase storage. Ensure the 'inventory-images' bucket exists and has public access." });
    } finally {
      setIsGenericUploading(false);
    }
  };

  const handleMultipleUploads = async (files: FileList | null) => {
    if (!files) return;
    if (!isSupabaseConfigured()) {
      toast({ variant: "destructive", title: "Supabase Not Configured", description: "Image upload is currently disabled." });
      return;
    }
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
        const { data, error } = await supabase.storage.from(BUCKET_NAME).upload(fileName, optimizedFile, { 
          contentType: 'image/jpeg',
          upsert: false
        });
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
        setProductForm(prev => ({ ...prev, imageUrls: [...prev.imageUrls, publicUrl] }));
        toast({ title: "Asset Synced (Compressed)" });
      } catch (error: any) {
        console.error("Storage Error:", error);
        toast({ variant: "destructive", title: "Upload Failed", description: error.message || "Failed to connect to storage." });
      } finally {
        setIsUploadingBatch(prev => prev.filter(i => i !== nextIdx));
      }
    }
  };

  // --- PRODUCT ACTIONS ---
  const [productForm, setProductForm] = useState({ 
    id: '', name: '', price: '', originalPrice: '', category: '', subCategory: '', tags: '', imageUrls: [] as string[], description: '', stockStatus: 'In Stock', isActive: true, isFlashSale: false, applyDeliveryCharge: true 
  });
  const [isEditing, setIsEditing] = useState(false);

  const resetProductForm = () => {
    setProductForm({ 
      id: '', name: '', price: '', originalPrice: '', category: categories?.[0]?.name || '', subCategory: '', tags: '', imageUrls: [], description: '', stockStatus: 'In Stock', isActive: true, isFlashSale: false, applyDeliveryCharge: true 
    });
    setIsEditing(false);
  };

  const startEditProduct = (p: any) => {
    setProductForm({ 
      id: p.id, name: p.name, price: p.price.toString(), originalPrice: (p.originalPrice || 0).toString(), category: p.category, subCategory: p.subCategory || '', tags: Array.isArray(p.tags) ? p.tags.join(', ') : '', imageUrls: p.imageUrls || [], description: p.description || '', stockStatus: p.stockStatus || 'In Stock', isActive: p.isActive !== false, isFlashSale: !!p.isFlashSale, applyDeliveryCharge: p.applyDeliveryCharge !== false 
    });
    setIsEditing(true); 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publishProduct = () => {
    if (!productForm.name || !productForm.price || productForm.imageUrls.length === 0) { 
      toast({ variant: "destructive", title: "Error", description: "Missing Name, Price or Image." }); 
      return; 
    }
    const pid = isEditing ? productForm.id : crypto.randomUUID();
    const priceNum = parseInt(productForm.price);
    const originalPriceNum = productForm.originalPrice ? parseInt(productForm.originalPrice) : 0;
    let discountPercentage = 0;
    if (originalPriceNum > priceNum) discountPercentage = Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100);
    const tagsArray = productForm.tags.split(',').map(t => t.trim()).filter(t => t !== '');

    const payload = { 
      id: pid, name: productForm.name, price: priceNum, originalPrice: originalPriceNum, discountPercentage, imageUrls: productForm.imageUrls, category: productForm.category || (categories?.[0]?.name || 'Uncategorized'), subCategory: productForm.subCategory, tags: tagsArray, stockStatus: productForm.stockStatus, isActive: productForm.isActive, description: productForm.description, isFlashSale: productForm.isFlashSale, applyDeliveryCharge: productForm.applyDeliveryCharge, updatedAt: new Date().toISOString() 
    };
    if (!isEditing) (payload as any).createdAt = new Date().toISOString();
    setDocumentNonBlocking(doc(db, 'products', pid), payload, { merge: true });
    toast({ title: isEditing ? "Updated" : "Deployed" }); resetProductForm();
  };

  const handleProductDelete = async (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এই প্রোডাক্টটি মুছে ফেলতে চান? এটি স্টোরেজ থেকেও সব ছবি মুছে ফেলবে।")) return;
    
    const productToDelete = products?.find(p => p.id === productId);
    try {
      // 1. Delete images from Supabase Storage
      if (productToDelete?.imageUrls && productToDelete.imageUrls.length > 0) {
        const pathsToDelete = productToDelete.imageUrls.map((url: string) => {
          try { 
            const parts = url.split('/'); 
            return parts[parts.length - 1]; 
          } catch (e) { return null; }
        }).filter((p: any) => p !== null);

        if (pathsToDelete.length > 0 && isSupabaseConfigured()) {
          const { error: storageError } = await supabase.storage.from(BUCKET_NAME).remove(pathsToDelete);
          if (storageError) {
            console.warn("Storage deletion error (continuing with DB deletion):", storageError);
          }
        }
      }

      // 2. Delete document from Firestore
      await deleteDoc(doc(db, 'products', productId));
      toast({ title: "Deleted Successfully", description: "Record and assets cleared." });
    } catch (err: any) {
      console.error("Delete Failed:", err);
      toast({ variant: "destructive", title: "Deletion Failed", description: err.message || "Failed to delete product." });
    }
  };

  // --- CATEGORY ACTIONS ---
  const [catName, setCatName] = useState('');
  const addCategory = () => {
    if (!catName) return;
    const cid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'categories', cid), { id: cid, name: catName, order: (categories?.length || 0) + 1 }, { merge: true });
    setCatName(''); toast({ title: "Category Added" });
  };

  // --- IDENTITY ACTIONS ---
  const [identityForm, setIdentityForm] = useState<any>({});
  useEffect(() => { if (settings) setIdentityForm(settings); }, [settings]);
  const saveIdentity = () => {
    setDocumentNonBlocking(settingsRef, identityForm, { merge: true });
    toast({ title: "Identity Saved" });
  };

  // --- BANNER ACTIONS ---
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '', imageUrl: '' });
  const addBanner = () => {
    if (!bannerForm.title || !bannerForm.imageUrl) return;
    const bid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'banners', bid), { ...bannerForm, id: bid, order: (banners?.length || 0) + 1 }, { merge: true });
    setBannerForm({ title: '', subtitle: '', imageUrl: '' });
    toast({ title: "Banner Added" });
  };

  // --- BRAND ACTIONS ---
  const [brandForm, setBrandForm] = useState({ name: '', logoUrl: '' });
  const addBrand = () => {
    if (!brandForm.name || !brandForm.logoUrl) return;
    const brid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'brands', brid), { ...brandForm, id: brid, order: (brands?.length || 0) + 1 }, { merge: true });
    setBrandForm({ name: '', logoUrl: '' });
    toast({ title: "Brand Added" });
  };

  // --- LANDING PAGE ACTIONS ---
  const [campaignForm, setCampaignForm] = useState({ slug: '', title: '', description: '', bannerUrl: '', category: '', isActive: true });
  const addCampaign = () => {
    if (!campaignForm.slug || !campaignForm.title) return;
    const lpid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'landing-pages', lpid), { ...campaignForm, id: lpid, createdAt: new Date().toISOString() }, { merge: true });
    setCampaignForm({ slug: '', title: '', description: '', bannerUrl: '', category: '', isActive: true });
    toast({ title: "Campaign Generated" });
  };

  // --- TRUST CHECK ---
  const [trustPhone, setTrustPhone] = useState('');
  const checkTrust = async () => {
    if (!trustPhone) return;
    setTrustLoading(prev => ({ ...prev, current: true }));
    const result = await getCustomerTrustScore(trustPhone);
    setTrustResults(prev => ({ ...prev, [trustPhone]: result }));
    setTrustLoading(prev => ({ ...prev, current: false }));
  };

  // Reusable Image Upload Component UI
  const ImageUploader = ({ label, currentUrl, onUpload, isUploading }: { label: string, currentUrl?: string, onUpload: (file: File) => void, isUploading?: boolean }) => (
    <div className="space-y-3">
      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">{label}</Label>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-32 aspect-square rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-900 relative overflow-hidden group">
          {currentUrl ? (
            <img src={currentUrl} className="w-full h-full object-cover" alt="Preview" />
          ) : (
            <LucideImageIcon className="w-6 h-6 text-slate-300" />
          )}
          {isUploading && <div className="absolute inset-0 bg-white/60 dark:bg-black/60 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}
        </div>
        <div className="flex-1 flex flex-col justify-center gap-2">
          <label className="inline-flex">
            <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} accept="image/*" />
            <div className="flex items-center gap-3 px-6 h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 transition-all font-black uppercase text-[10px] tracking-widest shadow-sm">
              <Upload className="w-4 h-4" /> Direct Upload
            </div>
          </label>
          <p className="text-[9px] text-muted-foreground font-medium px-1">Selected file will be compressed and uploaded instantly to Supabase.</p>
        </div>
      </div>
    </div>
  );

  if (isSyncing) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950"><LoadingSpinner /></div>;
  if (!loggedUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-sm">
          <Card className="border-none shadow-2xl rounded-[3rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl">
            <CardHeader className="text-center pt-12 pb-8">
              <div className="mx-auto mb-6 bg-primary/10 w-24 h-24 rounded-[2rem] flex items-center justify-center text-primary shadow-inner">
                {isProcessing ? <Loader2 className="w-12 h-12 animate-spin" /> : <Monitor className="w-12 h-12" />}
              </div>
              <CardTitle className="text-3xl font-black uppercase tracking-tighter text-slate-900 dark:text-white">Admin <span className="text-primary">App</span></CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-2">Authorized Access Only</p>
            </CardHeader>
            <CardContent className="px-10 pb-16">
              {authError && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-[10px] font-bold text-red-600 uppercase text-center">{authError}</div>}
              <form onSubmit={handleEmailAuth} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Identity</Label>
                  <Input type="email" className="h-14 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Email Address" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Key</Label>
                  <Input type="password" className="h-14 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
                </div>
                <Button className="w-full h-16 bg-primary font-black rounded-2xl uppercase text-sm shadow-2xl shadow-primary/30 text-white" disabled={isProcessing}>{isProcessing ? "Connecting..." : "Open Terminal"}</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-32">
      {/* Configuration Status Banner */}
      {!isSupabaseConfigured() && (
        <div className="bg-amber-500 text-white p-3 text-center flex items-center justify-center gap-2 font-black uppercase text-[10px] tracking-widest animate-pulse">
          <AlertTriangle className="w-4 h-4" /> 
          Supabase Connection Required! Image uploads and deletion will not work until .env is fixed.
        </div>
      )}

      <div className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="container mx-auto px-4 max-w-5xl h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg"><LayoutDashboard className="w-5 h-5" /></div>
            <h1 className="text-sm font-black uppercase tracking-tighter text-slate-900 dark:text-white">Admin <span className="text-primary">Terminal</span></h1>
          </div>
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-10 h-10 p-0 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500"><MoreVertical className="w-5 h-5" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-[2rem] p-2 shadow-2xl mt-2">
                <DropdownMenuLabel className="text-[9px] font-black uppercase tracking-[0.2em] px-4 py-3">Navigation</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="grid grid-cols-1 gap-1 max-h-[60vh] overflow-y-auto no-scrollbar">
                  {ALL_MODULES.map(mod => (
                    <DropdownMenuItem 
                      key={mod.id} 
                      onClick={() => setActiveTab(mod.id as ModuleId)}
                      className={cn("rounded-2xl py-3 px-4 font-black uppercase text-[10px] tracking-widest", activeTab === mod.id ? "bg-primary text-white" : "text-muted-foreground")}
                    >
                      <div className="flex items-center gap-4">{mod.icon} {mod.name}</div>
                    </DropdownMenuItem>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" onClick={handleLogout} className="w-10 h-10 p-0 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-500"><LogOut className="w-5 h-5" /></Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-8 max-w-5xl">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px] font-black uppercase text-emerald-600 mb-2 tracking-widest flex items-center gap-2"><TrendingUp className="w-3 h-3" /> Today</h3><p className="text-2xl font-black tracking-tighter">৳ {stats.todayRevenue.toLocaleString()}</p></Card>
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px] font-black uppercase text-red-600 mb-2 tracking-widest flex items-center gap-2"><Clock className="w-3 h-3" /> Pending</h3><p className="text-2xl font-black tracking-tighter">{stats.pendingOrders}</p></Card>
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px] font-black uppercase text-blue-600 mb-2 tracking-widest flex items-center gap-2"><Users className="w-3 h-3" /> Traffic</h3><p className="text-2xl font-black tracking-tighter">{dailyVisitors?.count || 0}</p></Card>
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px] font-black uppercase text-purple-600 mb-2 tracking-widest flex items-center gap-2"><CalendarDays className="w-3 h-3" /> Monthly</h3><p className="text-2xl font-black tracking-tighter">৳ {stats.monthlyRevenue.toLocaleString()}</p></Card>
              </div>
              <Card className="p-10 rounded-[3rem] bg-slate-950 border-none shadow-xl text-center flex flex-col items-center"><div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-primary mb-4"><Coins className="w-8 h-8" /></div><h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-1">Lifetime Revenue</h3><p className="text-4xl font-black text-white tracking-tighter">৳ {stats.totalRevenue.toLocaleString()}</p></Card>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-8">
              <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-2xl p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">{isEditing ? <Pencil className="w-4 h-4 text-primary" /> : <PlusCircle className="w-4 h-4 text-primary" />} {isEditing ? 'Edit Asset' : 'New Asset'}</h2>
                  {isEditing && <Button variant="ghost" onClick={resetProductForm} className="text-red-500 uppercase text-[9px] font-black">Cancel</Button>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase ml-1 opacity-60">Asset Name</Label><Input value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label className="text-[9px] font-black uppercase ml-1 opacity-60">Sale Price</Label><Input value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-black" /></div>
                    <div className="space-y-2"><Label className="text-[9px] font-black uppercase ml-1 opacity-60">Original Price</Label><Input value={productForm.originalPrice} onChange={(e) => setProductForm({...productForm, originalPrice: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none opacity-50" /></div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase ml-1 opacity-60">Category</Label>
                    <Select value={productForm.category} onValueChange={(val) => setProductForm({...productForm, category: val})}>
                      <SelectTrigger className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none"><SelectValue /></SelectTrigger>
                      <SelectContent>{categories?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase ml-1 opacity-60">Tags (Comma separated)</Label><Input value={productForm.tags} onChange={(e) => setProductForm({...productForm, tags: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" /></div>
                </div>
                
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase">Gallery ({productForm.imageUrls.length}/5)</Label>
                  <div className="grid grid-cols-5 gap-3">
                    {[...Array(5)].map((_, idx) => (
                      <div key={idx} className="aspect-square rounded-2xl border-2 border-dashed bg-slate-50 dark:bg-slate-900 flex items-center justify-center relative overflow-hidden">
                        {productForm.imageUrls[idx] ? (
                          <>
                            <img src={productForm.imageUrls[idx]} className="w-full h-full object-cover" alt={`Gallery ${idx}`} />
                            <button onClick={() => setProductForm({...productForm, imageUrls: productForm.imageUrls.filter((_, i) => i !== idx)})} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"><X className="w-3 h-3" /></button>
                          </>
                        ) : (
                          <label className="cursor-pointer p-4">
                            <input type="file" multiple className="hidden" onChange={(e) => handleMultipleUploads(e.target.files)} accept="image/*" />
                            <Plus className="w-5 h-5 text-slate-400" />
                          </label>
                        )}
                        {isUploadingBatch.includes(idx) && <div className="absolute inset-0 bg-white/60 dark:bg-black/60 flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase ml-1 opacity-60">Specs / Details</Label>
                  <div className="flex items-center gap-2 mb-2 p-2 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 w-8 p-0" 
                      onClick={() => {
                        const textarea = textareaRef.current;
                        if (!textarea) return;
                        const start = textarea.selectionStart;
                        const end = textarea.selectionEnd;
                        const text = productForm.description;
                        const selected = text.substring(start, end);
                        const newText = text.substring(0, start) + `**${selected}**` + text.substring(end);
                        setProductForm({...productForm, description: newText});
                      }}
                    >
                      <Bold className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 w-8 p-0"
                      onClick={() => {
                        const textarea = textareaRef.current;
                        if (!textarea) return;
                        const start = textarea.selectionStart;
                        const text = productForm.description;
                        const newText = text.substring(0, start) + "\n- " + text.substring(start);
                        setProductForm({...productForm, description: newText});
                      }}
                    >
                      <ListIcon className="w-4 h-4" />
                    </Button>
                  </div>
                  <Textarea 
                    ref={textareaRef}
                    value={productForm.description} 
                    onChange={(e) => setProductForm({...productForm, description: e.target.value})} 
                    className="min-h-[150px] rounded-[2rem] bg-slate-50 dark:bg-slate-800 border-none" 
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl"><span>Active</span><Switch checked={productForm.isActive} onCheckedChange={(val) => setProductForm({...productForm, isActive: val})} /></div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl"><span>Flash Sale</span><Switch checked={productForm.isFlashSale} onCheckedChange={(val) => setProductForm({...productForm, isFlashSale: val})} /></div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl"><span>Shipping</span><Switch checked={productForm.applyDeliveryCharge} onCheckedChange={(val) => setProductForm({...productForm, applyDeliveryCharge: val})} /></div>
                </div>
                <Button onClick={publishProduct} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl">{isEditing ? 'Sync Changes' : 'Deploy Product'}</Button>
              </Card>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products?.map(p => (
                  <Card key={p.id} className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl overflow-hidden group">
                    <div className="aspect-square relative"><img src={p.imageUrls?.[0]} className="w-full h-full object-cover" alt={p.name} />
                      <div className="absolute top-3 right-3 flex flex-col gap-2 z-30 pointer-events-auto">
                        <button onClick={() => startEditProduct(p)} className="bg-white p-2 rounded-xl text-primary shadow-lg hover:scale-110 transition-transform"><Pencil className="w-4 h-4" /></button>
                        <button onClick={(e) => handleProductDelete(e, p.id)} className="bg-white p-2 rounded-xl text-red-500 shadow-lg hover:scale-110 transition-transform"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <div className="absolute top-3 left-3 z-30 pointer-events-auto">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            updateDocumentNonBlocking(doc(db, 'products', p.id), { isActive: !p.isActive });
                          }}
                          className={cn("p-2 rounded-xl shadow-lg transition-all", p.isActive ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500")}
                        >
                          {p.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="p-5 space-y-2"><h4 className="font-black uppercase text-[10px] truncate">{p.name}</h4><p className="text-primary font-black">৳ {p.price.toLocaleString()}</p></div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
              <h2 className="font-black uppercase text-sm flex items-center gap-2"><LayoutGrid className="w-4 h-4 text-primary" /> Manage Categories</h2>
              <div className="flex gap-3"><Input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="New Category Name" className="h-14 rounded-2xl" /><Button onClick={addCategory} className="h-14 px-8 bg-primary text-white rounded-2xl">Add</Button></div>
              <div className="space-y-2">{categories?.map(c => <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl"><span className="font-bold">{c.name}</span><Button variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'categories', c.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></Button></div>)}</div>
            </Card>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders?.map(order => (
                <Card key={order.id} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border-none shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div><h4 className="font-black text-lg">#{order.id.slice(0,8).toUpperCase()}</h4><p className="text-[10px] uppercase font-bold text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p></div>
                    <Badge className={order.status === 'pending' ? 'bg-red-500' : 'bg-emerald-500'}>{order.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div><p className="font-black uppercase text-primary mb-1">Customer</p><p>{order.customerInfo?.name}</p><p>{order.customerInfo?.phone}</p></div>
                    <div><p className="font-black uppercase text-primary mb-1">Shipping</p><p>{order.customerInfo?.fullAddress || order.customerInfo?.address}</p></div>
                  </div>
                  <Separator className="my-4" />
                  <div className="space-y-2">{order.cartItems?.map((item: any, i: number) => <div key={i} className="flex justify-between"><span>{item.name} x{item.quantity}</span><span>৳ {item.price * item.quantity}</span></div>)}</div>
                  <Separator className="my-4" />
                  <div className="flex justify-between font-black"><span>Total</span><span>৳ {order.total}</span></div>
                </Card>
              ))}
            </div>
          )}

          {activeTab === 'trustCheck' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
              <h2 className="font-black uppercase text-sm flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-red-500" /> Courier Trust Check</h2>
              <div className="flex gap-3"><Input value={trustPhone} onChange={(e) => setTrustPhone(e.target.value)} placeholder="01XXX-XXXXXX" className="h-14 rounded-2xl" /><Button onClick={checkTrust} disabled={trustLoading.current} className="h-14 px-8 bg-slate-950 text-white rounded-2xl">{trustLoading.current ? <Loader2 className="animate-spin" /> : 'Analyze'}</Button></div>
              {trustResults[trustPhone] && <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl mt-4"><pre className="text-[10px] overflow-auto">{JSON.stringify(trustResults[trustPhone], null, 2)}</pre></div>}
            </Card>
          )}

          {activeTab === 'design' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
              <h2 className="font-black uppercase text-sm flex items-center gap-2"><Settings2 className="w-4 h-4 text-primary" /> Site Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2"><Label>Store Name</Label><Input value={identityForm.storeName || ''} onChange={(e) => setIdentityForm({...identityForm, storeName: e.target.value})} className="h-12 rounded-xl" /></div>
                <div className="space-y-2"><Label>Primary Color (Hex)</Label><Input value={identityForm.primaryColor || ''} onChange={(e) => setIdentityForm({...identityForm, primaryColor: e.target.value})} className="h-12 rounded-xl" /></div>
                <div className="space-y-2"><Label>Owner Email (Login)</Label><Input value={identityForm.ownerEmail || ''} onChange={(e) => setIdentityForm({...identityForm, ownerEmail: e.target.value})} className="h-12 rounded-xl" /></div>
                <div className="space-y-2"><Label>Delivery Charge (BDT)</Label><Input type="number" value={identityForm.deliveryCharge || 0} onChange={(e) => setIdentityForm({...identityForm, deliveryCharge: parseInt(e.target.value)})} className="h-12 rounded-xl" /></div>
              </div>
              
              <Separator className="my-4" />
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <ImageUploader label="Store Logo" currentUrl={identityForm.logoUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, logoUrl: url}))} isUploading={isGenericUploading} />
                <ImageUploader label="Favicon (Tab Icon)" currentUrl={identityForm.faviconUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, faviconUrl: url}))} isUploading={isGenericUploading} />
                <ImageUploader label="PWA App Icon" currentUrl={identityForm.appIconUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, appIconUrl: url}))} isUploading={isGenericUploading} />
              </div>

              <div className="space-y-2"><Label>Footer Description</Label><Textarea value={identityForm.footerDescription || ''} onChange={(e) => setIdentityForm({...identityForm, footerDescription: e.target.value})} className="rounded-2xl min-h-[100px]" /></div>
              <Button onClick={saveIdentity} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl">Update Site Settings</Button>
            </Card>
          )}

          {activeTab === 'banners' && (
            <div className="space-y-8">
              <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
                <h2 className="font-black uppercase text-sm">Add Hero Banner</h2>
                <div className="grid grid-cols-1 gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input placeholder="Banner Title" value={bannerForm.title} onChange={(e) => setBannerForm({...bannerForm, title: e.target.value})} className="h-12 rounded-xl" />
                    <Input placeholder="Subtitle" value={bannerForm.subtitle} onChange={(e) => setBannerForm({...bannerForm, subtitle: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <ImageUploader label="Banner Visual (1920x650 recommended)" currentUrl={bannerForm.imageUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setBannerForm({...bannerForm, imageUrl: url}))} isUploading={isGenericUploading} />
                  <Button onClick={addBanner} className="bg-primary text-white font-black uppercase rounded-2xl h-14">Upload & Deploy Banner</Button>
                </div>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners?.map(b => (
                  <Card key={b.id} className="relative overflow-hidden rounded-3xl aspect-[21/9] border-none shadow-lg group">
                    <img src={b.imageUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700" alt={b.title} />
                    <div className="absolute inset-0 bg-black/40 p-6 flex flex-col justify-center text-white">
                      <h4 className="font-black text-lg">{b.title}</h4>
                      <p className="text-xs opacity-80">{b.subtitle}</p>
                      <Button variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))} className="absolute top-2 right-2 text-white hover:bg-red-500/20"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'popup' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
              <h2 className="font-black uppercase text-sm">Entry Popup Ad</h2>
              <div className="grid grid-cols-1 gap-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <span className="font-black uppercase text-[10px] tracking-widest">Enable Popup</span>
                  <Switch checked={popupConfig?.isActive || false} onCheckedChange={(val) => setDocumentNonBlocking(popupRef, { isActive: val }, { merge: true })} />
                </div>
                <ImageUploader label="Popup Creative" currentUrl={popupConfig?.imageUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setDocumentNonBlocking(popupRef, { imageUrl: url }, { merge: true }))} isUploading={isGenericUploading} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest ml-1">Target Link (Optional)</Label>
                    <Input placeholder="e.g. /products/xyz" value={popupConfig?.link || ''} onChange={(e) => setDocumentNonBlocking(popupRef, { link: e.target.value }, { merge: true })} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest ml-1">Display Time (Sec, 0 for manual)</Label>
                    <Input type="number" value={popupConfig?.displayTime || 0} onChange={(e) => setDocumentNonBlocking(popupRef, { displayTime: parseInt(e.target.value) }, { merge: true })} className="h-12 rounded-xl" />
                  </div>
                </div>
              </div>
              <Button className="w-full h-14 bg-slate-950 text-white rounded-2xl uppercase font-black tracking-widest text-[10px]">Sync Popup Config</Button>
            </Card>
          )}

          {activeTab === 'landing' && (
            <div className="space-y-8">
              <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
                <h2 className="font-black uppercase text-sm">Create Campaign Page</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label>Slug (e.g. eid-sale)</Label><Input value={campaignForm.slug} onChange={(e) => setCampaignForm({...campaignForm, slug: e.target.value})} className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label>Page Title</Label><Input value={campaignForm.title} onChange={(e) => setCampaignForm({...campaignForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
                  <div className="space-y-2">
                    <Label>Target Category</Label>
                    <Select value={campaignForm.category} onValueChange={(val) => setCampaignForm({...campaignForm, category: val})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Choose Category" /></SelectTrigger>
                      <SelectContent>{categories?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl"><span>Status</span><Switch checked={campaignForm.isActive} onCheckedChange={(val) => setCampaignForm({...campaignForm, isActive: val})} /></div>
                </div>
                <ImageUploader label="Campaign Hero Banner" currentUrl={campaignForm.bannerUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setCampaignForm({...campaignForm, bannerUrl: url}))} isUploading={isGenericUploading} />
                <Button onClick={addCampaign} className="w-full h-14 bg-primary text-white rounded-2xl uppercase font-black tracking-widest text-[10px]">Generate Landing Page</Button>
              </Card>
              <div className="space-y-3">
                {landingPages?.map(lp => (
                  <div key={lp.id} className="p-5 bg-white dark:bg-slate-900 rounded-[1.5rem] flex items-center justify-between shadow-md border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="font-black text-primary">/{lp.slug}</span>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">{lp.title}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={lp.isActive ? 'bg-emerald-500' : 'bg-slate-400'}>{lp.isActive ? 'Active' : 'Ended'}</Badge>
                      <Button variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'landing-pages', lp.id))} className="text-red-500 p-2"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'brands' && (
            <div className="space-y-8">
              <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
                <h2 className="font-black uppercase text-sm">Authorised Brands</h2>
                <div className="grid grid-cols-1 gap-6">
                  <Input placeholder="Brand Name" value={brandForm.name} onChange={(e) => setBrandForm({...brandForm, name: e.target.value})} className="h-12 rounded-xl" />
                  <ImageUploader label="Brand Logo (PNG recommended)" currentUrl={brandForm.logoUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setBrandForm({...brandForm, logoUrl: url}))} isUploading={isGenericUploading} />
                  <Button onClick={addBrand} className="w-full bg-primary text-white rounded-2xl h-14 uppercase font-black tracking-widest text-[10px]">Add Brand Identity</Button>
                </div>
              </Card>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {brands?.map(b => (
                  <div key={b.id} className="bg-white dark:bg-slate-900 p-4 rounded-[1.5rem] flex flex-col items-center gap-2 shadow-sm relative group border border-slate-100 dark:border-slate-800">
                    <img src={b.logoUrl} className="h-10 object-contain" alt={b.name} />
                    <button onClick={() => deleteDocumentNonBlocking(doc(db, 'brands', b.id))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"><X className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
              <h2 className="font-black uppercase text-sm">Payment Methods Display</h2>
              <div className="space-y-6">
                <ImageUploader label="Payments Banner (Landscape)" currentUrl={identityForm.paymentBannerUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, paymentBannerUrl: url}))} isUploading={isGenericUploading} />
                <Button onClick={saveIdentity} className="w-full h-16 bg-primary text-white rounded-2xl uppercase font-black shadow-xl">Sync Payment Banner</Button>
              </div>
              {identityForm.paymentBannerUrl && <div className="p-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] bg-slate-50 dark:bg-slate-900"><img src={identityForm.paymentBannerUrl} className="w-full h-auto rounded-xl shadow-inner" alt="Payments" /></div>}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
