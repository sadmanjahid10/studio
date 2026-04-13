
'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Package, 
  ShoppingBag, 
  LogOut, 
  LayoutDashboard, 
  Layout,
  Settings2,
  Loader2,
  Image as ImageIcon,
  Upload,
  Trash2,
  Megaphone,
  MousePointer2,
  Tag,
  CreditCard,
  LayoutGrid,
  Pencil,
  Users,
  CheckCircle2,
  MoreVertical,
  Menu as MenuIcon,
  ShieldAlert,
  Activity,
  X,
  Plus,
  Eye,
  EyeOff,
  ImageIcon as LucideImageIcon,
  AlertTriangle,
  ChevronRight,
  User,
  MessageSquare,
  Truck,
  Copy,
  Phone,
  Clock,
  BarChart3,
  Globe,
  Monitor,
  Cpu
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
import { collection, doc, query, orderBy, deleteDoc, getDoc } from 'firebase/firestore';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { clearAdminSessionAction, getAdminSessionAction, setAdminSessionAction } from '@/app/actions/auth';
import { createSteadfastOrder } from '@/app/actions/courier';
import { getCustomerTrustScore } from '@/app/actions/trust';
import LoadingSpinner from '@/components/LoadingSpinner';
import SalesAnalytics from '@/components/SalesAnalytics';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type ModuleId = 'dashboard' | 'inventory' | 'categories' | 'orders' | 'trustCheck' | 'design' | 'banners' | 'popup' | 'landing' | 'brands' | 'payments' | 'analytics';

const ALL_MODULES = [
  { id: 'inventory', name: 'Inventory', icon: <Package className="w-6 h-6" />, color: 'bg-emerald-500' },
  { id: 'categories', name: 'Categories', icon: <LayoutGrid className="w-6 h-6" />, color: 'bg-indigo-500' },
  { id: 'orders', name: 'Orders', icon: <ShoppingBag className="w-6 h-6" />, color: 'bg-orange-500' },
  { id: 'trustCheck', name: 'Trust Check', icon: <ShieldAlert className="w-6 h-6" />, color: 'bg-red-500' },
  { id: 'design', name: 'Identity', icon: <Settings2 className="w-6 h-6" />, color: 'bg-purple-500' },
  { id: 'banners', name: 'Banners', icon: <Layout className="w-6 h-6" />, color: 'bg-cyan-500' },
  { id: 'popup', name: 'Popup Ads', icon: <Megaphone className="w-6 h-6" />, color: 'bg-rose-500' },
  { id: 'landing', name: 'Campaigns', icon: <MousePointer2 className="w-6 h-6" />, color: 'bg-pink-500' },
  { id: 'brands', name: 'Brands', icon: <Tag className="w-6 h-6" />, color: 'bg-amber-500' },
  { id: 'payments', name: 'Payments', icon: <CreditCard className="w-6 h-6" />, color: 'bg-slate-700' },
  { id: 'analytics', name: 'Analytics', icon: <BarChart3 className="w-6 h-6" />, color: 'bg-blue-500' },
];

