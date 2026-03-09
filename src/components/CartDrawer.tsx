
'use client';

import React from 'react';
import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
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
  // Dummy cart data
  const cartItems = [
    { id: 1, name: 'GeekVape L200', price: 6500, quantity: 1, image: 'https://picsum.photos/seed/vape1/100/100' },
    { id: 2, name: 'Caliburn G3', price: 3200, quantity: 2, image: 'https://picsum.photos/seed/vape2/100/100' },
  ];

  const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <ShoppingCart className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
            {cartItems.length}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent className="bg-slate-950 border-slate-800 w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="text-primary neon-text flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" /> Your Cart
          </SheetTitle>
        </SheetHeader>
        
        <Separator className="my-4 bg-slate-800" />

        <ScrollArea className="flex-1 -mx-2 px-2">
          {cartItems.length > 0 ? (
            <div className="flex flex-col gap-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-4 bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="relative h-16 w-16 rounded-md overflow-hidden bg-slate-800 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="object-cover h-full w-full" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-white line-clamp-1">{item.name}</h4>
                      <p className="text-primary font-black text-sm">৳ {item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full bg-slate-800">
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="text-xs font-bold">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full bg-slate-800">
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-500 hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-slate-500">
              <ShoppingCart className="w-12 h-12 mb-2 opacity-20" />
              <p>Your cart is empty</p>
            </div>
          )}
        </ScrollArea>

        <SheetFooter className="mt-auto pt-6 border-t border-slate-800">
          <div className="w-full space-y-4">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total</span>
              <span className="text-primary neon-text text-2xl">৳ {total.toLocaleString()}</span>
            </div>
            <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 text-lg neon-border">
              Proceed to Checkout
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
