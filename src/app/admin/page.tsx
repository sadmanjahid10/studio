
'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  ShieldAlert,
  X,
  Plus,
  Eye,
  EyeOff,
  ImageIcon as LucideImageIcon,
  AlertTriangle,
  ChevronRight,
  Copy,
  Clock,
  BarChart3,
  Monitor,
  Facebook,
  Instagram,
  Mail,
  Phone,
  MapPin,
  Globe,
  Link as LinkIcon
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
  { id: 'inventory', name: 'Inventory', icon: <Package className="w-4 h-4" />, color: 'bg-emerald-500' },
  { id: 'categories', name: 'Categories', icon: <LayoutGrid className="w-4 h-4" />, color: 'bg-indigo-500' },
  { id: 'orders', name: 'Orders', icon: <ShoppingBag className="w-4 h-4" />, color: 'bg-orange-500' },
  { id: 'trustCheck', name: 'Trust Check', icon: <ShieldAlert className="w-4 h-4" />, color: 'bg-red-500' },
  { id: 'design', name: 'Identity', icon: <Settings2 className="w-4 h-4" />, color: 'bg-purple-500' },
  { id: 'banners', name: 'Banners', icon: <Layout className="w-4 h-4" />, color: 'bg-cyan-500' },
  { id: 'popup', name: 'Popup Ads', icon: <Megaphone className="w-4 h-4" />, color: 'bg-rose-500' },
  { id: 'landing', name: 'Campaigns', icon: <MousePointer2 className="w-4 h-4" />, color: 'bg-pink-500' },
  { id: 'brands', name: 'Brands', icon: <Tag className="w-4 h-4" />, color: 'bg-amber-500' },
  { id: 'payments', name: 'Payments', icon: <CreditCard className="w-4 h-4" />, color: 'bg-slate-700' },
  { id: 'analytics', name: 'Analytics', icon: <BarChart3 className="w-4 h-4" />, color: 'bg-blue-500' },
];

