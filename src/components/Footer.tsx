'use client';

import React from 'react';
import Link from 'next/link';
import { Cpu, Facebook, Instagram, Twitter, Mail, Phone, MapPin, MessageCircle, ChevronUp } from 'lucide-react';
import { useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';

export default function Footer() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const categoriesRef = useMemoFirebase(() => collection(db, 'categories'), [db]);
  const { data: categories } = useCollection(categoriesRef);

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
  const defaultFacebookUrl = 'https://www.facebook.com/share/1XkiaQXQPM/';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white dark:bg-card border-t border-slate-200 dark:border-border pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2">
              {settings?.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="h-8 w-auto" />
              ) : (
                <div className="flex items-center gap-2">
                  <Cpu className="w-6 h-6 text-primary" />
                  <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-foreground leading-none">
                    DHAKA<span className="text-primary ml-1">WINDOWS</span>
                  </span>
                </div>
              )}
            </Link>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">
              {settings?.footerDescription || "Experience the future of tech with Dhaka Windows. Your premier destination for high-performance gadgets and precision hardware."}
            </p>
            <div className="flex items-center gap-4 pt-2">
              <Link 
                href={settings?.facebookUrl || defaultFacebookUrl} 
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-slate-100 dark:border-border flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all"
              >
                <Facebook className="w-4 h-4" />
              </Link>
              <a 
                href={messengerUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-slate-100 dark:border-border flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-500/30 transition-all"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.908 1.463 5.503 3.746 7.218v3.524l3.33-1.826c.928.257 1.91.397 2.924.397 5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm1.06 12.016l-2.583-2.752-5.043 2.752 5.545-5.888 2.583 2.752 5.043-2.752-5.545 5.888z" />
                </svg>
              </a>
              <Link href={settings?.instagramUrl || "#"} className="w-10 h-10 rounded-full border border-slate-100 dark:border-border flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all">
                <Instagram className="w-4 h-4" />
              </Link>
              <Link href={settings?.twitterUrl || "#"} className="w-10 h-10 rounded-full border border-slate-100 dark:border-border flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all">
                <Twitter className="w-4 h-4" />
              </Link>
              <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-slate-100 dark:border-border flex items-center justify-center text-slate-400 hover:text-[#25D366] hover:border-[#25D366]/30 transition-all">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-foreground font-black text-xs uppercase tracking-widest mb-8">Categories</h4>
            <ul className="space-y-4">
              {categories?.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/?category=${encodeURIComponent(cat.name)}`} className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">{cat.name}</Link>
                </li>
              ))}
              {(!categories || categories.length === 0) && (
                <>
                  <li><Link href="/?category=Vapes" className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">Vapes</Link></li>
                  <li><Link href="/?category=Accessories" className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">Accessories</Link></li>
                </>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-foreground font-black text-xs uppercase tracking-widest mb-8">Company</h4>
            <ul className="space-y-4">
              {policyLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.path} className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-slate-900 dark:text-foreground font-black text-xs uppercase tracking-widest mb-8">Contact Us</h4>
            <ul className="space-y-5">
              <li className="flex gap-4">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span className="text-slate-500 text-sm font-medium">{settings?.address || "Dhaka, Bangladesh"}</span>
              </li>
              <li className="flex gap-4">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <a href={`tel:${hotlineNumber}`} className="text-slate-500 text-sm font-medium hover:text-primary transition-colors">Call Hotline</a>
              </li>
              <li className="flex gap-4">
                <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0" />
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="text-slate-500 text-sm font-medium hover:text-[#25D366] transition-colors">Chat on WhatsApp</a>
              </li>
              <li className="flex gap-4">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-500 shrink-0" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.908 1.463 5.503 3.746 7.218v3.524l3.33-1.826c.928.257 1.91.397 2.924.397 5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm1.06 12.016l-2.583-2.752-5.043 2.752 5.545-5.888 2.583 2.752 5.043-2.752-5.545 5.888z" />
                </svg>
                <a href={messengerUrl} target="_blank" rel="noopener noreferrer" className="text-slate-500 text-sm font-medium hover:text-blue-500 transition-colors">Chat on Messenger</a>
              </li>
              <li className="flex gap-4">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <span className="text-slate-500 text-sm font-medium">{settings?.email || "info@dhakawindows.com"}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Methods Section */}
        <div className="border-t border-slate-100 dark:border-border py-12 flex flex-col items-center gap-8 bg-muted/5 rounded-[2.5rem] mb-10 overflow-hidden relative group">
          <button 
            onClick={scrollToTop}
            className="absolute -top-5 left-1/2 -translate-x-1/2 bg-white dark:bg-card border border-border p-2 rounded-full shadow-sm hover:text-primary transition-all group-hover:-translate-y-1"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          
          <div className="flex flex-wrap justify-center items-center gap-3 md:gap-5 px-4">
            {/* Security Seal */}
            <div className="h-8 md:h-10 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center shadow-sm">
              <img src="https://i.ibb.co/mFBTXvY/sectigo.png" alt="Sectigo" className="h-4 md:h-5" />
            </div>
            
            {/* Cards */}
            <img src="https://i.ibb.co/VWV3vRW/amex.png" alt="AMEX" className="h-8 md:h-10 object-contain" />
            <img src="https://i.ibb.co/0fCcRLz/visa.png" alt="Visa" className="h-8 md:h-10 object-contain" />
            <img src="https://i.ibb.co/XWp9YyV/unionpay.png" alt="UnionPay" className="h-8 md:h-10 object-contain" />
            <img src="https://i.ibb.co/wp0v0vG/mastercard.png" alt="Mastercard" className="h-8 md:h-10 object-contain" />
            <img src="https://i.ibb.co/QNv0v0v/nexus.png" alt="Nexus" className="h-8 md:h-10 object-contain" />
            
            {/* Local MFS */}
            <img src="https://i.ibb.co/QNv0v0v/nagad.png" alt="Nagad" className="h-8 md:h-10 object-contain" />
            <img src="https://i.ibb.co/QNv0v0v/upay.png" alt="Upay" className="h-8 md:h-10 object-contain" />
            <img src="https://i.ibb.co/Zhc9Z9v/bkash.png" alt="bKash" className="h-8 md:h-10 object-contain" />
            <img src="https://i.ibb.co/QNv0v0v/rocket.png" alt="Rocket" className="h-8 md:h-10 object-contain" />
            
            {/* aamarPay Verification */}
            <div className="h-8 md:h-10 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex flex-col items-start justify-center shadow-sm">
              <span className="text-[6px] font-black uppercase text-slate-400 leading-none mb-0.5">Verified by</span>
              <img src="https://i.ibb.co/QNv0v0v/aamarpay.png" alt="aamarPay" className="h-3 md:h-4" />
            </div>
          </div>
        </div>

        <div className="pt-10 border-t border-slate-100 dark:border-border flex flex-col items-center text-center gap-6">
          <p className="text-slate-900 dark:text-foreground text-sm font-black uppercase tracking-widest">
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
