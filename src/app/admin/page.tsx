
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Shield, 
  Package, 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Edit2, 
  LogOut, 
  Loader2, 
  Image as ImageIcon, 
  X, 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  Save, 
  MapPin, 
  Send, 
  Zap,
  Users,
  TrendingUp,
  Calendar,
  UploadCloud,
  BarChart3,
  Search,
  Copy,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Bell,
  Award,
  Link as LinkIcon,
  Layout,
  Smartphone,
  Lock,
  Mail
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { 
  useFirestore, 
  useCollection, 
  useDoc,
  useMemoFirebase,
  useUser,
  useAuth,
  setDocumentNonBlocking,
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { createSteadfastOrder } from '@/app/actions/courier';
import { clearAdminSessionAction, getAdminSessionAction } from '@/app/actions/auth';
import LoadingSpinner from '@/components/LoadingSpinner';

const ADMIN_EMAIL = 'dhakawindows@gmail.com';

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
  const [isCheckingAuth, setIsCheckingCheckingAuth] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loggedUser, setLoggedUser] = useState<LoggedUser | null>(null);
  const [activeTab, setActiveTab] = useState('analytics');
  
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();

  // Robust Auth Check
  useEffect(() => {
    const validateAccess = async () => {
      try {
        // 1. Check Server Session (PIN login or established email session)
        const session = await getAdminSessionAction();
        if (session) {
          setLoggedUser(session as LoggedUser);
          setIsAuthorized(true);
          setIsCheckingCheckingAuth(false);
          return;
        }

        // 2. Fallback to Firebase User check (only for main admin)
        if (!isUserLoading) {
          if (user?.email === ADMIN_EMAIL) {
            setLoggedUser({ 
              role: 'admin', 
              permissions: ALL_MODULES.map(m => m.id) 
            });
            setIsAuthorized(true);
            setIsCheckingCheckingAuth(false);
          } else {
            // Give extra 1 second for session cookie sync on mobile
            await new Promise(resolve => setTimeout(resolve, 1000));
            const retrySession = await getAdminSessionAction();
            if (retrySession) {
              setLoggedUser(retrySession as LoggedUser);
              setIsAuthorized(true);
              setIsCheckingCheckingAuth(false);
            } else {
              window.location.replace('/login');
            }
          }
        }
      } catch (err) {
        console.error("Auth validation failed:", err);
        window.location.replace('/login');
      }
    };

    validateAccess();
  }, [user, isUserLoading]);

  // Firestore Queries
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);
  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders } = useCollection(ordersRef);
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  // Visitor Stats
  const [todayStr, setTodayStr] = useState('');
  const [thisMonthStr, setThisMonthStr] = useState('');
  useEffect(() => {
    const now = new Date();
    const d = now.toISOString().split('T')[0];
    setTodayStr(d);
    setThisMonthStr(d.substring(0, 7));
  }, []);
  const dailyStatsRef = useMemoFirebase(() => todayStr ? doc(db, 'stats', 'visitors', 'daily', todayStr) : null, [db, todayStr]);
  const { data: dailyStats } = useDoc(dailyStatsRef);
  const monthlyStatsRef = useMemoFirebase(() => thisMonthStr ? doc(db, 'stats', 'visitors', 'monthly', thisMonthStr) : null, [db, thisMonthStr]);
  const { data: monthlyStats } = useDoc(monthlyStatsRef);

  const handleLogout = async () => {
    await clearAdminSessionAction();
    if (user) await signOut(auth);
    window.location.replace('/login');
  };

  if (isCheckingAuth || !isAuthorized || !loggedUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <LoadingSpinner />
        <div className="mt-8 space-y-2 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">
            Establishing Secure Handshake...
          </p>
          <Button 
            variant="ghost" 
            onClick={() => window.location.replace('/login')}
            className="text-[8px] uppercase font-black text-primary/40 hover:text-primary"
          >
            Retry Login
          </Button>
        </div>
      </div>
    );
  }

  const allowedModules = ALL_MODULES.filter(mod => {
    if (loggedUser.role === 'admin') return true;
    return loggedUser.permissions.includes(mod.id);
  });

  // If active tab is not allowed for this moderator, redirect to first allowed
  useEffect(() => {
    if (loggedUser && !allowedModules.find(m => m.id === activeTab)) {
      if (allowedModules.length > 0) setActiveTab(allowedModules[0].id);
    }
  }, [loggedUser, activeTab, allowedModules]);

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-card p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">DW Dashboard</h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-primary/5 text-[8px] font-black uppercase border-primary/20 text-primary">
                {loggedUser.role === 'admin' ? 'Super Admin' : `Moderator: ${loggedUser.name}`}
              </Badge>
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Secure Access</p>
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest rounded-xl">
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
          <Card className="rounded-[2.5rem] border-none bg-emerald-500/5 p-8 border border-emerald-500/10">
            <h3 className="font-black text-[10px] uppercase tracking-widest text-emerald-600 mb-2">Monthly Peak</h3>
            <p className="text-4xl font-black text-emerald-900 tracking-tighter">{(monthlyStats?.count || 0).toLocaleString()}</p>
          </Card>
          <Card className="rounded-[2.5rem] border-none bg-purple-500/5 p-8 border border-purple-500/10">
            <h3 className="font-black text-[10px] uppercase tracking-widest text-purple-600 mb-2">Orders</h3>
            <p className="text-4xl font-black text-purple-900 tracking-tighter">{(orders?.length || 0).toLocaleString()}</p>
          </Card>
          <Card className="rounded-[2.5rem] border-none bg-amber-500/5 p-8 border border-amber-500/10">
            <h3 className="font-black text-[10px] uppercase tracking-widest text-amber-600 mb-2">Product SKU</h3>
            <p className="text-4xl font-black text-amber-900 tracking-tighter">{(products?.length || 0).toLocaleString()}</p>
          </Card>
        </div>
      )}

      {/* Placeholder for other modules */}
      {activeTab === 'orders' && (
        <div className="py-10 text-center bg-muted/5 rounded-[2.5rem] border border-dashed border-border">
          <ShoppingBag className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="font-black text-lg uppercase">Orders Management System</h3>
          <p className="text-xs text-muted-foreground mt-2">Manage customer shipments and status.</p>
        </div>
      )}
    </div>
  );
}
