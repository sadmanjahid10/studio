
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'bn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.products': 'Products',
    'nav.viewAll': 'View All',
    'nav.company': 'Company',
    'nav.about': 'About Us',
    'nav.contact': 'Contact Us',
    'nav.faq': 'Help & FAQ',
    'nav.privacy': 'Privacy Policy',
    'nav.terms': 'Terms of Service',
    'nav.account': 'My Account',
    'nav.profile': 'My Profile',
    'nav.login': 'Login / Signup',
    'nav.preferences': 'Preferences',
    'nav.darkMode': 'Dark Mode',
    'nav.lightMode': 'Light Mode',
    'nav.storeMenu': 'Store Menu',
    'nav.searchPlaceholder': 'Search premium gadgets...',
    'nav.language': 'Language',
    'nav.switchLanguage': 'বাংলা সংস্করণ',
    
    'home.hero.badge': 'Dhaka Windows Elite',
    'home.hero.getStarted': 'Get Started',
    'home.hero.learnMore': 'Learn More',
    'home.flashSale.badge': 'Lightning Deals',
    'home.flashSale.title': 'Flash',
    'home.flashSale.subtitle': 'Sale',
    'home.category.segments': 'Inventory Segments',
    'home.category.archive': 'Collection Archive',
    'home.category.exploreAll': 'Explore All',
    'home.newsletter.title': 'Stay Ahead of the Curve',
    'home.newsletter.desc': 'Join our inner circle for exclusive early-access drops and elite tech updates.',
    'home.newsletter.placeholder': 'Enter your email address',
    'home.newsletter.subscribe': 'SUBSCRIBE',
    'home.newsletter.note': 'No Spam. Just Pure Performance.',
    
    'product.add': 'Add',
    'product.buyNow': 'Buy Now',
    'product.soldOut': 'Sold Out',
    'product.flash': 'Flash',
    'product.noVisuals': 'No Visuals',
    'product.notFound': 'Record Not Found',
    
    'cart.title': 'Selection',
    'cart.empty': 'Inventory Unselected',
    'cart.emptyDesc': 'Browse store to add hardware.',
    'cart.total': 'Total Value',
    'cart.checkout': 'Proceed to Secure Checkout',
    'cart.items': 'Items',
    
    'checkout.success.title': 'Order Successful!',
    'checkout.success.subtitle': 'Confirmation Received',
    'checkout.whatsappConfirm': 'Confirm via WhatsApp',
    'checkout.backHome': 'Back to Home',
    
    'footer.description': 'Experience the future of tech with Dhaka Windows. Your premier destination for high-performance gadgets.',
    'footer.categories': 'Categories',
    'footer.company': 'Company',
    'footer.contact': 'Contact Info',
    'footer.payments': 'WE ACCEPT PAYMENTS',
    'footer.rights': 'All Rights Reserved.',
    'footer.systemOnline': 'System Online',
    'footer.ssl': 'SSL Encrypted',
    'footer.brandTitle': 'World Class Brands',
    'footer.brandBadge': 'Authorised Retailer',
  },
  bn: {
    'nav.home': 'হোম',
    'nav.products': 'পণ্যসমূহ',
    'nav.viewAll': 'সব দেখুন',
    'nav.company': 'কোম্পানি',
    'nav.about': 'আমাদের সম্পর্কে',
    'nav.contact': 'যোগাযোগ',
    'nav.faq': 'সাহায্য ও জিজ্ঞাসা',
    'nav.privacy': 'প্রাইভেসী পলিসি',
    'nav.terms': 'শর্তাবলী',
    'nav.account': 'আমার অ্যাকাউন্ট',
    'nav.profile': 'আমার প্রোফাইল',
    'nav.login': 'লগইন / সাইনআপ',
    'nav.preferences': 'পছন্দসমূহ',
    'nav.darkMode': 'ডার্ক মোড',
    'nav.lightMode': 'লাইট মোড',
    'nav.storeMenu': 'স্টোর মেনু',
    'nav.searchPlaceholder': 'পছন্দের গ্যাজেট খুঁজুন...',
    'nav.language': 'ভাষা',
    'nav.switchLanguage': 'English Version',

    'home.hero.badge': 'ঢাকা উইন্ডোজ এলিট',
    'home.hero.getStarted': 'শুরু করুন',
    'home.hero.learnMore': 'আরও জানুন',
    'home.flashSale.badge': 'সেরা অফার',
    'home.flashSale.title': 'ফ্ল্যাশ',
    'home.flashSale.subtitle': 'সেল',
    'home.category.segments': 'বিভাগসমূহ',
    'home.category.archive': 'সংগ্রহশালা',
    'home.category.exploreAll': 'সব দেখুন',
    'home.newsletter.title': 'সব সময় এগিয়ে থাকুন',
    'home.newsletter.desc': 'এক্সক্লুসিভ অফার এবং নতুন টেক আপডেট পেতে আমাদের সাথে যুক্ত হন।',
    'home.newsletter.placeholder': 'আপনার ইমেইল দিন',
    'home.newsletter.subscribe': 'সাবস্ক্রাইব',
    'home.newsletter.note': 'কোনো স্প্যাম নয়। শুধুমাত্র সেরা টেক আপডেট।',

    'product.add': 'কার্টে নিন',
    'product.buyNow': 'অর্ডার করুন',
    'product.soldOut': 'স্টক শেষ',
    'product.flash': 'অফার',
    'product.noVisuals': 'ছবি নেই',
    'product.notFound': 'পণ্য পাওয়া যায়নি',

    'cart.title': 'আপনার পছন্দ',
    'cart.empty': 'কার্ট খালি',
    'cart.emptyDesc': 'পণ্য যোগ করতে স্টোর ব্রাউজ করুন।',
    'cart.total': 'মোট মূল্য',
    'cart.checkout': 'অর্ডার কনফার্ম করুন',
    'cart.items': 'টি পণ্য',

    'checkout.success.title': 'অর্ডার সফল হয়েছে!',
    'checkout.success.subtitle': 'আমরা আপনার অর্ডার পেয়েছি',
    'checkout.whatsappConfirm': 'হোয়াটসঅ্যাপে নিশ্চিত করুন',
    'checkout.backHome': 'হোমে ফিরে যান',

    'footer.description': 'ঢাকা উইন্ডোজের সাথে প্রযুক্তির ভবিষ্যৎ অনুভব করুন। হাই-পারফরম্যান্স গ্যাজেটের জন্য আপনার বিশ্বস্ত ঠিকানা।',
    'footer.categories': 'বিভাগসমূহ',
    'footer.company': 'কোম্পানি',
    'footer.contact': 'যোগাযোগ',
    'footer.payments': 'আমরা পেমেন্ট গ্রহণ করি',
    'footer.rights': 'সর্বস্বত্ব সংরক্ষিত।',
    'footer.systemOnline': 'সিস্টেম অনলাইন',
    'footer.ssl': 'এসএসএল এনক্রিপ্টেড',
    'footer.brandTitle': 'বিশ্বসেরা ব্র্যান্ডসমূহ',
    'footer.brandBadge': 'অথরাইজড রিটেইলার',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Use 'en' as the default language
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('dhaka-windows-lang') as Language;
    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('dhaka-windows-lang', lang);
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
