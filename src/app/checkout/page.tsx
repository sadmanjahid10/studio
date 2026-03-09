'use client';

import React, { useState } from 'react';
import { useCart } from '@/hooks/use-cart';
import { useFirestore } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldCheck, ShoppingBag, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const db = useFirestore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    note: ''
  });

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address) {
      toast({ variant: "destructive", title: "Information Missing", description: "Please fill in all required fields." });
      return;
    }

    if (cart.length === 0) {
      toast({ variant: "destructive", title: "Cart Empty", description: "Add some items to your bag first." });
      return;
    }

    setIsProcessing(true);
    const orderId = crypto.randomUUID();
    const orderRef = doc(db, 'orders', orderId);

    const orderData = {
      id: orderId,
      customerInfo: {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        note: formData.note
      },
      cartItems: cart.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      total: totalPrice,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setDocumentNonBlocking(orderRef, orderData, { merge: true });
    
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      clearCart();
    }, 1500);
  };

  if (isSuccess) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
        <div className="bg-emerald-50 w-24 h-24 rounded-full flex items-center justify-center mb-8 border border-emerald-100 shadow-sm animate-bounce">
          <CheckCircle2 className="w-12 h-12 text-emerald-500" />
        </div>
        <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter mb-4 text-center">Aquisition Initialized!</h2>
        <p className="text-slate-500 font-medium text-center max-w-md mb-10 leading-relaxed">
          Your order has been logged into our system. Our logistics team will contact you shortly to synchronize delivery.
        </p>
        <Button 
          onClick={() => router.push('/')}
          className="bg-slate-900 hover:bg-primary text-white font-black px-12 h-16 rounded-2xl uppercase tracking-widest text-xs transition-all shadow-xl shadow-slate-900/10"
        >
          Return to Store
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors font-black text-[10px] uppercase tracking-widest mb-10 group"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Selection
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-20">
        <div className="lg:col-span-7">
          <Card className="border-none shadow-none bg-transparent">
            <CardHeader className="px-0 pt-0 pb-10">
              <CardTitle className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Secure <span className="text-primary">Checkout</span></CardTitle>
              <CardDescription className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-2">Personal Information & Logistics</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <form onSubmit={handlePlaceOrder} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Full Name *</Label>
                    <Input 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter your name"
                      className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Contact Phone *</Label>
                    <Input 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+880 1XXX XXXXXX"
                      className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Delivery Address *</Label>
                  <Input 
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="Area, Street, House No."
                    className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Special Notes (Optional)</Label>
                  <Input 
                    value={formData.note}
                    onChange={(e) => setFormData({...formData, note: e.target.value})}
                    placeholder="Delivery instructions..."
                    className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                  />
                </div>

                <div className="p-6 bg-slate-900 rounded-[2rem] text-white flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Transaction Value</p>
                    <p className="text-3xl font-black tracking-tighter">৳ {totalPrice.toLocaleString()}</p>
                  </div>
                  <Button 
                    type="submit"
                    disabled={isProcessing || cart.length === 0}
                    className="bg-primary hover:bg-white hover:text-primary text-white h-14 px-8 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-3"
                  >
                    {isProcessing ? <Loader2 className="animate-spin w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                    Confirm Acquisition
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="bg-white border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden sticky top-24">
            <CardHeader className="bg-slate-50 border-b border-slate-200 p-8">
              <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-primary" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="max-h-[400px] overflow-y-auto pr-2 space-y-4 no-scrollbar">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4 items-center">
                    <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden shrink-0">
                      <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-slate-900 line-clamp-1 uppercase tracking-tight">{item.name}</h4>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-black text-sm text-slate-900">৳ {(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              
              <Separator className="bg-slate-100" />
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-slate-400">
                  <span>Subtotal</span>
                  <span>৳ {totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-slate-400">
                  <span>Logistics/Shipping</span>
                  <span className="text-emerald-500">Free</span>
                </div>
                <div className="pt-3 flex justify-between items-center">
                  <span className="font-black text-slate-900 uppercase tracking-tight">Net Total</span>
                  <span className="text-2xl font-black text-primary tracking-tighter">৳ {totalPrice.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
