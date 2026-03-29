
'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function TermsPage() {
  const { language } = useLanguage();
  const isBN = language === 'bn';

  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-12 text-center">
          {isBN ? 'ব্যবহারের' : 'Terms of'} <span className="text-primary">{isBN ? 'শর্তাবলী' : 'Service'}</span>
        </h1>

        <div className="bg-red-500/5 border border-red-500/20 rounded-3xl p-8 mb-12 flex gap-6 items-start shadow-sm">
          <AlertCircle className="w-8 h-8 text-red-500 shrink-0 mt-1" />
          <div>
            <h3 className="text-red-600 font-black uppercase tracking-widest mb-2 italic underline">{isBN ? 'বিশেষ নোটিশ:' : 'Special Notice:'}</h3>
            <p className="text-red-600/80 font-bold leading-relaxed">
              {isBN 
                ? 'অর্ডার কনফার্ম করার জন্য ১২০ টাকা ডেলিভারি চার্জ বিকাশ এর মাধ্যমে অগ্রিম প্রদান করা বাধ্যতামূলক। এটি ক্যাশ অন ডেলিভারি (COD) অর্ডারের ক্ষেত্রেও প্রযোজ্য।'
                : 'Order confirmation requires an advance payment of 120 BDT (Delivery Charge) via bKash. This is mandatory for all Cash on Delivery (COD) orders.'
              }
            </p>
          </div>
        </div>
        
        <div className="space-y-10 text-muted-foreground leading-loose">
          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">1. {isBN ? 'শর্তাবলীর স্বীকৃতি' : 'Agreement to Terms'}</h2>
            <p>{isBN 
              ? 'আমাদের ওয়েবসাইট ব্যবহার করার মাধ্যমে, আপনি এই শর্তাবলী দ্বারা আবদ্ধ হতে সম্মত হন। আপনি যদি সম্মত না হন, তবে দয়া করে আমাদের পরিষেবা ব্যবহার করবেন না।'
              : 'By accessing our website, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">2. {isBN ? 'বয়স সীমা' : 'Age Restriction'}</h2>
            <p>{isBN 
              ? 'আমাদের স্টোরে বয়স-সীমাবদ্ধ পণ্য রয়েছে। ঢাকা উইন্ডোজ থেকে কেনাকাটা করতে আপনার বয়স কমপক্ষে ১৮ বছর হতে হবে। আমরা ডেলিভারির আগে বয়স যাচাই করার অধিকার সংরক্ষণ করি।'
              : 'Our store contains products that are age-restricted. You must be at least 18 years of age to purchase from Dhaka Windows. We reserve the right to verify age before shipping.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">3. {isBN ? 'অর্ডার ও পেমেন্ট' : 'Order & Payment'}</h2>
            <p>{isBN 
              ? 'পূর্ব ঘোষণা ছাড়াই মূল্য পরিবর্তন হতে পারে। আমরা যেকোনো অর্ডার প্রত্যাখ্যান বা বাতিল করার অধিকার রাখি। COD অর্ডারের জন্য ১২০ টাকা অগ্রিম পেমেন্ট অফেরতযোগ্য যদি শিপমেন্টের পর অর্ডার বাতিল করা হয়।'
              : 'Prices are subject to change without notice. We reserve the right to refuse or cancel any order. For COD orders, the 120 BDT advance payment is non-refundable if the order is canceled after shipment.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">4. {isBN ? 'শিপিং ও ডেলিভারি' : 'Shipping & Delivery'}</h2>
            <p>{isBN 
              ? 'আমরা সারা বাংলাদেশে ২-৫ কার্যদিবসের মধ্যে ডেলিভারি দেওয়ার লক্ষ্য রাখি। তবে লজিস্টিক এবং অঞ্চলের উপর ভিত্তি করে ডেলিভারি সময় কম-বেশি হতে পারে।'
              : 'We aim to deliver within 2-5 working days across Bangladesh. However, delivery times may vary based on external logistics and region.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">5. {isBN ? 'রিটার্ন ও রিফান্ড' : 'Returns & Refunds'}</h2>
            <p>{isBN 
              ? 'পণ্য হাতে পাওয়ার ২৪ ঘণ্টার মধ্যে শুধুমাত্র ম্যানুফ্যাকচারিং ত্রুটির জন্য রিটার্ন গ্রহণ করা হয়। তদন্তের পর রিপ্লেসমেন্ট প্রদান করা হবে।'
              : 'Returns are only accepted for manufacturing defects within 24 hours of receiving the product. Replacement will be provided after investigation.'
            }</p>
          </section>
        </div>
      </div>
    </div>
  );
}
