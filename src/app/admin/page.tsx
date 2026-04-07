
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
  List as ListIcon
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
  const [courierLoading, setCourierLoading] = useState<string | null>(null);
  
  const [trustLoading, setTrustLoading] = useState<Record<string, boolean>>({});
  const [trustResults, setTrustResults] = useState<Record<string, any>>({});

  const [manualPhone, setManualPhone] = useState('');
  const [manualTrustData, setManualTrustData] = useState<any>(null);
  const [isManualChecking, setIsManualChecking] = useState(false);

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

  const copyOrderToClipboard = (e: React.MouseEvent, order: any) => {
    e.stopPropagation();
    const itemsText = order.cartItems?.map((item: any) => `${item.name} x${item.quantity}`).join(', ');
    const text = `Order ID: #${order.id.slice(0,8).toUpperCase()}\nCustomer: ${order.customerInfo?.name}\nPhone: ${order.customerInfo?.phone}\nAddress: ${order.customerInfo?.fullAddress || order.customerInfo?.address}\nItems: ${itemsText}\nTotal: ৳ ${order.total?.toLocaleString()}`.trim();
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: "Details Copied", description: "Order info saved to clipboard." });
    });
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

  const handleCheckTrustScore = async (orderId: string, phone: string) => {
    if (trustLoading[orderId]) return;
    
    setTrustLoading(prev => ({ ...prev, [orderId]: true }));
    try {
      const result = await getCustomerTrustScore(phone);
      if (result.success) {
        setTrustResults(prev => ({ ...prev, [orderId]: result.data }));
        toast({ title: "Trust Check Complete", description: "Customer history retrieved." });
      } else {
        toast({ variant: "destructive", title: "Check Failed", description: result.message });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Internal system error during trust check." });
    } finally {
      setTrustLoading(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handleManualTrustCheck = async () => {
    if (!manualPhone) {
      toast({ variant: "destructive", title: "Error", description: "Please enter a phone number." });
      return;
    }
    
    setIsManualChecking(true);
    setManualTrustData(null);
    try {
      const result = await getCustomerTrustScore(manualPhone);
      if (result.success) {
        setManualTrustData(result.data);
        toast({ title: "Success", description: "History retrieved for " + manualPhone });
      } else {
        toast({ variant: "destructive", title: "Failed", description: result.message });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "System Error", description: "Could not connect to API." });
    } finally {
      setIsManualChecking(false);
    }
  };

  const bookCourierOrder = async (order: any) => {
    setCourierLoading(order.id);
    try {
      let cleanPhone = order.customerInfo.phone.replace(/\D/g, '');
      if (cleanPhone.startsWith('880')) cleanPhone = cleanPhone.substring(3);
      if (cleanPhone.length > 11 && cleanPhone.startsWith('0')) cleanPhone = cleanPhone.substring(0, 11);

      if (cleanPhone.length !== 11) {
        toast({ variant: "destructive", title: "Invalid Phone", description: `Phone is ${cleanPhone.length} digits. Must be 11.` });
        setCourierLoading(null);
        return;
      }

      const safeInvoice = order.id.replace(/-/g, '').substring(0, 8).toUpperCase() + Math.floor(1000 + Math.random() * 9000);
      const cleanAddress = (order.customerInfo.fullAddress || order.customerInfo.address).replace(/[^\w\s,.-]/gi, '').substring(0, 200);

      const courierData = {
        invoice: safeInvoice,
        recipient_name: order.customerInfo.name.substring(0, 50),
        recipient_phone: cleanPhone,
        recipient_address: cleanAddress,
        cod_amount: Math.round(order.total),
        note: (order.customerInfo.note || "Order from Dhaka Windows").substring(0, 100)
      };

      const result = await createSteadfastOrder(courierData);
      if (result.success) {
        toast({ title: "Courier Booked", description: "Sent to Steadfast successfully." });
        updateDocumentNonBlocking(doc(db, 'orders', order.id), { status: 'processing', courierStatus: 'booked', bookedAt: new Date().toISOString() });
      } else {
        toast({ variant: "destructive", title: "Courier Error", description: result.message });
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "System Error", description: error.message || "Failed to connect." });
    } finally {
      setCourierLoading(null);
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
          description: error.message || "সুপাবেস স্টোরেজ কানেক্ট হতে পারছে না। বাকেটটির নাম বা পলিসি চেক করুন।"
        });
      } finally {
        setIsUploadingBatch(prev => prev.filter(i => i !== nextIdx));
      }
    }
  };

  const compressAndUpload = async (file: File, fieldId: string, callback: (url: string) => void) => {
    try {
      const optimizedFile = await compressImage(file);
      const fileName = `${fieldId}-${Date.now()}.jpg`;
      
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, optimizedFile, { 
          contentType: 'image/jpeg',
          upsert: false
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
      
      callback(publicUrl);
      toast({ title: "Synced to Storage (Compressed)" });
    } catch (e: any) {
      console.error("Upload Error:", e);
      toast({ variant: "destructive", title: "Error", description: e.message || "আপলোড ব্যর্থ হয়েছে।" });
    }
  };

  /**
   * Compresses an image file before upload.
   * Reduces resolution to max 1200px width and quality to 70%.
   */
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

          // Only downscale if image is larger than MAX_WIDTH
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
            // Apply high quality drawing
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
          }

          // Convert to JPEG with 0.7 quality (70% compression)
          canvas.toBlob((blob) => resolve(blob as Blob), 'image/jpeg', 0.7);
        };
      };
    });
  };

  const [designForm, setDesignForm] = useState<any>(null);
  useEffect(() => { if (settings) setDesignForm(settings); }, [settings]);
  const saveSettings = () => {
    setDocumentNonBlocking(doc(db, 'settings', 'general'), designForm || {}, { merge: true });
    toast({ title: "System Synced" });
  };

  const [productForm, setProductForm] = useState({ 
    id: '', 
    name: '', 
    price: '', 
    originalPrice: '', 
    category: '', 
    subCategory: '', 
    imageUrls: [] as string[], 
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
      imageUrls: [], 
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
      imageUrls: p.imageUrls || [], 
      description: p.description || '', 
      stockStatus: p.stockStatus || 'In Stock', 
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
    const payload = { 
      id: pid, 
      name: productForm.name, 
      price: priceNum, 
      originalPrice: originalPriceNum, 
      discountPercentage, 
      imageUrls: productForm.imageUrls, 
      category: productForm.category || (categories?.[0]?.name || 'Vapes'), 
      subCategory: productForm.subCategory, 
      stockStatus: productForm.stockStatus, 
      description: productForm.description, 
      isFlashSale: productForm.isFlashSale, 
      applyDeliveryCharge: productForm.applyDeliveryCharge, 
      updatedAt: new Date().toISOString() 
    };
    if (!isEditing) (payload as any).createdAt = new Date().toISOString();
    setDocumentNonBlocking(doc(db, 'products', pid), payload, { merge: true });
    toast({ title: isEditing ? "Updated" : "Deployed" }); resetProductForm();
  };

  // Helper to insert markdown tags in textarea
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
    
    // Focus back and set selection
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(start + replacement.length, start + replacement.length);
      }
    }, 0);
  };

  const [landingForm, setLandingForm] = useState({ id: '', title: '', slug: '', description: '', bannerUrl: '', category: 'All', isActive: true });
  const publishLanding = () => {
    if (!landingForm.title || !landingForm.slug) { toast({ variant: "destructive", title: "Error", description: "Missing Fields." }); return; }
    const lid = landingForm.id || crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'landing-pages', lid), { ...landingForm, id: lid, createdAt: new Date().toISOString() }, { merge: true });
    toast({ title: "Campaign Deployed" });
    setLandingForm({ id: '', title: '', slug: '', description: '', bannerUrl: '', category: 'All', isActive: true });
  };

  const toggleOrder = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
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

  const activeModule = ALL_MODULES.find(m => m.id === activeTab);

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

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <Card className="rounded-[2.5rem] border-none shadow-lg bg-white dark:bg-slate-900 p-8">
                <h3 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-3 text-slate-900 dark:text-white"><PlusCircle className="w-5 h-5 text-primary" /> Create Segment</h3>
                <div className="flex gap-3">
                  <Input id="new-cat-name" className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Category Title" />
                  <Button onClick={() => {
                    const input = document.getElementById('new-cat-name') as HTMLInputElement;
                    if (!input.value) return;
                    const cid = crypto.randomUUID();
                    setDocumentNonBlocking(doc(db, 'categories', cid), { id: cid, name: input.value, order: (categories?.length || 0) + 1 }, { merge: true });
                    input.value = '';
                    toast({ title: "Segment Created" });
                  }} className="h-14 rounded-2xl px-8 bg-primary font-black uppercase text-[10px] text-white">Add</Button>
                </div>
              </Card>
              <div className="grid grid-cols-1 gap-3">
                {categories?.map(cat => (
                  <Card key={cat.id} className="p-5 border-none rounded-2xl flex items-center justify-between bg-white dark:bg-slate-900 shadow-sm">
                    <h5 className="font-black text-xs uppercase tracking-tight text-slate-900 dark:text-white">{cat.name}</h5>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm("Delete segment?")) {
                          deleteDocumentNonBlocking(doc(db, 'categories', cat.id));
                          toast({ title: "Category Removed", description: "Segment deleted successfully." });
                        }
                      }} 
                      className="h-10 w-10 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </Card>
                ))}
              </div>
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

                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <Label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Direct Link Sync</Label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                            <Input 
                              id="manual-url-input"
                              className="h-10 pl-9 rounded-xl bg-slate-50 dark:bg-slate-800 border-none text-[10px] font-bold" 
                              placeholder="Paste image URL..." 
                            />
                          </div>
                          <Button 
                            onClick={() => {
                              const input = document.getElementById('manual-url-input') as HTMLInputElement;
                              if (input && input.value && productForm.imageUrls.length < 5) {
                                setProductForm(prev => ({ ...prev, imageUrls: [...prev.imageUrls, input.value.trim()] }));
                                input.value = '';
                                toast({ title: "Linked" });
                              } else if (productForm.imageUrls.length >= 5) {
                                toast({ variant: "destructive", title: "Limit Reached", description: "Max 5 images allowed." });
                              }
                            }}
                            className="h-10 rounded-xl bg-slate-900 dark:bg-slate-700 text-white font-black uppercase text-[8px] px-4"
                          >
                            Link
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Core Intel (Description)</Label>
                        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-lg" 
                            onClick={() => insertTag('bold')}
                            title="Bold Text"
                          >
                            <Bold className="w-3.5 h-3.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-lg" 
                            onClick={() => insertTag('list')}
                            title="Add List Item"
                          >
                            <ListIcon className="w-3.5 h-3.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-lg" 
                            onClick={() => insertTag('br')}
                            title="New Line"
                          >
                            <Type className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                      <Textarea 
                        ref={textareaRef}
                        value={productForm.description} 
                        onChange={(e) => setProductForm({...productForm, description: e.target.value})} 
                        className="min-h-[180px] rounded-[2rem] bg-slate-50 dark:bg-slate-800 border-none text-xs leading-relaxed focus:ring-2 focus:ring-primary/10" 
                        placeholder="Technical specifications... Use buttons above for styling." 
                      />
                      <p className="text-[8px] font-bold text-muted-foreground uppercase px-4 italic">
                        Tip: Wrap text in ** ** for bold (e.g. **Power Output**).
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                        <div className="flex flex-col"><Label className="text-[9px] font-black uppercase flex items-center gap-2"><Zap className="w-3 h-3 text-amber-500" /> Offer Status</Label><span className="text-[8px] font-bold text-muted-foreground uppercase">Show Discount Badge</span></div>
                        <Switch checked={productForm.isFlashSale} onCheckedChange={(val) => setProductForm({...productForm, isFlashSale: val})} />
                      </div>
                      <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                        <div className="flex flex-col"><Label className="text-[9px] font-black uppercase flex items-center gap-2"><Truck className="w-3 h-3 text-primary" /> Delivery Logic</Label><span className="text-[8px] font-bold text-muted-foreground uppercase">Apply Transit Fees</span></div>
                        <Switch checked={productForm.applyDeliveryCharge} onCheckedChange={(val) => setProductForm({...productForm, applyDeliveryCharge: val})} />
                      </div>
                    </div>
                    
                    <Button onClick={publishProduct} className="w-full h-16 bg-primary font-black uppercase text-sm rounded-[1.5rem] shadow-2xl shadow-primary/30 mt-4 active:scale-95 transition-all text-white">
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
                      <div className="absolute top-3 right-3 flex flex-col gap-2">
                        <button onClick={() => startEditProduct(p)} className="rounded-xl h-9 w-9 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-xl text-primary flex items-center justify-center">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm("Delete product?")) {
                              deleteDocumentNonBlocking(doc(db, 'products', p.id));
                              toast({ title: "Product Deleted" });
                            }
                          }} 
                          className="rounded-xl h-9 w-9 bg-red-500/90 backdrop-blur-md shadow-xl text-white flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="p-5">
                      <h5 className="font-black text-[10px] uppercase line-clamp-1 opacity-80 text-slate-900 dark:text-white">{p.name}</h5>
                      <p className="text-primary font-black text-sm mt-1 tracking-tighter">৳ {p.price.toLocaleString()}</p>
                      <Badge variant="outline" className={`mt-3 text-[7px] h-5 font-black uppercase border-none px-2 rounded-full ${p.stockStatus === 'In Stock' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>{p.stockStatus}</Badge>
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
                  const trustData = trustResults[order.id];
                  const isLoadingTrust = trustLoading[order.id];

                  return (
                    <Card 
                      key={order.id} 
                      className={cn(
                        "rounded-[1.5rem] border-none overflow-hidden transition-all duration-300 bg-white dark:bg-slate-900",
                        isExpanded ? "shadow-2xl ring-1 ring-primary/20 scale-[1.01]" : "shadow-sm hover:shadow-md cursor-pointer",
                        order.status === 'pending' && !isExpanded && "border-l-4 border-l-red-500"
                      )}
                      onClick={() => toggleOrder(order.id)}
                    >
                      <div className="p-5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className={cn(
                            "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors",
                            isExpanded ? "bg-primary text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                          )}>
                            <UserIcon className="w-5 h-5" />
                          </div>
                          <div className="truncate">
                            <h4 className="font-black text-sm uppercase tracking-tight text-slate-900 dark:text-white truncate">
                              {order.customerInfo?.name}
                            </h4>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase flex items-center gap-1.5 mt-0.5">
                              #{order.id.slice(0,8).toUpperCase()} • {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="text-right hidden sm:block mr-2">
                            <p className="text-[10px] font-black text-primary tracking-tighter">৳ {order.total?.toLocaleString()}</p>
                          </div>
                          <Badge className={cn(
                            "text-[7px] font-black uppercase h-5 px-2 border-none rounded-full",
                            order.status === 'pending' ? "bg-red-500/10 text-red-600 animate-pulse" : 
                            order.status === 'delivered' ? "bg-emerald-500/10 text-emerald-600" :
                            "bg-blue-500/10 text-blue-600"
                          )}>
                            {order.status}
                          </Badge>
                          
                          <button 
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-500 transition-colors flex items-center justify-center"
                            onClick={(e) => handleOrderDelete(e, order.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-5 pb-6 pt-2 space-y-6 animate-in slide-in-from-top-2 duration-300" onClick={(e) => e.stopPropagation()}>
                          <div className="h-px w-full bg-slate-100 dark:bg-slate-800"></div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary shrink-0">
                                    <Phone className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Contact Number</p>
                                    <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{order.customerInfo?.phone}</p>
                                  </div>
                                </div>
                                <Button 
                                  size="sm" 
                                  disabled={isLoadingTrust}
                                  onClick={() => handleCheckTrustScore(order.id, order.customerInfo?.phone)}
                                  className="h-8 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white border-none font-black uppercase text-[8px] tracking-widest"
                                >
                                  {isLoadingTrust ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldAlert className="w-3 h-3 mr-1.5" />}
                                  Check Trust
                                </Button>
                              </div>

                              {trustData && (
                                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 animate-in zoom-in-95 duration-300 space-y-4">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <History className="w-3 h-3 text-emerald-600" />
                                      <span className="text-[9px] font-black uppercase tracking-widest text-emerald-700">Delivery History</span>
                                    </div>
                                    <Badge className="bg-emerald-600 text-white border-none text-[8px] font-black h-5">{trustData.success_rate || trustData.success_ratio || trustData.ratio || '0%'}</Badge>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-0.5">
                                      <p className="text-[7px] font-black uppercase text-muted-foreground">Total Orders</p>
                                      <p className="text-sm font-black text-slate-900 dark:text-white">{trustData.total_parcel || trustData.total_order || trustData.total || 0}</p>
                                    </div>
                                    <div className="space-y-0.5">
                                      <p className="text-[7px] font-black uppercase text-muted-foreground">Successful</p>
                                      <p className="text-sm font-black text-emerald-600">{trustData.success_parcel || trustData.success_order || trustData.success || 0}</p>
                                    </div>
                                    <div className="space-y-0.5">
                                      <p className="text-[7px] font-black uppercase text-muted-foreground">Returned</p>
                                      <p className="text-sm font-black text-red-500">{trustData.return_parcel || trustData.return_order || trustData.return || 0}</p>
                                    </div>
                                  </div>

                                  {trustData.couriers && (
                                    <div className="pt-2 border-t border-emerald-500/10">
                                      <p className="text-[7px] font-black uppercase text-muted-foreground tracking-widest mb-2 flex items-center gap-1">
                                        <Activity className="w-2.5 h-2.5" /> Courier Wise Parcels
                                      </p>
                                      <div className="flex flex-wrap gap-1.5">
                                        {Object.entries(trustData.couriers).map(([name, stats]: [string, any]) => (
                                          <div key={name} className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-2 py-1 rounded-lg border border-emerald-500/5 shadow-sm">
                                            <span className="text-[8px] font-black text-slate-700 dark:text-slate-300">{name}:</span>
                                            <span className="text-[8px] font-black text-emerald-600">{stats.total || stats || 0}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary shrink-0">
                                  <MapPin className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">Delivery Route</p>
                                  <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 leading-relaxed">
                                    {order.customerInfo?.fullAddress || order.customerInfo?.address}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-3">
                              <p className="text-[8px] font-black uppercase text-muted-foreground tracking-widest mb-2">Manifest (Items)</p>
                              <div className="flex flex-wrap gap-2">
                                {order.cartItems?.map((item: any, i: number) => (
                                  <div key={i} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
                                    <span className="text-[9px] font-black uppercase text-slate-900 dark:text-white">{item.name}</span>
                                    <Badge className="bg-primary/10 text-primary text-[8px] font-black h-4 px-1.5 border-none">x{item.quantity}</Badge>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-3 pt-4">
                            <div className="flex-1 flex gap-2">
                              <Select value={order.status} onValueChange={(val) => updateDocumentNonBlocking(doc(db, 'orders', order.id), { status: val })}>
                                <SelectTrigger className="flex-1 h-12 rounded-xl border-none bg-slate-100 dark:bg-slate-800 font-black uppercase text-[9px] tracking-widest px-4">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-none shadow-2xl">
                                  <SelectItem value="pending" className="py-2.5 rounded-lg font-black uppercase text-[9px] text-red-600">Pending</SelectItem>
                                  <SelectItem value="processing" className="py-2.5 rounded-lg font-black uppercase text-[9px] text-blue-600">Processing</SelectItem>
                                  <SelectItem value="shipped" className="py-2.5 rounded-lg font-black uppercase text-[9px] text-purple-600">Shipped</SelectItem>
                                  <SelectItem value="delivered" className="py-2.5 rounded-lg font-black uppercase text-[9px] text-emerald-600">Delivered</SelectItem>
                                  <SelectItem value="cancelled" className="py-2.5 rounded-lg font-black uppercase text-[9px] text-slate-400">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-slate-200 dark:border-slate-800 text-slate-400 hover:text-primary" onClick={(e) => copyOrderToClipboard(e, order)}>
                                <Copy className="w-4 h-4" />
                              </Button>
                            </div>

                            <Button 
                              disabled={courierLoading === order.id || order.courierStatus === 'booked'}
                              onClick={() => bookCourierOrder(order)}
                              className={cn(
                                "h-12 rounded-xl font-black uppercase text-[9px] tracking-widest transition-all shadow-lg text-white px-6",
                                order.courierStatus === 'booked' ? "bg-emerald-500" : "bg-primary"
                              )}
                            >
                              {courierLoading === order.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : order.courierStatus === 'booked' ? (
                                <><><CheckCircle2 className="w-4 h-4 mr-2" /> Booked</></>
                              ) : (
                                <><Truck className="w-4 h-4 mr-2" /> Book Courier</>
                              )}
                            </Button>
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
            <div className="space-y-8 max-w-2xl mx-auto">
              <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-slate-900 p-8 md:p-12">
                <div className="flex flex-col items-center text-center space-y-4 mb-10">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center text-emerald-600 shadow-inner">
                    <ShieldAlert className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Courier Trust <span className="text-emerald-600">Check</span></h2>
                    <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Verify customer delivery history manually</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Recipient Phone Number</Label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          value={manualPhone}
                          onChange={(e) => setManualPhone(e.target.value)}
                          className="h-14 pl-12 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none font-bold text-lg"
                          placeholder="01XXXXXXXXX"
                        />
                      </div>
                      <Button 
                        onClick={handleManualTrustCheck}
                        disabled={isManualChecking}
                        className="h-14 rounded-2xl px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
                      >
                        {isManualChecking ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-4 h-4 mr-2" /> Check</>}
                      </Button>
                    </div>
                  </div>

                  {manualTrustData && (
                    <div className="pt-6 animate-in zoom-in-95 duration-500">
                      <div className="p-8 rounded-[2rem] bg-emerald-500/5 border-2 border-emerald-500/10 space-y-8">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <History className="w-5 h-5 text-emerald-600" />
                            <span className="font-black uppercase tracking-widest text-xs text-emerald-700">Analytics Found</span>
                          </div>
                          <Badge className="bg-emerald-600 text-white font-black px-3 py-1 rounded-full text-[10px] uppercase shadow-lg shadow-emerald-600/20">{manualTrustData.success_rate || manualTrustData.success_ratio || manualTrustData.ratio || '0%'}</Badge>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-emerald-500/5 text-center transition-all hover:scale-105">
                            <p className="text-[8px] font-black uppercase text-muted-foreground mb-1">Total</p>
                            <p className="text-xl font-black text-slate-900 dark:text-white">{manualTrustData.total_parcel || manualTrustData.total_order || 0}</p>
                          </div>
                          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-emerald-500/5 text-center transition-all hover:scale-105">
                            <p className="text-[8px] font-black uppercase text-muted-foreground mb-1 text-emerald-600">Success</p>
                            <p className="text-xl font-black text-emerald-600">{manualTrustData.success_parcel || manualTrustData.success_order || 0}</p>
                          </div>
                          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-emerald-500/5 text-center transition-all hover:scale-105">
                            <p className="text-[8px] font-black uppercase text-muted-foreground mb-1 text-red-500">Return</p>
                            <p className="text-xl font-black text-red-500">{manualTrustData.return_parcel || manualTrustData.return_order || 0}</p>
                          </div>
                        </div>

                        {manualTrustData.couriers && (
                          <div className="space-y-4 pt-4 border-t border-emerald-500/10">
                            <div className="flex items-center gap-2">
                              <Truck className="w-4 h-4 text-emerald-600" />
                              <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Courier Distribution</h4>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {Object.entries(manualTrustData.couriers).map(([courierName, stats]: [string, any]) => (
                                <div key={courierName} className="flex items-center justify-between p-3 bg-white/50 dark:bg-slate-800/50 rounded-xl border border-emerald-500/10">
                                  <span className="text-[10px] font-black uppercase text-slate-700 dark:text-slate-300">{courierName}</span>
                                  <Badge variant="outline" className="border-emerald-500/20 text-emerald-600 font-black text-[9px]">
                                    {stats.total || stats || 0} Parcels
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="p-4 bg-emerald-600 text-white rounded-2xl text-center shadow-lg shadow-emerald-600/20">
                          <p className="text-[10px] font-black uppercase tracking-widest">Delivery Integrity: {manualTrustData.success_rate || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'design' && (
            <div className="space-y-8">
              <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
                <h3 className="text-sm font-black uppercase tracking-widest mb-8 flex items-center gap-3 text-slate-900 dark:text-white"><ImageIcon className="w-5 h-5 text-primary" /> Visual Core</h3>
                <div className="space-y-8">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">System Logo</Label>
                    <div className="flex gap-3">
                      <Input value={designForm?.logoUrl || ''} onChange={(e) => setDesignForm({...designForm, logoUrl: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none text-[10px]" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'logo', (url) => setDesignForm({...designForm, logoUrl: url}));
                        }} />
                        <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                          <Upload className="w-6 h-6" />
                        </div>
                      </label>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Accent HEX</Label>
                    <div className="flex gap-4 items-center">
                      <div className="w-14 h-14 rounded-2xl shadow-inner shrink-0 border-4 border-white dark:border-slate-800" style={{ backgroundColor: designForm?.primaryColor || '#2563eb' }}></div>
                      <Input value={designForm?.primaryColor || '#2563eb'} onChange={(e) => setDesignForm({...designForm, primaryColor: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-mono uppercase font-black" />
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
                <h3 className="text-sm font-black uppercase tracking-widest mb-8 flex items-center gap-3 text-slate-900 dark:text-white"><MapPin className="w-5 h-5 text-primary" /> Store Intel</h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Legal Name</Label>
                    <Input value={designForm?.storeName || ''} onChange={(e) => setDesignForm({...designForm, storeName: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-bold" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Support Phone</Label>
                    <Input value={designForm?.phone || ''} onChange={(e) => setDesignForm({...designForm, phone: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-bold" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">HQ Address</Label>
                    <Input value={designForm?.address || ''} onChange={(e) => setDesignForm({...designForm, address: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-bold" />
                  </div>
                  <Button onClick={saveSettings} className="w-full h-16 bg-primary text-white font-black uppercase text-sm rounded-[1.5rem] shadow-2xl shadow-primary/30 mt-4">
                    <Save className="w-5 h-5 mr-2" /> Sync Terminal
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'landing' && (
            <div className="space-y-8">
              <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
                <h3 className="text-sm font-black uppercase tracking-widest mb-8 flex items-center gap-3 text-slate-900 dark:text-white"><Globe className="w-5 h-5 text-primary" /> New Campaign</h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Page Title</Label>
                      <Input value={landingForm.title} onChange={(e) => setLandingForm({...landingForm, title: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Mega Sale 2024" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">URL Slug</Label>
                      <Input value={landingForm.slug} onChange={(e) => setLandingForm({...landingForm, slug: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="mega-sale" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Campaign Banner</Label>
                    <div className="flex gap-3">
                      <Input value={landingForm.bannerUrl} onChange={(e) => setLandingForm({...landingForm, bannerUrl: e.target.value})} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none text-[10px]" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'l-add', (url) => setLandingForm({...landingForm, bannerUrl: url}));
                        }} />
                        <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                          <Upload className="w-6 h-6" />
                        </div>
                      </label>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Category Target</Label>
                    <Select value={landingForm.category} onValueChange={(val) => setLandingForm({...landingForm, category: val})}>
                      <SelectTrigger className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-bold">
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-none shadow-2xl">
                        <SelectItem value="All" className="py-3 rounded-xl font-bold uppercase text-[10px]">All Products</SelectItem>
                        {categories?.map(cat => (
                          <SelectItem key={cat.id} value={cat.name} className="py-3 rounded-xl font-bold uppercase text-[10px]">{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={publishLanding} className="w-full h-16 bg-primary text-white font-black uppercase text-sm rounded-[1.5rem] shadow-2xl shadow-primary/30 mt-4">Deploy Campaign Page</Button>
                </div>
              </Card>

              <div className="grid grid-cols-1 gap-4">
                {landingPages?.map(page => (
                  <Card key={page.id} className="p-6 border-none rounded-[2rem] bg-white dark:bg-slate-900 shadow-lg flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all"><Globe className="w-6 h-6" /></div>
                      <div>
                        <h5 className="font-black text-sm uppercase tracking-tight text-slate-900 dark:text-white">{page.title}</h5>
                        <p className="text-[10px] font-bold text-primary tracking-widest uppercase">/p/{page.slug}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm("Delete campaign?")) {
                            deleteDocumentNonBlocking(doc(db, 'landing-pages', page.id));
                            toast({ title: "Campaign Removed" });
                          }
                        }} 
                        className="h-10 w-10 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'brands' && (
            <div className="space-y-6">
              <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
                <h3 className="text-sm font-black uppercase tracking-widest mb-6 text-slate-900 dark:text-white">Partner Brand</h3>
                <div className="space-y-4">
                  <Input id="brand-name" className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Brand Name" />
                  <div className="flex gap-3">
                    <Input id="brand-logo" className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Logo URL" />
                    <label className="shrink-0 cursor-pointer">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'brand-add', (url) => {
                          const input = document.getElementById('brand-logo') as HTMLInputElement;
                          if (input) input.value = url;
                        });
                      }} />
                      <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Upload className="w-6 h-6" />
                      </div>
                    </label>
                  </div>
                  <Button onClick={() => {
                    const name = (document.getElementById('brand-name') as HTMLInputElement).value;
                    const logo = (document.getElementById('brand-logo') as HTMLInputElement).value;
                    if (!name || !logo) return;
                    const bid = crypto.randomUUID();
                    setDocumentNonBlocking(doc(db, 'brands', bid), { id: bid, name, logoUrl: logo, order: (brands?.length || 0) + 1 }, { merge: true });
                    toast({ title: "Brand Added" });
                    (document.getElementById('brand-name') as HTMLInputElement).value = '';
                    (document.getElementById('brand-logo') as HTMLInputElement).value = '';
                  }} className="w-full h-14 bg-primary font-black rounded-2xl uppercase text-[10px] text-white">Save Brand</Button>
                </div>
              </Card>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {brands?.map(brand => (
                  <Card key={brand.id} className="p-4 border-none rounded-2xl bg-white dark:bg-slate-900 shadow-sm relative group">
                    <div className="h-12 w-full flex items-center justify-center mb-2"><img src={brand.logoUrl} className="max-h-full object-contain" /></div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm("Delete brand?")) {
                          deleteDocumentNonBlocking(doc(db, 'brands', brand.id));
                          toast({ title: "Brand Removed" });
                        }
                      }} 
                      className="absolute top-1 right-1 h-6 w-6 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="max-w-md mx-auto">
              <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 space-y-8">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner">
                    <CreditCard className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Payment Banner</h3>
                  <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">Upload a portrait banner for payments</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Banner Image URL</Label>
                    <div className="flex gap-3">
                      <Input 
                        value={designForm?.paymentBannerUrl || ''} 
                        onChange={(e) => setDesignForm({...designForm, paymentBannerUrl: e.target.value})} 
                        className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none text-[10px]" 
                        placeholder="https://..."
                      />
                      <label className="shrink-0 cursor-pointer">
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*" 
                          onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'pay-banner', (url) => setDesignForm({...designForm, paymentBannerUrl: url}));
                          }} 
                        />
                        <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner">
                          <Upload className="w-6 h-6" />
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Payment Page Link (Optional)</Label>
                    <Input 
                      value={designForm?.paymentLink || ''} 
                      onChange={(e) => setDesignForm({...designForm, paymentLink: e.target.value})} 
                      className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none font-bold" 
                      placeholder="e.g. https://shop.bkash.com/..."
                    />
                  </div>

                  {designForm?.paymentBannerUrl && (
                    <div className="rounded-2xl overflow-hidden border border-border bg-slate-50 dark:bg-slate-800 p-2">
                      <img src={designForm.paymentBannerUrl} className="w-full h-auto max-h-[300px] object-contain rounded-xl" alt="Preview" />
                    </div>
                  )}

                  <Button onClick={saveSettings} className="w-full h-16 bg-primary text-white font-black uppercase text-sm rounded-[1.5rem] shadow-2xl shadow-primary/30 mt-4">
                    <Save className="w-5 h-5 mr-2" /> Save Payment Settings
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'banners' && (
            <div className="space-y-6">
              <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
                <h3 className="text-sm font-black uppercase tracking-widest mb-6 text-slate-900 dark:text-white">New Spotlight</h3>
                <div className="space-y-4">
                  <Input id="b-title" className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Spotlight Title" />
                  <div className="flex gap-3">
                    <Input id="b-img" className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="Asset URL" />
                    <label className="shrink-0 cursor-pointer">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'b-add', (url) => {
                          const input = document.getElementById('b-img') as HTMLInputElement;
                          if (input) input.value = url;
                        });
                      }} />
                      <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Upload className="w-6 h-6" />
                      </div>
                    </label>
                  </div>
                  <Button onClick={() => {
                    const title = (document.getElementById('b-title') as HTMLInputElement).value;
                    const img = (document.getElementById('b-img') as HTMLInputElement).value;
                    if (!title || !img) return;
                    const bid = crypto.randomUUID();
                    setDocumentNonBlocking(doc(db, 'banners', bid), { id: bid, title, imageUrl: img, subtitle: '', order: 0 }, { merge: true });
                    toast({ title: "Spotlight Active" });
                    (document.getElementById('b-title') as HTMLInputElement).value = '';
                    (document.getElementById('b-img') as HTMLInputElement).value = '';
                  }} className="w-full h-14 bg-primary font-black rounded-2xl uppercase text-[10px] text-white">Deploy Spotlight</Button>
                </div>
              </Card>

              <div className="grid grid-cols-1 gap-4">
                {banners?.map(b => (
                  <Card key={b.id} className="rounded-[2rem] overflow-hidden border-none bg-white dark:bg-slate-900 shadow-lg relative group">
                    <img src={b.imageUrl} className="w-full h-48 object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
                      <div className="flex-1">
                        <h5 className="font-black text-white uppercase text-xs tracking-widest truncate">{b.title}</h5>
                      </div>
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm("Delete banner?")) {
                            deleteDocumentNonBlocking(doc(db, 'banners', b.id));
                            toast({ title: "Banner Removed" });
                          }
                        }} 
                        className="h-10 w-10 rounded-xl shadow-2xl border-none"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'popup' && (
            <div className="max-w-md mx-auto">
              <Card className="rounded-[3rem] shadow-2xl bg-white dark:bg-slate-900 p-8 space-y-8">
                <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                  <Label className="font-black text-[10px] uppercase tracking-widest">Ad Module Status</Label>
                  <Switch checked={popupConfig?.isActive || false} onCheckedChange={(val) => setDocumentNonBlocking(doc(db, 'settings', 'popup'), { isActive: val }, { merge: true })} />
                </div>
                <div className="space-y-4">
                  <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Visual Content</Label>
                  <div className="flex gap-3">
                    <Input value={popupConfig?.imageUrl || ''} onChange={(e) => setDocumentNonBlocking(doc(db, 'settings', 'popup'), { imageUrl: e.target.value }, { merge: true })} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" />
                    <label className="shrink-0 cursor-pointer">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'popup-img', (url) => setDocumentNonBlocking(doc(db, 'settings', 'popup'), { imageUrl: url }, { merge: true }));
                      }} />
                      <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                        <Upload className="w-6 h-6" />
                      </div>
                    </label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase tracking-widest opacity-60 ml-1">Campaign Link</Label>
                  <Input value={popupConfig?.link || ''} onChange={(e) => setDocumentNonBlocking(doc(db, 'settings', 'popup'), { link: e.target.value }, { merge: true })} className="h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none" placeholder="/p/megasale" />
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
