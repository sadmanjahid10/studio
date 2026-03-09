
'use client';

import React from 'react';
import { ShoppingCart, Trash2, Plus, Minus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function CartDrawer() {
  // Dummy cart data for logic representation
  const cartItems = [
    { id: 1, name: 'GeekVape L200', price: 6500, quantity: 1, image: 'https://picsum.photos/seed/vape1/100/100' },
  ];

  const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative hover:bg-slate-900 rounded-full">
          <ShoppingCart className="w-5 h-5 text-white" />
          <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
            {cartItems.length}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent className="bg-slate-950 border-slate-800 w-full sm:max-w-md flex flex-col p-6">
        <SheetHeader className="pb-4">
          <SheetTitle className="text-white font-bold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" /> Shopping Bag
            </span>
          </SheetTitle>
        </SheetHeader>
        
        <Separator className="bg-slate-900" />

        <ScrollArea className="flex-1 mt-6">
          {cartItems.length > 0 ? (
            <div className="flex flex-col gap-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-4 p-3 rounded-xl border border-slate-900 bg-slate-900/40">
                  <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-slate-950 border border-slate-800">
                    <img src={item.image} alt={item.name} className="object-cover h-full w-full" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-white line-clamp-1">{item.name}</h4>
                      <p className="text-primary font-bold text-sm mt-0.5">৳ {item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
                        <button className="text-slate-500 hover:text-white transition-colors"><Minus className="w-3 h-3" /></button>
                        <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                        <button className="text-slate-500 hover:text-white transition-colors"><Plus className="w-3 h-3" /></button>
                      </div>
                      <button className="text-slate-700 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-700">
              <ShoppingCart className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-sm font-medium">Your bag is empty</p>
            </div>
          )}
        </ScrollArea>

        <SheetFooter className="mt-auto pt-6 border-t border-slate-900">
          <div className="w-full space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 text-sm font-medium uppercase tracking-tighter">Estimated Total</span>
              <span className="text-white font-bold text-xl tracking-tight">৳ {total.toLocaleString()}</span>
            </div>
            <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 rounded-xl text-sm uppercase tracking-tight">
              Checkout Now
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
