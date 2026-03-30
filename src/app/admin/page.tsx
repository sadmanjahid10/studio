
'use client';

import React, { useState, useEffect } from 'react';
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
  Palette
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
import { collection, doc } from 'firebase/firestore';
import { clearAdminSessionAction, getAdminSessionAction, verifyPinAction } from '@/app/actions/auth';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';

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
  { id: 'branding', name: 'Store & Security', icon: <SettingsIcon className="w-4 h-4" />, adminOnly: true },
  { id: 'moderators', name: 'Team Management', icon: <Users className="w-4 h-4" />, adminOnly: true },
];

export default function AdminPage() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [loggedUser, setLoggedUser] = useState<LoggedUser | null>(null);
  const [activeTab, setActiveTab] = useState('analytics');
  
  // Login State
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const { toast } = useToast();
  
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
        toast({ title: "Access Granted", description: `Welcome back, ${result.role}!` });
      } else {
        setLoginError(result.message || "Invalid Security PIN");
        setPin('');
      }
    } catch (err) {
      setLoginError("System error. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (pin.length === 4 && !isVerifying && !loggedUser) {
      handlePinLogin();
    }
  }, [pin]);

  // Data Queries
  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders } = useCollection(ordersRef);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const moderatorsRef = useMemoFirebase(() => collection(db, 'moderators'), [db]);
  const { data: moderators } = useCollection(moderatorsRef);

  const [todayStr, setTodayStr] = useState('');
  useEffect(() => {
    setTodayStr(new Date().toISOString().split('T')[0]);
  }, []);
  
  const dailyStatsRef = useMemoFirebase(() => todayStr ? doc(db, 'stats', 'visitors', 'daily', todayStr) : null, [db, todayStr]);
  const { data: dailyStats } = useDoc(dailyStatsRef);

  const handleLogout = async () => {
    await clearAdminSessionAction();
    setLoggedUser(null);
    setPin('');
  };

  // Branding Module Logic
  const [brandForm, setBrandForm] = useState<any>(null);
  useEffect(() => {
    if (settings) setBrandForm(settings);
  }, [settings]);

  const saveBranding = () => {
    if (!brandForm) return;
    setDocumentNonBlocking(doc(db, 'settings', 'general'), brandForm, { merge: true });
    toast({ title: "Settings Updated", description: "Store configuration has been saved." });
  };

  // Moderator Module Logic
  const [newMod, setNewMod] = useState({ name: '', pin: '', permissions: ['orders'] });
  const addModerator = () => {
    if (!newMod.name || newMod.pin.length !== 4) {
      toast({ variant: "destructive", title: "Invalid Input", description: "Name and 4-digit PIN required." });
      return;
    }
    const modId = crypto.randomUUID();
    setDocumentNonBlocking(doc(db, 'moderators', modId), {
      ...newMod,
      id: modId,
      createdAt: new Date().toISOString()
    }, { merge: true });
    setNewMod({ name: '', pin: '', permissions: ['orders'] });
    toast({ title: "Moderator Added", description: `${newMod.name} can now access the terminal.` });
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <LoadingSpinner />
        <p className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">
          Establishing Secure Tunnel...
        </p>
      </div>
    );
  }

  if (!loggedUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
        </div>

        <div className="w-full max-w-sm z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <Card className="border border-border/50 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/80 backdrop-blur-xl">
            <CardHeader className="text-center pt-12 pb-8">
              <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center text-primary shadow-inner">
                {isVerifying ? <Loader2 className="w-10 h-10 animate-spin" /> : <Shield className="w-10 h-10" />}
              </div>
              <div className="space-y-2">
                <CardTitle className="text-3xl font-black uppercase tracking-tighter">Admin Entry</CardTitle>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Enter 4-Digit Security PIN</p>
              </div>
            </CardHeader>

            <CardContent className="px-8 pb-12">
              {loginError && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex gap-3 items-start animate-in zoom-in-95">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-red-600 uppercase leading-relaxed">{loginError}</p>
                </div>
              )}

              <form onSubmit={handlePinLogin} className="space-y-6">
                <div className="flex justify-center">
                  <input 
                    type="password" 
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4} 
                    className="w-full text-center text-4xl font-black tracking-[1em] h-20 rounded-2xl bg-muted/50 border-none outline-none focus:ring-2 focus:ring-primary/20 transition-all" 
                    value={pin} 
                    onChange={(e) => setPin(e.target.value)} 
                    disabled={isVerifying}
                    autoFocus 
                    placeholder="••••"
                  />
                </div>
                <Button 
                  disabled={isVerifying || pin.length < 4} 
                  className="w-full h-16 bg-primary text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-lg transition-all hover:scale-[1.02]"
                >
                  {isVerifying ? <Loader2 className="animate-spin" /> : "Verify Access"}
                </Button>
                <p className="text-center text-[8px] font-black text-muted-foreground/40 uppercase tracking-[0.4em] mt-8">Restricted Operations Only</p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const allowedModules = ALL_MODULES.filter(mod => {
    if (loggedUser.role === 'admin') return true;
    return loggedUser.permissions.includes(mod.id);
  });

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-card p-6 md:p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">Dashboard</h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-primary/5 text-[8px] font-black uppercase border-primary/20 text-primary">
                {loggedUser.role === 'admin' ? 'Super Admin' : `Moderator: ${loggedUser.name}`}
              </Badge>
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest rounded-xl h-12">
          <LogOut className="mr-2 w-4 h-4" /> Sign Out
        </Button>
      </div>

      <div className="flex justify-center mb-10">
        <div className="w-full max-w-sm">
          <Select value={activeTab} onValueChange={setActiveTab}>
            <SelectTrigger className="h-16 rounded-[1.5rem] bg-card border-border font-black uppercase text-[11px] tracking-widest px-8 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  {ALL_MODULES.find(m => m.id === activeTab)?.icon}
                </div>
                <SelectValue placeholder="Select Module" />
              </div>
            </SelectTrigger>
            <SelectContent>
              {allowedModules.map(mod => (
                <SelectItem key={mod.id} value={mod.id} className="font-bold uppercase text-[10px] tracking-widest py-4">
                  <div className="flex items-center gap-3">
                    {mod.icon} {mod.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-10">
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-bottom-2 duration-500">
            <Card className="rounded-[2.5rem] border-none bg-blue-500/5 p-8 border border-blue-500/10">
              <h3 className="font-black text-[10px] uppercase tracking-widest text-blue-600 mb-2">Today's Traffic</h3>
              <p className="text-4xl font-black text-blue-900 tracking-tighter">{(dailyStats?.count || 0).toLocaleString()}</p>
            </Card>
            <Card className="rounded-[2.5rem] border-none bg-purple-500/5 p-8 border border-purple-500/10">
              <h3 className="font-black text-[10px] uppercase tracking-widest text-purple-600 mb-2">Total Orders</h3>
              <p className="text-4xl font-black text-purple-900 tracking-tighter">{(orders?.length || 0).toLocaleString()}</p>
            </Card>
            <Card className="rounded-[2.5rem] border-none bg-amber-500/5 p-8 border border-amber-500/10">
              <h3 className="font-black text-[10px] uppercase tracking-widest text-amber-600 mb-2">Inventory SKU</h3>
              <p className="text-4xl font-black text-amber-900 tracking-tighter">{(products?.length || 0).toLocaleString()}</p>
            </Card>
          </div>
        )}

        {activeTab === 'branding' && brandForm && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-500">
            <div className="lg:col-span-8 space-y-8">
              <Card className="rounded-[2rem] border border-border shadow-sm">
                <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                    <Mail className="w-5 h-5 text-primary" /> Contact & Mail Configuration
                  </CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Manage store emails and contact info</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Official Support Email</Label>
                      <Input 
                        value={brandForm.email || ''} 
                        onChange={(e) => setBrandForm({...brandForm, email: e.target.value})}
                        className="h-12 rounded-xl"
                        placeholder="info@dhakawindows.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest">Support Phone</Label>
                      <Input 
                        value={brandForm.phone || ''} 
                        onChange={(e) => setBrandForm({...brandForm, phone: e.target.value})}
                        className="h-12 rounded-xl"
                        placeholder="+880 XXXX-XXXXXX"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Authorized Admin Email (Main)</Label>
                    <Input 
                      value={brandForm.adminEmail || ''} 
                      onChange={(e) => setBrandForm({...brandForm, adminEmail: e.target.value})}
                      className="h-12 rounded-xl"
                      placeholder="dhakawindows@gmail.com"
                    />
                    <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">This email will be recognized as the system owner.</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Store Address</Label>
                    <Textarea 
                      value={brandForm.address || ''} 
                      onChange={(e) => setBrandForm({...brandForm, address: e.target.value})}
                      className="rounded-xl min-h-[100px]"
                      placeholder="Dhaka, Bangladesh"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] border border-border shadow-sm border-primary/20 bg-primary/5">
                <CardHeader className="p-8">
                  <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                    <KeyRound className="w-5 h-5 text-primary" /> Master Security
                  </CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Control terminal access</CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="max-w-xs space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Super Admin PIN</Label>
                    <Input 
                      type="password"
                      maxLength={4}
                      value={brandForm.adminPin || ''} 
                      onChange={(e) => setBrandForm({...brandForm, adminPin: e.target.value})}
                      className="h-14 text-2xl font-black tracking-[0.5em] text-center rounded-xl bg-background"
                      placeholder="••••"
                    />
                    <p className="text-[8px] font-bold text-red-500 uppercase tracking-widest">Warning: This PIN grants full system access.</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <Card className="rounded-[2rem] border border-border shadow-sm sticky top-24">
                <div className="p-8">
                  <h3 className="font-black text-sm uppercase tracking-widest mb-6">Operations</h3>
                  <Button onClick={saveBranding} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20">
                    <Save className="w-4 h-4 mr-2" /> Save Changes
                  </Button>
                  <div className="mt-8 p-6 bg-muted/30 rounded-2xl border border-dashed border-border">
                    <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed text-center">
                      Changes made here will affect the entire store identity and security system instantly.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'moderators' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <Card className="rounded-[2rem] border border-border shadow-sm overflow-hidden">
              <CardHeader className="p-8 bg-muted/20 border-b border-border">
                <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                  <Plus className="w-5 h-5 text-primary" /> Provision New Access
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Full Name</Label>
                    <Input 
                      value={newMod.name} 
                      onChange={(e) => setNewMod({...newMod, name: e.target.value})}
                      className="h-12 rounded-xl"
                      placeholder="e.g. Sales Manager"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest">Security PIN</Label>
                    <Input 
                      maxLength={4}
                      value={newMod.pin} 
                      onChange={(e) => setNewMod({...newMod, pin: e.target.value})}
                      className="h-12 rounded-xl font-black tracking-widest"
                      placeholder="4 Digits"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={addModerator} className="w-full h-12 bg-primary text-white font-black uppercase tracking-widest rounded-xl">
                      Add Moderator
                    </Button>
                  </div>
                </div>
                
                <div className="mt-8">
                  <Label className="text-[10px] font-black uppercase tracking-widest mb-4 block">Module Permissions</Label>
                  <div className="flex flex-wrap gap-4">
                    {ALL_MODULES.filter(m => !m.adminOnly).map(mod => (
                      <div key={mod.id} className="flex items-center space-x-2 bg-muted/50 p-3 rounded-xl border border-border">
                        <Checkbox 
                          id={`perm-${mod.id}`}
                          checked={newMod.permissions.includes(mod.id)}
                          onCheckedChange={(checked) => {
                            if (checked) setNewMod({...newMod, permissions: [...newMod.permissions, mod.id]});
                            else setNewMod({...newMod, permissions: newMod.permissions.filter(p => p !== mod.id)});
                          }}
                        />
                        <label htmlFor={`perm-${mod.id}`} className="text-[10px] font-black uppercase tracking-widest cursor-pointer">{mod.name}</label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {moderators?.map(mod => (
                <Card key={mod.id} className="rounded-[2rem] border border-border shadow-sm group hover:border-primary/30 transition-all">
                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                        <User className="w-6 h-6" />
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => deleteDocumentNonBlocking(doc(db, 'moderators', mod.id))}
                        className="text-red-400 hover:text-red-500 hover:bg-red-50 rounded-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tight">{mod.name}</h3>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">PIN: ****</p>
                    
                    <div className="mt-6 space-y-2">
                      <p className="text-[8px] font-black uppercase text-primary tracking-widest">Active Modules</p>
                      <div className="flex flex-wrap gap-1.5">
                        {mod.permissions.map((p: string) => (
                          <Badge key={p} variant="outline" className="text-[7px] font-black uppercase tracking-widest border-primary/20 bg-primary/5 text-primary">
                            {p}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Existing Module Placeholders */}
        {['inventory', 'orders', 'landing'].includes(activeTab) && (
          <div className="py-24 text-center bg-muted/5 rounded-[3rem] border border-dashed border-border">
            <div className="w-20 h-20 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-6">
              {ALL_MODULES.find(m => m.id === activeTab)?.icon}
            </div>
            <h3 className="font-black text-xl uppercase tracking-tight">
              {ALL_MODULES.find(m => m.id === activeTab)?.name} Module
            </h3>
            <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mt-2">Ready for Operation</p>
          </div>
        )}
      </div>
    </div>
  );
}
