'use client';

import { ShoppingCart, Search, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { useState } from 'react';

const categories = ['Vapes', 'Mods', 'E-Juice', 'Gadgets'];

interface HeaderProps {
  isAdminView: boolean;
  setIsAdminView: (isAdminView: boolean) => void;
}

export default function Header({ isAdminView, setIsAdminView }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-background/80 sticky top-0 z-50 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-primary">Dhaka Windows</h1>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            {categories.map((category) => (
              <a key={category} href="#" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
                {category}
              </a>
            ))}
          </nav>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="hidden md:inline-flex">
              <Search className="h-5 w-5" />
            </Button>
            <div className="relative">
              <Button variant="ghost" size="icon">
                <ShoppingCart className="h-5 w-5" />
              </Button>
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                0
              </span>
            </div>
            <Button onClick={() => setIsAdminView(!isAdminView)}>
              {isAdminView ? 'Public View' : 'Admin View'}
            </Button>
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="flex flex-col space-y-4 p-4">
                  <h2 className="text-xl font-bold text-primary">Dhaka Windows</h2>
                  {categories.map((category) => (
                    <a key={category} href="#" className="text-lg font-medium hover:text-primary transition-colors">
                      {category}
                    </a>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
