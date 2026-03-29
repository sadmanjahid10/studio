
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Shield, KeyRound, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';
import { verifyPinAction } from '@/app/actions/auth';

export default function LoginPage() {
  const [pin, setPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();
  const { toast } = useToast();

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) return;

    setIsVerifying(true);
    setError(null);
    try {
      const result = await verifyPinAction(pin);
      if (result.success) {
        setIsSuccess(true);
        toast({ title: "Access Granted", description: "Loading your dashboard..." });
        
        // Forced full page reload is more reliable for session sync
        setTimeout(() => {
          window.location.replace('/admin');
        }, 1200);
      } else {
        setError(result.message || "Invalid Security PIN");
        toast({ variant: "destructive", title: "Access Denied", description: result.message });
        setPin('');
      }
    } catch (err) {
      setError("Network error. Please check your connection.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Auto-submit when 4 digits are entered
  useEffect(() => {
    if (pin.length === 4 && !isVerifying && !isSuccess) {
      const syntheticEvent = { preventDefault: () => {} } as React.FormEvent;
      handlePinLogin(syntheticEvent);
    }
  }, [pin]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-sm z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Card className="border border-border/50 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/80 backdrop-blur-xl">
          <CardHeader className="text-center pt-12 pb-8">
            <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center text-primary shadow-inner">
              {isSuccess ? <Loader2 className="w-10 h-10 animate-spin" /> : <Shield className="w-10 h-10" />}
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">
                {isSuccess ? 'Authorizing...' : 'Security Portal'}
              </CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground px-4">
                {isSuccess ? 'Syncing encrypted session' : 'Enter security PIN to continue'}
              </p>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-12">
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex gap-3 items-start animate-in zoom-in-95 duration-300">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-red-600 uppercase leading-relaxed">{error}</p>
              </div>
            )}

            {isSuccess ? (
              <div className="text-center space-y-6">
                <div className="flex flex-col items-center gap-4 py-8">
                  <RefreshCw className="w-12 h-12 text-primary animate-spin" />
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Establishing Connection...</p>
                </div>
                <Button 
                  onClick={() => window.location.replace('/admin')}
                  className="w-full h-14 bg-primary text-white font-black rounded-xl uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-xl"
                >
                  <ExternalLink className="w-4 h-4" /> Go to Dashboard
                </Button>
              </div>
            ) : (
              <form onSubmit={handlePinLogin} className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <input 
                      type="password" 
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={4} 
                      className="w-full text-center text-4xl font-black tracking-[1em] h-20 rounded-2xl bg-muted/50 border-none outline-none focus:ring-2 focus:ring-primary/20 transition-all" 
                      value={pin} 
                      onChange={(e) => setPin(e.target.value)} 
                      disabled={isVerifying}
                      autoFocus 
                      placeholder="••••"
                    />
                  </div>
                  <p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] text-center">
                    4-Digit Security Code
                  </p>
                </div>
                <Button 
                  disabled={isVerifying || pin.length < 4} 
                  className="w-full h-16 bg-primary text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
                >
                  {isVerifying ? <Loader2 className="animate-spin" /> : "Verify & Enter"}
                </Button>
                
                <div className="mt-8 text-center">
                  <p className="text-[8px] font-black text-muted-foreground/40 uppercase tracking-[0.4em]">
                    Restricted Area Access
                  </p>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
