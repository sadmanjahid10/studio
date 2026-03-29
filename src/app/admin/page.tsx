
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
import { authorizeAdminEmailAction, clearAdminSessionAction } from '@/app/actions/auth';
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
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loggedUser, setLoggedUser] = useState<LoggedUser | null>(null);
  const [activeTab, setActiveTab] = useState('analytics');
  const [isCourierLoading, setIsCourierLoading] = useState<string | null>(null);
  
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();

  // Validate session against Firebase user
  useEffect(() => {
    if (!isUserLoading) {
      if (user?.email === ADMIN_EMAIL) {
        setIsAuthorized(true);
        setLoggedUser({ 
          role: 'admin', 
          permissions: ALL_MODULES.map(m => m.id) 
        });
      } else {
        // If middleware passed but no Firebase user, it's a moderator session
        setIsAuthorized(true); 
        setLoggedUser({ 
          role: 'moderator', 
          name: 'Moderator', // Fallback name
          permissions: ['analytics', 'inventory', 'orders', 'landing'] 
        });
      }
    }
  }, [user, isUserLoading]);

  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Firestore Queries
  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);
  const bannersRef = useMemoFirebase(() => collection(db, 'banners'), [db]);
  const { data: banners } = useCollection(bannersRef);
  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(categoriesRef);
  const subCategoriesRef = useMemoFirebase(() => collection(db, 'subcategories'), [db]);
  const { data: subCategories } = useCollection(subCategoriesRef);
  const landingPagesRef = useMemoFirebase(() => collection(db, 'landing-pages'), [db]);
  const { data: landingPages } = useCollection(landingPagesRef);
  const ordersRef = useMemoFirebase(() => collection(db, 'orders'), [db]);
  const { data: orders } = useCollection(ordersRef);
  const moderatorsRef = useMemoFirebase(() => collection(db, 'moderators'), [db]);
  const { data: moderators } = useCollection(moderatorsRef);
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);
  const popupSettingsRef = useMemoFirebase(() => doc(db, 'settings', 'popup'), [db]);
  const { data: popupSettings } = useDoc(popupSettingsRef);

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

  const [siteSettings, setSiteSettings] = useState({ logoUrl: '', appIconUrl: '', faviconUrl: '', logoWidth: 180, storeName: 'Dhaka Windows', footerDescription: '', facebookUrl: '', phone: '', email: '', address: '', deliveryCharge: 120 });

  useEffect(() => {
    if (settings) setSiteSettings({ logoUrl: settings.logoUrl || '', appIconUrl: settings.appIconUrl || '', faviconUrl: settings.faviconUrl || '', logoWidth: settings.logoWidth || 180, storeName: settings.storeName || 'Dhaka Windows', footerDescription: settings.footerDescription || '', facebookUrl: settings.facebookUrl || '', phone: settings.phone || '', email: settings.email || '', address: settings.address || '', deliveryCharge: settings.deliveryCharge || 120 });
  }, [settings]);

  const handleLogout = async () => {
    await clearAdminSessionAction();
    if (user) await signOut(auth);
    setIsAuthorized(false);
    setLoggedUser(null);
    window.location.href = '/login';
  };

  if (isUserLoading || !isAuthorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <LoadingSpinner />
        <p className="mt-8 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground animate-pulse">
          Authenticating Elite Access...
        </p>
      </div>
    );
  }

  const filteredOrders = orders ? orders.filter(o => 
    (orderStatusFilter === 'all' || o.status === orderStatusFilter) &&
    (o.customerInfo.name.toLowerCase().includes(orderSearchTerm.toLowerCase()) || o.customerInfo.phone.includes(orderSearchTerm))
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : [];

  const allowedModules = ALL_MODULES.filter(mod => {
    if (loggedUser?.role === 'admin') return true;
    return loggedUser?.permissions.includes(mod.id);
  });

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-card p-8 rounded-[2.5rem] border border-border shadow-sm gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter">{siteSettings.storeName} Dashboard</h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-primary/5 text-[8px] font-black uppercase border-primary/20 text-primary">
                {loggedUser?.role === 'admin' ? 'Super Admin' : `Moderator: ${loggedUser?.name}`}
              </Badge>
              <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Secure Access</p>
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="hover:text-red-500 font-bold uppercase text-[10px] tracking-widest rounded-xl">
          <LogOut className="mr-2 w-4 h-4" /> Sign Out
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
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

        {/* Orders Module */}
        {activeTab === 'orders' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by name or phone..." 
                  className="pl-12 h-14 rounded-2xl" 
                  value={orderSearchTerm}
                  onChange={(e) => setOrderSearchTerm(e.target.value)}
                />
              </div>
              <Select value={orderStatusFilter} onValueChange={setOrderStatusFilter}>
                <SelectTrigger className="w-full md:w-[200px] h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Orders</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filteredOrders.length > 0 ? filteredOrders.map(order => (
              <Card key={order.id} className="rounded-[2rem] border-border overflow-hidden hover:border-primary/20 transition-all">
                <div className="p-6 md:p-8 bg-muted/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black uppercase tracking-tight">ORDER #{order.id.slice(0,8).toUpperCase()}</h3>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={`h-8 px-4 font-black uppercase text-[10px] tracking-widest border-none ${
                      order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-600' :
                      order.status === 'pending' ? 'bg-amber-500/10 text-amber-600' :
                      order.status === 'cancelled' ? 'bg-red-500/10 text-red-600' : 'bg-blue-500/10 text-blue-600'
                    }`}>
                      {order.status}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Customer Info</p>
                      <p className="font-black text-lg">{order.customerInfo.name}</p>
                      <p className="font-bold flex items-center gap-2 mt-1"><Mail className="w-3 h-3 text-primary" /> {order.customerInfo.phone}</p>
                      <p className="text-xs text-muted-foreground mt-2 flex items-start gap-2"><MapPin className="w-3 h-3 text-primary shrink-0 mt-0.5" /> {order.customerInfo.address}</p>
                    </div>
                  </div>
                  <div className="bg-muted/20 rounded-[1.5rem] p-6 border border-border">
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Total Payable</p>
                      <p className="text-2xl font-black text-primary">৳ {order.total.toLocaleString()}</p>
                    </div>
                    <div className="space-y-2">
                      {order.cartItems.map((item: any, i: number) => (
                        <div key={i} className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-muted-foreground">{item.name} x{item.quantity}</span>
                          <span>৳ {(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="py-20 text-center bg-muted/5 rounded-[2.5rem] border border-dashed border-border">
                <Search className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <h3 className="font-black text-lg uppercase">No Orders Found</h3>
              </div>
            )}
          </div>
        )}
      </Tabs>
    </div>
  );
}
