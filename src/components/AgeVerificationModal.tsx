
'use client';

import React, { useState, useEffect } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Button } from './ui/button';
import { ShieldAlert } from 'lucide-react';

export default function AgeVerificationModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const verified = localStorage.getItem('age-verified');
    if (!verified) {
      setIsOpen(true);
    }
  }, []);

  const handleVerify = () => {
    localStorage.setItem('age-verified', 'true');
    setIsOpen(false);
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent className="bg-white border-slate-200 max-w-sm rounded-[2.5rem] p-10 shadow-2xl">
        <AlertDialogHeader className="items-center">
          <div className="bg-red-50 w-16 h-16 rounded-3xl flex items-center justify-center mb-6 border border-red-100 shadow-sm">
            <ShieldAlert className="text-red-500 w-8 h-8" />
          </div>
          <AlertDialogTitle className="text-2xl font-black text-slate-900 text-center uppercase tracking-tight">
            Compliance Check
          </AlertDialogTitle>
          <AlertDialogDescription className="text-slate-500 text-center text-sm font-medium leading-relaxed mt-4">
            This platform contains age-restricted inventory. You must be <span className="text-slate-900 font-black">18 years or older</span> to access this digital store.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-col gap-3 mt-10">
          <AlertDialogAction 
            onClick={handleVerify}
            className="bg-slate-900 hover:bg-primary text-white w-full h-14 font-black rounded-2xl shadow-xl shadow-slate-900/10 transition-all uppercase tracking-widest text-xs"
          >
            I am of Legal Age
          </AlertDialogAction>
          <Button 
            variant="ghost" 
            className="text-slate-400 hover:text-slate-900 w-full h-12 text-[10px] font-black uppercase tracking-widest transition-all"
            onClick={() => window.location.href = 'https://google.com'}
          >
            Terminal Access Denied
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
