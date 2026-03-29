
'use client';

import React from 'react';
import { Cpu, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';

export default function AboutPage() {
  const { language } = useLanguage();
  const isBN = language === 'bn';

  const content = {
    en: {
      title: "About",
      subtitle: "Dhaka Windows",
      desc: "Experience the future of tech with Bangladesh's premier destination for high-performance gadgets and precision hardware.",
      mission: "Our Mission",
      missionDesc: "To empower the tech community in Bangladesh by providing access to the world's most innovative and premium hardware solutions.",
      quality: "Quality Assured",
      qualityDesc: "Every product in our inventory undergoes rigorous quality checks to ensure our customers receive nothing but the best.",
      para1: "Dhaka Windows started with a simple vision: to bring authentic, high-end tech accessories and gadgets to the doorstep of every enthusiast in Bangladesh. We understand the value of precision, which is why we curate our collection with extreme care.",
      para2: "Located in the heart of Dhaka, we serve thousands of customers nationwide, maintaining a reputation for honesty, fast delivery, and premium support. Whether you are looking for the latest vape mods, exclusive tech accessories, or high-performance computer hardware, Dhaka Windows is your trusted partner."
    },
    bn: {
      title: "আমাদের",
      subtitle: "সম্পর্কে",
      desc: "হাই-পারফরম্যান্স গ্যাজেট এবং সুনির্দিষ্ট হার্ডওয়্যারের জন্য বাংলাদেশের শীর্ষস্থানীয় গন্তব্য 'ঢাকা উইন্ডোজ'-এর সাথে প্রযুক্তির ভবিষ্যত অনুভব করুন।",
      mission: "আমাদের লক্ষ্য",
      missionDesc: "বিশ্বের সবচেয়ে উদ্ভাবনী এবং প্রিমিয়াম হার্ডওয়্যার সমাধানগুলোতে অ্যাক্সেস প্রদানের মাধ্যমে বাংলাদেশের প্রযুক্তি সম্প্রদায়কে ক্ষমতায়ন করা।",
      quality: "মান নিশ্চিত",
      qualityDesc: "আমাদের ইনভেন্টরির প্রতিটি পণ্য কঠোর মান যাচাইয়ের মধ্য দিয়ে যায় যাতে আমাদের গ্রাহকরা সেরা পণ্যটি পান তা নিশ্চিত করা যায়।",
      para1: "ঢাকা উইন্ডোজ একটি সাধারণ দৃষ্টিভঙ্গি নিয়ে শুরু হয়েছিল: বাংলাদেশের প্রতিটি প্রযুক্তি প্রেমীর দোরগোড়ায় খাঁটি, হাই-এন্ড টেক অ্যাকসেসরিজ এবং গ্যাজেট পৌঁছে দেওয়া। আমরা সূক্ষ্মতার মূল্য বুঝি, তাই আমরা আমাদের কালেকশন অত্যন্ত যত্ন সহকারে কিউরেট করি।",
      para2: "ঢাকার প্রাণকেন্দ্রে অবস্থিত হয়ে আমরা দেশব্যাপী হাজার হাজার গ্রাহককে সেবা দিচ্ছি। সততা, দ্রুত ডেলিভারি এবং প্রিমিয়াম সাপোর্টের জন্য আমরা পরিচিত। আপনি লেটেস্ট ভ্যাপ মড, এক্সক্লুসিভ টেক অ্যাকসেসরিজ বা হাই-পারফরম্যান্স কম্পিউটার হার্ডওয়্যার খুঁজছেন না কেন, ঢাকা উইন্ডোজ আপনার বিশ্বস্ত সঙ্গী।"
    }
  };

  const t = isBN ? content.bn : content.en;

  return (
    <div className="bg-background min-h-screen py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6">
            {t.title} <span className="text-primary">{t.subtitle}</span>
          </h1>
          <p className="text-muted-foreground text-lg font-medium leading-relaxed">
            {t.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black uppercase italic">{t.mission}</h3>
            <p className="text-muted-foreground leading-relaxed">
              {t.missionDesc}
            </p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black uppercase italic">{t.quality}</h3>
            <p className="text-muted-foreground leading-relaxed">
              {t.qualityDesc}
            </p>
          </div>
        </div>

        <div className="prose dark:prose-invert max-w-none text-muted-foreground leading-loose space-y-6">
          <p>{t.para1}</p>
          <p>{t.para2}</p>
        </div>
      </div>
    </div>
  );
}