export default function AdminPage() {
  const db = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  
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

  const popupRef = useMemoFirebase(() => doc(db, 'settings', 'popup'), [db]);
  const { data: popupSettings } = useDoc(popupRef);

  const ordersRef = useMemoFirebase(() => query(collection(db, 'orders'), orderBy('createdAt', 'desc')), [db]);
  const { data: orders } = useCollection(ordersRef);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);

  const catsRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(catsRef);

  const brandsRef = useMemoFirebase(() => collection(db, 'brands'), [db]);
  const { data: brands } = useCollection(brandsRef);

  const landingsRef = useMemoFirebase(() => collection(db, 'landing-pages'), [db]);
  const { data: landingPages } = useCollection(landingsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners } = useCollection(bannersRef);

  const visitorRef = useMemoFirebase(() => doc(db, 'stats', 'visitors', 'daily', new Date().toISOString().split('T')[0]), [db]);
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
          toast({ title: "Authorized" });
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
    const newStatus = p.isActive === false;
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied" });
  };

  // Summary logic
  const newOrdersCount = orders?.filter(o => !o.isViewed).length || 0;
  const visitorsCount = visitorData?.count || 0;

  // Identity logic
  const [identityForm, setIdentityForm] = useState<any>({});
  useEffect(() => { if (settings) setIdentityForm(settings); }, [settings]);
  const saveIdentity = () => {
    setDocumentNonBlocking(settingsRef, identityForm, { merge: true });
    toast({ title: "Identity Saved" });
  };

  // Category Logic
  const [newCatName, setNewCatName] = useState('');
  const addCategory = () => {
    if (!newCatName) return;
    const cid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'categories', cid), { id: cid, name: newCatName, order: (categories?.length || 0) + 1 }, { merge: true });
    setNewCatName('');
    toast({ title: "Category Added" });
  };

  // Popup Logic
  const [popForm, setPopForm] = useState<any>({});
  useEffect(() => { if (popupSettings) setPopForm(popupSettings); }, [popupSettings]);
  const savePopup = () => {
    setDocumentNonBlocking(popupRef, popForm, { merge: true });
    toast({ title: "Popup Config Saved" });
  };

  // Brand Logic
  const [brandName, setBrandName] = useState('');
  const [brandLogo, setBrandLogo] = useState('');
  const addBrand = () => {
    if (!brandName || !brandLogo) return;
    const bid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'brands', bid), { id: bid, name: brandName, logoUrl: brandLogo, order: (brands?.length || 0) + 1 }, { merge: true });
    setBrandName(''); setBrandLogo('');
    toast({ title: "Brand Deployed" });
  };

  // Campaign Logic
  const [campForm, setCampForm] = useState({ id: '', title: '', slug: '', description: '', bannerUrl: '', category: '', isActive: true });
  const saveCampaign = () => {
    if (!campForm.title || !campForm.slug) return;
    const cid = campForm.id || crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'landing-pages', cid), { ...campForm, id: cid, createdAt: new Date().toISOString() }, { merge: true });
    setCampForm({ id: '', title: '', slug: '', description: '', bannerUrl: '', category: '', isActive: true });
    toast({ title: "Campaign Saved" });
  };

  // UI Helper
  const ImageUploader = ({ label, currentUrl, onUpload, isUploading }: { label: string, currentUrl?: string, onUpload: (file: File) => void, isUploading?: boolean }) => (
    <div className="space-y-2">
      <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">{label}</Label>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="w-full sm:w-20 aspect-square rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-900 relative overflow-hidden group">
          {currentUrl ? (
            <img src={currentUrl} className="w-full h-full object-cover" alt="Preview" />
          ) : (
            <LucideImageIcon className="w-4 h-4 text-slate-300" />
          )}
          {isUploading && <div className="absolute inset-0 bg-white/60 dark:bg-black/60 flex items-center justify-center"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>}
        </div>
        <div className="flex-1 flex flex-col justify-center gap-2">
          <label className="inline-flex">
            <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} accept="image/*" />
            <div className="flex items-center gap-2 px-4 h-9 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 transition-all font-black uppercase text-[8px] tracking-widest shadow-sm">
              <Upload className="w-3 h-3" /> Upload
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
          <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl">
            <CardHeader className="text-center pt-10 pb-6">
              <div className="mx-auto mb-4 bg-primary/10 w-20 h-20 rounded-[1.5rem] flex items-center justify-center text-primary shadow-inner">
                {isProcessing ? <Loader2 className="w-10 h-10 animate-spin" /> : <Monitor className="w-10 h-10" />}
              </div>
              <CardTitle className="text-2xl font-black uppercase tracking-tighter">Admin <span className="text-primary">Terminal</span></CardTitle>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">Authorized Only</p>
            </CardHeader>
            <CardContent className="px-8 pb-12">
              {authError && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[9px] font-bold text-red-600 uppercase text-center">{authError}</div>}
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-1"><Label className="text-[8px] font-black uppercase tracking-widest ml-1 opacity-60">Identity</Label><Input type="email" className="h-12 rounded-xl bg-slate-100/50 dark:bg-slate-800/50 border-none" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                <div className="space-y-1"><Label className="text-[8px] font-black uppercase tracking-widest ml-1 opacity-60">Key</Label><Input type="password" className="h-12 rounded-xl bg-slate-100/50 dark:bg-slate-800/50 border-none" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
                <Button className="w-full h-14 bg-primary font-black rounded-xl uppercase text-xs shadow-xl text-white" disabled={isProcessing}>{isProcessing ? "Verifying..." : "Access Console"}</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] dark:bg-slate-950 min-h-screen pb-24">
      {/* Health Header */}
      {storageStatus === 'online' && (
        <div className="bg-emerald-500 text-white p-1 text-center flex items-center justify-center gap-2 font-black uppercase text-[7px] tracking-[0.3em] opacity-80">
          <CheckCircle2 className="w-2.5 h-2.5" /> Cloud Storage Active
        </div>
      )}
      {storageStatus === 'error' && (
        <div className="bg-red-600 text-white p-2 text-center flex items-center justify-center gap-2 font-black uppercase text-[9px] tracking-widest animate-pulse">
          <AlertTriangle className="w-3.5 h-3.5" /> Storage Offline
        </div>
      )}

      <div className="container mx-auto px-4 pt-8 max-w-4xl">
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Branding Header */}
              <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900 dark:text-white leading-none">
                  Dhaka <span className="text-primary">Windows</span>
                </h1>
                <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 mt-1">Admin Terminal</p>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 gap-3">
                <Card className="rounded-[2rem] bg-white dark:bg-slate-900 border-none shadow-lg flex items-center justify-between p-5 overflow-hidden relative group">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5">New Orders</p>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{newOrdersCount}</h3>
                  </div>
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                </Card>
                <Card className="rounded-[2rem] bg-white dark:bg-slate-900 border-none shadow-lg flex items-center justify-between p-5 overflow-hidden relative group">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Visitors Today</p>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-none">{visitorsCount}</h3>
                  </div>
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                    <Users className="w-5 h-5" />
                  </div>
                </Card>
              </div>

              {/* Launcher Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 md:gap-6 py-2">
                {ALL_MODULES.map((mod) => (
                  <button 
                    key={mod.id} 
                    onClick={() => setActiveTab(mod.id as ModuleId)}
                    className="flex flex-col items-center gap-3 transition-all group"
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white dark:bg-slate-900 rounded-[1.75rem] shadow-xl flex items-center justify-center text-white relative group-active:scale-90 transition-transform hover:shadow-primary/10 border border-transparent hover:border-primary/5">
                      <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shadow-inner", mod.color)}>
                        {mod.icon}
                      </div>
                    </div>
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-slate-500 group-hover:text-primary transition-colors text-center truncate w-full">{mod.name}</span>
                  </button>
                ))}
                
                <button 
                  onClick={handleLogout}
                  className="flex flex-col items-center gap-3 transition-all group"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white dark:bg-slate-900 rounded-[1.75rem] shadow-xl flex items-center justify-center text-white relative group-active:scale-90 transition-transform border border-transparent hover:border-red-500/5">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shadow-inner bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:bg-red-500 group-hover:text-white transition-all">
                      <LogOut className="w-4 h-4" />
                    </div>
                  </div>
                  <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-slate-500 group-hover:text-red-500 transition-colors text-center">Sign Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Module: Inventory */}
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><Package className="text-primary w-5 h-5" /> {isEditing ? 'Modify Asset' : 'Deploy Asset'}</h2>
                  <Button variant="ghost" size="sm" onClick={() => { if(isEditing) resetProductForm(); else setActiveTab('dashboard'); }} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1"><Label className="text-[8px] font-black uppercase ml-1 opacity-60">Asset Name</Label><Input value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase ml-1 opacity-60">Price</Label><Input value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none font-black" /></div>
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase ml-1 opacity-60">Original</Label><Input value={productForm.originalPrice} onChange={(e) => setProductForm({...productForm, originalPrice: e.target.value})} className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none opacity-50" /></div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-[8px] font-black uppercase ml-1 opacity-60">Category</Label>
                    <Select value={productForm.category} onValueChange={(val) => setProductForm({...productForm, category: val})}>
                      <SelectTrigger className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none"><SelectValue /></SelectTrigger>
                      <SelectContent>{categories?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1"><Label className="text-[8px] font-black uppercase ml-1 opacity-60">Tags</Label><Input value={productForm.tags} onChange={(e) => setProductForm({...productForm, tags: e.target.value})} className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Tag1, Tag2" /></div>
                </div>
                <div className="space-y-3">
                  <Label className="text-[9px] font-black uppercase ml-1">Asset Gallery ({productForm.imageUrls.length}/5)</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {[...Array(5)].map((_, idx) => (
                      <div key={idx} className="aspect-square rounded-2xl border-2 border-dashed bg-slate-50 dark:bg-slate-900 flex items-center justify-center relative overflow-hidden">
                        {productForm.imageUrls[idx] ? (
                          <>
                            <img src={productForm.imageUrls[idx]} className="w-full h-full object-cover" alt="Asset" />
                            <button onClick={() => setProductForm({...productForm, imageUrls: productForm.imageUrls.filter((_, i) => i !== idx)})} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"><X className="w-2.5 h-2.5" /></button>
                          </>
                        ) : (
                          <label className="cursor-pointer p-2">
                            <input type="file" multiple className="hidden" onChange={(e) => handleMultipleUploads(e.target.files)} accept="image/*" />
                            <Plus className="w-4 h-4 text-slate-400" />
                          </label>
                        )}
                        {isUploadingBatch.includes(idx) && <div className="absolute inset-0 bg-white/60 dark:bg-black/60 flex items-center justify-center"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div className="space-y-0.5">
                    <Label className="text-[9px] font-black uppercase tracking-widest">Visibility</Label>
                    <p className="text-[8px] text-muted-foreground">Toggle availability for customers</p>
                  </div>
                  <Switch 
                    checked={productForm.isActive} 
                    onCheckedChange={(val) => setProductForm({...productForm, isActive: val})} 
                  />
                </div>
                <Button onClick={publishProduct} className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg">{isEditing ? 'Sync Changes' : 'Deploy Product'}</Button>
              </Card>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {products?.map(p => (
                  <Card key={p.id} className={cn("rounded-[1.75rem] bg-white dark:bg-slate-900 border-none shadow-lg overflow-hidden group transition-all", p.isActive === false && "opacity-50 grayscale-[0.5]")}>
                    <div className="aspect-square relative">
                      <img src={p.imageUrls?.[0]} className="w-full h-full object-cover" alt={p.name} />
                      <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEditProduct(p)} className="bg-white p-1.5 rounded-lg text-primary shadow-lg"><Pencil className="w-3 h-3" /></button>
                        <button onClick={() => toggleProductVisibility(p)} className={cn("bg-white p-1.5 rounded-lg shadow-lg", p.isActive === false ? "text-amber-500" : "text-emerald-500")}>
                          {p.isActive !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        </button>
                        <button onClick={() => handleProductDelete(p.id)} className="bg-white p-1.5 rounded-lg text-red-500 shadow-lg"><Trash2 className="w-3 h-3" /></button>
                      </div>
                      {p.isActive === false && (
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                          <Badge className="bg-black/60 text-white font-black uppercase text-[7px] tracking-widest border-none">HIDDEN</Badge>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h4 className="font-black uppercase text-[9px] truncate mb-0.5">{p.name}</h4>
                      <p className="text-primary font-black text-sm">৳ {p.price.toLocaleString()}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Module: Categories */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black uppercase tracking-tight">Add New Category</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
                </div>
                <div className="flex gap-3">
                  <Input value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="e.g. Mechanical Keyboards" className="h-14 rounded-xl border-none bg-slate-50 dark:bg-slate-800" />
                  <Button onClick={addCategory} className="h-14 px-8 bg-primary text-white rounded-xl font-black uppercase text-[9px] tracking-widest shadow-lg">Add</Button>
                </div>
              </Card>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {categories?.map(c => (
                  <Card key={c.id} className="p-5 flex items-center justify-between rounded-2xl border-none shadow-lg bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-500"><LayoutGrid className="w-4 h-4" /></div>
                      <span className="font-black uppercase text-[10px] tracking-widest">{c.name}</span>
                    </div>
                    <button onClick={() => deleteDocumentNonBlocking(doc(db, 'categories', c.id))} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Module: Orders */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><ShoppingBag className="text-primary w-5 h-5" /> Manage Orders</h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Close</Button>
              </div>
              <div className="space-y-3">
                {orders?.map(order => {
                  const isExpanded = expandedOrderId === order.id;
                  const isNew = !order.isViewed;
                  return (
                    <Card key={order.id} className={cn("rounded-[2rem] border border-transparent shadow-lg transition-all duration-300 overflow-hidden bg-white dark:bg-slate-900", isExpanded && "ring-1 ring-primary/20", isNew && "border-red-500/10 bg-red-50/5")}>
                      <div onClick={() => handleToggleOrderExpansion(order)} className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center", order.status === 'pending' ? "bg-amber-50 text-amber-600" : "bg-primary/5 text-primary")}>
                            <Package className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-black text-base">#{order.id.slice(0, 8).toUpperCase()}</h4>
                              {isNew && <Badge className="bg-red-500 text-white text-[7px] px-1.5 animate-pulse">NEW</Badge>}
                              <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform", isExpanded && "rotate-90")} />
                            </div>
                            <p className="text-[8px] font-black text-muted-foreground uppercase flex items-center gap-1.5"><Clock className="w-2.5 h-2.5" /> {new Date(order.createdAt).toLocaleString()}</p>
                          </div>
                        </div>
                        <Badge className={cn("h-8 px-4 rounded-xl font-black uppercase text-[9px] tracking-widest border-none shadow-md", order.status === 'pending' ? "bg-amber-500 text-white" : "bg-blue-500 text-white")}>{order.status}</Badge>
                      </div>
                      {isExpanded && (
                        <div className="px-6 pb-8 animate-in slide-in-from-top-2 duration-300">
                          <Separator className="mb-6 opacity-50" />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <p className="text-[9px] font-black uppercase tracking-widest text-primary">Client Identity</p>
                              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl space-y-3">
                                <div className="flex items-center justify-between">
                                  <div><p className="text-[8px] font-black uppercase opacity-40">Name</p><p className="font-black text-xs">{order.customerInfo.name}</p></div>
                                  <button onClick={() => copyToClipboard(order.customerInfo.name)} className="text-primary p-1.5 hover:bg-primary/5 rounded-lg"><Copy className="w-3 h-3" /></button>
                                </div>
                                <div className="flex items-center justify-between">
                                  <div><p className="text-[8px] font-black uppercase opacity-40">Phone</p><p className="font-black text-xs">{order.customerInfo.phone}</p></div>
                                  <button onClick={() => copyToClipboard(order.customerInfo.phone)} className="text-primary p-1.5 hover:bg-primary/5 rounded-lg"><Copy className="w-3 h-3" /></button>
                                </div>
                                <div className="flex items-center justify-between">
                                  <div><p className="text-[8px] font-black uppercase opacity-40">Destination</p><p className="font-bold text-[10px] line-clamp-2">{order.customerInfo.fullAddress || order.customerInfo.address}</p></div>
                                  <button onClick={() => copyToClipboard(order.customerInfo.fullAddress || order.customerInfo.address)} className="text-primary p-1.5 hover:bg-primary/5 rounded-lg"><Copy className="w-3 h-3" /></button>
                                </div>
                                <Button 
                                  onClick={(e) => { 
                                    e.stopPropagation(); 
                                    copyToClipboard(`Name: ${order.customerInfo.name}\nPhone: ${order.customerInfo.phone}\nAddress: ${order.customerInfo.fullAddress || order.customerInfo.address}`);
                                  }} 
                                  className="w-full h-10 rounded-xl bg-primary text-white font-black uppercase text-[9px] tracking-widest shadow-lg"
                                >
                                  Copy Full Identity
                                </Button>
                              </div>
                            </div>
                            <div className="space-y-4">
                              <p className="text-[9px] font-black uppercase tracking-widest text-primary">Workflow</p>
                              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl space-y-4">
                                <Select value={order.status} onValueChange={(val) => handleStatusUpdate(order.id, val)}>
                                  <SelectTrigger className="h-11 rounded-xl bg-white dark:bg-slate-900 border-none"><SelectValue /></SelectTrigger>
                                  <SelectContent className="rounded-xl"><SelectItem value="pending">Pending</SelectItem><SelectItem value="processing">Processing</SelectItem><SelectItem value="shipped">Shipped</SelectItem><SelectItem value="delivered">Delivered</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent>
                                </Select>
                                <Button onClick={(e) => { e.stopPropagation(); sendToSteadfast(order); }} disabled={courierLoading[order.id]} className="w-full h-12 bg-slate-950 text-white rounded-xl font-black uppercase tracking-widest text-[9px] shadow-lg">
                                  {courierLoading[order.id] ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send to Steadfast"}
                                </Button>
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

          {/* Module: Trust Check */}
          {activeTab === 'trustCheck' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><ShieldAlert className="text-red-500 w-5 h-5" /> Fraud Analytics</h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
              </div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed">Check order history and trust scores for any Bangladeshi phone number.</p>
              <div className="flex gap-3">
                <Input value={trustPhone} onChange={(e) => setTrustPhone(e.target.value)} placeholder="01XXX-XXXXXX" className="h-14 rounded-xl border-none bg-slate-50 dark:bg-slate-800 font-bold" />
                <Button onClick={async () => { if(trustPhone) { setTrustLoading(p => ({...p, manual: true})); const res = await getCustomerTrustScore(trustPhone); setTrustResults(p => ({...p, [trustPhone]: res})); setTrustLoading(p => ({...p, manual: false})); } }} disabled={trustLoading.manual} className="h-14 px-10 bg-slate-950 text-white rounded-xl font-black uppercase text-[9px] tracking-widest">
                  {trustLoading.manual ? <Loader2 className="animate-spin" /> : 'Analyze'}
                </Button>
              </div>
              {trustResults[trustPhone] && (
                <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 animate-in fade-in duration-500">
                  <pre className="text-[10px] font-mono whitespace-pre-wrap">{JSON.stringify(trustResults[trustPhone], null, 2)}</pre>
                </div>
              )}
            </Card>
          )}

          {activeTab === 'analytics' && <SalesAnalytics orders={orders} products={products} />}

          {/* Module: Visual Identity (Design) */}
          {activeTab === 'design' && (
            <div className="space-y-6">
              <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><Settings2 className="text-primary w-5 h-5" /> Visual Identity</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Branding</p>
                    <div className="space-y-3">
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Store Name</Label><Input value={identityForm.storeName || ''} onChange={(e) => setIdentityForm({...identityForm, storeName: e.target.value})} className="h-11 rounded-xl" /></div>
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Brand Color (Hex)</Label><Input value={identityForm.primaryColor || ''} onChange={(e) => setIdentityForm({...identityForm, primaryColor: e.target.value})} className="h-11 rounded-xl" /></div>
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Logo Width (px)</Label><Input type="number" value={identityForm.logoWidth || 180} onChange={(e) => setIdentityForm({...identityForm, logoWidth: parseInt(e.target.value)})} className="h-11 rounded-xl" /></div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Asset Management</p>
                    <div className="space-y-4">
                      <ImageUploader label="Main Logo (Auto PNG)" currentUrl={identityForm.logoUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, logoUrl: url}), 'image/png')} isUploading={isGenericUploading} />
                      <ImageUploader label="Site Favicon (Auto ICO/PNG)" currentUrl={identityForm.faviconUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, faviconUrl: url}), 'image/png')} isUploading={isGenericUploading} />
                    </div>
                  </div>
                </div>

                <Separator className="opacity-50" />

                <div className="space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">Content & Metadata</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Footer Description</Label><Textarea value={identityForm.footerDescription || ''} onChange={(e) => setIdentityForm({...identityForm, footerDescription: e.target.value})} className="min-h-[100px] rounded-xl text-xs" /></div>
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Office Address</Label><Input value={identityForm.address || ''} onChange={(e) => setIdentityForm({...identityForm, address: e.target.value})} className="h-11 rounded-xl" /></div>
                    </div>
                    <div className="space-y-3">
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Contact Email</Label><Input value={identityForm.email || ''} onChange={(e) => setIdentityForm({...identityForm, email: e.target.value})} className="h-11 rounded-xl" /></div>
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Hotline Number</Label><Input value={identityForm.phone || ''} onChange={(e) => setIdentityForm({...identityForm, phone: e.target.value})} className="h-11 rounded-xl" /></div>
                      <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Facebook URL</Label><Input value={identityForm.facebookUrl || ''} onChange={(e) => setIdentityForm({...identityForm, facebookUrl: e.target.value})} className="h-11 rounded-xl" /></div>
                    </div>
                  </div>
                </div>

                <Button onClick={saveIdentity} className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg">Save Terminal Configuration</Button>
              </Card>
            </div>
          )}

          {activeTab === 'banners' && (
            <div className="space-y-6">
              <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><Layout className="text-cyan-500 w-5 h-5" /> Deploy Hero Banner</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
                </div>
                <div className="space-y-4">
                  <ImageUploader label="Banner Visual" currentUrl={email} onUpload={(file) => handleSingleFileUpload(file, (url) => setEmail(url))} isUploading={isGenericUploading} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Banner Title</Label><Input placeholder="Exclusive Collection" value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-11 rounded-xl" /></div>
                    <div className="space-y-1"><Label className="text-[8px] font-black uppercase opacity-60">Banner Subtitle</Label><Input placeholder="Limited stock available" value={trustPhone} onChange={(e) => setTrustPhone(e.target.value)} className="h-11 rounded-xl" /></div>
                  </div>
                </div>
                <Button onClick={() => { if(email) { const bid = crypto.randomUUID(); setDocumentNonBlocking(doc(db, 'banners', bid), { id: bid, imageUrl: email, title: brandName || 'Hero', subtitle: trustPhone || '', order: (banners?.length || 0) + 1 }, { merge: true }); setEmail(''); setBrandName(''); setTrustPhone(''); toast({title: "Deployed"}); } }} className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg">Deploy Banner</Button>
              </Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners?.map(b => (
                  <Card key={b.id} className="relative overflow-hidden rounded-[2rem] aspect-[21/9] border-none shadow-lg group bg-slate-900">
                    <img src={b.imageUrl} className="w-full h-full object-cover opacity-60" alt="Banner" />
                    <div className="absolute inset-0 p-6 flex flex-col justify-center">
                      <h4 className="text-white font-black uppercase text-xs truncate">{b.title}</h4>
                      <p className="text-white/60 text-[8px] font-bold uppercase truncate">{b.subtitle}</p>
                    </div>
                    <button onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', b.id))} className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Module: Popup Ads */}
          {activeTab === 'popup' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><Megaphone className="text-rose-500 w-5 h-5" /> Entry Popup</h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                <div><Label className="text-[10px] font-black uppercase">Enable Popup</Label><p className="text-[8px] text-muted-foreground">Show when user enters site</p></div>
                <Switch checked={popForm.isActive} onCheckedChange={(v) => setPopForm({...popForm, isActive: v})} />
              </div>
              <ImageUploader label="Ad Visual" currentUrl={popForm.imageUrl} onUpload={(f) => handleSingleFileUpload(f, (url) => setPopForm({...popForm, imageUrl: url}))} isUploading={isGenericUploading} />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label className="text-[9px] font-black uppercase opacity-60">Display Time (Sec)</Label><Input type="number" value={popForm.displayTime || 0} onChange={(e) => setPopForm({...popForm, displayTime: parseInt(e.target.value)})} className="h-12 rounded-xl" /></div>
                <div className="space-y-1"><Label className="text-[9px] font-black uppercase opacity-60">Action Link</Label><Input value={popForm.link || ''} onChange={(e) => setPopForm({...popForm, link: e.target.value})} placeholder="/" className="h-12 rounded-xl" /></div>
              </div>
              <Button onClick={savePopup} className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg">Save Popup Config</Button>
            </Card>
          )}

          {/* Module: Brands */}
          {activeTab === 'brands' && (
            <div className="space-y-6">
              <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><Tag className="text-amber-500 w-5 h-5" /> Register Brand</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1"><Label className="text-[9px] font-black uppercase opacity-60">Brand Name</Label><Input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="h-12 rounded-xl" /></div>
                  <ImageUploader label="Logo" currentUrl={brandLogo} onUpload={(f) => handleSingleFileUpload(f, (url) => setBrandLogo(url))} isUploading={isGenericUploading} />
                </div>
                <Button onClick={addBrand} className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg">Deploy Brand</Button>
              </Card>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {brands?.map(b => (
                  <Card key={b.id} className="p-4 relative rounded-2xl bg-white dark:bg-slate-900 shadow-md flex items-center justify-center group border border-slate-100 dark:border-slate-800">
                    <img src={b.logoUrl} className="max-h-10 object-contain" alt={b.name} />
                    <button onClick={() => deleteDocumentNonBlocking(doc(db, 'brands', b.id))} className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3 h-3" /></button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Module: Campaigns */}
          {activeTab === 'landing' && (
            <div className="space-y-6">
              <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><MousePointer2 className="text-pink-500 w-5 h-5" /> Create Campaign</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1"><Label className="text-[9px] font-black uppercase opacity-60">Title</Label><Input value={campForm.title} onChange={(e) => setCampForm({...campForm, title: e.target.value})} className="h-12 rounded-xl" /></div>
                  <div className="space-y-1"><Label className="text-[9px] font-black uppercase opacity-60">Slug (URL)</Label><Input value={campForm.slug} onChange={(e) => setCampForm({...campForm, slug: e.target.value})} placeholder="ramadan-deals" className="h-12 rounded-xl" /></div>
                </div>
                <div className="space-y-1">
                  <Label className="text-[9px] font-black uppercase opacity-60">Link to Category</Label>
                  <Select value={campForm.category} onValueChange={(v) => setCampForm({...campForm, category: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Pick a segment" /></SelectTrigger>
                    <SelectContent>{categories?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <ImageUploader label="Campaign Banner" currentUrl={campForm.bannerUrl} onUpload={(f) => handleSingleFileUpload(f, (url) => setCampForm({...campForm, bannerUrl: url}))} isUploading={isGenericUploading} />
                <Button onClick={saveCampaign} className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg">Save Campaign</Button>
              </Card>
              <div className="space-y-3">
                {landingPages?.map(lp => (
                  <Card key={lp.id} className="p-4 flex items-center justify-between rounded-2xl bg-white dark:bg-slate-900 shadow-lg border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-pink-500/10 rounded-xl flex items-center justify-center text-pink-500"><MousePointer2 className="w-5 h-5" /></div>
                      <div>
                        <h4 className="font-black text-[10px] uppercase">{lp.title}</h4>
                        <p className="text-[8px] text-muted-foreground font-mono">/p/{lp.slug}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteDocumentNonBlocking(doc(db, 'landing-pages', lp.id))} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Module: Payments */}
          {activeTab === 'payments' && (
            <Card className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-xl space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black uppercase tracking-tight flex items-center gap-2"><CreditCard className="text-slate-700 w-5 h-5" /> Payment Configuration</h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-slate-400 uppercase text-[9px] font-black tracking-widest">Back</Button>
              </div>
              <div className="space-y-6">
                <ImageUploader label="Payment Methods Banner (Portrait)" currentUrl={identityForm.paymentBannerUrl} onUpload={(file) => handleSingleFileUpload(file, (url) => setIdentityForm({...identityForm, paymentBannerUrl: url}))} isUploading={isGenericUploading} />
                <div className="space-y-1"><Label className="text-[9px] font-black uppercase opacity-60">Instruction Link (Optional)</Label><Input value={identityForm.paymentLink || ''} onChange={(e) => setIdentityForm({...identityForm, paymentLink: e.target.value})} placeholder="https://..." className="h-12 rounded-xl" /></div>
                <div className="space-y-1"><Label className="text-[9px] font-black uppercase opacity-60">Default Delivery Charge (BDT)</Label><Input type="number" value={identityForm.deliveryCharge || 0} onChange={(e) => setIdentityForm({...identityForm, deliveryCharge: parseInt(e.target.value)})} className="h-12 rounded-xl" /></div>
              </div>
              <Button onClick={saveIdentity} className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg">Save Payment Config</Button>
            </Card>
          )}

        </div>
      </div>
      
      {/* App Nav Bar (Mobile Only) */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4 lg:hidden pointer-events-none">
        <div className="max-w-xs mx-auto h-14 bg-slate-950/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-full shadow-2xl flex items-center justify-around px-4 pointer-events-auto border border-white/10">
          <button onClick={() => setActiveTab('dashboard')} className={cn("p-2 transition-all", activeTab === 'dashboard' ? "text-primary scale-110" : "text-white/40")}><LayoutDashboard className="w-5 h-5" /></button>
          <button onClick={() => setActiveTab('orders')} className={cn("p-2 transition-all", activeTab === 'orders' ? "text-primary scale-110" : "text-white/40")}><ShoppingBag className="w-5 h-5" /></button>
          <button onClick={() => setActiveTab('inventory')} className={cn("p-2 transition-all", activeTab === 'inventory' ? "text-primary scale-110" : "text-white/40")}><Package className="w-5 h-5" /></button>
          <button onClick={() => setActiveTab('design')} className={cn("p-2 transition-all", activeTab === 'design' ? "text-primary scale-110" : "text-white/40")}><Settings2 className="w-5 h-5" /></button>
        </div>
      </div>
    </div>
  );
}
