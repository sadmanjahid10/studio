
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  useAuth, 
  useUser, 
  initiateEmailSignIn, 
  initiateEmailSignUp, 
  initiateGoogleSignIn,
  useFirestore,
  useCollection,
  useMemoFirebase
} from '@/firebase';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Cpu, Mail, Lock, User, ArrowRight, Loader2, Ban } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/components/LanguageContext';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useLanguage();
  const db = useFirestore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const blockedRef = useMemoFirebase(() => collection(db, 'blocked-users'), [db]);
  const { data: blockedList } = useCollection(blockedRef);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/account');
    }
  }, [user, isUserLoading, router]);

  const checkBlocking = (val: string) => {
    return blockedList?.some(b => b.type === 'email' && b.value === val.trim());
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkBlocking(email)) {
      toast({ variant: "destructive", title: "Access Suspended", description: "This identity has been restricted from the terminal." });
      return;
    }
    setIsProcessing(true);
    try {
      await initiateEmailSignIn(auth, email, password);
      toast({ title: "Welcome Back!", description: "Accessing your profile..." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Login Failed", description: "Invalid credentials." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkBlocking(email)) {
      toast({ variant: "destructive", title: "Access Suspended", description: "Registration not allowed for this identity." });
      return;
    }
    setIsProcessing(true);
    try {
      await initiateEmailSignUp(auth, email, password);
      toast({ title: "Account Created", description: "Welcome to Dhaka Windows!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Signup Failed", description: "Email already in use or weak password." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await initiateGoogleSignIn(auth);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Auth Error", description: "Google sign-in cancelled." });
    }
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="mx-auto mb-6 bg-primary/10 w-20 h-20 rounded-[2rem] flex items-center justify-center text-primary shadow-inner">
            <Cpu className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900 dark:text-white">
            Dhaka <span className="text-primary">Windows</span>
          </h1>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-2">Premium Tech Ecosystem</p>
        </div>

        <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl overflow-hidden">
          <CardContent className="p-0">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid grid-cols-2 h-16 bg-muted/20 rounded-none border-b border-border">
                <TabsTrigger value="login" className="font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-background">Login</TabsTrigger>
                <TabsTrigger value="signup" className="font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-background">Sign Up</TabsTrigger>
              </TabsList>

              <div className="p-8">
                <TabsContent value="login" className="mt-0 space-y-6">
                  <form onSubmit={handleEmailLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          type="email" 
                          placeholder="name@example.com" 
                          className="h-14 pl-12 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none focus:ring-2 focus:ring-primary/20"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Secret Key</Label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          className="h-14 pl-12 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none focus:ring-2 focus:ring-primary/20"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <Button className="w-full h-16 bg-primary font-black rounded-2xl uppercase text-sm shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all text-white" disabled={isProcessing}>
                      {isProcessing ? "Verifying..." : "Access Account"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup" className="mt-0 space-y-6">
                  <form onSubmit={handleEmailSignUp} className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          placeholder="Your Name" 
                          className="h-14 pl-12 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none focus:ring-2 focus:ring-primary/20"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          type="email" 
                          placeholder="name@example.com" 
                          className="h-14 pl-12 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none focus:ring-2 focus:ring-primary/20"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest ml-1 opacity-60">Secret Key</Label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          className="h-14 pl-12 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none focus:ring-2 focus:ring-primary/20"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <Button className="w-full h-16 bg-slate-950 font-black rounded-2xl uppercase text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-white" disabled={isProcessing}>
                      {isProcessing ? "Processing..." : "Create Identity"}
                    </Button>
                  </form>
                </TabsContent>

                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border"></span></div>
                  <div className="relative flex justify-center text-[8px] uppercase font-black tracking-[0.3em]"><span className="bg-background px-4 text-muted-foreground">OR CONNECT WITH</span></div>
                </div>

                <Button 
                  variant="outline" 
                  onClick={handleGoogleLogin}
                  className="w-full h-14 rounded-2xl border-border hover:bg-slate-50 dark:hover:bg-slate-800 font-black uppercase text-[10px] tracking-widest gap-3 transition-all"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google Identity
                </Button>
              </div>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center mt-8 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
          By continuing, you agree to our <a href="/terms" className="text-primary hover:underline">Terms of Service</a>
        </p>
      </div>
    </div>
  );
}
