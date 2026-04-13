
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
  AlertTriangle,
  ChevronRight,
  User,
  MessageSquare,
  Sparkles,
  Ban,
  Lock,
  SearchX,
  Mail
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

type ModuleId = 'analytics' | 'inventory' | 'categories' | 'orders' | 'trustCheck' | 'security' | 'design' | 'banners' | 'popup' | 'landing' | 'brands' | 'payments';

const ALL_MODULES = [
  { id: 'analytics', name: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, color: 'bg-blue-500' },
  { id: 'inventory', name: 'Inventory', icon: <Package className="w-5 h-5" />, color: 'bg-emerald-500' },
  { id: 'categories', name: 'Categories', icon: <LayoutGrid className="w-5 h-5" />, color: 'bg-indigo-500' },
  { id: 'orders', name: 'Orders', icon: <ShoppingBag className="w-5 h-5" />, color: 'bg-orange-500' },
  { id: 'trustCheck', name: 'Trust Check', icon: <ShieldAlert className="w-5 h-5" />, color: 'bg-red-500' },
  { id: 'security', name: 'Security', icon: <Lock className="w-5 h-5" />, color: 'bg-slate-900' },
  { id: 'design', name: 'Identity', icon: <Settings2 className="w-5 h-5" />, color: 'bg-purple-500' },
  { id: 'banners', name: 'Banners', icon: <Layout className="w-5 h-5" />, color: 'bg-cyan-500' },
  { id: 'popup', name: 'Popup Ads', icon: <Megaphone className="w-5 h-5" />, color: 'bg-rose-500' },
  { id: 'landing', name: 'Campaigns', icon: <MousePointer2 className="w-5 h-5" />, color: 'bg-pink-500' },
  { id: 'brands', name: 'Brands', icon: <Tag className="w-5 h-5" />, color: 'bg-amber-500' },
  { id: 'payments', name: 'Payments', icon: <CreditCard className="w-5 h-5" />, color: 'bg-slate-700' },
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
  
  const [trustPhone, setTrustPhone] = useState('');
  const [trustLoading, setTrustLoading] = useState<Record<string, boolean>>({});
  const [trustResults, setTrustResults] = useState<Record<string, any>>({});
  const [courierLoading, setCourierLoading] = useState<Record<string, boolean>>({});

  const [securityValue, setSecurityValue] = useState('');
  const [securityType, setSecurityType] = useState<'phone' | 'email'>('phone');
  const [securityReason, setSecurityReason] = useState('');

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

  const blockedRef = useMemoFirebase(() => query(collection(db, 'blocked-users'), orderBy('createdAt', 'desc')), [db]);
  const { data: blockedUsers } = useCollection(blockedRef);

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
  
  const compressImage = (file: File, maxWidth = 1200, quality = 0.7, format = 'image/jpeg'): Promise<Blob> => {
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
          canvas.toBlob((blob) => resolve(blob as Blob), format, format === 'image/png' ? undefined : quality);
        };
      };
    });
  };

  const handleSingleFileUpload = async (file: File | null, onComplete: (url: string) => void, targetFormat = 'image/jpeg') => {
    if (!file) return;
    if (!isSupabaseConfigured()) {
      toast({ variant: "destructive", title: "Supabase Not Configured", description: "Please check your Supabase URL and Key." });
      return;
    }
    setIsGenericUploading(true);
    try {
      const optimizedFile = await compressImage(file, 1200, 0.7, targetFormat);
      const ext = targetFormat === 'image/png' ? 'png' : 'jpg';
      const fileName = `upload-${Date.now()}-${Math.floor(Math.random()*1000)}.${ext}`;
      const { data, error } = await supabase.storage.from(BUCKET_NAME).upload(fileName, optimizedFile, { 
        contentType: targetFormat,
        upsert: false
      });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
      onComplete(publicUrl);
      toast({ title: "Upload Success" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Upload Error", description: error.message });
    } finally {
      setIsGenericUploading(false);
    }
  };

  const handleMultipleUploads = async (files: FileList | null) => {
    if (!files) return;
    const filesArray = Array.from(files);
    for (const file of filesArray) {
      if (productForm.imageUrls.length >= 5) break;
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
      } catch (error: any) {
        toast({ variant: "destructive", title: "Upload Failed" });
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

  const handleProductDelete = async (productId: string) => {
    if (!window.confirm("Permanently remove this asset and all images?")) return;
    const pToDelete = products?.find(p => p.id === productId);
    try {
      if (pToDelete?.imageUrls?.length > 0 && isSupabaseConfigured()) {
        const paths = pToDelete.imageUrls.map((url: string) => url.split('/').pop()).filter(Boolean);
        await supabase.storage.from(BUCKET_NAME).remove(paths);
      }
      await deleteDoc(doc(db, 'products', productId));
      toast({ title: "Product Wiped" });
    } catch (err) {
      toast({ variant: "destructive", title: "Delete Error" });
    }
  };

  const toggleProductStatus = (p: any) => {
    updateDocumentNonBlocking(doc(db, 'products', p.id), { isActive: !p.isActive });
    toast({ title: p.isActive ? "Hidden" : "Live" });
  };

  // --- CATEGORY ACTIONS ---
  const [catName, setCatName] = useState('');
  const addCategory = () => {
    if (!catName) return;
    const cid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'categories', cid), { id: cid, name: catName, order: (categories?.length || 0) + 1 }, { merge: true });
    setCatName('');
  };

  // --- ORDER ACTIONS ---
  const handleStatusUpdate = (orderId: string, newStatus: string) => {
    updateDocumentNonBlocking(doc(db, 'orders', orderId), { status: newStatus });
    toast({ title: "Status Synced" });
  };

  const handleToggleOrderExpansion = (order: any) => {
    const isCurrentlyExpanded = expandedOrderId === order.id;
    setExpandedOrderId(isCurrentlyExpanded ? null : order.id);
    if (!isCurrentlyExpanded && !order.isViewed) {
      updateDocumentNonBlocking(doc(db, 'orders', order.id), { isViewed: true });
    }
  };

  const sendToSteadfast = async (order: any) => {
    setCourierLoading(prev => ({ ...prev, [order.id]: true }));
    const response = await createSteadfastOrder({
      invoice: order.id.slice(0, 8).toUpperCase(),
      recipient_name: order.customerInfo.name,
      recipient_phone: order.customerInfo.phone,
      recipient_address: order.customerInfo.fullAddress || order.customerInfo.address,
      cod_amount: order.total,
      note: order.customerInfo.note || "Dhaka Windows Hardware"
    });
    if (response.success) {
      toast({ title: "Steadfast Synced" });
      handleStatusUpdate(order.id, 'processing');
    } else {
      toast({ variant: "destructive", title: "Courier Error", description: response.message });
    }
    setCourierLoading(prev => ({ ...prev, [order.id]: false }));
  };

  const runOrderTrustCheck = async (phone: string) => {
    setTrustLoading(prev => ({ ...prev, [phone]: true }));
    const result = await getCustomerTrustScore(phone);
    setTrustResults(prev => ({ ...prev, [phone]: result }));
    setTrustLoading(prev => ({ ...prev, [phone]: false }));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Copied!", description: `${label} copied to clipboard.` });
    }).catch(() => {
      toast({ variant: "destructive", title: "Copy Failed", description: "Please copy manually." });
    });
  };

  // --- SECURITY / BLOCKING ---
  const handleBlockUser = (type: 'phone' | 'email', value: string, reason: string = 'Manual Block') => {
    if (!value) return;
    const bid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'blocked-users', bid), {
      id: bid,
      type,
      value: value.trim(),
      reason,
      createdAt: new Date().toISOString()
    }, { merge: true });
    toast({ title: "Target Blocked", description: `${value} added to blacklist.` });
    setSecurityValue('');
    setSecurityReason('');
  };

  const unblockUser = (id: string) => {
    deleteDocumentNonBlocking(doc(db, 'blocked-users', id));
    toast({ title: "Access Restored", description: "User removed from blacklist." });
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
  };

  // --- BRAND ACTIONS ---
  const [brandForm, setBrandForm] = useState({ name: '', logoUrl: '' });
  const addBrand = () => {
    if (!brandForm.name || !brandForm.logoUrl) return;
    const brid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'brands', brid), { ...brandForm, id: brid, order: (brands?.length || 0) + 1 }, { merge: true });
    setBrandForm({ name: '', logoUrl: '' });
  };

  // --- LANDING PAGE ACTIONS ---
  const [campaignForm, setCampaignForm] = useState({ slug: '', title: '', description: '', bannerUrl: '', category: '', isActive: true });
  const addCampaign = () => {
    if (!campaignForm.slug || !campaignForm.title) return;
    const lpid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'landing-pages', lpid), { ...campaignForm, id: lpid, createdAt: new Date().toISOString() }, { merge: true });
    setCampaignForm({ slug: '', title: '', description: '', bannerUrl: '', category: '', isActive: true });
  };

  // UI Components
  const ImageUploader = ({ label, currentUrl, onUpload, isUploading }: { label: string, currentUrl?: string, onUpload: (file: File) => void, isUploading?: boolean }) => (
    <div className="space-y-3">
      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">{label}</Label>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-32 aspect-square rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-900 relative overflow-hidden group">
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
            <div className="flex items-center gap-3 px-6 h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl cursor-pointer hover:bg-slate-50 transition-all font-black uppercase text-[10px] tracking-widest shadow-sm">
              <Upload className="w-4 h-4" /> Direct Upload
            </div>
          </label>
          <p className="text-[9px] text-muted-foreground font-medium px-1">Optimized & Saved to Cloud</p>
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
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">Admin <span className="text-primary">Terminal</span></CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-2">Authorized Personnel Only</p>
            </CardHeader>
            <CardContent className="px-10 pb-16">
              {authError && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-[10px] font-bold text-red-600 uppercase text-center">{authError}</div>}
              <form onSubmit={handleEmailAuth} className="space-y-6">
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Identity</Label><Input type="email" className="h-14 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Key</Label><Input type="password" className="h-14 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
                <Button className="w-full h-16 bg-primary font-black rounded-2xl uppercase text-sm shadow-2xl text-white" disabled={isProcessing}>{isProcessing ? "Verifying..." : "Access Console"}</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] dark:bg-slate-950 min-h-screen pb-32">
      {!isSupabaseConfigured() && (
        <div className="bg-amber-500 text-white p-3 text-center flex items-center justify-center gap-2 font-black uppercase text-[10px] tracking-widest">
          <AlertTriangle className="w-4 h-4" /> Supabase Connection Error
        </div>
      )}

      {/* Header App-like */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="container mx-auto px-4 max-w-5xl h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('analytics')}>
            <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg"><Activity className="w-5 h-5" /></div>
            <div>
              <h1 className="text-xs font-black uppercase tracking-tighter">Dhaka Windows</h1>
              <p className="text-[8px] font-black text-primary uppercase tracking-[0.2em]">Operational Console</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800 px-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                  <MenuIcon className="w-4 h-4" /> {activeTab}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-[2rem] p-2 shadow-2xl">
                <DropdownMenuLabel className="text-[9px] font-black uppercase px-4 py-3">Navigation</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="grid grid-cols-1 gap-1 max-h-[60vh] overflow-y-auto no-scrollbar">
                  {ALL_MODULES.map(mod => (
                    <DropdownMenuItem 
                      key={mod.id} 
                      onClick={() => setActiveTab(mod.id as ModuleId)}
                      className={cn("rounded-2xl py-3 px-4 font-black uppercase text-[10px] tracking-widest cursor-pointer", activeTab === mod.id ? "bg-primary text-white" : "text-muted-foreground")}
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
              {/* Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px] font-black uppercase text-emerald-600 mb-2 tracking-widest flex items-center gap-2"><TrendingUp className="w-3 h-3" /> Today</h3><p className="text-2xl font-black tracking-tighter">৳ {stats.todayRevenue.toLocaleString()}</p></Card>
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px] font-black uppercase text-red-600 mb-2 tracking-widest flex items-center gap-2"><Clock className="w-3 h-3" /> Pending</h3><p className="text-2xl font-black tracking-tighter">{stats.pendingOrders}</p></Card>
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px] font-black uppercase text-blue-600 mb-2 tracking-widest flex items-center gap-2"><Users className="w-3 h-3" /> Traffic</h3><p className="text-2xl font-black tracking-tighter">{dailyVisitors?.count || 0}</p></Card>
                <Card className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl"><h3 className="text-[9px) font-black uppercase text-purple-600 mb-2 tracking-widest flex items-center gap-2"><CalendarDays className="w-3 h-3" /> Monthly</h3><p className="text-2xl font-black tracking-tighter">৳ {stats.monthlyRevenue.toLocaleString()}</p></Card>
              </div>

              {/* Module Launchpad */}
              <div className="space-y-4">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">App Launchpad</h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                  {ALL_MODULES.filter(m => m.id !== 'analytics').map((mod) => (
                    <button 
                      key={mod.id} 
                      onClick={() => setActiveTab(mod.id as ModuleId)}
                      className="flex flex-col items-center gap-3 p-6 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-lg hover:scale-105 active:scale-95 transition-all group border border-transparent hover:border-primary/20"
                    >
                      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-inner transition-transform group-hover:rotate-12", mod.color)}>
                        {mod.icon}
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-tight text-slate-600 dark:text-slate-400 group-hover:text-primary">{mod.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Card className="p-10 rounded-[3rem] bg-slate-950 border-none shadow-2xl text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-3xl bg-white/10 flex items-center justify-center text-primary mx-auto mb-4"><Coins className="w-8 h-8" /></div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-1">Total Lifetime Revenue</h3>
                  <p className="text-4xl font-black text-white tracking-tighter">৳ {stats.totalRevenue.toLocaleString()}</p>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-8">
              <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-3"><Package className="text-primary" /> {isEditing ? 'Asset Modification' : 'Asset Deployment'}</h2>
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
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase ml-1 opacity-60">Tags</Label><Input value={productForm.tags} onChange={(e) => setProductForm({...productForm, tags: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Tag1, Tag2" /></div>
                </div>
                
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase">Asset Gallery ({productForm.imageUrls.length}/5)</Label>
                  <div className="grid grid-cols-5 gap-3">
                    {[...Array(5)].map((_, idx) => (
                      <div key={idx} className="aspect-square rounded-3xl border-2 border-dashed bg-slate-50 dark:bg-slate-900 flex items-center justify-center relative overflow-hidden">
                        {productForm.imageUrls[idx] ? (
                          <>
                            <img src={productForm.imageUrls[idx]} className="w-full h-full object-cover" alt={`Asset ${idx}`} />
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

                <div className="space-y-2"><Label className="text-[9px] font-black uppercase ml-1 opacity-60">Asset Details</Label><Textarea ref={textareaRef} value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} className="min-h-[150px] rounded-[2rem] bg-slate-50 dark:bg-slate-800 border-none" /></div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-3xl"><span>Active</span><Switch checked={productForm.isActive} onCheckedChange={(val) => setProductForm({...productForm, isActive: val})} /></div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-3xl"><span>Flash</span><Switch checked={productForm.isFlashSale} onCheckedChange={(val) => setProductForm({...productForm, isFlashSale: val})} /></div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-3xl"><span>Shipping</span><Switch checked={productForm.applyDeliveryCharge} onCheckedChange={(val) => setProductForm({...productForm, applyDeliveryCharge: val})} /></div>
                </div>
                <Button onClick={publishProduct} className="w-full h-16 bg-primary text-white font-black uppercase rounded-[1.5rem] shadow-xl">{isEditing ? 'Sync Changes' : 'Deploy Product'}</Button>
              </Card>

              {/* Product Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products?.map(p => (
                  <Card key={p.id} className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl overflow-hidden group">
                    <div className="aspect-square relative">
                      <img src={p.imageUrls?.[0]} className="w-full h-full object-cover" alt={p.name} />
                      <div className="absolute top-3 right-3 flex flex-col gap-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => toggleProductStatus(p)} className={cn("p-2 rounded-xl shadow-lg", p.isActive ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500")}>
                          {p.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button onClick={() => startEditProduct(p)} className="bg-white p-2 rounded-xl text-primary shadow-lg"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleProductDelete(p.id)} className="bg-white p-2 rounded-xl text-red-500 shadow-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="p-5"><h4 className="font-black uppercase text-[10px] truncate">{p.name}</h4><p className="text-primary font-black">৳ {p.price.toLocaleString()}</p></div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
              <h2 className="font-black uppercase text-sm flex items-center gap-3"><LayoutGrid className="text-primary" /> Product Categories</h2>
              <div className="flex gap-3"><Input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category Name" className="h-14 rounded-2xl" /><Button onClick={addCategory} className="h-14 px-10 bg-primary text-white rounded-2xl">Add</Button></div>
              <div className="space-y-3">{categories?.map(c => <div key={c.id} className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl"><span className="font-black uppercase text-xs">{c.name}</span><Button variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'categories', c.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></Button></div>)}</div>
            </Card>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><ShoppingBag className="text-primary" /> Active Orders</h2>
                <Badge className="bg-primary/10 text-primary border-none px-4 py-2 rounded-full font-black text-[10px]">{orders?.length || 0} Total</Badge>
              </div>
              <div className="space-y-4">
                {orders?.map(order => {
                  const isExpanded = expandedOrderId === order.id;
                  const isNew = order.isViewed === false;
                  return (
                    <Card key={order.id} className={cn("rounded-[2.5rem] border border-transparent shadow-xl transition-all duration-500 overflow-hidden bg-white dark:bg-slate-900", isExpanded ? "ring-2 ring-primary/20" : "hover:border-primary/10", isNew && "border-red-500/20 bg-red-50/10")}>
                      <div onClick={() => handleToggleOrderExpansion(order)} className="p-8 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6 group">
                        <div className="flex items-center gap-6">
                          <div className={cn("w-14 h-14 rounded-3xl flex items-center justify-center transition-all", order.status === 'pending' ? "bg-amber-100 text-amber-600" : "bg-primary/10 text-primary")}>
                            <Package className="w-7 h-7" />
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h4 className="font-black text-xl tracking-tight">#{order.id.slice(0, 8).toUpperCase()}</h4>
                              {isNew && <Badge className="bg-red-500 text-white text-[8px] px-2 animate-pulse">NEW</Badge>}
                              <ChevronRight className={cn("w-5 h-5 text-muted-foreground transition-transform duration-500", isExpanded && "rotate-90")} />
                            </div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase flex items-center gap-2"><Clock className="w-3 h-3" /> {new Date(order.createdAt).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-8">
                          <div className="text-right hidden md:block"><p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Bill Amount</p><p className="font-black text-2xl text-primary leading-none">৳ {order.total.toLocaleString()}</p></div>
                          <Badge className={cn("h-10 px-6 rounded-2xl font-black uppercase text-[10px] tracking-widest border-none shadow-lg", order.status === 'pending' ? "bg-amber-500 text-white" : order.status === 'delivered' ? "bg-emerald-500 text-white" : "bg-blue-500 text-white")}>{order.status}</Badge>
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="px-8 pb-10 animate-in slide-in-from-top-4 duration-500">
                          <Separator className="mb-10 opacity-50" />
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                            <div className="lg:col-span-7 space-y-8">
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <h5 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2"><User className="w-4 h-4" /> Client Identity</h5>
                                  <div className="flex gap-2">
                                    <Button 
                                      onClick={(e) => { 
                                        e.stopPropagation(); 
                                        const text = `Name: ${order.customerInfo?.name}\nPhone: ${order.customerInfo?.phone}\nAddress: ${order.customerInfo?.fullAddress || order.customerInfo?.address}`;
                                        copyToClipboard(text, "Customer Data");
                                      }} 
                                      variant="ghost" 
                                      className="h-8 rounded-xl bg-primary/10 text-primary font-black uppercase text-[8px] tracking-widest gap-2"
                                    >
                                      <Copy className="w-3 h-3" /> Copy Full Identity
                                    </Button>
                                    <Button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleBlockUser('phone', order.customerInfo.phone, `Blocked from order #${order.id}`);
                                      }}
                                      className="h-8 rounded-xl bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white font-black uppercase text-[8px] tracking-widest gap-2 border-none"
                                    >
                                      <Ban className="w-3 h-3" /> Block User
                                    </Button>
                                  </div>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-border/50">
                                  <div className="flex items-center justify-between mb-1">
                                    <p className="font-black text-lg">{order.customerInfo?.name}</p>
                                    <button onClick={(e) => { e.stopPropagation(); copyToClipboard(order.customerInfo?.name, "Name"); }} className="p-2 hover:bg-primary/5 rounded-lg transition-all text-slate-400 hover:text-primary"><Copy className="w-3.5 h-3.5" /></button>
                                  </div>
                                  <div className="flex items-center gap-4 text-muted-foreground text-sm mb-4">
                                    <div className="flex items-center gap-2">
                                      <Phone className="w-4 h-4" /> {order.customerInfo?.phone}
                                      <button onClick={(e) => { e.stopPropagation(); copyToClipboard(order.customerInfo?.phone, "Phone"); }} className="p-1 hover:bg-primary/5 rounded-lg transition-all text-slate-400 hover:text-primary"><Copy className="w-3 h-3" /></button>
                                    </div>
                                    <Button onClick={(e) => { e.stopPropagation(); runOrderTrustCheck(order.customerInfo?.phone); }} className="h-7 px-3 text-[8px] font-black bg-primary/10 text-primary uppercase rounded-xl">Trust Check</Button>
                                  </div>
                                  {trustResults[order.customerInfo?.phone] && <div className="mb-4 p-4 bg-white dark:bg-slate-900 rounded-2xl text-[10px] border border-primary/10 max-h-32 overflow-auto"><pre className="font-mono">{JSON.stringify(trustResults[order.customerInfo?.phone], null, 2)}</pre></div>}
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                      <p className="text-[9px] font-black uppercase text-muted-foreground">Destination</p>
                                      <button onClick={(e) => { e.stopPropagation(); copyToClipboard(order.customerInfo?.fullAddress || order.customerInfo?.address, "Address"); }} className="p-1 hover:bg-primary/5 rounded-lg transition-all text-slate-400 hover:text-primary"><Copy className="w-3 h-3" /></button>
                                    </div>
                                    <p className="text-sm leading-relaxed font-bold">{order.customerInfo?.fullAddress || order.customerInfo?.address}</p>
                                  </div>
                                  {order.customerInfo?.note && <div className="mt-6 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl flex gap-3 text-amber-700 italic text-[11px] font-bold"><MessageSquare className="w-4 h-4" /> {order.customerInfo.note}</div>}
                                </div>
                              </div>
                              <div className="space-y-4">
                                <h5 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2"><Package className="w-4 h-4" /> Manifest</h5>
                                <div className="space-y-3">
                                  {order.cartItems?.map((item: any, idx: number) => (
                                    <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                                      <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">{item.quantity}x</div><p className="text-xs font-black line-clamp-1">{item.name}</p></div>
                                      <p className="text-xs font-black">৳ {(item.price * item.quantity).toLocaleString()}</p>
                                    </div>
                                  ))}
                                  <div className="pt-4 flex justify-between items-center border-t border-dashed"><p className="text-[10px] font-black uppercase text-muted-foreground">Final Bill</p><p className="text-2xl font-black text-primary">৳ {order.total.toLocaleString()}</p></div>
                                </div>
                              </div>
                            </div>
                            <div className="lg:col-span-5">
                              <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[2.5rem] border border-border/50 space-y-8">
                                <div className="space-y-3">
                                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Dispatch Status</Label>
                                  <Select value={order.status} onValueChange={(val) => handleStatusUpdate(order.id, val)}>
                                    <SelectTrigger className="h-14 rounded-2xl bg-white dark:bg-slate-900 border-none shadow-sm"><SelectValue /></SelectTrigger>
                                    <SelectContent className="rounded-2xl"><SelectItem value="pending">Pending</SelectItem><SelectItem value="processing">Processing</SelectItem><SelectItem value="shipped">Shipped</SelectItem><SelectItem value="delivered">Delivered</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent>
                                  </Select>
                                </div>
                                <Separator className="opacity-50" />
                                <div className="space-y-4">
                                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Courier Operations</p>
                                  <Button onClick={(e) => { e.stopPropagation(); sendToSteadfast(order); }} disabled={courierLoading[order.id]} className="w-full h-16 bg-slate-950 hover:bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl transition-all flex items-center justify-center gap-4">
                                    {courierLoading[order.id] ? <Loader2 className="animate-spin" /> : <Truck className="w-5 h-5" />} Send to Steadfast
                                  </Button>
                                  <p className="text-[9px] text-center text-muted-foreground font-bold px-4">Automated integration with Steadfast API</p>
                                </div>
                              </div>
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

          {activeTab === 'trustCheck' && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
              <h2 className="font-black uppercase text-sm flex items-center gap-3"><ShieldAlert className="text-red-500" /> Fraud & Trust Analytics</h2>
              <div className="flex gap-3"><Input value={trustPhone} onChange={(e) => setTrustPhone(e.target.value)} placeholder="01XXX-XXXXXX" className="h-14 rounded-2xl" /><Button onClick={async () => { if(trustPhone) { setTrustLoading(p => ({...p, manual: true})); const res = await getCustomerTrustScore(trustPhone); setTrustResults(p => ({...p, [trustPhone]: res})); setTrustLoading(p => ({...p, manual: false})); } }} disabled={trustLoading.manual} className="h-14 px-10 bg-slate-950 text-white rounded-2xl">{trustLoading.manual ? <Loader2 className="animate-spin" /> : 'Analyze'}</Button></div>
              {trustResults[trustPhone] && <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-[2rem] mt-4 overflow-auto"><pre className="text-xs font-mono">{JSON.stringify(trustResults[trustPhone], null, 2)}</pre></div>}
            </Card>
          )}

          {activeTab === 'security' && (
            <div className="space-y-8">
              <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
                <h2 className="font-black uppercase text-sm flex items-center gap-3"><Ban className="text-red-500" /> Blacklist Management</h2>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-3">
                    <Select value={securityType} onValueChange={(val: any) => setSecurityType(val)}>
                      <SelectTrigger className="h-14 rounded-2xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="phone">Phone Number</SelectItem>
                        <SelectItem value="email">Email Address</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-6">
                    <Input 
                      value={securityValue} 
                      onChange={(e) => setSecurityValue(e.target.value)} 
                      placeholder={securityType === 'phone' ? "01XXX-XXXXXX" : "name@example.com"} 
                      className="h-14 rounded-2xl" 
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Button onClick={() => handleBlockUser(securityType, securityValue, securityReason)} className="w-full h-14 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px]">Add to Blacklist</Button>
                  </div>
                </div>
                <Input value={securityReason} onChange={(e) => setSecurityReason(e.target.value)} placeholder="Reason for blocking (optional)" className="h-12 rounded-2xl opacity-70" />
              </Card>

              <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2">Currently Restricted ({blockedUsers?.length || 0})</h3>
                <div className="grid grid-cols-1 gap-3">
                  {blockedUsers && blockedUsers.length > 0 ? blockedUsers.map(u => (
                    <div key={u.id} className="p-6 bg-white dark:bg-slate-900 rounded-[2rem] flex items-center justify-between shadow-lg border border-red-500/5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-600">
                          {u.type === 'phone' ? <Phone className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-black text-sm">{u.value}</p>
                          <p className="text-[9px] font-bold text-muted-foreground uppercase mt-0.5 tracking-wider">{u.reason || 'No reason provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-[8px] font-black text-muted-foreground/40 uppercase hidden sm:block">{new Date(u.createdAt).toLocaleDateString()}</span>
                        <Button variant="ghost" onClick={() => unblockUser(u.id)} className="text-emerald-600 hover:bg-emerald-50 rounded-xl h-10 px-4 font-black uppercase text-[10px]">Restore Access</Button>
                      </div>
                    </div>
                  )) : (
                    <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200">
                      <Shield className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">No active restrictions</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'design' && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-10">
              <h2 className="font-black uppercase text-sm flex items-center gap-3"><Settings2 className="text-primary" /> Visual Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2"><Label>Store Display Name</Label><Input value={identityForm.storeName || ''} onChange={(e) => setIdentityForm({...identityForm, storeName: e.target.value})} className="h-14 rounded-2xl" /></div>
                <div className="space-y-2"><Label>Primary UI Color (Hex)</Label><Input value={identityForm.primaryColor || ''} onChange={(e) => setIdentityForm({...identityForm, primaryColor: e.target.value})} className="h-14 rounded-2xl" /></div>
                <div className="space-y-2"><Label>Login Identity (Owner Email)</Label><Input value={identityForm.ownerEmail || ''} onChange={(e) => setIdentityForm({...identityForm, ownerEmail: e.target.value})} className="h-14 rounded-2xl" /></div>
                <div className="space-y-2"><Label>Global Shipping Fee (BDT)</Label><Input type="number" value={identityForm.deliveryCharge || 0} onChange={(e) => setIdentityForm({...identityForm, deliveryCharge: parseInt(e.target.value)})} className="h-14 rounded-2xl" /></div>
              </div>
              <Separator />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <ImageUploader label="Main Store Logo (Auto PNG)" currentUrl={identityForm.logoUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, logoUrl: url}), 'image/png')} isUploading={isGenericUploading} />
                <ImageUploader label="Favicon (Auto PNG)" currentUrl={identityForm.faviconUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, faviconUrl: url}), 'image/png')} isUploading={isGenericUploading} />
                <ImageUploader label="PWA App Icon (Auto PNG)" currentUrl={identityForm.appIconUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, appIconUrl: url}), 'image/png')} isUploading={isGenericUploading} />
              </div>
              <div className="space-y-2"><Label>Footer Global Message</Label><Textarea value={identityForm.footerDescription || ''} onChange={(e) => setIdentityForm({...identityForm, footerDescription: e.target.value})} className="rounded-[2rem] min-h-[120px]" /></div>
              <Button onClick={saveIdentity} className="w-full h-16 bg-primary text-white font-black uppercase rounded-[1.5rem] shadow-2xl">Sync Site Identity</Button>
            </Card>
          )}

          {activeTab === 'banners' && (
            <div className="space-y-8">
              <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
                <h2 className="font-black uppercase text-sm">Deployment: Hero Banner</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input placeholder="Primary Title" value={bannerForm.title} onChange={(e) => setBannerForm({...bannerForm, title: e.target.value})} className="h-14 rounded-2xl" />
                  <Input placeholder="Asset Subtitle" value={bannerForm.subtitle} onChange={(e) => setBannerForm({...bannerForm, subtitle: e.target.value})} className="h-14 rounded-2xl" />
                </div>
                <ImageUploader label="Banner Creative (1920x650)" currentUrl={bannerForm.imageUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setBannerForm({...bannerForm, imageUrl: url}))} isUploading={isGenericUploading} />
                <Button onClick={addBanner} className="w-full h-16 bg-primary text-white font-black uppercase rounded-[1.5rem] shadow-xl">Deploy Banner Asset</Button>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {banners?.map(b => (
                  <Card key={b.id} className="relative overflow-hidden rounded-[2.5rem] aspect-[21/9] border-none shadow-xl group">
                    <img src={b.imageUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-1000" alt={b.title} />
                    <div className="absolute inset-0 bg-black/50 p-8 flex flex-col justify-center text-white"><h4 className="font-black text-xl mb-1">{b.title}</h4><p className="text-xs opacity-70 mb-4">{b.subtitle}</p><Button variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))} className="absolute top-4 right-4 text-white bg-white/10 hover:bg-red-500 rounded-2xl"><Trash2 className="w-4 h-4" /></Button></div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'popup' && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-10">
              <h2 className="font-black uppercase text-sm">Deployment: Entry Popup</h2>
              <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl"><span className="font-black uppercase text-[10px] tracking-widest">Visibility Status</span><Switch checked={popupConfig?.isActive || false} onCheckedChange={(val) => setDocumentNonBlocking(popupRef, { isActive: val }, { merge: true })} /></div>
              <ImageUploader label="Popup Visual Asset" currentUrl={popupConfig?.imageUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setDocumentNonBlocking(popupRef, { imageUrl: url }, { merge: true }))} isUploading={isGenericUploading} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Redirect Target (Optional)</Label><Input placeholder="/products/xyz" value={popupConfig?.link || ''} onChange={(e) => setDocumentNonBlocking(popupRef, { link: e.target.value }, { merge: true })} className="h-14 rounded-2xl" /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase ml-1">Display Persistence (Seconds)</Label><Input type="number" value={popupConfig?.displayTime || 0} onChange={(e) => setDocumentNonBlocking(popupRef, { displayTime: parseInt(e.target.value) }, { merge: true })} className="h-14 rounded-2xl" /></div>
              </div>
              <Button className="w-full h-16 bg-slate-950 text-white rounded-[1.5rem] uppercase font-black tracking-widest text-xs shadow-2xl">Sync Popup Configuration</Button>
            </Card>
          )}

          {activeTab === 'landing' && (
            <div className="space-y-8">
              <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
                <h2 className="font-black uppercase text-sm">Deployment: Campaign Portal</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input placeholder="Slug (e.g. eid-drop)" value={campaignForm.slug} onChange={(e) => setCampaignForm({...campaignForm, slug: e.target.value})} className="h-14 rounded-2xl" />
                  <Input placeholder="Portal Display Title" value={campaignForm.title} onChange={(e) => setCampaignForm({...campaignForm, title: e.target.value})} className="h-14 rounded-2xl" />
                  <Select value={campaignForm.category} onValueChange={(val) => setCampaignForm({...campaignForm, category: val})}><SelectTrigger className="h-14 rounded-2xl"><SelectValue placeholder="Target Category" /></SelectTrigger><SelectContent>{categories?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent></Select>
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl"><span>Portal Active</span><Switch checked={campaignForm.isActive} onCheckedChange={(val) => setCampaignForm({...campaignForm, isActive: val})} /></div>
                </div>
                <ImageUploader label="Hero Visual Asset" currentUrl={campaignForm.bannerUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setBannerForm({...campaignForm, bannerUrl: url}))} isUploading={isGenericUploading} />
                <Button onClick={addCampaign} className="w-full h-16 bg-primary text-white rounded-[1.5rem] uppercase font-black tracking-widest text-xs shadow-xl">Generate Campaign Portal</Button>
              </Card>
              <div className="space-y-4">
                {landingPages?.map(lp => (
                  <div key={lp.id} className="p-6 bg-white dark:bg-slate-900 rounded-[2rem] flex items-center justify-between shadow-lg border border-transparent hover:border-primary/10 transition-all">
                    <div><span className="font-black text-primary text-sm">/{lp.slug}</span><p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">{lp.title}</p></div>
                    <div className="flex items-center gap-4"><Badge className={lp.isActive ? 'bg-emerald-500' : 'bg-slate-400'}>{lp.isActive ? 'Active' : 'Offline'}</Badge><Button variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'landing-pages', lp.id))} className="text-red-500 p-2"><Trash2 className="w-5 h-5" /></Button></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'brands' && (
            <div className="space-y-8">
              <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
                <h2 className="font-black uppercase text-sm">Deployment: Authorized Brand</h2>
                <div className="grid grid-cols-1 gap-6">
                  <Input placeholder="Brand Identity Name" value={brandForm.name} onChange={(e) => setBrandForm({...brandForm, name: e.target.value})} className="h-14 rounded-2xl" />
                  <ImageUploader label="Brand Identity Visual (Auto PNG)" currentUrl={brandForm.logoUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setBrandForm({...brandForm, logoUrl: url}), 'image/png')} isUploading={isGenericUploading} />
                  <Button onClick={addBrand} className="w-full h-16 bg-primary text-white font-black uppercase shadow-2xl">Register Brand Identity</Button>
                </div>
              </Card>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-6">
                {brands?.map(b => (
                  <div key={b.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] flex flex-col items-center gap-2 shadow-xl relative group border border-transparent hover:border-primary/20 transition-all">
                    <img src={b.logoUrl} className="h-12 object-contain" alt={b.name} />
                    <button onClick={() => deleteDocumentNonBlocking(doc(db, 'brands', b.id))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all shadow-xl"><X className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-10">
              <h2 className="font-black uppercase text-sm">Deployment: Payment Information</h2>
              <ImageUploader label="Payment Methods Visual (Landscape)" currentUrl={identityForm.paymentBannerUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, paymentBannerUrl: url}))} isUploading={isGenericUploading} />
              <Button onClick={saveIdentity} className="w-full h-16 bg-primary text-white font-black uppercase rounded-[1.5rem] shadow-2xl">Sync Payment Manifest</Button>
              {identityForm.paymentBannerUrl && <div className="p-6 border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] bg-slate-50 dark:bg-slate-900"><img src={identityForm.paymentBannerUrl} className="w-full h-auto rounded-3xl shadow-inner" alt="Payments" /></div>}
            </Card>
          )}

        </div>
      </div>
      
      {/* Floating Bottom Nav for Mobile App feel */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4 lg:hidden pointer-events-none">
        <div className="max-w-md mx-auto h-16 bg-slate-950 dark:bg-slate-900 rounded-full shadow-2xl flex items-center justify-around px-6 pointer-events-auto border border-white/5">
          <button onClick={() => setActiveTab('analytics')} className={cn("p-2 transition-all", activeTab === 'analytics' ? "text-primary" : "text-white/40")}><LayoutDashboard className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('orders')} className={cn("p-2 transition-all", activeTab === 'orders' ? "text-primary" : "text-white/40")}><ShoppingBag className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('inventory')} className={cn("p-2 transition-all", activeTab === 'inventory' ? "text-primary" : "text-white/40")}><Package className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('design')} className={cn("p-2 transition-all", activeTab === 'design' ? "text-primary" : "text-white/40")}><Settings2 className="w-6 h-6" /></button>
        </div>
      </div>
    </div>
  );
}
