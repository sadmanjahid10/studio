
'use client';

import React, { Suspense } from 'react';
import { Cpu, ShieldCheck, Zap, Globe } from 'lucide-react';

export default function AboutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-black uppercase tracking-widest text-xs">Loading...</div>}>
      <div className="bg-background min-h-screen py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6">
              About <span className="text-primary">Dhaka Windows</span>
            </h1>
            <p className="text-muted-foreground text-lg font-medium leading-relaxed">
              Experience the future of tech with Bangladesh's premier destination for high-performance gadgets and precision hardware.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black uppercase italic">Our Mission</h3>
              <p className="text-muted-foreground leading-relaxed">
                To empower the tech community in Bangladesh by providing access to the world's most innovative and premium hardware solutions.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black uppercase italic">Quality Assured</h3>
              <p className="text-muted-foreground leading-relaxed">
                Every product in our inventory undergoes rigorous quality checks to ensure our customers receive nothing but the best.
              </p>
            </div>
          </div>

          <div className="prose dark:prose-invert max-w-none text-muted-foreground leading-loose">
            <p>
              Dhaka Windows started with a simple vision: to bring authentic, high-end tech accessories and gadgets to the doorstep of every enthusiast in Bangladesh. We understand the value of precision, which is why we curate our collection with extreme care.
            </p>
            <p>
              Located in the heart of Dhaka, we serve thousands of customers nationwide, maintaining a reputation for honesty, fast delivery, and premium support. Whether you are looking for the latest vape mods, exclusive tech accessories, or high-performance computer hardware, Dhaka Windows is your trusted partner.
            </p>
          </div>
        </div>
      </div>
    </Suspense>
  );
}
