
import React, { Suspense } from 'react';
import HeroBanner from '@/components/HeroBanner';
import BrandShowcase from '@/components/BrandShowcase';
import HomeInteractive from '@/components/HomeInteractive';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Skeleton } from '@/components/ui/skeleton';

interface HomePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function SectionSkeleton() {
  return (
    <div className="container mx-auto px-4 mt-12 md:mt-20 space-y-10">
      <div className="space-y-4">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-12 w-1/2 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square rounded-2xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const category = (params.category as string) || 'All';
  const subcategory = (params.subcategory as string) || 'All';
  const search = (params.search as string) || '';

  return (
    <div className="flex flex-col bg-background">
      <Suspense fallback={<div className="h-[450px] md:h-[650px] bg-muted/10 animate-pulse" />}>
        <HeroBanner />
      </Suspense>
      
      <Suspense fallback={<div className="h-32 bg-muted/5 animate-pulse" />}>
        <BrandShowcase />
      </Suspense>

      <div id="shop-section">
        <Suspense fallback={<SectionSkeleton />}>
          <div className="container mx-auto px-4 mt-12 md:mt-20">
            <HomeInteractive 
              initialCategory={category} 
              initialSubCategory={subcategory} 
              initialSearch={search} 
            />
          </div>
        </Suspense>
      </div>

      {/* Newsletter Section - Server Side Static */}
      <div className="bg-card border-t border-border py-16 md:py-24 mt-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-slate-950 dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-20 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative z-10 text-center flex flex-col items-center">
              <h3 className="text-2xl md:text-5xl font-black text-white mb-4 uppercase tracking-tighter">Stay Ahead of the Curve</h3>
              <p className="text-slate-400 mb-8 md:mb-10 text-sm md:text-lg max-w-lg mx-auto">Join our inner circle for exclusive early-access drops and elite tech updates.</p>
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <input 
                  className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-6 text-sm text-white placeholder:text-slate-500 h-14 outline-none focus:border-primary transition-all" 
                  placeholder="Enter your email address" 
                />
                <button className="bg-primary text-white px-8 rounded-2xl font-black text-sm hover:scale-105 active:scale-95 transition-all h-14 shadow-xl shadow-primary/20">
                  SUBSCRIBE
                </button>
              </div>
              <p className="mt-6 text-[10px] text-slate-500 font-bold uppercase tracking-widest">No Spam. Just Pure Performance.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
