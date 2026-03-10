
'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-12 text-center">
          Terms of <span className="text-primary">Service</span>
        </h1>

        <div className="bg-red-500/5 border border-red-500/20 rounded-3xl p-8 mb-12 flex gap-6 items-start shadow-sm">
          <AlertCircle className="w-8 h-8 text-red-500 shrink-0 mt-1" />
          <div>
            <h3 className="text-red-600 font-black uppercase tracking-widest mb-2 italic underline">Special Notice / বিশেষ নোটিশ:</h3>
            <p className="text-red-600/80 font-bold leading-relaxed">
              Order confirmation requires an advance payment of 120 BDT (Delivery Charge) via bKash. This is mandatory for all Cash on Delivery (COD) orders.
              <br />অর্ডার কনফার্ম করার জন্য ১২০ টাকা ডেলিভারি চার্জ বিকাশ এর মাধ্যমে অগ্রিম প্রদান করা বাধ্যতামূলক।
            </p>
          </div>
        </div>
        
        <div className="space-y-10 text-muted-foreground leading-loose">
          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">1. Agreement to Terms</h2>
            <p>By accessing our website, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">2. Age Restriction</h2>
            <p>Our store contains products that are age-restricted. You must be at least 18 years of age to purchase from Dhaka Windows. We reserve the right to verify age before shipping.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">3. Order & Payment</h2>
            <p>Prices are subject to change without notice. We reserve the right to refuse or cancel any order. For COD orders, the 120 BDT advance payment is non-refundable if the order is canceled after shipment.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">4. Shipping & Delivery</h2>
            <p>We aim to deliver within 2-5 working days across Bangladesh. However, delivery times may vary based on external logistics and region.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">5. Returns & Refunds</h2>
            <p>Returns are only accepted for manufacturing defects within 24 hours of receiving the product. Replacement will be provided after investigation.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
