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

        {/* WE ACCEPT PAYMENTS SECTION - EXACT RECREATION OF USER IMAGE */}
        <div className="border-t border-slate-100 dark:border-border py-16 flex flex-col items-center bg-black rounded-[3rem] mb-12 shadow-2xl relative overflow-hidden group">
          <button 
            onClick={scrollToTop}
            className="absolute -top-5 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 p-2 rounded-full shadow-lg text-white/50 hover:text-primary transition-all group-hover:-translate-y-1"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          
          <div className="text-center space-y-6 mb-12 relative w-full px-4">
            <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
              WE ACCEPT <span className="text-[#f1a21e]">PAYMENTS</span>
            </h3>
            <div className="flex flex-col items-center gap-1">
              <div className="w-full max-w-[400px] h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
              <div className="w-16 h-[3px] bg-[#f1a21e] rounded-full"></div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-4 md:gap-6 px-4">
            {/* Visa Card */}
            <div className="w-28 h-20 md:w-44 md:h-32 bg-white rounded-2xl md:rounded-3xl shadow-[0_15px_40px_-10px_rgba(241,162,30,0.5)] flex flex-col items-center justify-center p-4 hover:scale-110 transition-transform overflow-hidden relative border border-white/10">
              <div className="absolute top-0 left-0 w-full h-[40%] bg-gradient-to-b from-[#0066b2] to-[#005596]"></div>
              <div className="relative z-10 w-full flex justify-center mt-2">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Visa_2021.svg/1200px-Visa_2021.svg.png" 
                  alt="Visa" 
                  className="max-h-12 w-full object-contain" 
                />
              </div>
            </div>
            
            {/* Mastercard Card */}
            <div className="w-28 h-20 md:w-44 md:h-32 bg-gradient-to-br from-[#00d4ff] to-[#0088cc] rounded-2xl md:rounded-3xl shadow-[0_15px_40px_-10px_rgba(0,212,255,0.6)] flex items-center justify-center p-6 hover:scale-110 transition-transform overflow-hidden relative border border-white/10">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1200px-Mastercard-logo.svg.png" 
                alt="Mastercard" 
                className="max-h-full w-full object-contain" 
              />
            </div>
            
            {/* Nagad Card */}
            <div className="w-28 h-20 md:w-44 md:h-32 bg-[#ed1c24] rounded-2xl md:rounded-3xl shadow-[0_15px_40px_-10px_rgba(237,28,36,0.6)] flex items-center justify-center p-6 hover:scale-110 transition-transform overflow-hidden border border-white/10">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Nagad_Logo.svg/1200px-Nagad_Logo.svg.png" 
                alt="Nagad" 
                className="max-h-full w-full object-contain brightness-0 invert" 
              />
            </div>
            
            {/* Rocket Card */}
            <div className="w-28 h-20 md:w-44 md:h-32 bg-[#8c3494] rounded-2xl md:rounded-3xl shadow-[0_15px_40px_-10px_rgba(140,52,148,0.6)] flex items-center justify-center p-6 hover:scale-110 transition-transform overflow-hidden border border-white/10">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Dutch-Bangla_Bank_Logo.svg/1200px-Dutch-Bangla_Bank_Logo.svg.png" 
                alt="Rocket" 
                className="max-h-full w-full object-contain brightness-0 invert" 
              />
            </div>

            {/* aamarPay Card */}
            <div className="w-28 h-20 md:w-44 md:h-32 bg-black rounded-2xl md:rounded-3xl shadow-[0_15px_40px_-10px_rgba(241,162,30,0.4)] flex flex-col items-center justify-center p-4 hover:scale-110 transition-transform border border-white/10 overflow-hidden">
              <span className="text-[8px] md:text-[10px] text-white font-bold uppercase tracking-widest mb-1">Verified By</span>
              <img 
                src="https://www.aamarpay.com/images/logo.png" 
                alt="aamarPay" 
                className="max-h-12 w-full object-contain" 
              />
              <span className="text-[7px] md:text-[8px] text-white/60 font-medium uppercase mt-1">empowering your business</span>
            </div>

            {/* bKash Card */}
            <div className="w-28 h-20 md:w-44 md:h-32 bg-[#e2136e] rounded-2xl md:rounded-3xl shadow-[0_15px_40px_-10px_rgba(226,19,110,0.6)] flex items-center justify-center p-6 hover:scale-110 transition-transform overflow-hidden border border-white/10">
              <img 
                src="https://upload.wikimedia.org/wikipedia/en/thumb/8/8b/Bkash_Logo.svg/1200px-Bkash_Logo.svg.png" 
                alt="bKash" 
                className="max-h-full w-full object-contain brightness-0 invert" 
              />
            </div>
          </div>

          <div className="mt-16 w-full flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#0066b2]"></div>
              <div className="w-2 h-2 rounded-full bg-[#00d4ff]"></div>
              <div className="w-2 h-2 rounded-full bg-[#ed1c24]"></div>
              <div className="w-2 h-2 rounded-full bg-[#8c3494]"></div>
              <div className="w-2 h-2 rounded-full bg-[#f1a21e]"></div>
              <div className="w-2 h-2 rounded-full bg-[#e2136e]"></div>
            </div>
            <div className="h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent w-full max-w-4xl"></div>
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
