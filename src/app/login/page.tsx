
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
import { Loader2, Mail, Lock, User, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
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
      {/* Dynamic Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] animate-pulse [animation-delay:2s]"></div>
      </div>

      <Card className="w-full max-w-md border border-white/20 dark:border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden bg-white/70 dark:bg-card/70 backdrop-blur-2xl z-10 animate-in fade-in zoom-in-95 duration-700">
        <CardHeader className="text-center pt-12 pb-8">
          <div className="mx-auto relative mb-6">
            <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-xl scale-150 animate-pulse"></div>
            <div className="relative bg-gradient-to-br from-primary to-blue-600 w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500">
              <ShieldCheck className="w-10 h-10" />
            </div>
          </div>
          <CardTitle className="text-4xl font-black uppercase tracking-tighter text-foreground">
            {isLogin ? 'Welcome Back' : 'Join The Elite'}
          </CardTitle>
          <CardDescription className="font-black text-[10px] uppercase tracking-[0.3em] text-primary mt-3 flex items-center justify-center gap-2">
            <Zap className="w-3 h-3 fill-current" />
            {isLogin ? 'Access Your Tech Vault' : 'Unlock Exclusive Hardware'}
          </CardDescription>
        </CardHeader>

        <CardContent className="p-8 md:p-10 pt-0">
          <form onSubmit={handleAuth} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 pl-1">
                  <User className="w-3.5 h-3.5 text-primary" /> Full Name
                </Label>
                <Input 
                  type="text" 
                  placeholder="e.g. Abdullah Al Mamun" 
                  className="h-14 rounded-2xl bg-white/50 dark:bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-bold transition-all shadow-sm"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 pl-1">
                <Mail className="w-3.5 h-3.5 text-primary" /> Email Address
              </Label>
              <Input 
                type="email" 
                placeholder="name@example.com" 
                className="h-14 rounded-2xl bg-white/50 dark:bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-bold transition-all shadow-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 pl-1">
                <Lock className="w-3.5 h-3.5 text-primary" /> Password
              </Label>
              <Input 
                type="password" 
                placeholder="••••••••" 
                className="h-14 rounded-2xl bg-white/50 dark:bg-muted/30 border-none focus:ring-2 focus:ring-primary/20 font-bold transition-all shadow-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            <Button 
              type="submit" 
              disabled={isLoading || isGoogleLoading}
              className="w-full h-16 bg-gradient-to-r from-slate-900 to-slate-800 dark:from-primary dark:to-blue-600 hover:scale-[1.02] active:scale-95 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-[0_10px_30px_rgba(0,0,0,0.15)] dark:shadow-primary/30 transition-all border-none"
            >
              {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                <span className="flex items-center gap-3">
                  {isLogin ? 'Enter Vault' : 'Create Account'} <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full bg-border/50" />
            </div>
            <div className="relative flex justify-center text-[9px] uppercase font-black">
              <span className="bg-transparent px-4 text-muted-foreground tracking-[0.3em]">Secure Gateway</span>
            </div>
          </div>

          <Button 
            variant="outline"
            disabled={isLoading || isGoogleLoading}
            onClick={handleGoogleSignIn}
            className="w-full h-16 border-2 border-border/50 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-4 hover:bg-white dark:hover:bg-muted/50 hover:border-primary/30 transition-all shadow-sm"
          >
            {isGoogleLoading ? <Loader2 className="animate-spin w-4 h-4" /> : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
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

          <div className="mt-10 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="group text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all flex items-center justify-center gap-2 mx-auto"
            >
              {isLogin ? (
                <>New to Dhaka Windows? <span className="text-primary underline underline-offset-4 group-hover:scale-110 transition-transform">Register Now</span></>
              ) : (
                <>Already a member? <span className="text-primary underline underline-offset-4 group-hover:scale-110 transition-transform">Access Account</span></>
              )}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
