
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
      <AlertDialogContent className="bg-slate-950 border-slate-800">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-bold neon-text text-primary">
            Age Verification Required
          </AlertDialogTitle>
          <AlertDialogDescription className="text-slate-400">
            This website contains products that are restricted to individuals aged 18 and over. 
            By entering, you confirm that you are at least 18 years of age.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            className="border-slate-800 hover:bg-slate-900 w-full"
            onClick={() => window.location.href = 'https://google.com'}
          >
            I am under 18
          </Button>
          <AlertDialogAction 
            onClick={handleVerify}
            className="bg-primary hover:bg-primary/90 text-white w-full"
          >
            I am 18+
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

import { Button } from './ui/button';
