'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  signOut
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, User, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const ADMIN_EMAIL = 'dhakawindows@gmail.com';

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

  useEffect(() => {
    if (user && user.email === ADMIN_EMAIL) {
      router.push('/account');
    } else if (user) {
      // If someone somehow logged in with another email, kick them out
      signOut(auth);
    }
  }, [user, router, auth]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Strict restriction: Only dhakawindows@gmail.com
    if (email.toLowerCase() !== ADMIN_EMAIL) {
      toast({ 
        variant: "destructive", 
        title: "Access Denied", 
        description: "Only the official administrator can log in via email." 
      });
      return;
    }

    if (!email || !password || (!isLogin && !name)) {
      toast({ variant: "destructive", title: "Information Missing", description: "Please fill in all fields." });
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Welcome Back Admin!" });
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        toast({ title: "Admin Registered!" });
      }
      router.push('/admin');
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Authentication Failed", 
        description: "Invalid credentials or system error." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      if (result.user.email !== ADMIN_EMAIL) {
        await signOut(auth);
        toast({ 
          variant: "destructive", 
          title: "Unauthorized", 
          description: "This portal is strictly for the store owner." 
        });
      } else {
        toast({ title: "Authorized", description: "Welcome back, Owner." });
        router.push('/admin');
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Google Sign-In Failed" });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Soft Background Accents */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Card className="border border-border/50 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/80 backdrop-blur-xl">
          <CardHeader className="text-center pt-12 pb-8">
            <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-3xl flex items-center justify-center text-primary shadow-inner">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-black uppercase tracking-tighter">
                {isLogin ? 'Admin Portal' : 'Owner Enrollment'}
              </CardTitle>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
                {isLogin ? 'Verify Store Authority' : 'Secure Setup'}
              </p>
            </div>
          </CardHeader>

          <CardContent className="px-8 md:px-10 pb-12">
            <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded-2xl mb-6">
              <p className="text-[9px] font-black text-amber-600 uppercase text-center tracking-widest leading-relaxed">
                Restriction Active: Only the master email is permitted to authenticate.
              </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-5">
              {!isLogin && (
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 px-1">
                    <User className="w-3 h-3 text-primary" /> Authority Name
                  </Label>
                  <Input 
                    type="text" 
                    placeholder="Dhaka Windows Admin" 
                    className="h-12 rounded-xl bg-muted/30 border-transparent focus:border-primary/30 font-bold transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 px-1">
                  <Mail className="w-3 h-3 text-primary" /> Admin Email
                </Label>
                <Input 
                  type="email" 
                  placeholder={ADMIN_EMAIL}
                  className="h-12 rounded-xl bg-muted/30 border-transparent focus:border-primary/30 font-bold transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 px-1">
                  <Lock className="w-3 h-3 text-primary" /> Security Key
                </Label>
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  className="h-12 rounded-xl bg-muted/30 border-transparent focus:border-primary/30 font-bold transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              
              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-xl uppercase tracking-widest text-xs shadow-xl shadow-primary/20 mt-4 transition-all"
              >
                {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                  <span className="flex items-center gap-2">
                    {isLogin ? 'Verify Authority' : 'Commit Registry'} <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center"><Separator className="w-full" /></div>
              <div className="relative flex justify-center text-[8px] uppercase font-black">
                <span className="bg-card px-4 text-muted-foreground tracking-[0.4em]">Biometric / Social</span>
              </div>
            </div>

            <Button 
              variant="outline"
              disabled={isGoogleLoading}
              onClick={handleGoogleSignIn}
              className="w-full h-14 border-border rounded-xl font-black uppercase tracking-widest text-[9px] flex items-center justify-center gap-3 hover:bg-muted/50 transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Owner Google Access
            </Button>

            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="w-full mt-8 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-all text-center"
            >
              {isLogin ? "Lost master key? Recover here" : "Return to security check"}
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}