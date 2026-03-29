
'use client';

import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, Truck, CreditCard, ShieldCheck, RefreshCcw, UserCheck } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function FAQPage() {
  const { language } = useLanguage();
  const isBN = language === 'bn';

  const faqs = [
    {
      icon: <Truck className="w-5 h-5 text-primary" />,
      question: isBN ? "ডেলিভারি চার্জ কত এবং কতদিন সময় লাগে?" : "What is the delivery charge and how long does it take?",
      answer: isBN 
        ? "সারা বাংলাদেশে হোম ডেলিভারি চার্জ ১২০ টাকা। ঢাকার ভেতরে সাধারণত ২৪-৪৮ ঘণ্টার মধ্যে এবং ঢাকার বাইরে ২-৫ কার্যদিবসের মধ্যে ডেলিভারি সম্পন্ন হয়।"
        : "Home delivery charge across Bangladesh is 120 BDT. It usually takes 24-48 hours inside Dhaka and 2-5 working days outside Dhaka."
    },
    {
      icon: <CreditCard className="w-5 h-5 text-primary" />,
      question: isBN ? "পেমেন্ট করার পদ্ধতি কী?" : "What are the payment methods?",
      answer: isBN 
        ? "আমরা ক্যাশ অন ডেলিভারি (COD) সাপোর্ট করি। তবে অর্ডার কনফার্ম করার জন্য ডেলিভারি চার্জ ১২০ টাকা অগ্রিম বিকাশ করতে হয়। বাকি টাকা আপনি পণ্য হাতে পেয়ে ডেলিভারি ম্যানকে দিতে পারবেন।"
        : "We support Cash on Delivery (COD). However, to confirm the order, the 120 BDT delivery charge must be paid in advance via bKash. You can pay the remaining amount to the delivery man upon receipt."
    },
    {
      icon: <UserCheck className="w-5 h-5 text-primary" />,
      question: isBN ? "অর্ডার করার জন্য কি অ্যাকাউন্ট খোলা বাধ্যতামূলক?" : "Is it mandatory to create an account to order?",
      answer: isBN 
        ? "না, অ্যাকাউন্ট খোলা বাধ্যতামূলক নয়। আপনি 'Guest Checkout' অপশন ব্যবহার করে সরাসরি নাম, ঠিকানা ও ফোন নম্বর দিয়ে অর্ডার করতে পারেন। তবে অ্যাকাউন্ট থাকলে আপনি আপনার অর্ডারের ইতিহাস দেখতে পারবেন।"
        : "No, account creation is not mandatory. You can use the 'Guest Checkout' option to order by providing your name, address, and phone number. However, having an account allows you to see your order history."
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-primary" />,
      question: isBN ? "আপনাদের পণ্যগুলো কি অরিজিনাল?" : "Are your products original?",
      answer: isBN 
        ? "হ্যাঁ, ঢাকা উইন্ডোজ-এ আমরা ১০০% অথেন্টিক এবং প্রিমিয়াম কোয়ালিটির পণ্য নিশ্চিত করি। প্রতিটি প্রোডাক্ট আমাদের ইনভেন্টরিতে যোগ করার আগে গুণগত মান যাচাই করা হয়।"
        : "Yes, at Dhaka Windows we ensure 100% authentic and premium quality products. Every product is quality checked before being added to our inventory."
    },
    {
      icon: <RefreshCcw className="w-5 h-5 text-primary" />,
      question: isBN ? "পণ্য কি রিটার্ন বা এক্সচেঞ্জ করা যায়?" : "Can products be returned or exchanged?",
      answer: isBN 
        ? "যদি পণ্যে কোনো ম্যানুফ্যাকচারিং ডিফেক্ট থাকে, তবে পণ্য হাতে পাওয়ার ২৪ ঘণ্টার মধ্যে আমাদের জানাতে হবে। তদন্ত সাপেক্ষে আমরা দ্রুত রিপ্লেসমেন্ট বা এক্সচেঞ্জের ব্যবস্থা করে থাকি।"
        : "If there is a manufacturing defect, you must inform us within 24 hours of receiving the product. After investigation, we arrange for quick replacement or exchange."
    },
    {
      icon: <HelpCircle className="w-5 h-5 text-primary" />,
      question: isBN ? "ভ্যাপ বা ইলেকট্রনিক্স পণ্যের জন্য কি কোনো বয়সসীমা আছে?" : "Is there an age limit for vape or electronics products?",
      answer: isBN 
        ? "হ্যাঁ, আমাদের স্টোরের নির্দিষ্ট কিছু পণ্য (যেমন: ভ্যাপ, পড, লিকুইড) ক্রয়ের জন্য আপনার বয়স অবশ্যই ১৮+ হতে হবে। আমরা ডেলিভারি আগে বা পরে বয়স যাচাই করার অধিকার সংরক্ষণ করি।"
        : "Yes, you must be 18+ years of age to purchase certain products (e.g., vapes, pods, liquids). We reserve the right to verify age before or after delivery."
    }
  ];

  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-16">
          <div className="inline-block p-3 bg-primary/10 rounded-2xl mb-4">
            <HelpCircle className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-4">
            {isBN ? 'সাধারণ' : 'Common'} <span className="text-primary">{isBN ? 'জিজ্ঞাসা' : 'Questions'}</span>
          </h1>
          <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-[0.3em]">{isBN ? 'সচরাচর জিজ্ঞাসিত প্রশ্নাবলী' : 'Frequently Asked Questions'}</p>
        </div>

        <div className="bg-card border border-border rounded-[2.5rem] p-6 md:p-10 shadow-2xl shadow-primary/5">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border border-border rounded-2xl px-6 bg-muted/20 transition-all data-[state=open]:bg-background data-[state=open]:border-primary/20 overflow-hidden">
                <AccordionTrigger className="hover:no-underline py-6">
                  <div className="flex items-center gap-4 text-left">
                    <div className="shrink-0">{faq.icon}</div>
                    <span className="text-sm md:text-base font-black uppercase tracking-tight leading-snug">{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-6 text-muted-foreground text-sm leading-relaxed font-medium">
                  <div className="pl-9 border-l-2 border-primary/20">
                    {faq.answer}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="mt-16 p-8 bg-slate-950 dark:bg-slate-900 rounded-[2rem] text-center text-white">
          <h3 className="text-xl font-black uppercase mb-2">{isBN ? 'আরও কিছু জানতে চান?' : 'Want to know more?'}</h3>
          <p className="text-slate-400 text-sm mb-6">{isBN ? 'আমাদের সাপোর্ট টিম আপনার যেকোনো প্রশ্নের উত্তর দিতে প্রস্তুত।' : 'Our support team is ready to answer any of your questions.'}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="https://wa.me/8801646161530" target="_blank" rel="noopener noreferrer" className="bg-[#25D366] px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center">WhatsApp Support</a>
            <a href="/contact" className="bg-primary px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center">{isBN ? 'যোগাযোগ করুন' : 'Contact Us'}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
