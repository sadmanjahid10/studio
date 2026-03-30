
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
  KeyRound
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  useFirestore, 
  useCollection, 
  useDoc,
  useMemoFirebase
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { clearAdminSessionAction, getAdminSessionAction, verifyPinAction } from '@/app/actions/auth';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';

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
  { id: 'branding', name: 'Store Branding', icon: <SettingsIcon className="w-4 h-4" />, adminOnly: true },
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

  // Handle PIN Login within Admin Page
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

  // Auto-submit PIN
  useEffect(() => {
    if (pin.length === 4 && !isVerifying && !loggedUser) {
      handlePinLogin();
    }
  }, [pin]);

  // Firestore Queries
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);
  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders } = useCollection(ordersRef);

  // Visitor Stats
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

  // LOGIN VIEW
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

  // DASHBOARD VIEW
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

      {/* Module Content */}
      {activeTab !== 'analytics' && (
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
  );
}
