
'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import ProductGrid from '@/components/ProductGrid';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Package, ArrowRight, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function CustomLandingPage() {
  const { slug } = useParams();
  const db = useFirestore();

  // Find the landing page config by slug
  const pageQuery = useMemoFirebase(() => {
    return query(collection(db, 'landing-pages'), where('slug', '==', slug), where('isActive', '==', true), limit(1));
  }, [db, slug]);

  const { data: pages, isLoading } = useCollection(pageQuery);
  const page = pages && pages.length > 0 ? pages[0] : null;

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 text-center">
        <div className="bg-muted p-8 rounded-full mb-6">
          <Package className="w-16 h-16 text-muted-foreground/20" />
        </div>
        <h2 className="text-4xl font-black text-foreground uppercase tracking-tighter">Campaign Ended</h2>
        <p className="text-muted-foreground mt-4 max-w-sm mx-auto font-medium">This campaign or landing page is no longer active. Browse our current inventory for more deals.</p>
        <Link href="/">
          <Button className="mt-10 rounded-2xl px-10 h-14 bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20">
            Explore All Hardware
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen pb-24">
      {/* Hero Section */}
      <div className="relative h-[400px] md:h-[600px] w-full flex items-center overflow-hidden">
        {page.bannerUrl ? (
          <div className="absolute inset-0 z-0">
            <img 
              src={page.bannerUrl} 
              alt={page.title} 
              className="w-full h-full object-cover opacity-80 dark:opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent"></div>
          </div>
        ) : (
          <div className="absolute inset-0 bg-slate-900 z-0"></div>
        )}
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl animate-in fade-in slide-in-from-left-8 duration-1000">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-1 w-12 bg-primary rounded-full"></span>
              <span className="text-primary font-black tracking-[0.3em] uppercase text-[10px]">Exclusive Campaign</span>
            </div>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-foreground mb-6 leading-[0.9] uppercase">
              {page.title}
            </h1>
            {page.description && (
              <p className="text-sm md:text-xl text-muted-foreground mb-10 max-w-lg leading-relaxed font-bold border-l-4 border-primary pl-6">
                {page.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="container mx-auto px-4 mt-20">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12 border-b border-border pb-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary text-white text-[10px] font-black rounded-full uppercase tracking-widest mb-2">
              <Zap className="w-3.5 h-3.5 fill-current" /> Curated Collection
            </div>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-foreground uppercase leading-none">
              Featured <span className="text-primary">Inventory</span>
            </h2>
            <p className="text-muted-foreground text-sm font-medium">Selected hardware for this campaign.</p>
          </div>
          <Link href="/" className="group flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary hover:underline transition-all">
            Browse All Products <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <ProductGrid category={page.category || 'All'} />
      </div>

      {/* Footer CTA */}
      <div className="container mx-auto px-4 mt-24">
        <div className="bg-slate-950 dark:bg-slate-900 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
          <h3 className="text-3xl md:text-5xl font-black text-white mb-6 uppercase tracking-tighter">Ready to Upgrade?</h3>
          <p className="text-slate-400 max-w-lg mx-auto mb-10 text-sm md:text-lg">Don't miss out on these limited-time hardware deals. Authenticity and performance guaranteed.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/">
              <Button className="w-full sm:w-auto bg-primary text-white h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/20">
                Continue Shopping
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="ghost" className="w-full sm:w-auto h-16 px-10 rounded-2xl text-white hover:bg-white/10 font-black uppercase tracking-widest text-xs">
                Contact Support
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
