
'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '@/hooks/use-cart';
import { useFirestore, useDoc, useMemoFirebase, useCollection, useUser } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShieldCheck, 
  ShoppingBag, 
  ArrowLeft, 
  Loader2, 
  CheckCircle2, 
  Truck, 
  CreditCard, 
  User, 
  Phone, 
  MapPin, 
  MessageSquare, 
  AlertCircle, 
  Package, 
  Zap,
  ChevronDown,
  MessageCircle
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from '@/components/LanguageContext';

// Bangladesh Districts and their common Upazilas (Simplified list for standard use)
const BD_GEOGRAPHY: { [key: string]: string[] } = {
  "Dhaka": ["Adabor", "Badda", "Bangsal", "Bimanbandar", "Cantonment", "Chak Bazar", "Dakshinkhan", "Darus Salam", "Dhanmondi", "Demra", "Dhamrai", "Dohar", "Gendaria", "Gulshan", "Hazaribagh", "Jatrabari", "Kadamtali", "Kafrul", "Kalabagan", "Kamrangirchar", "Keraniganj", "Khilgaon", "Khilkhet", "Kotwali", "Lalbagh", "Mirpur", "Mohammadpur", "Motijheel", "Nawabganj", "New Market", "Pallabi", "Paltan", "Ramna", "Rampura", "Sabujbagh", "Savar", "Shah Ali", "Shahbagh", "Sher-e-Bangla Nagar", "Shyampur", "Sutrapur", "Tejgaon", "Turag", "Uttar Khan", "Vatara", "Wari"],
  "Chittagong": ["Anwara", "Banshkhali", "Boalkhali", "Chandanaish", "Fatikchhari", "Hathazari", "Lohagara", "Mirsharai", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda", "Chittagong Sadar"],
  "Gazipur": ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
  "Narayanganj": ["Narayanganj Sadar", "Araihazar", "Bandar", "Rupganj", "Sonargaon"],
  "Sylhet": ["Sylhet Sadar", "Beanibazar", "Bishwanath", "Dakshin Surma", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat"],
  "Rajshahi": ["Bagha", "Bagmara", "Charghat", "Durgapur", "Godagari", "Mohanpur", "Paba", "Puthia", "Tanore"],
  "Khulna": ["Batiaghata", "Dacope", "Dumuria", "Dighalia", "Koyra", "Paikgachha", "Phultala", "Rupa", "Terokhada"],
  "Barisal": ["Agailjhara", "Babuganj", "Bakerganj", "Banaripara", "Gaurnadi", "Hizla", "Barisal Sadar", "Mehendiganj", "Muladi", "Wazirpur"],
  "Comilla": ["Barura", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Daudkandi", "Debidwar", "Homna", "Laksam", "Muradnagar", "Nangalkot", "Comilla Sadar", "Titas"],
  "Mymensingh": ["Bhaluka", "Dhobaura", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Mymensingh Sadar", "Muktagacha", "Nandail", "Phulpur", "Trishal"],
  "Bogura": ["Adamdighi", "Bogura Sadar", "Dhunat", "Dhupchanchia", "Gabtali", "Kahaloo", "Nandigram", "Sariakandi", "Shajahanpur", "Sherpur", "Shibganj", "Sonatola"],
  "Rangpur": ["Badarganj", "Gangachara", "Kaunia", "Rangpur Sadar", "Mithapukur", "Pirgachha", "Pirganj", "Taraganj"]
};

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  const productsRef = useMemoFirebase(() => collection(db, 'products'), [db]);
  const { data: products } = useCollection(productsRef);

  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);
  
  const [deliveryCharge, setDeliveryCharge] = useState(0);

  useEffect(() => {
    if (settings && products && cart.length > 0) {
      const anyProductRequiresShipping = cart.some(item => {
        const product = products.find(p => p.id === item.id);
        return product?.applyDeliveryCharge !== false;
      });

      if (anyProductRequiresShipping) {
        setDeliveryCharge(settings.deliveryCharge || 0);
      } else {
        setDeliveryCharge(0);
      }
    }
  }, [settings, products, cart]);

  const finalTotal = totalPrice + deliveryCharge;

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    phone: '',
    district: '',
    upazila: '',
    address: '',
    note: ''
  });

  useEffect(() => {
    if (user?.displayName && !formData.name) {
      setFormData(prev => ({ ...prev, name: user.displayName! }));
    }
  }, [user]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.district || !formData.upazila || !formData.address) {
      toast({ 
        variant: "destructive", 
        title: "Information Missing", 
        description: "Please fill in all required fields (including District and Upazila) to proceed." 
      });
      return;
    }

    if (cart.length === 0) {
      toast({ 
        variant: "destructive", 
        title: "Cart Empty", 
        description: "Add some items to your bag before checking out." 
      });
      return;
    }

    setIsProcessing(true);
    const orderId = crypto.randomUUID();
    const orderRef = doc(db, 'orders', orderId);

    const fullAddress = `${formData.address}, ${formData.upazila}, ${formData.district}`;

    const orderData = {
      id: orderId,
      userId: user?.uid || null,
      customerInfo: {
        name: formData.name,
        phone: formData.phone,
        district: formData.district,
        upazila: formData.upazila,
        address: formData.address,
        fullAddress: fullAddress,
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
      setPlacedOrder(orderData);
      clearCart();
    }, 1500);
  };

  const handleWhatsAppConfirm = () => {
    if (!placedOrder) return;
    const adminPhone = '8801646161530'; // Your number from existing code
    const itemsList = placedOrder.cartItems.map((i: any) => `- ${i.name} (x${i.quantity})`).join('%0A');
    
    const message = `*New Order from Dhaka Windows!*%0A%0A` +
      `*Order ID:* #${placedOrder.id.slice(0, 8).toUpperCase()}%0A` +
      `*Customer:* ${placedOrder.customerInfo.name}%0A` +
      `*Phone:* ${placedOrder.customerInfo.phone}%0A` +
      `*Total:* ৳${placedOrder.total}%0A` +
      `*Address:* ${placedOrder.customerInfo.fullAddress}%0A%0A` +
      `*Items:*%0A${itemsList}%0A%0A` +
      `_Please confirm my order as soon as possible._`;

    window.open(`https://wa.me/${adminPhone}?text=${message}`, '_blank');
  };

  if (isSuccess) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center p-6 bg-background">
        <div className="relative mb-10">
          <div className="absolute inset-0 bg-emerald-500/10 rounded-full animate-ping opacity-25"></div>
          <div className="relative bg-emerald-500/5 w-28 h-28 rounded-full flex items-center justify-center border border-emerald-500/10 shadow-xl">
            <CheckCircle2 className="w-16 h-16 text-emerald-500" />
          </div>
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-foreground uppercase tracking-tighter mb-4 text-center">
          {t('checkout.success.title')}
        </h2>
        <p className="text-muted-foreground font-bold text-center max-w-lg mb-12 leading-relaxed text-sm md:text-base">
          {t('checkout.success.subtitle')}. {language === 'bn' ? 'আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন।' : 'Our representative will contact you shortly to confirm.'}
        </p>
        
        <div className="flex flex-col gap-4 w-full max-w-md">
          {/* WhatsApp Confirmation Button */}
          <Button 
            onClick={handleWhatsAppConfirm}
            className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-black h-16 rounded-2xl uppercase tracking-widest text-xs transition-all shadow-xl flex items-center justify-center gap-3 scale-105"
          >
            <MessageCircle className="w-5 h-5 fill-current" />
            {t('checkout.whatsappConfirm')}
          </Button>

          <Button 
            variant="ghost"
            onClick={() => router.push(user ? '/account' : '/')}
            className="w-full font-black h-14 rounded-2xl uppercase tracking-widest text-[10px] text-muted-foreground hover:text-primary transition-all"
          >
            {user ? 'View My Orders' : t('checkout.backHome')}
          </Button>
        </div>
      </div>
    );
  }

  const inputClasses = "h-14 bg-background border-border focus:border-primary/50 focus:ring-1 focus:ring-primary/10 rounded-2xl font-bold transition-all shadow-sm";
  const selectTriggerClasses = "h-14 bg-background border-border focus:border-primary/50 focus:ring-1 focus:ring-primary/10 rounded-2xl font-bold shadow-sm";

  const districts = Object.keys(BD_GEOGRAPHY).sort();
  const upazilas = formData.district ? BD_GEOGRAPHY[formData.district].sort() : [];

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-8 md:py-16">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-all font-black text-[9px] uppercase tracking-widest mb-10 group"
        >
          <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center group-hover:border-primary/5 group-hover:bg-primary/5 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </div>
          Go Back / ফিরে যান
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="space-y-8">
              <div className="pb-6 border-b border-border flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-primary animate-pulse" />
                    <span className="text-primary font-black text-[10px] uppercase tracking-[0.3em]">Fast Checkout</span>
                  </div>
                  <h1 className="text-3xl md:text-5xl font-black text-foreground uppercase tracking-tighter leading-none mb-2">
                    Guest <span className="text-primary">Checkout</span>
                  </h1>
                  <p className="text-muted-foreground font-black text-[10px] md:text-xs uppercase tracking-[0.2em]">দ্রুত অর্ডার করুন (গেস্ট হিসেবে) / No Account Needed</p>
                </div>
                {!user && (
                  <Button 
                    variant="outline" 
                    onClick={() => router.push('/login')}
                    className="text-[9px] md:text-[10px] font-black uppercase text-primary border-primary/20 tracking-widest hover:bg-primary/5 h-10 px-4 rounded-xl w-full md:w-auto"
                  >
                    Already have an account? Login
                  </Button>
                )}
              </div>

              <Card className="border-none shadow-2xl shadow-primary/5 rounded-[2.5rem] overflow-hidden bg-card">
                <CardContent className="p-6 md:p-12 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                        <User className="w-3.5 h-3.5 text-primary" /> Full Name / পূর্ণ নাম *
                      </Label>
                      <Input 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. Abdullah Al Mamun"
                        className={inputClasses}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                        <Phone className="w-3.5 h-3.5 text-primary" /> Phone Number / ফোন নম্বর *
                      </Label>
                      <Input 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="01XXX-XXXXXX"
                        className={inputClasses}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                        <MapPin className="w-3.5 h-3.5 text-primary" /> District / জেলা *
                      </Label>
                      <Select 
                        value={formData.district} 
                        onValueChange={(val) => setFormData({...formData, district: val, upazila: ''})}
                      >
                        <SelectTrigger className={selectTriggerClasses}>
                          <SelectValue placeholder="Select District / জেলা বেছে নিন" />
                        </SelectTrigger>
                        <SelectContent className="max-h-80 rounded-2xl">
                          {districts.map((district) => (
                            <SelectItem key={district} value={district} className="font-bold py-3 rounded-xl">{district}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                        <MapPin className="w-3.5 h-3.5 text-primary" /> Upazila / থানা *
                      </Label>
                      <Select 
                        value={formData.upazila} 
                        onValueChange={(val) => setFormData({...formData, upazila: val})}
                        disabled={!formData.district}
                      >
                        <SelectTrigger className={selectTriggerClasses}>
                          <SelectValue placeholder={formData.district ? "Select Upazila / থানা বেছে নিন" : "Select District First"} />
                        </SelectTrigger>
                        <SelectContent className="max-h-80 rounded-2xl">
                          {upazilas.map((upazila) => (
                            <SelectItem key={upazila} value={upazila} className="font-bold py-3 rounded-xl">{upazila}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                      <MapPin className="w-3.5 h-3.5 text-primary" /> Full Address / বিস্তারিত ঠিকানা *
                    </Label>
                    <Input 
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder="House No, Road, Area (বাসা নং, রোড, এলাকা)"
                      className={inputClasses}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                      <MessageSquare className="w-3.5 h-3.5 text-primary" /> Special Note / নোট (ঐচ্ছিক)
                    </Label>
                    <Input 
                      value={formData.note}
                      onChange={(e) => setFormData({...formData, note: e.target.value})}
                      placeholder="Any specific instructions..."
                      className={inputClasses}
                    />
                  </div>

                  <div className="p-5 bg-primary/5 rounded-[1.5rem] border border-primary/10 flex gap-4 items-start shadow-sm">
                    <AlertCircle className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-primary font-bold text-xs md:text-sm leading-relaxed">
                        <span className="text-primary block mb-1 font-black underline uppercase tracking-widest">Payment Notice / পেমেন্ট নোটিশ:</span>
                        You can order via Cash on Delivery, but a delivery charge of 120 BDT must be paid in advance via bKash to confirm the order. <br />
                        ক্যাশ অন ডেলিভারিতে অর্ডার করতে পারবেন তবে ডেলিভারি চার্জ ১২০ টাকা অগ্রিম বিকাশ করতে হবে অর্ডার কনফার্ম করার জন্য।
                      </p>
                    </div>
                  </div>

                  <div className="pt-6">
                    <div className="p-6 md:p-8 bg-slate-950 dark:bg-slate-900 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
                      <div className="text-center md:text-left">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Payment Method / পেমেন্ট পদ্ধতি</p>
                        <div className="flex items-center justify-center md:justify-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <Truck className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-black text-sm uppercase tracking-widest">Cash On Delivery (COD)</span>
                        </div>
                      </div>
                      <Button 
                        onClick={handlePlaceOrder}
                        disabled={isProcessing || cart.length === 0}
                        className="w-full md:w-auto bg-primary hover:bg-white hover:text-primary text-white h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 shadow-lg"
                      >
                        {isProcessing ? <Loader2 className="animate-spin w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                        Confirm Order
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-6">
              <Card className="bg-card border border-border shadow-2xl rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-muted/50 border-b border-border p-6 md:p-8">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg md:text-xl font-black uppercase tracking-tight text-foreground flex items-center gap-3">
                      <ShoppingBag className="w-5 h-5 text-primary" />
                      Summary / সারসংক্ষেপ
                    </CardTitle>
                    <span className="text-[10px] font-black bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-widest">
                      {cart.length} Items
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8 space-y-8">
                  <div className="max-h-[380px] overflow-y-auto pr-2 space-y-6 no-scrollbar">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-5 items-center group">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-muted border border-border overflow-hidden shrink-0 group-hover:border-primary/30 transition-all">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                          ) : (
                            <div className="flex items-center justify-center w-full h-full">
                              <Package className="w-8 h-8 text-muted-foreground/20" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-xs md:text-sm text-foreground line-clamp-1 uppercase tracking-tight group-hover:text-primary transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">
                            Qty: {item.quantity}
                          </p>
                          <p className="font-black text-primary text-sm mt-1">৳ {item.price.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <Separator className="bg-border" />
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-[10px] md:text-xs font-black uppercase tracking-widest text-muted-foreground">
                      <span>Subtotal / মোট মূল্য</span>
                      <span className="text-foreground">৳ {totalPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] md:text-xs font-black uppercase tracking-widest text-muted-foreground">
                      <span className="flex items-center gap-2"><Truck className="w-3.5 h-3.5" /> Shipping / ডেলিভারি</span>
                      <span className={deliveryCharge === 0 ? "text-emerald-500 font-black" : "text-foreground"}>
                        {deliveryCharge === 0 ? 'Free' : `৳ ${deliveryCharge.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="pt-4 border-t border-border flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-[9px] md:text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Final Amount / মোট বিল</span>
                        <span className="text-2xl md:text-3xl font-black text-foreground tracking-tighter">৳ {finalTotal.toLocaleString()}</span>
                      </div>
                      <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1.5 md:px-4 md:py-2 rounded-2xl flex items-center gap-2 text-[9px] md:text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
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
                  <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed">
                    Quality-checked hardware / গুণগত মান নিশ্চিত পণ্য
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
