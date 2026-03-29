
'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { Languages, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * A popup that appears 10 seconds after entry, asking for language preference.
 * Auto-closes after 4 seconds of visibility.
 * Reduced size version.
 */
export default function LanguagePopup() {
  const [isVisible, setIsVisible] = useState(false);
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    // Only show once per session
    const hasSeen = sessionStorage.getItem('has_seen_lang_selector');
    if (hasSeen) return;

    const showTimer = setTimeout(() => {
      setIsVisible(true);
      sessionStorage.setItem('has_seen_lang_selector', 'true');

      // Auto-close after 4 seconds of being visible
      const autoCloseTimer = setTimeout(() => {
        setIsVisible(false);
      }, 4000);

      return () => clearTimeout(autoCloseTimer);
    }, 10000); // 10 seconds delay

    return () => clearTimeout(showTimer);
  }, []);

  const handleSelect = (lang: 'en' | 'bn') => {
    setLanguage(lang);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-500">
      <div className="bg-card/95 backdrop-blur-xl border border-primary/20 p-6 rounded-[2rem] shadow-2xl max-w-[280px] w-full relative overflow-hidden group animate-in zoom-in-95 duration-300">
        {/* Progress Bar for the 4s timer */}
        <div className="absolute bottom-0 left-0 h-1 bg-primary/30 w-full">
          <div className="h-full bg-primary animate-[progress_4s_linear_forwards]"></div>
        </div>

        <button 
          onClick={() => setIsVisible(false)}
          className="absolute top-3 right-3 text-muted-foreground hover:text-primary transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner">
            <Languages className="w-6 h-6" />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-lg font-black uppercase tracking-tight">Language</h3>
            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest">ভাষা বেছে নিন</p>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <Button 
              onClick={() => handleSelect('en')}
              variant={language === 'en' ? 'default' : 'outline'}
              className={cn(
                "h-11 rounded-xl font-black uppercase tracking-widest text-[9px] transition-all",
                language === 'en' ? "shadow-lg shadow-primary/20" : "hover:border-primary/50"
              )}
            >
              English
            </Button>
            <Button 
              onClick={() => handleSelect('bn')}
              variant={language === 'bn' ? 'default' : 'outline'}
              className={cn(
                "h-11 rounded-xl font-black uppercase tracking-widest text-[9px] transition-all",
                language === 'bn' ? "shadow-lg shadow-primary/20" : "hover:border-primary/50"
              )}
            >
              বাংলা
            </Button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}
