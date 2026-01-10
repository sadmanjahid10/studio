"use client";

import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";
import { PackageOpen, Loader2 } from "lucide-react";
import { collection, query, orderBy } from "firebase/firestore";

export default function ProductList() {
  const firestore = useFirestore();

  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "products"), orderBy("createdAt", "desc"));
  }, [firestore]);

  const { data: products, isLoading, error } = useCollection<Product>(productsQuery);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    // This could be a more user-friendly error message
    return (
      <div className="flex flex-col items-center justify-center h-full border-2 border-dashed rounded-lg p-12 text-center bg-card border-destructive">
        <PackageOpen className="h-12 w-12 text-destructive" />
        <h3 className="mt-4 text-lg font-medium text-destructive">
          Error loading products
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Could not fetch inventory at this time. Please try again later.
        </p>
      </div>
    );
  }

  if (products && products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full border-2 border-dashed rounded-lg p-12 text-center bg-card">
        <PackageOpen className="h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-medium text-muted-foreground">No products yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a product using the form to see it here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
      {products?.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
