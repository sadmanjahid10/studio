
'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Trash2, Plus, Minus, X, ArrowRight, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/use-cart';
import Link from 'next/link';
import { useLanguage } from './LanguageContext';

export default function CartDrawer() {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const [mounted, setMounted] = useState(false);
  const { t } = useLanguage();

  // Use useEffect to handle hydration issues with localStorage-based state
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative hover:bg-muted rounded-full h-10 w-10">
          <ShoppingBag className="w-5 h-5 text-foreground" />
          {mounted && totalItems > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] font-black text-white shadow-lg shadow-primary/30">
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="bg-card border-l border-border w-full sm:max-w-md flex flex-col p-8">
        <SheetHeader className="pb-6">
          <SheetTitle className="text-foreground font-black text-2xl tracking-tighter uppercase flex items-center gap-3">
            {t('cart.title')}
          </SheetTitle>
        </SheetHeader>
        
        <Separator className="bg-border" />

        <ScrollArea className="flex-1 mt-8">
          {cart.length > 0 ? (
            <div className="flex flex-col gap-5">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-5 p-4 rounded-2xl border border-border bg-muted/50 hover:bg-muted/80 hover:shadow-sm transition-all">
                  <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-background border border-border shadow-sm">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="object-cover h-full w-full" />
                    ) : (
                      <div className="flex items-center justify-center h-full w-full">
                        <Package className="w-8 h-8 text-muted-foreground/20" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-foreground line-clamp-1 uppercase tracking-tight">{item.name}</h4>
                      <p className="text-primary font-black text-base mt-1">৳ {item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-4 bg-background border border-border rounded-xl px-3 py-1.5 shadow-sm">
                        <button onClick={() => updateQuantity(item.id, -1)} className="text-muted-foreground hover:text-primary transition-colors"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="text-xs font-black w-4 text-center text-foreground">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="text-muted-foreground hover:text-primary transition-colors"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} className="text-muted-foreground hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-500/10">
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-32">
              <div className="bg-muted p-6 rounded-full mb-6">
                <ShoppingBag className="w-12 h-12 opacity-20" />
              </div>
              <p className="text-sm font-bold uppercase tracking-widest">{t('cart.empty')}</p>
              <p className="text-xs mt-2 text-muted-foreground/60 font-medium">{t('cart.emptyDesc')}</p>
            </div>
          )}
        </ScrollArea>

        <SheetFooter className="mt-auto pt-8 border-t border-border">
          <div className="w-full space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] mb-1 block">{t('cart.total')}</span>
                <span className="text-foreground font-black text-3xl tracking-tighter">৳ {totalPrice.toLocaleString()}</span>
              </div>
              <Badge className="bg-muted text-muted-foreground border-border px-3 py-1 font-bold">{totalItems} {t('cart.items')}</Badge>
            </div>
            <SheetClose asChild>
              <Link href="/checkout" className="block w-full">
                <Button disabled={cart.length === 0} className="w-full bg-slate-900 dark:bg-primary text-white font-black h-16 rounded-[1.25rem] text-sm uppercase tracking-widest shadow-2xl transition-all flex items-center justify-center gap-3">
                  {t('cart.checkout')}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </SheetClose>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
