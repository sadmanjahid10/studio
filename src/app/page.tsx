
"use client";

import { useState } from "react";
import AddProductForm from "@/components/AddProductForm";
import ProductList from "@/components/ProductList";
import Header from "@/components/Header";
import AddCategoryForm from "@/components/AddCategoryForm";
import { Separator } from "@/components/ui/separator";
import AddBannerForm from "@/components/AddBannerForm";
import Banner from "@/components/Banner";

export default function Home() {
  const [isAdminView, setIsAdminView] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header isAdminView={isAdminView} setIsAdminView={setIsAdminView} />
      <main className="flex-1 w-full max-w-screen-2xl mx-auto p-4 md:p-8">
        {isAdminView ? (
          // Admin View: Two-Column Split
          <div className="flex flex-col md:flex-row gap-8">
            {/* Left Column (Editor Panel) */}
            <div className="w-full md:w-1/3 lg:w-1/4 md:border-r md:pr-6 space-y-8">
              <div className="sticky top-8 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
                    Update Banner
                  </h2>
                  <AddBannerForm />
                </div>
                <Separator />
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
                    Add New Product
                  </h2>
                  <AddProductForm />
                </div>
                <Separator />
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
                    Add New Category
                  </h2>
                  <AddCategoryForm />
                </div>
              </div>
            </div>

            {/* Right Column (Live Preview) */}
            <div className="w-full md:w-2/3 lg:w-3/4">
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
                    Site Banner Preview
                  </h2>
                  <div className="mb-8">
                    <Banner />
                  </div>
                </div>
                <Separator className="mb-8" />
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
                    Inventory
                  </h2>
                  <ProductList />
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Customer View: Clean E-commerce Layout
          <div className="space-y-8">
            <div>
              <div className="mb-8">
                <Banner />
              </div>
            </div>
            <Separator className="mb-8" />
            <div>
              <h2 className="text-3xl font-bold text-center mb-8 font-headline text-foreground">
                Our Products
              </h2>
              <ProductList />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
