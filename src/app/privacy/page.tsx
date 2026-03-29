
'use client';

import React from 'react';
import { useLanguage } from '@/components/LanguageContext';

export default function PrivacyPage() {
  const { language } = useLanguage();
  const isBN = language === 'bn';

  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-12 text-center">
          {isBN ? 'গোপনীয়তা' : 'Privacy'} <span className="text-primary">{isBN ? 'নীতিমালা' : 'Policy'}</span>
        </h1>
        
        <div className="space-y-10 text-muted-foreground leading-loose">
          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">1. {isBN ? 'ভূমিকা' : 'Introduction'}</h2>
            <p>{isBN 
              ? 'ঢাকা উইন্ডোজ-এ আপনাকে স্বাগতম। আমরা আপনার ব্যক্তিগত তথ্য এবং আপনার গোপনীয়তার অধিকার রক্ষা করতে প্রতিশ্রুতিবদ্ধ। এই নীতিটি আমরা কী তথ্য সংগ্রহ করি এবং কীভাবে তা ব্যবহার করি তা ব্যাখ্যা করে।'
              : 'Welcome to Dhaka Windows. We are committed to protecting your personal information and your right to privacy. This policy explains what information we collect and how we use it.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">2. {isBN ? 'সংগৃহীত তথ্য' : 'Information We Collect'}</h2>
            <p>{isBN 
              ? 'আপনি যখন আমাদের কাছে অর্ডার দেন, তখন আমরা আপনার নাম, ঠিকানা, যোগাযোগের তথ্য এবং পেমেন্টের বিবরণ (যেমন বিকাশের মাধ্যমে) সংগ্রহ করি।'
              : 'We collect personal information that you provide to us such as name, address, contact information, and payment details (via third-party gateways like bKash) when you place an order.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">3. {isBN ? 'তথ্যের ব্যবহার' : 'How We Use Your Information'}</h2>
            <p>{isBN 
              ? 'আমরা সংগৃহীত তথ্য আপনার অর্ডার প্রসেস করতে, আপনার সাথে যোগাযোগ করতে এবং আমাদের পরিষেবা উন্নত করতে ব্যবহার করি। আমরা মার্কেটিংয়ের জন্য তৃতীয় পক্ষের সাথে আপনার তথ্য শেয়ার করি না।'
              : 'We use the information we collect to process your orders, communicate with you, and improve our services. We do not sell or share your data with third parties for marketing purposes.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">4. {isBN ? 'নিরাপত্তা' : 'Security of Your Data'}</h2>
            <p>{isBN 
              ? 'আমরা আপনার ব্যক্তিগত তথ্যের নিরাপত্তা রক্ষা করার জন্য যথাযথ প্রযুক্তিগত এবং সাংগঠনিক নিরাপত্তা ব্যবস্থা প্রয়োগ করি। তবে মনে রাখবেন যে ইন্টারনেটের শতভাগ নিরাপত্তা নিশ্চিত করা অসম্ভব।'
              : 'We implement appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, please also remember that we cannot guarantee that the internet itself is 100% secure.'
            }</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black text-foreground uppercase tracking-tight italic">5. {isBN ? 'যোগাযোগ' : 'Contact Us'}</h2>
            <p>{isBN 
              ? 'এই নীতি সম্পর্কে আপনার কোনো প্রশ্ন থাকলে আমাদের ইমেইল করতে পারেন: info@dhakawindows.com।'
              : 'If you have questions or comments about this policy, you may contact our privacy officer at info@dhakawindows.com.'
            }</p>
          </section>
        </div>
      </div>
    </div>
  );
}
