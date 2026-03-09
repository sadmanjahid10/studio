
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
      <AlertDialogContent className="bg-slate-950 border-slate-800 max-w-sm rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-bold text-white text-center">
            Age Verification
          </AlertDialogTitle>
          <AlertDialogDescription className="text-slate-400 text-center text-sm leading-relaxed">
            This platform contains age-restricted products. You must be 18 years or older to access this store.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-col gap-2 mt-6">
          <AlertDialogAction 
            onClick={handleVerify}
            className="bg-primary hover:bg-primary/90 text-white w-full h-11 font-bold rounded-xl"
          >
            I am 18 or older
          </AlertDialogAction>
          <Button 
            variant="ghost" 
            className="text-slate-500 hover:text-white w-full h-11 text-xs"
            onClick={() => window.location.href = 'https://google.com'}
          >
            Exit Store
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
