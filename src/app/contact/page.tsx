
'use client';

import React from 'react';
import { MapPin, Phone, Mail, Clock, Send, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function ContactPage() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  const whatsappNumber = '8801646161530';
  const hotlineNumber = settings?.phone || '01646161530';

  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div className="space-y-12">
            <div>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-none">
                Contact <span className="text-primary">Us</span>
              </h1>
              <p className="text-muted-foreground font-medium italic">
                আপনার যেকোনো প্রয়োজনে সরাসরি আমাদের সাথে যোগাযোগ করুন।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <MapPin className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Office Address</span>
                </div>
                <p className="text-sm font-bold">{settings?.address || "Dhaka, Bangladesh"}</p>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <Phone className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Hotline</span>
                </div>
                <a href={`tel:${hotlineNumber}`} className="text-sm font-bold hover:text-primary transition-colors block">
                  Click to Call Hotline
                </a>
              </div>

              <div className="space-y-4 p-6 bg-emerald-500/5 rounded-3xl border border-emerald-500/10">
                <div className="flex items-center gap-3 text-emerald-500">
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">WhatsApp Support</span>
                </div>
                <a 
                  href={`https://wa.me/${whatsappNumber}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm font-black hover:underline text-emerald-600 block"
                >
                  Chat on WhatsApp
                </a>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-primary">
                  <Mail className="w-5 h-5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Email Support</span>
                </div>
                <p className="text-sm font-bold">{settings?.email || "info@dhakawindows.com"}</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-primary/5">
            <h3 className="text-2xl font-black uppercase mb-8">Send a Message</h3>
            <form className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Your Name</Label>
                <Input placeholder="Enter your full name" className="h-14 rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Phone Number</Label>
                <Input placeholder="01XXX XXXXXX" className="h-14 rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Message</Label>
                <Textarea placeholder="How can we help you?" className="min-h-[120px] rounded-2xl" />
              </div>
              <Button className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]">
                <Send className="w-4 h-4 mr-2" /> Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
