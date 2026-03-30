
'use client';

import React, { useState, useEffect } from 'react';
import { 
  Package, 
  ShoppingBag, 
  LogOut, 
  LayoutDashboard, 
  Users,
  BarChart3,
  Layout,
  Shield,
  Loader2,
  AlertCircle,
  KeyRound,
  Save,
  Mail,
  Smartphone,
  MapPin,
  Image as ImageIcon,
  PlusCircle,
  Upload,
  Trash2,
  Lock,
  UserPlus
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
  useUser,
  useAuth
} from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { clearAdminSessionAction, verifyPinAction, getAdminSessionAction } from '@/app/actions/auth';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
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
  const { user: fbUser, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();

  const [loggedUser, setLoggedUser] = useState<LoggedUser | null>(null);
  const [activeTab, setActiveTab] = useState('analytics');
  const [authMode, setAuthView] = useState<'login' | 'signup' | 'pin'>('login');
  
  // Forms State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Global Data
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const ordersRef = useMemoFirebase(() => query(collection(db, 'orders'), orderBy('createdAt', 'desc')), [db]);
  const { data: orders } = useCollection(ordersRef);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);

  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners } = useCollection(bannersRef);

  const moderatorsRef = useMemoFirebase(() => collection(db, 'moderators'), [db]);
  const { data: moderators } = useCollection(moderatorsRef);

  // Sync Auth State
  useEffect(() => {
    const syncAuth = async () => {
      // 1. Check if FB User is logged in and matches ownerEmail
      if (fbUser && settings?.ownerEmail === fbUser.email) {
        setLoggedUser({
          role: 'admin',
          permissions: ['analytics', 'inventory', 'orders', 'landing', 'branding', 'moderators', 'security', 'design', 'banners']
        });
        return;
      }

      // 2. Check for Session Cookie (Moderators)
      const session = await getAdminSessionAction();
      if (session) {
        setLoggedUser(session as LoggedUser);
      } else if (!isUserLoading) {
        setLoggedUser(null);
      }
    };
    syncAuth();
  }, [fbUser, settings, isUserLoading]);

  // Handle Email Login
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setAuthError(null);
    try {
      if (authMode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password);
        toast({ title: "Account Created", description: "Verifying authorization..." });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Identity Verified", description: "Accessing dashboard..." });
      }
    } catch (err: any) {
      setAuthError(err.message || "Authentication failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle PIN Login
  const handlePinAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) return;
    setIsProcessing(true);
    setAuthError(null);
    try {
      const result = await verifyPinAction(pin);
      if (result.success) {
        setLoggedUser(result as unknown as LoggedUser);
        toast({ title: "PIN Verified", description: "Session established." });
      } else {
        setAuthError(result.message);
        setPin('');
      }
    } catch (err) {
      setAuthError("PIN verification error.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    await clearAdminSessionAction();
    setLoggedUser(null);
    setAuthView('login');
  };

  // --- Image Upload & Compression Logic ---
  const [isUploading, setIsUploading] = useState<string | null>(null);

  const compressAndUpload = async (file: File, fieldName: string, callback: (url: string) => void) => {
    setIsUploading(fieldName);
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
        toast({ title: "Upload Success" });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Error" });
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

  // --- Design Form Logic ---
  const [designForm, setDesignForm] = useState<any>(null);
  useEffect(() => { if (settings) setDesignForm(settings); }, [settings]);
  const saveSettings = () => {
    if (!designForm) return;
    setDocumentNonBlocking(doc(db, 'settings', 'general'), designForm, { merge: true });
    toast({ title: "Database Updated", description: "Security and store settings saved." });
  };

  if (isUserLoading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner /></div>;

  if (!loggedUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary rounded-full blur-[120px]"></div>
        </div>

        <div className="w-full max-w-sm z-10">
          <Card className="border border-border/50 shadow-2xl rounded-[2.5rem] bg-card/80 backdrop-blur-xl overflow-hidden">
            <CardHeader className="text-center pt-12 pb-8">
              <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center text-primary shadow-inner">
                {isProcessing ? <Loader2 className="w-10 h-10 animate-spin" /> : <Shield className="w-10 h-10" />}
              </div>
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">
                {authMode === 'pin' ? 'PIN Unlock' : authMode === 'signup' ? 'Admin Setup' : 'Authorized Entry'}
              </CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-2">
                {authMode === 'pin' ? 'Moderator Terminal' : 'Admin Credentials Required'}
              </p>
            </CardHeader>

            <CardContent className="px-8 pb-12">
              {authError && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex gap-3 items-start animate-in zoom-in-95">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-red-600 uppercase leading-relaxed">{authError}</p>
                </div>
              )}

              {authMode === 'pin' ? (
                <form onSubmit={handlePinAuth} className="space-y-6">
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
                  <Button className="w-full h-16 bg-primary font-black rounded-2xl uppercase text-xs shadow-lg">Verify & Enter</Button>
                  <Button variant="link" onClick={() => setAuthView('login')} className="w-full text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary">Switch to Email Login</Button>
                </form>
              ) : (
                <form onSubmit={handleEmailAuth} className="space-y-5">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest ml-1">Admin Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        type="email" 
                        className="h-12 pl-12 rounded-xl bg-muted/30" 
                        placeholder="admin@dhakawindows.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest ml-1">Security Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        type="password" 
                        className="h-12 pl-12 rounded-xl bg-muted/30" 
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button className="w-full h-14 bg-primary font-black rounded-2xl uppercase text-xs shadow-lg mt-4">
                    {authMode === 'signup' ? 'Create Admin Identity' : 'Establish Session'}
                  </Button>
                  
                  <div className="flex flex-col gap-2 pt-4">
                    <Button variant="link" onClick={() => setAuthView(authMode === 'login' ? 'signup' : 'login')} className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                      {authMode === 'login' ? 'Need to Setup Admin Account?' : 'Already have account? Login'}
                    </Button>
                    <Button variant="link" onClick={() => setAuthView('pin')} className="text-[9px] font-black uppercase tracking-widest text-primary">
                      Moderator? Enter with PIN
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const allowedModules = ALL_MODULES.filter(mod => loggedUser.role === 'admin' || loggedUser.permissions.includes(mod.id));

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-card p-6 md:p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">Terminal Dashboard</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary bg-primary/5">
                {loggedUser.role === 'admin' ? 'Master Admin' : `Mod: ${loggedUser.name}`}
              </Badge>
              <span className="text-[8px] font-black uppercase text-muted-foreground tracking-widest">{fbUser?.email || 'Authenticated Session'}</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest h-12 rounded-xl px-6 bg-muted/20">
          <LogOut className="mr-2 w-4 h-4" /> Terminate Session
        </Button>
      </div>

      {/* Module Selector */}
      <div className="flex justify-center mb-10">
        <div className="w-full max-w-md">
          <Select value={activeTab} onValueChange={setActiveTab}>
            <SelectTrigger className="h-16 rounded-[1.5rem] font-black uppercase text-[11px] tracking-widest px-8 shadow-md border-primary/10">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  {ALL_MODULES.find(m => m.id === activeTab)?.icon}
                </div>
                <SelectValue placeholder="Select Module" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {allowedModules.map(mod => (
                <SelectItem key={mod.id} value={mod.id} className="font-bold uppercase text-[10px] py-4 rounded-xl">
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
      <div className="min-h-[60vh]">
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="rounded-[2.5rem] bg-blue-500/5 p-8 border border-blue-500/10 shadow-sm">
              <h3 className="text-[10px] font-black uppercase text-blue-600 mb-2 tracking-widest">Total Revenue</h3>
              <p className="text-4xl font-black text-blue-900 tracking-tighter">৳ {orders?.reduce((a,b) => a + (b.total || 0), 0).toLocaleString()}</p>
            </Card>
            <Card className="rounded-[2.5rem] bg-purple-500/5 p-8 border border-purple-500/10 shadow-sm">
              <h3 className="text-[10px] font-black uppercase text-purple-600 mb-2 tracking-widest">Orders Processed</h3>
              <p className="text-4xl font-black text-purple-900 tracking-tighter">{orders?.length || 0}</p>
            </Card>
            <Card className="rounded-[2.5rem] bg-amber-500/5 p-8 border border-amber-500/10 shadow-sm">
              <h3 className="text-[10px] font-black uppercase text-amber-600 mb-2 tracking-widest">Inventory SKUs</h3>
              <p className="text-4xl font-black text-amber-900 tracking-tighter">{products?.length || 0}</p>
            </Card>
          </div>
        )}

        {activeTab === 'design' && designForm && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
                <CardHeader className="p-8 bg-muted/10 border-b border-border">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><ImageIcon className="w-5 h-5 text-primary" /> Store Imagery</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Main Logo URL</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.logoUrl || ''} onChange={(e) => setDesignForm({...designForm, logoUrl: e.target.value})} className="h-12 rounded-xl" />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'logo', (url) => setDesignForm({...designForm, logoUrl: url}));
                          }} />
                          <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all border border-primary/5">
                            {isUploading === 'logo' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">App Icon (PWA)</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.appIconUrl || ''} onChange={(e) => setDesignForm({...designForm, appIconUrl: e.target.value})} className="h-12 rounded-xl" />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'appIcon', (url) => setDesignForm({...designForm, appIconUrl: url}));
                          }} />
                          <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all border border-primary/5">
                            {isUploading === 'appIcon' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Favicon URL</Label>
                      <div className="flex gap-2">
                        <Input value={designForm.faviconUrl || ''} onChange={(e) => setDesignForm({...designForm, faviconUrl: e.target.value})} className="h-12 rounded-xl" />
                        <label className="shrink-0 cursor-pointer">
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                            if (e.target.files?.[0]) compressAndUpload(e.target.files[0], 'favicon', (url) => setDesignForm({...designForm, faviconUrl: url}));
                          }} />
                          <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary hover:bg-primary/20 transition-all border border-primary/5">
                            {isUploading === 'favicon' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest ml-1 text-muted-foreground">Store Primary Color (HEX)</Label>
                      <div className="flex gap-4">
                        <Input className="h-12 rounded-xl" value={designForm.primaryColor || '#2563eb'} onChange={(e) => setDesignForm({...designForm, primaryColor: e.target.value})} />
                        <div className="w-12 h-12 rounded-xl border-4 border-white shadow-lg" style={{ backgroundColor: designForm.primaryColor }}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
                <CardHeader className="p-8 bg-muted/10 border-b border-border">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><MapPin className="w-5 h-5 text-primary" /> Global Information</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Store Name</Label>
                    <Input value={designForm.storeName || ''} onChange={(e) => setDesignForm({...designForm, storeName: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Public Contact Email (Footer)</Label>
                    <Input value={designForm.email || ''} onChange={(e) => setDesignForm({...designForm, email: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Footer Description</Label>
                    <Textarea value={designForm.footerDescription || ''} onChange={(e) => setDesignForm({...designForm, footerDescription: e.target.value})} className="rounded-2xl" />
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] border-border shadow-sm sticky top-24">
                <div className="p-8 space-y-6">
                  <h3 className="font-black text-sm uppercase tracking-widest border-b border-border pb-4">Actions</h3>
                  <Button onClick={saveSettings} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20">
                    <Save className="w-4 h-4 mr-2" /> Sync Database
                  </Button>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed text-center italic">
                    All visual changes will propagate to user terminals instantly.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'security' && designForm && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="rounded-[2.5rem] border-border shadow-sm border-primary/20 bg-primary/5">
                <CardHeader className="p-8 border-b border-primary/10">
                  <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><Lock className="w-5 h-5 text-primary" /> Master Credentials</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Authorized admin accounts and master PIN</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Authorized Owner Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      <Input value={designForm.ownerEmail || ''} onChange={(e) => setDesignForm({...designForm, ownerEmail: e.target.value})} className="h-14 pl-12 rounded-xl bg-white border-primary/20" placeholder="Master admin email" />
                    </div>
                    <p className="text-[8px] font-black text-primary uppercase tracking-widest ml-1">This email can login via password to access full dashboard.</p>
                  </div>

                  <div className="space-y-3 max-w-xs">
                    <Label className="text-[10px] font-black uppercase tracking-widest ml-1">Master Terminal PIN</Label>
                    <div className="relative">
                      <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      <Input type="password" maxLength={4} value={designForm.adminPin || ''} onChange={(e) => setDesignForm({...designForm, adminPin: e.target.value})} className="h-14 pl-12 text-2xl font-black tracking-[0.5em] text-center bg-white border-primary/20" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-4">
              <Card className="rounded-[2.5rem] border-border shadow-sm sticky top-24">
                <div className="p-8">
                  <h3 className="font-black text-sm uppercase tracking-widest mb-6">Operations</h3>
                  <Button onClick={saveSettings} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20">
                    <Save className="w-4 h-4 mr-2" /> Save Credentials
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-8">
            <Card className="rounded-[2.5rem] border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/10 border-b border-border">
                <CardTitle className="text-xl font-black uppercase flex items-center gap-3"><PlusCircle className="w-5 h-5 text-primary" /> Deploy New Product</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-2"><Label className="text-[10px] font-black">Name</Label><Input id="p-name" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black">Price (BDT)</Label><Input id="p-price" type="number" className="h-12 rounded-xl" /></div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black">Category</Label>
                    <Select id="p-cat">
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Vapes">Vapes</SelectItem>
                        <SelectItem value="Mods">Mods</SelectItem>
                        <SelectItem value="E-Juice">E-Juice</SelectItem>
                        <SelectItem value="Gadgets">Gadgets</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black">Image</Label>
                    <div className="flex gap-2">
                      <Input id="p-img" className="h-12 rounded-xl" placeholder="URL or Upload" />
                      <label className="shrink-0 cursor-pointer">
                        <input type="file" className="hidden" onChange={(e) => {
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
                      if (!name || !price || !img) return;
                      const pid = crypto.randomUUID();
                      setDocumentNonBlocking(doc(db, 'products', pid), { 
                        id: pid, name, price, imageUrls: [img], category: 'Vapes', stockStatus: 'In Stock', description: '' 
                      }, { merge: true });
                      toast({ title: "Product Deployed" });
                    }} className="w-full h-12 bg-primary font-black uppercase text-[10px] rounded-xl">Publish to Store</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products?.map(p => (
                <Card key={p.id} className="rounded-2xl overflow-hidden group border-border">
                  <div className="aspect-square relative bg-muted/20">
                    <img src={p.imageUrls?.[0]} className="w-full h-full object-cover" />
                    <Button variant="destructive" size="icon" onClick={() => deleteDocumentNonBlocking(doc(db, 'products', p.id))} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg h-8 w-8">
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

        {/* Other modules (Orders, Banners, Moderators) would be here, logic preserved from previous versions */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {orders?.map(order => (
              <Card key={order.id} className="rounded-[2rem] border-border overflow-hidden shadow-sm">
                <div className="p-6 md:p-8 bg-muted/5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div>
                    <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Ref: #{order.id.slice(0,8).toUpperCase()}</p>
                    <h4 className="text-lg font-black uppercase tracking-tight mt-1">{order.customerInfo.name}</h4>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={`h-10 px-6 rounded-xl font-black uppercase text-[9px] ${order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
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
      </div>
    </div>
  );
}
