
import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, Truck, CreditCard, ShieldCheck, RefreshCcw, UserCheck } from 'lucide-react';

export default function FAQPage() {
  const faqs = [
    {
      icon: <Truck className="w-5 h-5 text-primary" />,
      question: "ডেলিভারি চার্জ কত এবং কতদিন সময় লাগে?",
      answer: "সারা বাংলাদেশে হোম ডেলিভারি চার্জ ১২০ টাকা। ঢাকার ভেতরে সাধারণত ২৪-৪৮ ঘণ্টার মধ্যে এবং ঢাকার বাইরে ২-৫ কার্যদিবসের মধ্যে ডেলিভারি সম্পন্ন হয়।"
    },
    {
      icon: <CreditCard className="w-5 h-5 text-primary" />,
      question: "পেমেন্ট করার পদ্ধতি কী?",
      answer: "আমরা ক্যাশ অন ডেলিভারি (COD) সাপোর্ট করি। তবে অর্ডার কনফার্ম করার জন্য ডেলিভারি চার্জ ১২০ টাকা অগ্রিম বিকাশ করতে হয়। বাকি টাকা আপনি পণ্য হাতে পেয়ে ডেলিভারি ম্যানকে দিতে পারবেন।"
    },
    {
      icon: <UserCheck className="w-5 h-5 text-primary" />,
      question: "অর্ডার করার জন্য কি অ্যাকাউন্ট খোলা বাধ্যতামূলক?",
      answer: "না, অ্যাকাউন্ট খোলা বাধ্যতামূলক নয়। আপনি 'Guest Checkout' অপশন ব্যবহার করে সরাসরি নাম, ঠিকানা ও ফোন নম্বর দিয়ে অর্ডার করতে পারেন। তবে অ্যাকাউন্ট থাকলে আপনি আপনার অর্ডারের ইতিহাস দেখতে পারবেন।"
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-primary" />,
      question: "আপনাদের পণ্যগুলো কি অরিজিনাল?",
      answer: "হ্যাঁ, ঢাকা উইন্ডোজ-এ আমরা ১০০% অথেন্টিক এবং প্রিমিয়াম কোয়ালিটির পণ্য নিশ্চিত করি। প্রতিটি প্রোডাক্ট আমাদের ইনভেন্টরিতে যোগ করার আগে গুণগত মান যাচাই করা হয়।"
    },
    {
      icon: <RefreshCcw className="w-5 h-5 text-primary" />,
      question: "পণ্য কি রিটার্ন বা এক্সচেঞ্জ করা যায়?",
      answer: "যদি পণ্যে কোনো ম্যানুফ্যাকচারিং ডিফেক্ট থাকে, তবে পণ্য হাতে পাওয়ার ২৪ ঘণ্টার মধ্যে আমাদের জানাতে হবে। তদন্ত সাপেক্ষে আমরা দ্রুত রিপ্লেসমেন্ট বা এক্সচেঞ্জের ব্যবস্থা করে থাকি।"
    },
    {
      icon: <HelpCircle className="w-5 h-5 text-primary" />,
      question: "ভ্যাপ বা ইলেকট্রনিক্স পণ্যের জন্য কি কোনো বয়সসীমা আছে?",
      answer: "হ্যাঁ, আমাদের স্টোরের নির্দিষ্ট কিছু পণ্য (যেমন: ভ্যাপ, পড, লিকুইড) ক্রয়ের জন্য আপনার বয়স অবশ্যই ১৮+ হতে হবে। আমরা ডেলিভারির আগে বা পরে বয়স যাচাই করার অধিকার সংরক্ষণ করি।"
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
            সাধারণ <span className="text-primary">জিজ্ঞাসা</span>
          </h1>
          <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-[0.3em]">Frequently Asked Questions</p>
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
          <h3 className="text-xl font-black uppercase mb-2">আরও কিছু জানতে চান?</h3>
          <p className="text-slate-400 text-sm mb-6">আমাদের সাপোর্ট টিম আপনার যেকোনো প্রশ্নের উত্তর দিতে প্রস্তুত।</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="https://wa.me/8801646161530" target="_blank" rel="noopener noreferrer" className="bg-[#25D366] px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center">WhatsApp Support</a>
            <a href="/contact" className="bg-primary px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center justify-center">Contact Us</a>
          </div>
        </div>
      </div>
    </div>
  );
}
