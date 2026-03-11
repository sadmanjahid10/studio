
'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  ShoppingBag, 
  LogOut, 
  Package, 
  Clock, 
  MapPin, 
  Phone, 
  ChevronRight, 
  CheckCircle2,
  Loader2,
  LayoutDashboard
} from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AccountPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  // Query orders for this user
  const ordersQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(db, 'orders'), where('userId', '==', user.uid));
  }, [db, user]);

  const { data: orders, isLoading: ordersLoading } = useCollection(ordersQuery);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  if (isUserLoading || ordersLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="bg-background min-h-screen py-12 md:py-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
          {/* Sidebar Info */}
          <div className="md:w-1/3 space-y-6">
            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
              <div className="h-24 bg-primary/10 relative">
                <div className="absolute -bottom-10 left-8">
                  <div className="w-20 h-20 rounded-3xl bg-slate-950 dark:bg-slate-900 border-4 border-card flex items-center justify-center text-primary shadow-xl">
                    <User className="w-10 h-10" />
                  </div>
                </div>
              </div>
              <CardContent className="pt-14 pb-8 px-8">
                <h2 className="text-2xl font-black uppercase tracking-tight mb-1">{user.displayName || 'Customer'}</h2>
                <p className="text-muted-foreground text-[10px] font-black uppercase tracking-widest">{user.email}</p>
                <Separator className="my-6 bg-border" />
                <div className="space-y-4">
                  <Button 
                    onClick={handleLogout}
                    variant="ghost" 
                    className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 rounded-2xl h-12 font-black uppercase text-[10px] tracking-widest"
                  >
                    <LogOut className="w-4 h-4 mr-3" /> Sign Out
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 space-y-4">
              <h3 className="font-black text-xs uppercase tracking-widest text-primary">Member Benefits</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-[10px] font-black uppercase tracking-tight text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Track all orders
                </li>
                <li className="flex items-center gap-3 text-[10px] font-black uppercase tracking-tight text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Faster checkout
                </li>
                <li className="flex items-center gap-3 text-[10px] font-black uppercase tracking-tight text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Exclusive tech drops
                </li>
              </ul>
            </div>
          </div>

          {/* Main Content: Order History */}
          <div className="md:w-2/3 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-black uppercase tracking-tighter mb-1">Order <span className="text-primary">History</span></h1>
                <p className="text-muted-foreground font-black text-[10px] uppercase tracking-widest">Track your premium hardware shipments</p>
              </div>
              <Badge className="bg-primary/10 text-primary border-none text-[10px] h-8 px-4 font-black uppercase">
                {orders?.length || 0} Orders
              </Badge>
            </div>

            <div className="space-y-6">
              {orders && orders.length > 0 ? (
                orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((order) => (
                  <Card key={order.id} className="rounded-[2rem] border border-border shadow-sm overflow-hidden hover:border-primary/20 transition-all group">
                    <div className="p-6 md:p-8 bg-muted/5 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                            <Clock className="w-3 h-3" /> {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                          <h3 className="font-black text-sm uppercase tracking-tight">Order #{order.id.slice(0,8).toUpperCase()}</h3>
                        </div>
                      </div>
                      <Badge className={`
                        font-black uppercase text-[10px] tracking-widest h-8 px-4 border-none
                        ${order.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-600' : 
                          order.status === 'pending' ? 'bg-amber-500/10 text-amber-600' : 
                          'bg-blue-500/10 text-blue-600'}
                      `}>
                        {order.status}
                      </Badge>
                    </div>
                    <CardContent className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Ship to</p>
                            <p className="text-xs font-bold leading-relaxed">{order.customerInfo.address}</p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="p-6 bg-muted/20 rounded-2xl border border-border">
                          <div className="flex justify-between items-center mb-4">
                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Total Bill</p>
                            <p className="font-black text-xl text-primary">৳ {order.total.toLocaleString()}</p>
                          </div>
                          <div className="space-y-2">
                            {order.cartItems.map((item: any, i: number) => (
                              <div key={i} className="flex justify-between items-center text-[10px] font-bold text-muted-foreground">
                                <span>{item.name} x{item.quantity}</span>
                                <span>৳ {(item.price * item.quantity).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="py-24 text-center bg-muted/10 rounded-[2.5rem] border border-dashed border-border">
                  <Package className="w-16 h-16 text-muted-foreground/20 mx-auto mb-6" />
                  <h3 className="text-xl font-black uppercase tracking-tight text-muted-foreground">No orders yet</h3>
                  <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest mt-2 mb-8">Ready to upgrade your tech experience?</p>
                  <Button 
                    onClick={() => router.push('/')}
                    className="bg-primary text-white font-black uppercase tracking-widest text-[10px] h-12 px-10 rounded-xl"
                  >
                    Start Shopping
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
