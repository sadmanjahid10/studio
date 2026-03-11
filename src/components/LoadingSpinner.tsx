'use client';

import React from 'react';
import { Cpu } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function LoadingSpinner() {
  const db = useFirestore();
  const settingsRef = useMemoFirebase(() => doc(db, 'settings', 'general'), [db]);
  const { data: settings } = useDoc(settingsRef);

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <div className="relative group">
        {/* Outer Glow Ring */}
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse scale-125"></div>
        
        {/* Rotating border container - Slightly Smaller */}
        <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full border-2 border-dashed border-primary/30 animate-[spin_8s_linear_infinite] flex items-center justify-center p-2">
          {/* Inner rotating ring */}
          <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
        </div>

        {/* Logo container (Static or pulsing) - Scaled down for balance */}
        <div className="absolute inset-0 flex items-center justify-center animate-pulse">
          {settings?.logoUrl ? (
            <img 
              src={settings.logoUrl} 
              alt="Loading..." 
              className="w-12 h-12 md:w-14 md:h-14 object-contain drop-shadow-xl"
            />
          ) : (
            <div className="bg-primary/10 w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center text-primary shadow-inner">
              <Cpu className="w-6 h-6 md:w-8 md:h-8" />
            </div>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-[10px] md:text-xs font-black uppercase tracking-[0.5em] text-foreground/60 animate-pulse">
          {settings?.storeName || 'Dhaka Windows'}
        </h2>
        <div className="flex gap-1 opacity-50">
          <div className="w-1 h-1 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1 h-1 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1 h-1 bg-primary rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
}
