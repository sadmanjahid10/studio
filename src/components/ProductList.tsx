import { getProducts } from "@/lib/firebase";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";
import { PackageOpen } from "lucide-react";

export default async function ProductList() {
  let products: Product[] = [];
  try {
    products = await getProducts();
  } catch (error) {
    console.error(error);
    // Render an error state or return null
  }


  if (products.length === 0) {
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
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
