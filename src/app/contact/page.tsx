
'use client';

import React from 'react';
import { MapPin, Phone, Mail, Send, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useLanguage } from '@/components/LanguageContext';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function ContactPage() {
  const { language } = useLanguage();
  const isBN = language === 'bn';
  
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const hotlineNumber = settings?.phone || '01646161530';
  const whatsappNumber = '8801646161530';
  const messengerUrl = 'https://m.me/453298084525761';
  const contactEmail = settings?.email || 'info@dhakawindows.com';

  const t = {
    title: isBN ? 'যোগাযোগ' : 'Contact',
    subtitle: isBN ? 'করুন' : 'Us',
    desc: isBN ? 'আপনার যেকোনো প্রয়োজনে সরাসরি আমাদের সাথে যোগাযোগ করুন।' : 'Get in touch with us for any inquiries or support.',
    address: isBN ? 'অফিস ঠিকানা' : 'Office Address',
    hotline: isBN ? 'হটলাইন' : 'Hotline',
    wa: isBN ? 'হোয়াটসঅ্যাপ সাপোর্ট' : 'WhatsApp Support',
    waChat: isBN ? 'হোয়াটসঅ্যাপে চ্যাট করুন' : 'Chat on WhatsApp',
    msg: isBN ? 'মেসেঞ্জার সাপোর্ট' : 'Messenger Support',
    msgChat: isBN ? 'মেসেঞ্জারে চ্যাট করুন' : 'Chat on Messenger',
    email: isBN ? 'ইমেইল সাপোর্ট' : 'Email Support',
    formTitle: isBN ? 'আমাদের মেসেজ দিন' : 'Send a Message',
    name: isBN ? 'আপনার নাম' : 'Your Name',
    namePlace: isBN ? 'আপনার পূর্ণ নাম লিখুন' : 'Enter your full name',
    phone: isBN ? 'ফোন নম্বর' : 'Phone Number',
    message: isBN ? 'মেসেজ' : 'Message',
    messagePlace: isBN ? 'আমরা আপনাকে কিভাবে সাহায্য করতে পারি?' : 'How can we help you?',
    send: isBN ? 'মেসেজ পাঠান' : 'Send Message'
  };

  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div className="space-y-12">
            <div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-none">
                {t.title} <span className="text-primary">{t.subtitle}</span>
              </h1>
              <p className="text-muted-foreground font-medium italic">
                {t.desc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <MapPin className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.address}</span>
                </div>
                <p className="text-sm font-bold">{settings?.address || "Dhaka, Bangladesh"}</p>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <Phone className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.hotline}</span>
                </div>
                <a href={`tel:${hotlineNumber}`} className="text-sm font-bold hover:text-primary transition-colors block">
                  {hotlineNumber}
                </a>
              </div>

              <div className="space-y-4 p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/10">
                <div className="flex items-center gap-3 text-emerald-500">
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.wa}</span>
                </div>
                <a 
                  href={`https://wa.me/${whatsappNumber}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm font-black hover:underline text-emerald-600 block"
                >
                  {t.waChat}
                </a>
              </div>

              <div className="space-y-4 p-6 bg-blue-500/5 rounded-3xl border border-blue-500/10">
                <div className="flex items-center gap-3 text-blue-500">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.908 1.463 5.503 3.746 7.218v3.524l3.33-1.826c.928.257 1.91.397 2.924.397 5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm1.06 12.016l-2.583-2.752-5.043 2.752 5.545-5.888 2.583 2.752 5.043-2.752-5.545 5.888z" />
                  </svg>
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.msg}</span>
                </div>
                <a 
                  href={messengerUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm font-black hover:underline text-blue-600 block"
                >
                  {t.msgChat}
                </a>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <Mail className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.email}</span>
                </div>
                <p className="text-sm font-bold">{contactEmail}</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-primary/5">
            <h3 className="text-2xl font-black uppercase mb-8">{t.formTitle}</h3>
            <form className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t.name}</Label>
                <Input placeholder={t.namePlace} className="h-14 rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t.phone}</Label>
                <Input placeholder="01XXX XXXXXX" className="h-14 rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t.message}</Label>
                <Textarea placeholder={t.messagePlace} className="min-h-[120px] rounded-2xl" />
              </div>
              <Button type="submit" className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]">
                <Send className="w-4 h-4 mr-2" /> {t.send}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
