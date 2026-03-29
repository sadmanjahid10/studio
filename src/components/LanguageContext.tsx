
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
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('bn');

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
