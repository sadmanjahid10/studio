
'use client';

import React, { useState, useEffect } from 'react';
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
  Settings2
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

type ModuleId = 'analytics' | 'inventory' | 'orders' | 'design' | 'banners' | 'popup' | 'landing' | 'brands' | 'payments';

const ALL_MODULES = [
  { id: 'analytics', name: 'Stats & Traffic', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'inventory', name: 'Product Inventory', icon: <Package className="w-4 h-4" /> },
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

  // Image Upload & Compression Logic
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
        <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest h-12 rounded-xl px-6 bg-muted/20">
          <LogOut className="mr-2 w-4 h-4" /> Sign Out
        </Button>
      </div>

      {/* Module Selector - DROP-UP SYSTEM */}
      <div className="sticky top-24 z-30 mb-8 max-w-sm mx-auto md:mx-0">
        <div className="p-1 bg-white/80 dark:bg-card/80 backdrop-blur-xl border border-primary/20 rounded-2xl shadow-2xl">
          <Label className="text-[8px] font-black uppercase tracking-[0.3em] text-primary px-4 py-2 block">Control Module</Label>
          <Select value={activeTab} onValueChange={(val) => setActiveTab(val as ModuleId)}>
            <SelectTrigger className="h-14 border-none bg-transparent shadow-none font-black uppercase text-xs tracking-widest focus:ring-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  {activeModule?.icon}
                </div>
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-primary/10 p-2 max-h-[60vh]">
              {ALL_MODULES.map(mod => (
                <SelectItem key={mod.id} value={mod.id} className="rounded-xl py-3 cursor-pointer font-black uppercase text-[10px] tracking-widest my-1 focus:bg-primary/5 focus:text-primary">
                  <div className="flex items-center gap-3">
                    {mod.icon} {mod.name}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="rounded-[2.5rem] bg-blue-500/5 p-8 border border-blue-500/10 shadow-sm">
              <h3 className="text-[10px] font-black uppercase text-blue-600 mb-2 tracking-widest">Total Revenue</h3>
              <p className="text-4xl font-black text-blue-900 tracking-tighter">৳ {orders?.reduce((a,b) => a + (b.total || 0), 0).toLocaleString()}</p>
            </Card>
            <Card className="rounded-[2.5rem] bg-purple-500/5 p-8 border border-purple-500/10 shadow-sm">
              <h3 className="text-[10px] font-black uppercase text-purple-600 mb-2 tracking-widest">Total Orders</h3>
              <p className="text-4xl font-black text-purple-900 tracking-tighter">{orders?.length || 0}</p>
            </Card>
            <Card className="rounded-[2.5rem] bg-amber-500/5 p-8 border border-amber-500/10 shadow-sm">
              <h3 className="text-[10px] font-black uppercase text-amber-600 mb-2 tracking-widest">Total Products</h3>
              <p className="text-4xl font-black text-amber-900 tracking-tighter">{products?.length || 0}</p>
            </Card>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-8">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><PlusCircle className="w-5 h-5 text-primary" /> New Product</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-2"><Label className="text-[10px] font-black">Product Name</Label><Input id="p-name" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black">Price (BDT)</Label><Input id="p-price" type="number" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black">Category</Label>
                    <Select onValueChange={(val) => {
                      const input = document.getElementById('p-cat-hidden') as HTMLInputElement;
                      if (input) input.value = val;
                    }}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Vapes">Vapes</SelectItem>
                        <SelectItem value="Mods">Mods</SelectItem>
                        <SelectItem value="E-Juice">E-Juice</SelectItem>
                        <SelectItem value="Gadgets">Gadgets</SelectItem>
                      </SelectContent>
                    </Select>
                    <input type="hidden" id="p-cat-hidden" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black">Image</Label>
                    <div className="flex gap-2">
                      <Input id="p-img" className="h-12 rounded-xl" placeholder="URL or Upload" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'p-add', (url) => {
                            const input = document.getElementById('p-img') as HTMLInputElement;
                            if (input) input.value = url;
                          });
                        }} />
                        <div className="h-12 w-12 bg-muted rounded-xl flex items-center justify-center text-muted-foreground hover:bg-primary/5 hover:text-primary transition-all">
                          {isUploading === 'p-add' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        </div>
                      </label>
                    </div>
                  </div>
                  <div className="flex items-end">
                    <Button onClick={() => {
                      const name = (document.getElementById('p-name') as HTMLInputElement).value;
                      const price = parseInt((document.getElementById('p-price') as HTMLInputElement).value);
                      const img = (document.getElementById('p-img') as HTMLInputElement).value;
                      const cat = (document.getElementById('p-cat-hidden') as HTMLInputElement).value || 'Vapes';
                      if (!name || !price || !img) {
                        toast({ variant: "destructive", title: "Missing Data" });
                        return;
                      }
                      const pid = crypto.randomUUID();
                      setDocumentNonBlocking(doc(db, 'products', pid), { 
                        id: pid, name, price, imageUrls: [img], category: cat, stockStatus: 'In Stock', description: '', createdAt: new Date().toISOString()
                      }, { merge: true });
                      toast({ title: "Product Deployed" });
                      (document.getElementById('p-name') as HTMLInputElement).value = '';
                      (document.getElementById('p-price') as HTMLInputElement).value = '';
                      (document.getElementById('p-img') as HTMLInputElement).value = '';
                    }} className="w-full h-12 bg-primary font-black uppercase text-[10px] rounded-xl">Publish to Store</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products?.map(p => (
                <Card key={p.id} className="rounded-2xl overflow-hidden group border-border relative">
                  <div className="aspect-square relative bg-muted/20">
                    <img src={p.imageUrls?.[0]} className="w-full h-full object-cover" />
                    <Button variant="destructive" size="icon" onClick={() => {
                      if (confirm("Delete this product?")) deleteDocumentNonBlocking(doc(db, 'products', p.id));
                    }} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg h-8 w-8">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <div className="p-4">
                    <h5 className="font-black text-[10px] uppercase line-clamp-1">{p.name}</h5>
                    <p className="text-primary font-black text-xs mt-1">৳ {p.price}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            {orders?.map(order => (
              <Card key={order.id} className="rounded-[2rem] border-border overflow-hidden shadow-sm">
                <div className="p-6 md:p-8 bg-muted/5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex-1">
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Ref: #{order.id.slice(0,8).toUpperCase()}</p>
                    <h4 className="text-lg font-black uppercase tracking-tight mt-1">{order.customerInfo?.name}</h4>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">{new Date(order.createdAt).toLocaleString()} | {order.customerInfo?.phone}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {order.cartItems?.map((item: any, i: number) => (
                        <Badge key={i} variant="secondary" className="text-[8px] font-bold">{item.name} x{item.quantity}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={`h-10 px-6 rounded-xl font-black uppercase text-[9px] ${order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-600' : order.status === 'cancelled' ? 'bg-red-500/10 text-red-600' : 'bg-amber-500/10 text-amber-600'}`}>
                      {order.status}
                    </Badge>
                    <Select value={order.status} onValueChange={(val) => updateDocumentNonBlocking(doc(db, 'orders', order.id), { status: val })}>
                      <SelectTrigger className="w-32 h-10 rounded-xl text-[9px] font-black uppercase"><SelectValue /></SelectTrigger>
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
                <CardContent className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Logo URL</Label>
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
                      <Label className="text-[10px] font-black uppercase tracking-widest">Primary Color (HEX)</Label>
                      <Input value={designForm.primaryColor || '#2563eb'} onChange={(e) => setDesignForm({...designForm, primaryColor: e.target.value})} className="h-12 rounded-xl" />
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
                      <Label className="text-[10px] font-black uppercase tracking-widest">Store Name</Label>
                      <Input value={designForm.storeName || ''} onChange={(e) => setDesignForm({...designForm, storeName: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Public Phone</Label>
                      <Input value={designForm.phone || ''} onChange={(e) => setDesignForm({...designForm, phone: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Public Contact Email</Label>
                      <Input value={designForm.email || ''} onChange={(e) => setDesignForm({...designForm, email: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Facebook URL</Label>
                      <Input value={designForm.facebookUrl || ''} onChange={(e) => setDesignForm({...designForm, facebookUrl: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Office Address</Label>
                    <Input value={designForm.address || ''} onChange={(e) => setDesignForm({...designForm, address: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Footer Description</Label>
                    <Textarea value={designForm.footerDescription || ''} onChange={(e) => setDesignForm({...designForm, footerDescription: e.target.value})} className="rounded-2xl" />
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] border-border shadow-sm sticky top-24">
                <div className="p-8 space-y-6">
                  <h3 className="font-black text-sm uppercase tracking-widest border-b border-border pb-4 text-center">Cloud Sync</h3>
                  <Button onClick={saveSettings} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:scale-[1.02] transition-all">
                    <Save className="w-4 h-4 mr-2" /> Publish Changes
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
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><Layout className="w-5 h-5 text-primary" /> Create Hero Banner</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black">Banner Headline</Label><Input id="b-title" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black">Banner Image</Label>
                    <div className="flex gap-2">
                      <Input id="b-img" className="h-12 rounded-xl" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'b-add', (url) => {
                            const input = document.getElementById('b-img') as HTMLInputElement;
                            if (input) input.value = url;
                          });
                        }} />
                        <div className="h-12 w-12 bg-muted rounded-xl flex items-center justify-center text-muted-foreground hover:bg-primary/5 transition-all">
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
                <Card key={b.id} className="rounded-2xl overflow-hidden border-border group relative">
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
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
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
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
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
                <Card key={lp.id} className="p-6 flex items-center justify-between border-border rounded-2xl">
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
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase">Add Brand Logo</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black">Brand Name</Label><Input id="brand-name" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black">Logo URL</Label>
                    <div className="flex gap-2">
                      <Input id="brand-img" className="h-12 rounded-xl" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'br-add', (url) => {
                            const input = document.getElementById('brand-img') as HTMLInputElement;
                            if (input) input.value = url;
                          });
                        }} />
                        <div className="h-12 w-12 bg-muted rounded-xl flex items-center justify-center text-muted-foreground hover:bg-primary/5 transition-all">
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
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase">Payment Icon</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black">Method Name</Label><Input id="pay-name" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black">Logo URL</Label>
                    <div className="flex gap-2">
                      <Input id="pay-img" className="h-12 rounded-xl" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'pay-add', (url) => {
                            const input = document.getElementById('pay-img') as HTMLInputElement;
                            if (input) input.value = url;
                          });
                        }} />
                        <div className="h-12 w-12 bg-muted rounded-xl flex items-center justify-center text-muted-foreground hover:bg-primary/5 transition-all">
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
                <Card key={pm.id} className="p-4 border-border rounded-xl flex items-center gap-4">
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
