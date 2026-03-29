
'use client';

import React, { Suspense } from 'react';
import HeroBanner from '@/components/HeroBanner';
import BrandShowcase from '@/components/BrandShowcase';
import HomeInteractive from '@/components/HomeInteractive';
import { useLanguage } from '@/components/LanguageContext';

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col bg-background">
      <HeroBanner />
      
      <BrandShowcase />

      <div id="shop-section">
        <div className="container mx-auto px-4 mt-12 md:mt-20">
          <HomeInteractive 
            initialCategory="All" 
            initialSubCategory="All" 
            initialSearch="" 
          />
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="bg-card border-t border-border py-16 md:py-24 mt-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-slate-950 dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-20 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10 text-center flex flex-col items-center">
              <h3 className="text-2xl md:text-5xl font-black text-white mb-4 uppercase tracking-tighter">{t('home.newsletter.title')}</h3>
              <p className="text-slate-400 mb-8 md:mb-10 text-sm md:text-lg max-w-lg mx-auto">{t('home.newsletter.desc')}</p>
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <input 
                  className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-6 text-sm text-white placeholder:text-slate-500 h-14 outline-none focus:border-primary transition-all" 
                  placeholder={t('home.newsletter.placeholder')} 
                />
                <button className="bg-primary text-white px-8 rounded-2xl font-black text-sm hover:scale-105 active:scale-95 transition-all h-14 shadow-xl shadow-primary/20">
                  {t('home.newsletter.subscribe')}
                </button>
              </div>
              <p className="mt-6 text-[10px] text-slate-500 font-bold uppercase tracking-widest">{t('home.newsletter.note')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
