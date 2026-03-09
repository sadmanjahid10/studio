
'use client';

import React from 'react';
import Link from 'next/link';
import { Cpu, Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function Footer() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  return (
    <footer className="bg-white border-t border-slate-200 pt-20 pb-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Info */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2">
              {settings?.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="h-8 w-auto" />
              ) : (
                <div className="flex items-center gap-2">
                  <Cpu className="w-6 h-6 text-primary" />
                  <span className="text-xl font-bold tracking-tight text-slate-900">
                    DHAKA<span className="text-primary ml-1">WINDOWS</span>
                  </span>
                </div>
              )}
            </Link>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">
              {settings?.footerDescription || "Experience the future of tech with Dhaka Windows. Your premier destination for high-performance gadgets and precision hardware."}
            </p>
            <div className="flex items-center gap-4 pt-2">
              {settings?.facebookUrl && (
                <Link href={settings.facebookUrl} target="_blank" className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all">
                  <Facebook className="w-4 h-4" />
                </Link>
              )}
              {settings?.instagramUrl && (
                <Link href={settings.instagramUrl} target="_blank" className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all">
                  <Instagram className="w-4 h-4" />
                </Link>
              )}
              {settings?.twitterUrl && (
                <Link href={settings.twitterUrl} target="_blank" className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all">
                  <Twitter className="w-4 h-4" />
                </Link>
              )}
              {!settings?.facebookUrl && !settings?.instagramUrl && !settings?.twitterUrl && [Facebook, Instagram, Twitter].map((Icon, i) => (
                <Link key={i} href="#" className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/30 transition-all">
                  <Icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-slate-900 font-black text-xs uppercase tracking-widest mb-8">Categories</h4>
            <ul className="space-y-4">
              {['Vapes', 'Mods', 'E-Juices', 'Gadgets', 'Accessories'].map((link) => (
                <li key={link}>
                  <Link href="#" className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">{link}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-slate-900 font-black text-xs uppercase tracking-widest mb-8">Company</h4>
            <ul className="space-y-4">
              {['About Us', 'Contact', 'Privacy Policy', 'Terms of Service', 'Returns'].map((link) => (
                <li key={link}>
                  <Link href="#" className="text-slate-500 text-sm font-bold hover:text-primary transition-colors">{link}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-slate-900 font-black text-xs uppercase tracking-widest mb-8">Contact Us</h4>
            <ul className="space-y-5">
              <li className="flex gap-4">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span className="text-slate-500 text-sm font-medium">{settings?.address || "Dhaka, Bangladesh"}</span>
              </li>
              <li className="flex gap-4">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <span className="text-slate-500 text-sm font-medium">{settings?.phone || "+880 1XXX XXXXXX"}</span>
              </li>
              <li className="flex gap-4">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <span className="text-slate-500 text-sm font-medium">{settings?.email || "info@dhakawindows.com"}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
            © 2024 {settings?.storeName || "Dhaka Windows"}. All Rights Reserved.
          </p>
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">System Operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
