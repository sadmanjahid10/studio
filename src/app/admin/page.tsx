
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Package, 
  ShoppingBag, 
  LogOut, 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  Users,
  BarChart3,
  Layout,
  Shield,
  Loader2,
  AlertCircle,
  KeyRound,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Mail,
  Smartphone,
  MapPin,
  Palette,
  Image as ImageIcon,
  Zap,
  ExternalLink,
  ChevronRight,
  PlusCircle,
  Edit2,
  Upload,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  useFirestore, 
  useCollection, 
  useDoc,
  useMemoFirebase,
  setDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
  addDocumentNonBlocking
} from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { clearAdminSessionAction, getAdminSessionAction, verifyPinAction } from '@/app/actions/auth';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

type UserRole = 'admin' | 'moderator';

interface LoggedUser {
  role: UserRole;
  name?: string;
  permissions: string[];
}

const ALL_MODULES = [
  { id: 'analytics', name: 'Stats & Traffic', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'inventory', name: 'Products', icon: <Package className="w-4 h-4" /> },
  { id: 'orders', name: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'design', name: 'Branding & Graphics', icon: <ImageIcon className="w-4 h-4" /> },
  { id: 'banners', name: 'Hero Banners', icon: <Layout className="w-4 h-4" /> },
  { id: 'security', name: 'Store Security', icon: <KeyRound className="w-4 h-4" />, adminOnly: true },
  { id: 'moderators', name: 'Team Access', icon: <Users className="w-4 h-4" />, adminOnly: true },
];

