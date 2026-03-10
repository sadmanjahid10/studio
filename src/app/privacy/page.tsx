
'use client';

import React from 'react';

export default function PrivacyPage() {
  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-12 text-center">
          Privacy <span className="text-primary">Policy</span>
        </h1>
        
        <div className="space-y-10 text-muted-foreground leading-loose">
          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">1. Introduction</h2>
            <p>Welcome to Dhaka Windows. We are committed to protecting your personal information and your right to privacy. This policy explains what information we collect and how we use it.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">2. Information We Collect</h2>
            <p>We collect personal information that you provide to us such as name, address, contact information, and payment details (via third-party gateways like bKash) when you place an order.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">3. How We Use Your Information</h2>
            <p>We use the information we collect to process your orders, communicate with you, and improve our services. We do not sell or share your data with third parties for marketing purposes.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">4. Security of Your Data</h2>
            <p>We implement appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, please also remember that we cannot guarantee that the internet itself is 100% secure.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">5. Contact Us</h2>
            <p>If you have questions or comments about this policy, you may contact our privacy officer at info@dhakawindows.com.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