export default function AdminPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [loggedUser, setLoggedUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<ModuleId>('dashboard');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [storageStatus, setStorageStatus] = useState<'checking' | 'online' | 'error'>('checking');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(true);
  
  const [trustPhone, setTrustPhone] = useState('');
  const [trustLoading, setTrustLoading] = useState<Record<string, boolean>>({});
  const [trustResults, setTrustResults] = useState<Record<string, any>>({});
  const [courierLoading, setCourierLoading] = useState<Record<string, boolean>>({});

  // --- STORAGE HEALTH CHECK ---
  useEffect(() => {
    const verifyStorage = async () => {
      if (!isSupabaseConfigured()) {
        setStorageStatus('error');
        return;
      }
      try {
        const { error } = await supabase.storage.from('inventory-images').list('', { limit: 1 });
        if (error) throw error;
        setStorageStatus('online');
      } catch (err) {
        setStorageStatus('error');
      }
    };
    verifyStorage();
  }, []);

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

  // Visitor Stats
  const todayDate = new Date().toISOString().split('T')[0];
  const visitorRef = useMemoFirebase(() => doc(db, 'stats', 'visitors', 'daily', todayDate), [db, todayDate]);
  const { data: visitorData } = useDoc(visitorRef);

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
    setIsGenericUploading(true);
    try {
      const optimizedFile = await compressImage(file, 1200, 0.7, targetFormat);
      const ext = targetFormat === 'image/png' ? 'png' : 'jpg';
      const fileName = `upload-${Date.now()}-${Math.floor(Math.random()*1000)}.${ext}`;
      const { error } = await supabase.storage.from(BUCKET_NAME).upload(fileName, optimizedFile, { contentType: targetFormat });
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
        const { error } = await supabase.storage.from(BUCKET_NAME).upload(fileName, optimizedFile, { contentType: 'image/jpeg' });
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

  const toggleProductVisibility = (p: any) => {
    const newStatus = p.isActive === false ? true : false;
    updateDocumentNonBlocking(doc(db, 'products', p.id), { isActive: newStatus });
    toast({ title: newStatus ? "Product Visible" : "Product Hidden" });
  };

  const handleProductDelete = async (productId: string) => {
    if (!window.confirm("Permanently remove this asset?")) return;
    const pToDelete = products?.find(p => p.id === productId);
    try {
      if (pToDelete?.imageUrls?.length > 0 && storageStatus === 'online') {
        const paths = pToDelete.imageUrls.map((url: string) => url.split('/').pop()).filter(Boolean);
        await supabase.storage.from(BUCKET_NAME).remove(paths);
      }
      await deleteDoc(doc(db, 'products', productId));
      toast({ title: "Product Wiped" });
    } catch (err) {
      toast({ variant: "destructive", title: "Delete Error" });
    }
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
      note: order.customerInfo.note || "Dhaka Windows Order"
    });
    if (response.success) {
      toast({ title: "Steadfast Synced" });
      handleStatusUpdate(order.id, 'processing');
    } else {
      toast({ variant: "destructive", title: "Courier Error", description: response.message });
    }
    setCourierLoading(prev => ({ ...prev, [order.id]: false }));
  };

  // Stats Logic
  const newOrdersCount = orders?.filter(o => !o.isViewed).length || 0;
  const visitorsCount = visitorData?.count || 0;

  // Identity logic
  const [identityForm, setIdentityForm] = useState<any>({});
  useEffect(() => { if (settings) setIdentityForm(settings); }, [settings]);
  const saveIdentity = () => {
    setDocumentNonBlocking(settingsRef, identityForm, { merge: true });
    toast({ title: "Identity Saved" });
  };

  // UI Helper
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
      {/* Dynamic Health Header */}
      {storageStatus === 'error' && (
        <div className="bg-red-600 text-white p-3 text-center flex items-center justify-center gap-2 font-black uppercase text-[10px] tracking-widest shadow-lg animate-pulse">
          <AlertTriangle className="w-4 h-4" /> Storage Offline
        </div>
      )}
      {storageStatus === 'online' && (
        <div className="bg-emerald-500 text-white p-1 text-center flex items-center justify-center gap-2 font-black uppercase text-[8px] tracking-[0.3em] opacity-80">
          <CheckCircle2 className="w-3 h-3" /> Cloud Storage Active
        </div>
      )}

      <div className="container mx-auto px-4 pt-12 max-w-5xl">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-10">
              {/* Branding Header */}
              <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 dark:text-white leading-none">
                  Dhaka <span className="text-primary">Windows</span>
                </h1>
                <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Admin Terminal</p>
              </div>

              {/* App Summary Stats (Top Bar) */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl flex items-center justify-between p-6 overflow-hidden relative group">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-primary/5 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">New Orders</p>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-none">{newOrdersCount}</h3>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                </Card>
                <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl flex items-center justify-between p-6 overflow-hidden relative group">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Visitors Today</p>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-none">{visitorsCount}</h3>
                  </div>
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500">
                    <Users className="w-6 h-6" />
                  </div>
                </Card>
              </div>

              {/* App Launcher Grid (As requested like the screenshot) */}
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 md:gap-8 py-4">
                {ALL_MODULES.map((mod) => (
                  <button 
                    key={mod.id} 
                    onClick={() => setActiveTab(mod.id as ModuleId)}
                    className="flex flex-col items-center gap-4 transition-all group"
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl flex items-center justify-center text-white relative group-active:scale-90 transition-transform group-hover:shadow-primary/20 border border-transparent hover:border-primary/10">
                      <div className={cn("w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-inner", mod.color)}>
                        {mod.icon}
                      </div>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-primary transition-colors text-center">{mod.name}</span>
                  </button>
                ))}
                
                {/* Logout Button in Grid */}
                <button 
                  onClick={handleLogout}
                  className="flex flex-col items-center gap-4 transition-all group"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl flex items-center justify-center text-white relative group-active:scale-90 transition-transform border border-transparent hover:border-red-500/10">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-inner bg-slate-200 dark:bg-slate-800 text-slate-500 group-hover:bg-red-500 group-hover:text-white transition-all">
                      <LogOut className="w-6 h-6" />
                    </div>
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-red-500 transition-colors text-center">Sign Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Module Views */}
          {activeTab === 'analytics' && <SalesAnalytics orders={orders} products={products} />}

          {activeTab === 'inventory' && (
            <div className="space-y-8">
              <Card className="rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-2xl p-10 space-y-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Package className="text-primary" /> {isEditing ? 'Modify Asset' : 'Deploy New Asset'}</h2>
                  <Button variant="ghost" onClick={() => { if(isEditing) resetProductForm(); else setActiveTab('dashboard'); }} className="text-slate-400 uppercase text-[10px] font-black tracking-widest"><X className="w-4 h-4 mr-2" /> Back</Button>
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
                  <Label className="text-[10px] font-black uppercase ml-1">Asset Gallery ({productForm.imageUrls.length}/5)</Label>
                  <div className="grid grid-cols-5 gap-3">
                    {[...Array(5)].map((_, idx) => (
                      <div key={idx} className="aspect-square rounded-[1.5rem] border-2 border-dashed bg-slate-50 dark:bg-slate-900 flex items-center justify-center relative overflow-hidden">
                        {productForm.imageUrls[idx] ? (
                          <>
                            <img src={productForm.imageUrls[idx]} className="w-full h-full object-cover" alt="Asset" />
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
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <div className="space-y-0.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Visibility</Label>
                    <p className="text-[9px] text-muted-foreground">Show or hide this product from customers</p>
                  </div>
                  <Switch 
                    checked={productForm.isActive} 
                    onCheckedChange={(val) => setProductForm({...productForm, isActive: val})} 
                  />
                </div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase ml-1 opacity-60">Asset Details</Label><Textarea value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} className="min-h-[150px] rounded-[2rem] bg-slate-50 dark:bg-slate-800 border-none" /></div>
                <Button onClick={publishProduct} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl">{isEditing ? 'Sync Changes' : 'Deploy Product'}</Button>
              </Card>

              {/* Product List Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {products?.map(p => (
                  <Card key={p.id} className={cn("rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl overflow-hidden group transition-all", p.isActive === false && "opacity-50 grayscale-[0.5]")}>
                    <div className="aspect-square relative">
                      <img src={p.imageUrls?.[0]} className="w-full h-full object-cover" alt={p.name} />
                      <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEditProduct(p)} className="bg-white p-2 rounded-xl text-primary shadow-lg"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => toggleProductVisibility(p)} className="bg-white p-2 rounded-xl text-amber-500 shadow-lg">
                          {p.isActive !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button onClick={() => handleProductDelete(p.id)} className="bg-white p-2 rounded-xl text-red-500 shadow-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      {p.isActive === false && (
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                          <Badge className="bg-black/60 text-white font-black uppercase text-[8px] tracking-widest border-none">HIDDEN</Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h4 className="font-black uppercase text-[10px] truncate mb-1">{p.name}</h4>
                      <p className="text-primary font-black text-lg">৳ {p.price.toLocaleString()}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-8">
              <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="font-black uppercase text-sm flex items-center gap-3"><LayoutGrid className="text-primary" /> Product Categories</h2>
                  <Button variant="ghost" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[10px] font-black tracking-widest"><X className="w-4 h-4 mr-2" /> Back</Button>
                </div>
                <div className="flex gap-3 mb-10"><Input placeholder="Category Name" value={email} onChange={(e) => setEmail(e.target.value)} className="h-14 rounded-2xl bg-slate-50 border-none" /><Button onClick={() => { if(email) { const cid = crypto.randomUUID(); setDocumentNonBlocking(doc(db, 'categories', cid), { id: cid, name: email, order: (categories?.length || 0) + 1 }, { merge: true }); setEmail(''); toast({title: "Added"}); } }} className="h-14 px-10 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest">Add</Button></div>
                <div className="space-y-3">{categories?.map(c => <div key={c.id} className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl"><span className="font-black uppercase text-[10px] tracking-widest">{c.name}</span><Button variant="ghost" onClick={() => deleteDocumentNonBlocking(doc(db, 'categories', c.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></Button></div>)}</div>
              </Card>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between px-4">
                <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><ShoppingBag className="text-primary" /> Manage Orders</h2>
                <Button variant="ghost" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[10px] font-black tracking-widest"><X className="w-4 h-4 mr-2" /> Close</Button>
              </div>
              <div className="space-y-4">
                {orders?.map(order => {
                  const isExpanded = expandedOrderId === order.id;
                  const isNew = !order.isViewed;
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
                        <Badge className={cn("h-10 px-6 rounded-2xl font-black uppercase text-[10px] tracking-widest border-none shadow-lg", order.status === 'pending' ? "bg-amber-500 text-white" : "bg-blue-500 text-white")}>{order.status}</Badge>
                      </div>
                      {isExpanded && (
                        <div className="px-8 pb-10 animate-in slide-in-from-top-4 duration-500">
                          <Separator className="mb-8 opacity-50" />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">Client Identity</p>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] space-y-4">
                                  <div><p className="text-[9px] font-black uppercase opacity-40">Name</p><p className="font-black text-sm">{order.customerInfo.name}</p></div>
                                  <div><p className="text-[9px] font-black uppercase opacity-40">Phone</p><p className="font-black text-sm">{order.customerInfo.phone}</p></div>
                                  <div><p className="text-[9px] font-black uppercase opacity-40">Destination</p><p className="font-bold text-xs">{order.customerInfo.fullAddress || order.customerInfo.address}</p></div>
                                  <Button 
                                    onClick={(e) => { 
                                      e.stopPropagation(); 
                                      const text = `Name: ${order.customerInfo?.name}\nPhone: ${order.customerInfo?.phone}\nAddress: ${order.customerInfo?.fullAddress || order.customerInfo?.address}`;
                                      navigator.clipboard.writeText(text);
                                      toast({title: "Copied"});
                                    }} 
                                    className="w-full h-12 rounded-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-lg"
                                  >
                                    Copy Identity
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-6">
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">Order Status & Courier</p>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] space-y-6">
                                  <Select value={order.status} onValueChange={(val) => handleStatusUpdate(order.id, val)}>
                                    <SelectTrigger className="h-14 rounded-2xl bg-white dark:bg-slate-900 border-none"><SelectValue /></SelectTrigger>
                                    <SelectContent className="rounded-2xl"><SelectItem value="pending">Pending</SelectItem><SelectItem value="processing">Processing</SelectItem><SelectItem value="shipped">Shipped</SelectItem><SelectItem value="delivered">Delivered</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent>
                                  </Select>
                                  <Button onClick={(e) => { e.stopPropagation(); sendToSteadfast(order); }} disabled={courierLoading[order.id]} className="w-full h-16 bg-slate-950 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl">
                                    {courierLoading[order.id] ? <Loader2 className="animate-spin" /> : "Send to Steadfast"}
                                  </Button>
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

          {activeTab === 'design' && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-2xl space-y-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3"><Settings2 className="text-primary" /> Visual Identity</h2>
                <Button variant="ghost" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[10px] font-black tracking-widest"><X className="w-4 h-4 mr-2" /> Back</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2"><Label>Store Name</Label><Input value={identityForm.storeName || ''} onChange={(e) => setIdentityForm({...identityForm, storeName: e.target.value})} className="h-14 rounded-2xl" /></div>
                <div className="space-y-2"><Label>Brand Primary Color (Hex)</Label><Input value={identityForm.primaryColor || ''} onChange={(e) => setIdentityForm({...identityForm, primaryColor: e.target.value})} className="h-14 rounded-2xl" /></div>
              </div>
              <ImageUploader label="Main Store Logo (Auto PNG)" currentUrl={identityForm.logoUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, logoUrl: url}), 'image/png')} isUploading={isGenericUploading} />
              <Button onClick={saveIdentity} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-2xl">Save Site Identity</Button>
            </Card>
          )}

          {activeTab === 'banners' && (
            <div className="space-y-8">
              <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-2xl space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-black uppercase text-sm">Deploy Hero Banner</h2>
                  <Button variant="ghost" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[10px] font-black tracking-widest">Close</Button>
                </div>
                <ImageUploader label="Banner Visual" currentUrl={email} onUpload={(file) => handleSingleFileUpload(file, (url) => setEmail(url))} isUploading={isGenericUploading} />
                <Button onClick={() => { if(email) { const bid = crypto.randomUUID(); setDocumentNonBlocking(doc(db, 'banners', bid), { id: bid, imageUrl: email, title: 'Hero', order: 1 }, { merge: true }); setEmail(''); toast({title: "Deployed"}); } }} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl">Deploy Banner</Button>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {banners?.map(b => (
                  <Card key={b.id} className="relative overflow-hidden rounded-[2.5rem] aspect-[21/9] border-none shadow-xl">
                    <img src={b.imageUrl} className="w-full h-full object-cover" alt="Banner" />
                    <button onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))} className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-xl shadow-lg"><Trash2 className="w-4 h-4" /></button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'trustCheck' && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
              <h2 className="font-black uppercase text-sm flex items-center gap-3"><ShieldAlert className="text-red-500" /> Fraud & Trust Analytics</h2>
              <div className="flex gap-3"><Input value={trustPhone} onChange={(e) => setTrustPhone(e.target.value)} placeholder="01XXX-XXXXXX" className="h-14 rounded-2xl" /><Button onClick={async () => { if(trustPhone) { setTrustLoading(p => ({...p, manual: true})); const res = await getCustomerTrustScore(trustPhone); setTrustResults(p => ({...p, [trustPhone]: res})); setTrustLoading(p => ({...p, manual: false})); } }} disabled={trustLoading.manual} className="h-14 px-10 bg-slate-950 text-white rounded-2xl">{trustLoading.manual ? <Loader2 className="animate-spin" /> : 'Analyze'}</Button></div>
              {trustResults[trustPhone] && <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-[2rem] mt-4 overflow-auto"><pre className="text-xs font-mono">{JSON.stringify(trustResults[trustPhone], null, 2)}</pre></div>}
              <div className="pt-6 border-t border-border flex justify-end"><Button variant="ghost" onClick={() => setActiveTab('dashboard')} className="text-slate-400 font-black uppercase text-[10px]">Return to Dash</Button></div>
            </Card>
          )}

          {/* Simple Catch-all back button for other modules */}
          {['popup', 'landing', 'brands', 'payments'].includes(activeTab) && (
            <Card className="p-10 rounded-[3rem] bg-white dark:bg-slate-900 border-none shadow-2xl flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6 animate-pulse">
                <LayoutGrid className="w-10 h-10" />
              </div>
              <h2 className="text-xl font-black uppercase tracking-widest text-slate-400 mb-8">Feature Under Migration</h2>
              <Button onClick={() => setActiveTab('dashboard')} className="h-14 px-10 bg-slate-950 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest">Return to Dashboard</Button>
            </Card>
          )}

        </div>
      </div>
      
      {/* Floating Bottom Nav (App Feel) */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4 lg:hidden pointer-events-none">
        <div className="max-w-md mx-auto h-16 bg-slate-950 dark:bg-slate-900 rounded-full shadow-2xl flex items-center justify-around px-6 pointer-events-auto border border-white/5">
          <button onClick={() => setActiveTab('dashboard')} className={cn("p-2 transition-all", activeTab === 'dashboard' ? "text-primary" : "text-white/40")}><LayoutDashboard className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('orders')} className={cn("p-2 transition-all", activeTab === 'orders' ? "text-primary" : "text-white/40")}><ShoppingBag className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('inventory')} className={cn("p-2 transition-all", activeTab === 'inventory' ? "text-primary" : "text-white/40")}><Package className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('design')} className={cn("p-2 transition-all", activeTab === 'design' ? "text-primary" : "text-white/40")}><Settings2 className="w-6 h-6" /></button>
        </div>
      </div>
    </div>
  );
}
