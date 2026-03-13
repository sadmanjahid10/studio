
'use client';

import React, { useState, useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogOverlay } from '@/components/ui/dialog';
import Link from 'next/link';

/**
 * A popup ad component that displays an image when the user enters the site.
 * Controlled by the Admin Panel settings at /settings/popup
 */
export default function PopupAd() {
  const [isOpen, setIsOpen] = useState(false);
  const db = useFirestore();
  const popupRef = useMemoFirebase(() => doc(db, 'settings', 'popup'), [db]);
  const { data: config } = useDoc(popupRef);

  useEffect(() => {
    // Check if user has already seen the popup in this session
    const hasSeenPopup = sessionStorage.getItem('has_seen_entry_popup');
    
    if (config?.isActive && config?.imageUrl && !hasSeenPopup) {
      // Small delay for better UX
      const showTimer = setTimeout(() => {
        setIsOpen(true);
        sessionStorage.setItem('has_seen_entry_popup', 'true');
      }, 1500);

      // Auto-close logic if displayTime is set (e.g. 5 seconds)
      if (config.displayTime > 0) {
        const autoCloseTimer = setTimeout(() => {
          setIsOpen(false);
        }, (config.displayTime + 1.5) * 1000);
        return () => {
          clearTimeout(showTimer);
          clearTimeout(autoCloseTimer);
        };
      }

      return () => clearTimeout(showTimer);
    }
  }, [config]);

  if (!config?.isActive || !config?.imageUrl) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogOverlay className="bg-black/80 backdrop-blur-sm" />
      <DialogContent className="max-w-[90vw] md:max-w-2xl bg-transparent border-none p-0 shadow-none overflow-visible flex items-center justify-center animate-in zoom-in-95 duration-500">
        <div className="relative group">
          {/* Close Button */}
          <button 
            onClick={() => setIsOpen(false)}
            className="absolute -top-12 -right-0 md:-right-12 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md border border-white/20 transition-all z-50"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Ad Content */}
          <div className="rounded-[2.5rem] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.5)] border-4 border-white/10">
            {config.link ? (
              <Link href={config.link} onClick={() => setIsOpen(false)}>
                <img 
                  src={config.imageUrl} 
                  alt="Promotion" 
                  className="w-full h-auto max-h-[80vh] object-contain hover:scale-[1.02] transition-transform duration-700"
                />
              </Link>
            ) : (
              <img 
                src={config.imageUrl} 
                alt="Promotion" 
                className="w-full h-auto max-h-[80vh] object-contain"
              />
            )}
          </div>

          {/* Countdown indicator if applicable */}
          {config.displayTime > 0 && (
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-white/40 text-[10px] font-black uppercase tracking-[0.4em] whitespace-nowrap">
              Closing in few seconds...
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
