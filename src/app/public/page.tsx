import Banner from "@/components/Banner";
import ProductList from "@/components/ProductList";
import PublicHeader from "@/components/PublicHeader";
import { Separator } from "@/components/ui/separator";

export default function PublicPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PublicHeader />
      <main className="flex-1 w-full max-w-screen-xl mx-auto p-4 md:p-8">
        <section>
          <h2 className="text-2xl font-bold mb-4 font-headline text-foreground sr-only">
            Site Banner
          </h2>
          <div className="mb-8">
            <Banner />
          </div>
          <Separator className="mb-8" />
          <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
            Our Products
          </h2>
          <ProductList />
        </section>
      </main>
    </div>
  );
}
