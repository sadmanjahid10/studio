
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
    <div className="flex flex-col items-center justify-center space-y-8 py-20">
      <div className="relative group">
        {/* Outer Glow Ring */}
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse scale-150"></div>
        
        {/* Main rotating container */}
        <div className="relative w-28 h-28 md:w-32 md:h-32 rounded-full border-2 border-dashed border-primary/20 animate-[spin_10s_linear_infinite] flex items-center justify-center">
          {/* Inner accent ring */}
          <div className="absolute inset-2 rounded-full border-t-2 border-primary animate-[spin_1.5s_ease-in-out_infinite]"></div>
        </div>

        {/* Logo/Icon container */}
        <div className="absolute inset-0 flex items-center justify-center">
          {settings?.logoUrl ? (
            <div className="w-14 h-14 md:w-16 md:h-16 relative animate-pulse">
               <img 
                src={settings.logoUrl} 
                alt="Loading..." 
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </div>
          ) : (
            <div className="bg-primary/10 w-14 h-14 md:w-16 md:h-16 rounded-3xl flex items-center justify-center text-primary shadow-xl shadow-primary/10 animate-pulse">
              <Cpu className="w-8 h-8 md:w-10 md:h-10" />
            </div>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-3">
        <h2 className="text-[10px] md:text-xs font-black uppercase tracking-[0.6em] text-primary/80 animate-pulse text-center">
          {settings?.storeName || 'DHAKA WINDOWS'}
        </h2>
        <div className="flex gap-2">
          <div className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
}

