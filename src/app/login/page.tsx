
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, User, ArrowRight, ShieldCheck, Zap, Shield, KeyRound, AlertCircle, ExternalLink, RefreshCw } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { authorizeAdminEmailAction, verifyPinAction } from '@/app/actions/auth';

const ADMIN_EMAIL = 'dhakawindows@gmail.com';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPinLogin, setShowPinLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  // Watch for the specific admin email and authorize automatically
  useEffect(() => {
    if (user && user.email === ADMIN_EMAIL && !isSuccess) {
      authorizeAdminEmailAction(user.email).then((res) => {
        if (res.success) {
          toast({ title: "Admin Recognized", description: "Loading dashboard..." });
          setIsSuccess(true);
          setTimeout(() => {
            window.location.replace('/admin');
          }, 1000);
        }
      });
    } else if (user && !isSuccess && user.email !== ADMIN_EMAIL) {
      // Normal customer redirect
      router.push('/account');
    }
  }, [user, isSuccess, router, toast]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!email || !password || (!isLogin && !name)) {
      toast({ variant: "destructive", title: "Information Missing", description: "Please fill in all fields." });
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        toast({ title: "Account Created Successfully!" });
      }
    } catch (error: any) {
      console.error(error.code);
      let msg = error.message;
      if (error.code === 'auth/too-many-requests') {
        msg = "Firebase blocked your IP temporarily. Please use the 'Moderator PIN Login' below to enter.";
        setShowPinLogin(true); // Automatically switch to PIN login for admin convenience
      } else if (error.code === 'auth/invalid-credential') {
        msg = "Invalid Email or Password. If you are an Admin, use PIN login.";
      }
      setErrorMessage(msg);
      toast({ variant: "destructive", title: "Authentication Failed", description: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Google Sign-In Failed" });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) return;

    setIsVerifyingPin(true);
    setErrorMessage(null);
    try {
      const result = await verifyPinAction(pin);
      if (result.success) {
        setIsSuccess(true);
        toast({ title: "Access Granted", description: "Taking you to dashboard..." });
        
        // Forced reload redirect is best for mobile browser session sync
        setTimeout(() => {
          window.location.replace('/admin');
        }, 1200);
      } else {
        setErrorMessage(result.message || "Invalid Security PIN");
        toast({ variant: "destructive", title: "Access Denied", description: result.message });
        setPin('');
      }
    } catch (err) {
      setErrorMessage("Network error during verification.");
    } finally {
      setIsVerifyingPin(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Card className="border border-border/50 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/80 backdrop-blur-xl">
          <CardHeader className="text-center pt-12 pb-8">
            <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center text-primary shadow-inner">
              {isSuccess ? <Loader2 className="w-10 h-10 animate-spin" /> : (showPinLogin ? <Shield className="w-10 h-10" /> : (isLogin ? <ShieldCheck className="w-10 h-10" /> : <User className="w-10 h-10" />))}
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">
                {isSuccess ? 'Authorizing...' : (showPinLogin ? 'Security Portal' : (isLogin ? 'Welcome Back' : 'Join the Elite'))}
              </CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground px-4">
                {isSuccess ? 'Preparing your encrypted dashboard session' : (showPinLogin ? 'Enter security PIN to bypass restrictions' : (isLogin ? 'Access your tech account' : 'Start your hardware journey'))}
              </p>
            </div>
          </CardHeader>

          <CardContent className="px-8 md:px-10 pb-12">
            {errorMessage && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex gap-3 items-start animate-in zoom-in-95 duration-300">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold text-red-600 uppercase leading-relaxed">{errorMessage}</p>
              </div>
            )}

            {isSuccess ? (
              <div className="text-center space-y-6">
                <div className="flex flex-col items-center gap-4 py-10">
                  <RefreshCw className="w-12 h-12 text-primary animate-spin" />
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Syncing Session...</p>
                </div>
                <Button 
                  onClick={() => window.location.replace('/admin')}
                  className="w-full h-14 bg-primary text-white font-black rounded-xl uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-xl"
                >
                  <ExternalLink className="w-4 h-4" /> Go to Dashboard Now
                </Button>
              </div>
            ) : showPinLogin ? (
              <form onSubmit={handlePinLogin} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest text-center block">Access PIN</Label>
                  <input 
                    type="password" 
                    maxLength={4} 
                    className="w-full text-center text-4xl font-black tracking-[1em] h-20 rounded-2xl bg-muted/50 border-none outline-none focus:ring-2 focus:ring-primary/20" 
                    value={pin} 
                    onChange={(e) => setPin(e.target.value)} 
                    disabled={isVerifyingPin}
                    autoFocus 
                  />
                </div>
                <Button disabled={isVerifyingPin || pin.length < 4} className="w-full h-14 bg-primary text-white font-black rounded-xl uppercase tracking-widest text-xs shadow-lg shadow-primary/20">
                  {isVerifyingPin ? <Loader2 className="animate-spin" /> : "Verify & Enter"}
                </Button>
                <button 
                  type="button"
                  onClick={() => {setShowPinLogin(false); setErrorMessage(null);}}
                  className="w-full text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all"
                >
                  Use Email/Password instead
                </button>
              </form>
            ) : (
              <>
                <form onSubmit={handleAuth} className="space-y-5">
                  {!isLogin && (
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest px-1">Your Name</Label>
                      <Input type="text" placeholder="Enter full name" className="h-12 rounded-xl" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest px-1">Email Address</Label>
                    <Input type="email" placeholder="name@example.com" className="h-12 rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest px-1">Password</Label>
                    <Input type="password" placeholder="••••••••" className="h-12 rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                  
                  <Button type="submit" disabled={isLoading} className="w-full h-14 bg-primary text-white font-black rounded-xl uppercase tracking-widest text-xs shadow-xl mt-4">
                    {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                      <span className="flex items-center gap-2">{isLogin ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" /></span>
                    )}
                  </Button>
                </form>

                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center"><Separator className="w-full" /></div>
                  <div className="relative flex justify-center text-[8px] uppercase font-black">
                    <span className="bg-card px-4 text-muted-foreground tracking-[0.4em]">Alternative Access</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button variant="ghost" onClick={() => setShowPinLogin(true)} className="w-full h-14 rounded-xl font-black uppercase tracking-widest text-[9px] flex items-center justify-center gap-3 border border-dashed border-primary/20 text-primary hover:bg-primary/5">
                    <KeyRound className="w-4 h-4" /> Admin/Moderator PIN Entry
                  </Button>

                  <Button variant="outline" disabled={isGoogleLoading} onClick={handleGoogleSignIn} className="w-full h-14 border-border rounded-xl font-black uppercase tracking-widest text-[9px] flex items-center justify-center gap-3">
                    <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                    Continue with Google
                  </Button>
                </div>

                <button 
                  onClick={() => setIsLogin(!isLogin)}
                  className="w-full mt-8 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all text-center"
                >
                  {isLogin ? "Don't have an account? Sign up here" : "Already a member? Sign in instead"}
                </button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
