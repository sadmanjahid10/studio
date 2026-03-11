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
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse scale-150"></div>
        
        {/* Rotating border container */}
        <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-dashed border-primary/30 animate-[spin_8s_linear_infinite] flex items-center justify-center p-2">
          {/* Inner rotating ring */}
          <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin"></div>
        </div>

        {/* Logo container (Static or pulsing) */}
        <div className="absolute inset-0 flex items-center justify-center animate-pulse">
          {settings?.logoUrl ? (
            <img 
              src={settings.logoUrl} 
              alt="Loading..." 
              className="w-16 h-16 md:w-20 md:h-20 object-contain drop-shadow-2xl"
            />
          ) : (
            <div className="bg-primary/10 w-16 h-16 md:w-20 md:h-20 rounded-3xl flex items-center justify-center text-primary shadow-inner">
              <Cpu className="w-8 h-8 md:w-10 md:h-10" />
            </div>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-sm md:text-base font-black uppercase tracking-[0.4em] text-foreground animate-pulse">
          {settings?.storeName || 'Dhaka Windows'}
        </h2>
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
}
