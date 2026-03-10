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
import { ShieldCheck, ShoppingBag, ArrowLeft, Loader2, CheckCircle2, Truck, CreditCard, User, Phone, MapPin, MessageSquare, AlertCircle } from 'lucide-react';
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
      toast({ 
        variant: "destructive", 
        title: "তথ্য অসম্পূর্ণ (Information Missing)", 
        description: "অনুগ্রহ করে সব প্রয়োজনীয় ঘর পূরণ করুন। (Please fill in all required fields.)" 
      });
      return;
    }

    if (cart.length === 0) {
      toast({ 
        variant: "destructive", 
        title: "কার্ট খালি (Cart Empty)", 
        description: "অর্ডার করার আগে কিছু পণ্য যোগ করুন। (Add some items to your bag first.)" 
      });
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
      <div className="min-h-[85vh] flex flex-col items-center justify-center p-6 bg-white">
        <div className="relative mb-10">
          <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-25"></div>
          <div className="relative bg-emerald-50 w-28 h-28 rounded-full flex items-center justify-center border border-emerald-100 shadow-xl">
            <CheckCircle2 className="w-16 h-16 text-emerald-500" />
          </div>
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter mb-4 text-center">
          অর্ডার সফল হয়েছে! <br/>
          <span className="text-primary text-2xl md:text-3xl">(Order Successful!)</span>
        </h2>
        <p className="text-slate-500 font-bold text-center max-w-lg mb-12 leading-relaxed text-sm md:text-base">
          আপনার অর্ডারটি আমাদের সিস্টেমে জমা হয়েছে। <br className="hidden md:block" />
          আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন। <br/>
          <span className="text-slate-400 font-medium text-xs mt-2 block">(Our representative will contact you shortly to confirm the delivery details.)</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <Button 
            onClick={() => router.push('/')}
            className="flex-1 bg-slate-900 hover:bg-primary text-white font-black h-16 rounded-2xl uppercase tracking-widest text-xs transition-all shadow-2xl shadow-slate-900/10"
          >
            শপিং চালিয়ে যান (Continue Shopping)
          </Button>
        </div>
      </div>
    );
  }

  const inputClasses = "h-14 bg-white border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-500/20 rounded-2xl font-bold transition-all shadow-sm";

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4 py-8 md:py-16">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-400 hover:text-primary transition-all font-black text-[10px] uppercase tracking-widest mb-10 group"
        >
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center group-hover:border-primary/50 group-hover:bg-primary/5 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </div>
          আগের পেজে ফিরে যান (Go Back)
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          {/* Left Side: Form */}
          <div className="lg:col-span-7">
            <div className="space-y-8">
              <div className="pb-6 border-b border-slate-200">
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-4">
                  নিরাপদ <span className="text-primary">চেকআউট</span>
                </h1>
                <p className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">Secure Gateway & Delivery Logistics</p>
              </div>

              <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
                <CardContent className="p-8 md:p-12 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 tracking-widest">
                        <User className="w-3.5 h-3.5 text-red-500" /> পূর্ণ নাম (Full Name) *
                      </Label>
                      <Input 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. Abdullah Al Mamun"
                        className={inputClasses}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 tracking-widest">
                        <Phone className="w-3.5 h-3.5 text-red-500" /> ফোন নম্বর (Phone) *
                      </Label>
                      <Input 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="01XXX-XXXXXX"
                        className={inputClasses}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 tracking-widest">
                      <MapPin className="w-3.5 h-3.5 text-red-500" /> ডেলিভারি ঠিকানা (Address) *
                    </Label>
                    <Input 
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder="বাসা নং, রাস্তা, এলাকা ও শহর লিখুন"
                      className={inputClasses}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 tracking-widest">
                      <MessageSquare className="w-3.5 h-3.5 text-red-500" /> বিশেষ দ্রষ্টব্য (Note - Optional)
                    </Label>
                    <Input 
                      value={formData.note}
                      onChange={(e) => setFormData({...formData, note: e.target.value})}
                      placeholder="অর্ডার সম্পর্কে কোনো বিশেষ তথ্য থাকলে লিখুন..."
                      className={inputClasses}
                    />
                  </div>

                  {/* Payment Notice */}
                  <div className="p-5 bg-red-50 rounded-[1.5rem] border border-red-100 flex gap-4 items-start shadow-sm">
                    <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-red-700 font-bold text-xs md:text-sm leading-relaxed">
                        <span className="text-red-900 block mb-1 font-black underline uppercase tracking-widest">পেমেন্ট নোটিশ (Payment Notice):</span>
                        ক্যাশঅন ডেলিভারিতে অর্ডার করতে পারবেন তবে ডেলিভারি চার্জ ১২০ টাকা অগ্রিম বিকাশ করতে হবে অর্ডার কনফার্ম করার জন্য।
                      </p>
                    </div>
                  </div>

                  <div className="pt-6">
                    <div className="p-8 bg-slate-900 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-slate-900/20">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">পেমেন্ট মেথড (Payment)</p>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <Truck className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-black text-sm uppercase tracking-widest">ক্যাশ অন ডেলিভারি (COD)</span>
                        </div>
                      </div>
                      <Button 
                        onClick={handlePlaceOrder}
                        disabled={isProcessing || cart.length === 0}
                        className="w-full md:w-auto bg-primary hover:bg-white hover:text-primary text-white h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/20"
                      >
                        {isProcessing ? <Loader2 className="animate-spin w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                        অর্ডার নিশ্চিত করুন
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Side: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-6">
              <Card className="bg-white border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-3">
                      <ShoppingBag className="w-5 h-5 text-primary" />
                      আপনার অর্ডার
                    </CardTitle>
                    <span className="text-[10px] font-black bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-widest">
                      {cart.length} টি পণ্য (Items)
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="max-h-[380px] overflow-y-auto pr-2 space-y-6 no-scrollbar">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-5 items-center group">
                        <div className="w-20 h-20 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden shrink-0 group-hover:border-primary/30 transition-all">
                          <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-sm text-slate-900 line-clamp-1 uppercase tracking-tight group-hover:text-primary transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">
                            পরিমাণ (Qty): {item.quantity}
                          </p>
                          <p className="font-black text-primary text-sm mt-1">৳ {item.price.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <Separator className="bg-slate-100" />
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-slate-400">
                      <span>সাবটোটাল (Subtotal)</span>
                      <span className="text-slate-900">৳ {totalPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-slate-400">
                      <span className="flex items-center gap-2"><Truck className="w-3.5 h-3.5" /> ডেলিভারি চার্জ (Shipping)</span>
                      <span className={deliveryCharge === 0 ? "text-emerald-500 font-black" : "text-slate-900"}>
                        {deliveryCharge === 0 ? 'ফ্রি (Free)' : `৳ ${deliveryCharge.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">সর্বমোট (Final Amount)</span>
                        <span className="text-3xl font-black text-slate-900 tracking-tighter">৳ {finalTotal.toLocaleString()}</span>
                      </div>
                      <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                        <CreditCard className="w-3 h-3" /> COD Secured
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-primary shrink-0 mt-1" />
                <div>
                  <h5 className="font-black text-[10px] uppercase text-primary tracking-widest mb-1">100% Authentic Products</h5>
                  <p className="text-[9px] font-bold text-slate-500 uppercase leading-relaxed">
                    Dhaka Windows ensures that every piece of hardware is verified and quality-checked before dispatch.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
