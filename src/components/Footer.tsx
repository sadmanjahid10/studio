
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cpu, Facebook, Instagram, Twitter, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function Footer() {
  const db = useFirestore();
  const [logoLoaded, setLogoLoaded] = useState(false);
  
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(categoriesRef);

  const paymentsRef = useMemoFirebase(() => collection(db, 'payment-methods'), [db]);
  const { data: paymentMethods } = useCollection(paymentsRef);

  const policyLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms of Service', path: '/terms' },
  ];

  const whatsappNumber = '8801646161530';
  const messengerUrl = 'https://m.me/453298084525761';
  const hotlineNumber = settings?.phone || '01646161530';

  return (
    <footer className="bg-white dark:bg-card border-t border-slate-200 dark:border-border pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2 relative">
              {/* Fallback text always present until image loads */}
              <div className={`flex items-center gap-2 transition-opacity duration-300 ${logoLoaded ? 'opacity-0 absolute pointer-events-none' : 'opacity-100'}`}>
                <Cpu className="w-6 h-6 text-primary" />
                <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none uppercase">
                  {settings?.storeName?.split(' ')[0] || 'DHAKA'}
                  <span className="text-primary ml-1">{settings?.storeName?.split(' ')[1] || 'WINDOWS'}</span>
                </span>
              </div>

              {/* Dynamic Image Logo */}
              {settings?.logoUrl && (
                <div className={`transition-opacity duration-500 ${logoLoaded ? 'opacity-100' : 'opacity-0'}`}>
                  <img 
                    src={settings.logoUrl} 
                    alt="Logo" 
                    className="h-8 w-auto object-contain" 
                    onLoad={() => setLogoLoaded(true)}
                  />
                </div>
              )}
            </Link>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">
              {settings?.footerDescription || "Experience the future of tech with Dhaka Windows. Your premier destination for high-performance gadgets."}
            </p>
            <div className="flex items-center gap-4 pt-2">
              <Link href={settings?.facebookUrl || "#"} target="_blank" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-slate-400 hover:text-primary transition-all"><Facebook className="w-4 h-4" /></Link>
              <a href={messengerUrl} target="_blank" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-slate-400 hover:text-blue-500 transition-all">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.908 1.463 5.503 3.746 7.218v3.524l3.33-1.826c.928.257 1.91.397 2.924.397 5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm1.06 12.016l-2.583-2.752-5.043 2.752 5.545-5.888 2.583 2.752 5.043-2.752-5.545 5.888z" /></svg>
              </a>
              <Link href={settings?.instagramUrl || "#"} className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-slate-400 hover:text-primary transition-all"><Instagram className="w-4 h-4" /></Link>
              <a href={`https://wa.me/${whatsappNumber}`} target="_blank" className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-slate-400 hover:text-[#25D366] transition-all"><MessageCircle className="w-4 h-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-white font-black text-xs uppercase tracking-widest mb-8">Categories</h4>
            <ul className="space-y-4">
              {categories?.slice(0, 5).map((cat) => (
                <li key={cat.id}><Link href={`/?category=${encodeURIComponent(cat.name)}`} className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">{cat.name}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-white font-black text-xs uppercase tracking-widest mb-8">Company</h4>
            <ul className="space-y-4">
              {policyLinks.map((link) => (
                <li key={link.name}><Link href={link.path} className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">{link.name}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-white font-black text-xs uppercase tracking-widest mb-8">Contact Info</h4>
            <ul className="space-y-5">
              <li className="flex gap-4"><MapPin className="w-5 h-5 text-primary shrink-0" /><span className="text-slate-500 text-sm font-medium">{settings?.address || "Dhaka, Bangladesh"}</span></li>
              <li className="flex gap-4"><Phone className="w-5 h-5 text-primary shrink-0" /><a href={`tel:${hotlineNumber}`} className="text-slate-500 text-sm font-medium hover:text-primary transition-colors">{hotlineNumber}</a></li>
              <li className="flex gap-4"><Mail className="w-5 h-5 text-primary shrink-0" /><span className="text-slate-500 text-sm font-medium">{settings?.email || "info@dhakawindows.com"}</span></li>
            </ul>
          </div>
        </div>

        {/* Dynamic Payment Methods Section */}
        {paymentMethods && paymentMethods.length > 0 && (
          <div className="border-t border-slate-100 dark:border-border pt-16 pb-12">
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-4 mb-10">
                <span className="h-px w-8 md:w-20 bg-slate-200 dark:bg-border"></span>
                <h3 className="text-xl md:text-2xl font-black text-foreground uppercase tracking-tighter">
                  WE ACCEPT <span className="text-amber-500">PAYMENTS</span>
                </h3>
                <span className="h-px w-8 md:w-20 bg-slate-200 dark:bg-border"></span>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                {paymentMethods.sort((a, b) => (a.order || 0) - (b.order || 0)).map((pay) => (
                  <div 
                    key={pay.id}
                    className="group relative w-20 h-12 md:w-24 md:h-14 rounded-xl border border-border flex items-center justify-center overflow-hidden transition-all hover:scale-105 active:scale-95"
                    style={{ 
                      backgroundColor: pay.bgColor || '#ffffff',
                      boxShadow: `0 10px 20px -5px ${pay.bgColor}40`
                    }}
                  >
                    <img 
                      src={pay.logoUrl} 
                      alt={pay.name} 
                      className="max-h-[60%] max-w-[70%] object-contain transition-transform group-hover:scale-110"
                    />
                    {/* Glow effect layer */}
                    <div 
                      className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity pointer-events-none"
                      style={{ backgroundColor: pay.bgColor }}
                    ></div>
                  </div>
                ))}
              </div>

              {/* Decorative Colored Dots */}
              <div className="flex gap-2 mt-12 opacity-30">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-pink-500"></div>
              </div>
            </div>
          </div>
        )}

        <div className="pt-10 border-t border-slate-100 dark:border-border flex flex-col items-center text-center gap-6">
          <p className="text-slate-900 dark:text-white text-sm font-black uppercase tracking-widest">
            Copyright © {new Date().getFullYear()} {settings?.storeName || "Dhaka Windows"}
          </p>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] max-w-md leading-relaxed">
            Leading Premium Gadgets & High-Performance Hardware Store in Bangladesh. Authentic Quality Guaranteed.
          </p>
        </div>
      </div>
    </footer>
  );
}
