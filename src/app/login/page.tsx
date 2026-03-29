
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
import { Loader2, Mail, Lock, User, ArrowRight, ShieldCheck, Zap, Smartphone } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const auth = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/account');
    }
  }, [user, router]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) {
      toast({ variant: "destructive", title: "Information Missing", description: "Please fill in all fields." });
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Welcome Back!", description: "Successfully logged in to your account." });
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        toast({ title: "Account Created!", description: "Welcome to Dhaka Windows." });
      }
      router.push('/account');
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Authentication Failed", 
        description: error.message || "Something went wrong. Please check your credentials." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Success!", description: "Log in with Google successful." });
      router.push('/account');
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast({ 
          title: "Sign-in Cancelled", 
          description: "The authentication window was closed." 
        });
        return;
      }
      toast({ 
        variant: "destructive", 
        title: "Google Sign-In Failed", 
        description: "Could not complete Google authentication."
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background">
      {/* Dynamic Animated Background */}
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px] animate-[pulse_8s_infinite]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px] animate-[pulse_10s_infinite_1s]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-30">
          <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent"></div>
        </div>
      </div>

      {/* Main Container with App Vibe */}
      <div className="w-full max-w-md z-10 animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out">
        <Card className="border border-white/20 dark:border-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.12)] rounded-[3rem] overflow-hidden bg-white/80 dark:bg-card/80 backdrop-blur-3xl relative">
          
          {/* Subtle Mobile Top Bar Detail */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-muted/40 rounded-full"></div>

          <CardHeader className="text-center pt-14 pb-8">
            <div className="mx-auto relative mb-8">
              <div className="absolute inset-0 bg-primary/20 rounded-[2.5rem] blur-2xl scale-150 animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-primary to-blue-600 w-24 h-24 rounded-[2rem] flex items-center justify-center text-white shadow-2xl transform hover:rotate-6 transition-transform duration-500 group">
                <ShieldCheck className="w-12 h-12 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            
            <div className="space-y-3">
              <CardTitle className="text-4xl font-black uppercase tracking-tighter text-foreground transition-all">
                {isLogin ? 'Welcome Back' : 'Join The Elite'}
              </CardTitle>
              <div className="flex items-center justify-center gap-2">
                <div className="px-3 py-1 bg-primary/10 rounded-full flex items-center gap-2 border border-primary/10">
                  <Zap className="w-3 h-3 text-primary fill-current animate-bounce" />
                  <span className="font-black text-[9px] uppercase tracking-[0.2em] text-primary">
                    {isLogin ? 'Secure Gateway' : 'New Identity'}
                  </span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-8 md:p-12 pt-0">
            <form onSubmit={handleAuth} className="space-y-6">
              <div className="space-y-5">
                {!isLogin && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-left-4 duration-500">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 pl-1">
                      <User className="w-3.5 h-3.5 text-primary" /> Full Name
                    </Label>
                    <Input 
                      type="text" 
                      placeholder="e.g. Abdullah Al Mamun" 
                      className="h-14 rounded-2xl bg-muted/20 border-none focus:ring-2 focus:ring-primary/20 font-bold transition-all shadow-sm"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                )}
                <div className="space-y-2 animate-in fade-in slide-in-from-left-4 duration-500 [animation-delay:100ms]">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 pl-1">
                    <Mail className="w-3.5 h-3.5 text-primary" /> Email Address
                  </Label>
                  <Input 
                    type="email" 
                    placeholder="name@example.com" 
                    className="h-14 rounded-2xl bg-muted/20 border-none focus:ring-2 focus:ring-primary/20 font-bold transition-all shadow-sm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2 animate-in fade-in slide-in-from-left-4 duration-500 [animation-delay:200ms]">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 pl-1">
                    <Lock className="w-3.5 h-3.5 text-primary" /> Password
                  </Label>
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    className="h-14 rounded-2xl bg-muted/20 border-none focus:ring-2 focus:ring-primary/20 font-bold transition-all shadow-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                disabled={isLoading || isGoogleLoading}
                className="w-full h-16 bg-slate-900 dark:bg-primary hover:bg-primary hover:scale-[1.02] active:scale-95 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-[0_15px_40px_rgba(0,0,0,0.15)] dark:shadow-primary/30 transition-all border-none flex items-center justify-center gap-3 overflow-hidden relative group"
              >
                {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                  <>
                    <span className="relative z-10 flex items-center gap-3">
                      {isLogin ? 'Enter Vault' : 'Create Account'} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </>
                )}
              </Button>
            </form>

            <div className="relative my-10 animate-in fade-in duration-1000 [animation-delay:400ms]">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full bg-border/50" />
              </div>
              <div className="relative flex justify-center text-[9px] uppercase font-black">
                <span className="bg-transparent px-4 text-muted-foreground tracking-[0.4em]">Unified Identity</span>
              </div>
            </div>

            <Button 
              variant="outline"
              disabled={isLoading || isGoogleLoading}
              onClick={handleGoogleSignIn}
              className="w-full h-16 border-2 border-border/50 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-4 hover:bg-background hover:border-primary/30 transition-all shadow-sm group animate-in fade-in slide-in-from-bottom-4 duration-700 [animation-delay:500ms]"
            >
              {isGoogleLoading ? <Loader2 className="animate-spin w-4 h-4" /> : (
                <>
                  <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue With Google
                </>
              )}
            </Button>

            <div className="mt-12 text-center animate-in fade-in duration-1000 [animation-delay:600ms]">
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="group text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all flex items-center justify-center gap-2 mx-auto"
              >
                {isLogin ? (
                  <>Don't have an account? <span className="text-primary underline underline-offset-8 decoration-2 group-hover:scale-105 transition-transform inline-block">Register Membership</span></>
                ) : (
                  <>Already a member? <span className="text-primary underline underline-offset-8 decoration-2 group-hover:scale-105 transition-transform inline-block">Access Account</span></>
                )}
              </button>
            </div>
          </CardContent>
          
          {/* Bottom Nav Hint for Mobile Vibe */}
          <div className="bg-primary/5 p-4 text-center border-t border-primary/5">
             <p className="text-[8px] font-black text-primary/40 uppercase tracking-[0.5em] flex items-center justify-center gap-2">
               <Smartphone className="w-2.5 h-2.5" /> Mobile Optimized Experience
             </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