export default function AdminPage() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [loggedUser, setLoggedUser] = useState<LoggedUser | null>(null);
  const [activeTab, setActiveTab] = useState('analytics');
  const { toast } = useToast();
  
  // Login State
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  
  const db = useFirestore();

  useEffect(() => {
    const validateAccess = async () => {
      try {
        const session = await getAdminSessionAction();
        if (session) {
          setLoggedUser(session as LoggedUser);
        }
      } catch (err) {
        console.error("Auth sync error:", err);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    validateAccess();
  }, []);

  const handlePinLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pin.length < 4 || isVerifying) return;

    setIsVerifying(true);
    setLoginError(null);
    try {
      const result = await verifyPinAction(pin);
      if (result.success) {
        setLoggedUser(result as unknown as LoggedUser);
        toast({ title: "Terminal Unlocked", description: `Welcome back, ${result.role}.` });
      } else {
        setLoginError(result.message || "Invalid Security PIN");
        setPin('');
      }
    } catch (err) {
      setLoginError("System error. Try PIN 1234.");
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (pin.length === 4 && !isVerifying && !loggedUser) {
      handlePinLogin();
    }
  }, [pin]);

  // Global Data
  const ordersRef = useMemoFirebase(() => query(collection(db, 'orders'), orderBy('createdAt', 'desc')), [db]);
  const { data: orders } = useCollection(ordersRef);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners } = useCollection(bannersRef);

  const moderatorsRef = useMemoFirebase(() => collection(db, 'moderators'), [db]);
  const { data: moderators } = useCollection(moderatorsRef);

  const handleLogout = async () => {
    await clearAdminSessionAction();
    setLoggedUser(null);
    setPin('');
  };

  // --- Image Upload & Compression Logic ---
  const [isUploading, setIsUploading] = useState<string | null>(null); // current field being uploaded

  const compressAndUpload = async (file: File, fieldName: string, callback: (url: string) => void) => {
    setIsUploading(fieldName);
    try {
      // 1. Client-side compression using Canvas
      const optimizedFile = await compressImage(file);
      
      // 2. Upload to ImgBB
      const formData = new FormData();
      formData.append('image', optimizedFile);
      
      const response = await fetch('https://api.imgbb.com/1/upload?key=6df8066be009faee0ef6906bf0600006', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      if (result.success) {
        callback(result.data.url);
        toast({ title: "Upload Success", description: "Image optimized and hosted." });
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Error", description: "Could not process image." });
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
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          canvas.toBlob((blob) => {
            resolve(blob as Blob);
          }, 'image/jpeg', 0.8);
        };
      };
    });
  };

  // --- Design Form Logic ---
  const [designForm, setDesignForm] = useState<any>(null);
  useEffect(() => { if (settings) setDesignForm(settings); }, [settings]);
  const saveDesign = () => {
    if (!designForm) return;
    setDocumentNonBlocking(doc(db, 'settings', 'general'), designForm, { merge: true });
    toast({ title: "Settings Updated", description: "Store aesthetics and identifiers saved." });
  };

  // --- Banner Logic ---
  const [newBanner, setNewBanner] = useState({ title: '', subtitle: '', imageUrl: '', order: 0 });
  const addBanner = () => {
    if (!newBanner.title || !newBanner.imageUrl) return;
    const bid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'banners', bid), { ...newBanner, id: bid }, { merge: true });
    setNewBanner({ title: '', subtitle: '', imageUrl: '', order: 0 });
    toast({ title: "Banner Added", description: "Homepage visual updated." });
  };

  // --- Product Logic ---
  const [pForm, setPForm] = useState({ name: '', price: 0, category: 'Vapes', stockStatus: 'In Stock', imageUrls: [''], description: '' });
  const addProduct = () => {
    if (!pForm.name || !pForm.price) return;
    const pid = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'products', pid), { ...pForm, id: pid }, { merge: true });
    toast({ title: "Product Listed", description: `${pForm.name} is now available.` });
    setPForm({ name: '', price: 0, category: 'Vapes', stockStatus: 'In Stock', imageUrls: [''], description: '' });
  };

  if (isCheckingAuth) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>;

  if (!loggedUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-sm">
          <Card className="border border-border/50 shadow-2xl rounded-[2.5rem] bg-card/80 backdrop-blur-xl">
            <CardHeader className="text-center pt-12 pb-8">
              <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center text-primary">
                {isVerifying ? <Loader2 className="w-10 h-10 animate-spin" /> : <Shield className="w-10 h-10" />}
              </div>
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">Security Entry</CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Admin Terminal PIN</p>
            </CardHeader>
            <CardContent className="px-8 pb-12">
              {loginError && <p className="mb-4 text-center text-red-500 text-[10px] font-bold uppercase">{loginError}</p>}
              <form onSubmit={handlePinLogin} className="space-y-6">
                <input 
                  type="password" 
                  maxLength={4} 
                  inputMode="numeric"
                  className="w-full text-center text-4xl font-black tracking-[1em] h-20 rounded-2xl bg-muted/50 border-none outline-none focus:ring-2 focus:ring-primary/20 transition-all" 
                  value={pin} 
                  onChange={(e) => setPin(e.target.value)} 
                  autoFocus 
                  placeholder="••••"
                />
                <Button className="w-full h-16 bg-primary font-black rounded-2xl uppercase text-xs shadow-lg">Unlock Dashboard</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const allowedModules = ALL_MODULES.filter(mod => loggedUser.role === 'admin' || loggedUser.permissions.includes(mod.id));

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-card p-6 md:p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">DW Terminal</h1>
            <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">
              {loggedUser.role === 'admin' ? 'Super Admin' : `Mod: ${loggedUser.name}`}
            </Badge>
          </div>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest">
          <LogOut className="mr-2 w-4 h-4" /> Logout
        </Button>
      </div>

      {/* Module Selector */}
      <div className="flex justify-center mb-10">
        <div className="w-full max-w-md">
          <Select value={activeTab} onValueChange={setActiveTab}>
            <SelectTrigger className="h-16 rounded-[1.5rem] font-black uppercase text-[11px] tracking-widest px-8 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  {ALL_MODULES.find(m => m.id === activeTab)?.icon}
                </div>
                <SelectValue placeholder="Select Module" />
              </div>
            </SelectTrigger>
            <SelectContent>
              {allowedModules.map(mod => (
                <SelectItem key={mod.id} value={mod.id} className="font-bold uppercase text-[10px] py-4">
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
      <div className="animate-in fade-in duration-500">
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="rounded-[2rem] bg-blue-500/5 p-8 border-none">
              <h3 className="text-[10px] font-black uppercase text-blue-600 mb-2">Total Sales</h3>
              <p className="text-4xl font-black text-blue-900 tracking-tighter">৳ {orders?.reduce((a,b) => a + (b.total || 0), 0).toLocaleString()}</p>
            </Card>
            <Card className="rounded-[2rem] bg-purple-500/5 p-8 border-none">
              <h3 className="text-[10px] font-black uppercase text-purple-600 mb-2">Total Orders</h3>
              <p className="text-4xl font-black text-purple-900 tracking-tighter">{orders?.length || 0}</p>
            </Card>
            <Card className="rounded-[2rem] bg-amber-500/5 p-8 border-none">
              <h3 className="text-[10px] font-black uppercase text-amber-600 mb-2">Active Inventory</h3>
              <p className="text-4xl font-black text-amber-900 tracking-tighter">{products?.length || 0} SKU</p>
            </Card>
          </div>
        )}

        {activeTab === 'design' && designForm && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="rounded-[2rem] border-border shadow-sm">
                <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><ImageIcon className="w-5 h-5" /> Brand Imagery</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Update store logos and icons</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Logo Upload */}
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Main Logo URL</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.logoUrl || ''} onChange={(e) => setDesignForm({...designForm, logoUrl: e.target.value})} placeholder="https://..." />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'logo', (url) => setDesignForm({...designForm, logoUrl: url}));
                          }} />
                          <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all">
                            {isUploading === 'logo' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          </div>
                        </label>
                      </div>
                    </div>
                    {/* App Icon Upload */}
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest">App Icon URL (PWA)</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.appIconUrl || ''} onChange={(e) => setDesignForm({...designForm, appIconUrl: e.target.value})} placeholder="Square 512x512 image" />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'appIcon', (url) => setDesignForm({...designForm, appIconUrl: url}));
                          }} />
                          <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all">
                            {isUploading === 'appIcon' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          </div>
                        </label>
                      </div>
                    </div>
                    {/* Favicon Upload */}
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Favicon URL</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.faviconUrl || ''} onChange={(e) => setDesignForm({...designForm, faviconUrl: e.target.value})} placeholder=".ico or small png" />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'favicon', (url) => setDesignForm({...designForm, faviconUrl: url}));
                          }} />
                          <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all">
                            {isUploading === 'favicon' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Logo Display Width (px)</Label>
                      <Input type="number" value={designForm.logoWidth || 180} onChange={(e) => setDesignForm({...designForm, logoWidth: parseInt(e.target.value)})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Store Primary Color (HEX)</Label>
                    <div className="flex gap-4">
                      <Input className="w-32" value={designForm.primaryColor || '#2563eb'} onChange={(e) => setDesignForm({...designForm, primaryColor: e.target.value})} />
                      <div className="w-12 h-12 rounded-xl border border-border" style={{ backgroundColor: designForm.primaryColor }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] border-border shadow-sm">
                <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><MapPin className="w-5 h-5" /> Store Info & Footer</CardTitle>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Store Name</Label>
                    <Input value={designForm.storeName || ''} onChange={(e) => setDesignForm({...designForm, storeName: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Public Contact Email (Shows in Footer)</Label>
                    <Input value={designForm.email || ''} onChange={(e) => setDesignForm({...designForm, email: e.target.value})} placeholder="e.g. hello@dhakawindows.com" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Footer Description</Label>
                    <Textarea value={designForm.footerDescription || ''} onChange={(e) => setDesignForm({...designForm, footerDescription: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Delivery Charge (BDT)</Label>
                      <Input type="number" value={designForm.deliveryCharge || 0} onChange={(e) => setDesignForm({...designForm, deliveryCharge: parseInt(e.target.value)})} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-4">
              <Card className="rounded-[2rem] border-border shadow-sm sticky top-24">
                <div className="p-8">
                  <h3 className="font-black text-sm uppercase tracking-widest mb-6">Operations</h3>
                  <Button onClick={saveDesign} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-xl shadow-lg">
                    <Save className="w-4 h-4 mr-2" /> Save Design
                  </Button>
                  <div className="mt-8 p-6 bg-muted/30 rounded-2xl border border-dashed border-border">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed text-center">
                      Changes to logos and colors will update the entire site appearance instantly.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'banners' && (
          <div className="space-y-8">
            <Card className="rounded-[2rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/20 border-b border-border">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><PlusCircle className="w-5 h-5 text-primary" /> Create New Hero Banner</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Banner Title</Label>
                    <Input value={newBanner.title} onChange={(e) => setNewBanner({...newBanner, title: e.target.value})} placeholder="e.g. New Year Deals" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Image URL</Label>
                    <div className="flex gap-2">
                      <Input value={newBanner.imageUrl} onChange={(e) => setNewBanner({...newBanner, imageUrl: e.target.value})} placeholder="https://..." />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'newBanner', (url) => setNewBanner({...newBanner, imageUrl: url}));
                        }} />
                        <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all">
                          {isUploading === 'newBanner' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Subtitle / Description</Label>
                  <Input value={newBanner.subtitle} onChange={(e) => setNewBanner({...newBanner, subtitle: e.target.value})} placeholder="Optional short text" />
                </div>
                <Button onClick={addBanner} className="bg-primary text-white font-black h-12 rounded-xl px-8 uppercase text-[10px]">Add Banner</Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {banners?.sort((a,b) => (a.order || 0) - (b.order || 0)).map(banner => (
                <Card key={banner.id} className="rounded-[2rem] overflow-hidden border-border group">
                  <div className="aspect-video relative">
                    <img src={banner.imageUrl} className="w-full h-full object-cover" />
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      onClick={() => deleteDocumentNonBlocking(doc(db, 'banners', banner.id))}
                      className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="p-6">
                    <h4 className="font-black uppercase tracking-tight line-clamp-1">{banner.title}</h4>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1">{banner.subtitle || 'No subtitle'}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-8">
            <Card className="rounded-[2rem] border-border shadow-sm">
              <CardHeader className="p-8 bg-muted/20 border-b border-border flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><PlusCircle className="w-5 h-5 text-primary" /> Quick Add Product</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Product Name</Label>
                    <Input value={pForm.name} onChange={(e) => setPForm({...pForm, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Price (BDT)</Label>
                    <Input type="number" value={pForm.price} onChange={(e) => setPForm({...pForm, price: parseInt(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Category</Label>
                    <Select value={pForm.category} onValueChange={(val) => setPForm({...pForm, category: val})}>
                      <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Vapes">Vapes</SelectItem>
                        <SelectItem value="Mods">Mods</SelectItem>
                        <SelectItem value="E-Juice">E-Juice</SelectItem>
                        <SelectItem value="Gadgets">Gadgets</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest">Main Image URL</Label>
                  <div className="flex gap-2">
                    <Input value={pForm.imageUrls[0]} onChange={(e) => setPForm({...pForm, imageUrls: [e.target.value]})} />
                    <label className="shrink-0 cursor-pointer">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'p-image', (url) => setPForm({...pForm, imageUrls: [url]}));
                      }} />
                      <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all">
                        {isUploading === 'p-image' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      </div>
                    </label>
                  </div>
                </div>
                <Button onClick={addProduct} className="bg-primary text-white font-black h-12 px-8 rounded-xl uppercase text-[10px]">Publish SKU</Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products?.map(product => (
                <Card key={product.id} className="rounded-2xl border-border overflow-hidden group">
                  <div className="aspect-square relative bg-muted/20">
                    <img src={product.imageUrls?.[0]} className="w-full h-full object-cover" />
                    <Button variant="destructive" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'products', product.id))} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg h-8 w-8">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <div className="p-4">
                    <h5 className="font-black text-[10px] uppercase line-clamp-1">{product.name}</h5>
                    <p className="text-primary font-black text-xs mt-1">৳ {product.price}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-card p-6 rounded-2xl border border-border">
              <h3 className="font-black uppercase tracking-tight">Order Queue</h3>
              <Badge className="bg-primary/10 text-primary uppercase text-[9px] font-black">{orders?.length || 0} Total Orders</Badge>
            </div>
            <div className="space-y-4">
              {orders?.map(order => (
                <Card key={order.id} className="rounded-[1.5rem] border-border overflow-hidden">
                  <div className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-muted/5">
                    <div>
                      <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Order ID: #{order.id.slice(0,8).toUpperCase()}</p>
                      <h4 className="font-black text-lg uppercase tracking-tighter mt-1">{order.customerInfo.name}</h4>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase">{new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge className={`uppercase text-[9px] font-black py-1.5 px-4 ${order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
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
                  <CardContent className="p-6 border-t border-border bg-card">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex gap-3">
                          <MapPin className="w-4 h-4 text-primary shrink-0" />
                          <div>
                            <p className="text-[10px] font-black uppercase text-muted-foreground">Shipping Address</p>
                            <p className="text-xs font-bold mt-1 leading-relaxed">{order.customerInfo.address}, {order.customerInfo.upazila}, {order.customerInfo.district}</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <Smartphone className="w-4 h-4 text-primary shrink-0" />
                          <div>
                            <p className="text-[10px] font-black uppercase text-muted-foreground">Contact</p>
                            <p className="text-xs font-bold mt-1">{order.customerInfo.phone}</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-muted/30 p-4 rounded-xl space-y-3">
                        <p className="text-[10px] font-black uppercase text-muted-foreground mb-2">Cart Summary</p>
                        {order.cartItems.map((item: any, i: number) => (
                          <div key={i} className="flex justify-between items-center text-[10px] font-bold">
                            <span>{item.name} x{item.quantity}</span>
                            <span className="text-primary">৳ {item.price * item.quantity}</span>
                          </div>
                        ))}
                        <Separator className="bg-border/50" />
                        <div className="flex justify-between items-center font-black text-sm">
                          <span>Total Collected</span>
                          <span className="text-primary">৳ {order.total}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'security' && designForm && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="rounded-[2rem] border-border shadow-sm">
                <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><Mail className="w-5 h-5 text-primary" /> Authority Emails</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Control who is recognized as system owner</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Main Admin Email (Internal)</Label>
                    <Input value={designForm.ownerEmail || ''} onChange={(e) => setDesignForm({...designForm, ownerEmail: e.target.value})} placeholder="Owner email" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Authorized Backup Email</Label>
                    <Input value={designForm.adminEmail || ''} onChange={(e) => setDesignForm({...designForm, adminEmail: e.target.value})} placeholder="Secondary owner" />
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] border-border shadow-sm border-primary/20 bg-primary/5">
                <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><KeyRound className="w-5 h-5 text-primary" /> Master Terminal Access</CardTitle>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="max-w-xs space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Super Admin PIN</Label>
                    <Input type="password" maxLength={4} value={designForm.adminPin || ''} onChange={(e) => setDesignForm({...designForm, adminPin: e.target.value})} className="h-14 text-2xl font-black tracking-[0.5em] text-center" />
                    <p className="text-[8px] font-bold text-red-500 uppercase tracking-widest">Warning: This PIN grants full system access.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-4">
              <Card className="rounded-[2rem] border-border shadow-sm sticky top-24">
                <div className="p-8">
                  <h3 className="font-black text-sm uppercase tracking-widest mb-6">Operations</h3>
                  <Button onClick={saveDesign} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-xl shadow-lg">
                    <Save className="w-4 h-4 mr-2" /> Save Security Settings
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'moderators' && (
          <div className="space-y-8">
            <Card className="rounded-[2rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/20 border-b border-border">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><Plus className="w-5 h-5 text-primary" /> Provision New Moderator</CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Full Name</Label>
                    <Input id="mod-name" className="h-12 rounded-xl" placeholder="e.g. Sales Manager" />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Security PIN</Label>
                    <Input id="mod-pin" maxLength={4} className="h-12 rounded-xl font-black tracking-widest" placeholder="4 Digits" />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={() => {
                      const nameInput = document.getElementById('mod-name') as HTMLInputElement;
                      const pinInput = document.getElementById('mod-pin') as HTMLInputElement;
                      const name = nameInput.value;
                      const pinVal = pinInput.value;
                      if (!name || pinVal.length !== 4) return;
                      const mid = crypto.randomUUID();
                      setDocumentNonBlocking(doc(db, 'moderators', mid), { id: mid, name, pin: pinVal, permissions: ['orders'], createdAt: new Date().toISOString() }, { merge: true });
                      toast({ title: "Moderator Added" });
                      nameInput.value = '';
                      pinInput.value = '';
                    }} className="w-full h-12 bg-primary text-white font-black uppercase tracking-widest rounded-xl">Add Team Member</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {moderators?.map(mod => (
                <Card key={mod.id} className="rounded-[2rem] border-border group">
                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary"><Users className="w-6 h-6" /></div>
                      <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'moderators', mod.id))} className="text-red-400 hover:text-red-500 rounded-xl"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tight">{mod.name}</h3>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1">Access Level: Moderator</p>
                    <div className="mt-6 flex flex-wrap gap-1.5">
                      {mod.permissions.map((p: string) => (
                        <Badge key={p} variant="outline" className="text-[7px] font-black uppercase tracking-widest border-primary/20 bg-primary/5 text-primary">{p}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
