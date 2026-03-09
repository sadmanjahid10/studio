
'use client';

import React, { useState } from 'react';
import { useCart } from '@/hooks/use-cart';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldCheck, ShoppingBag, ArrowLeft, Loader2, CheckCircle2, Truck } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const db = useFirestore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Fetch Settings for Delivery Charge
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);
  const deliveryCharge = settings?.deliveryCharge || 0;
  const finalTotal = totalPrice + deliveryCharge;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    note: ''
  });

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address) {
      toast({ variant: "destructive", title: "তথ্য অসম্পূর্ণ (Information Missing)", description: "অনুগ্রহ করে সব প্রয়োজনীয় ঘর পূরণ করুন। (Please fill in all required fields.)" });
      return;
    }

    if (cart.length === 0) {
      toast({ variant: "destructive", title: "কার্ট খালি (Cart Empty)", description: "অর্ডার করার আগে কিছু পণ্য যোগ করুন। (Add some items to your bag first.)" });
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
      total: finalTotal,
      deliveryCharge: deliveryCharge,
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
        <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter mb-4 text-center">অর্ডার সফল হয়েছে! (Order Successful!)</h2>
        <p className="text-slate-500 font-medium text-center max-w-md mb-10 leading-relaxed">
          আপনার অর্ডারটি আমাদের সিস্টেমে জমা হয়েছে। আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন। <br/>
          (Your order has been logged. Our representative will contact you shortly.)
        </p>
        <Button 
          onClick={() => router.push('/')}
          className="bg-slate-900 hover:bg-primary text-white font-black px-12 h-16 rounded-2xl uppercase tracking-widest text-xs transition-all shadow-xl shadow-slate-900/10"
        >
          হোম পেজে ফিরে যান (Return to Store)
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
        <ArrowLeft className="w-4 h-4" /> আগের পেজে ফিরে যান (Go Back)
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-20">
        <div className="lg:col-span-7">
          <Card className="border-none shadow-none bg-transparent">
            <CardHeader className="px-0 pt-0 pb-10">
              <CardTitle className="text-4xl font-black text-slate-900 uppercase tracking-tighter">নিরাপদ <span className="text-primary">চেকআউট</span> (Checkout)</CardTitle>
              <CardDescription className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-2">ব্যক্তিগত তথ্য ও ডেলিভারি (Information & Logistics)</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <form onSubmit={handlePlaceOrder} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">পূর্ণ নাম (Full Name) *</Label>
                    <Input 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="আপনার নাম লিখুন"
                      className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">ফোন নম্বর (Contact Phone) *</Label>
                    <Input 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+880 1XXX XXXXXX"
                      className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">ডেলিভারি ঠিকানা (Delivery Address) *</Label>
                  <Input 
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="এলাকা, রাস্তা, বাসা নং লিখুন"
                    className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">বিশেষ দ্রষ্টব্য (Special Notes - Optional)</Label>
                  <Input 
                    value={formData.note}
                    onChange={(e) => setFormData({...formData, note: e.target.value})}
                    placeholder="ডেলিভারি সংক্রান্ত কোনো তথ্য থাকলে লিখুন..."
                    className="h-14 bg-white border-slate-100 rounded-2xl font-semibold focus:border-primary/30"
                  />
                </div>

                <div className="p-6 bg-slate-900 rounded-[2rem] text-white flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">মোট মূল্য (Total Value)</p>
                    <p className="text-3xl font-black tracking-tighter">৳ {finalTotal.toLocaleString()}</p>
                  </div>
                  <Button 
                    type="submit"
                    disabled={isProcessing || cart.length === 0}
                    className="bg-primary hover:bg-white hover:text-primary text-white h-14 px-8 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-3"
                  >
                    {isProcessing ? <Loader2 className="animate-spin w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                    অর্ডার নিশ্চিত করুন (Confirm)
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
                অর্ডারের সারসংক্ষেপ (Summary)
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
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">পরিমাণ (Qty): {item.quantity}</p>
                    </div>
                    <p className="font-black text-sm text-slate-900">৳ {(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              
              <Separator className="bg-slate-100" />
              
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-slate-400">
                  <span>সাবটোটাল (Subtotal)</span>
                  <span>৳ {totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-slate-400">
                  <span className="flex items-center gap-2"><Truck className="w-3.5 h-3.5" /> ডেলিভারি চার্জ (Shipping)</span>
                  <span className={deliveryCharge === 0 ? "text-emerald-500 font-black" : "text-slate-900"}>
                    {deliveryCharge === 0 ? 'ফ্রি (Free)' : `৳ ${deliveryCharge.toLocaleString()}`}
                  </span>
                </div>
                <div className="pt-3 flex justify-between items-center">
                  <span className="font-black text-slate-900 uppercase tracking-tight">সর্বমোট (Total)</span>
                  <span className="text-2xl font-black text-primary tracking-tighter">৳ {finalTotal.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
