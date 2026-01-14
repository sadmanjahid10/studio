
import ProductList from "@/components/ProductList";
import PublicHeader from "@/components/PublicHeader";
import { Separator } from "@/components/ui/separator";
import Banner from "@/components/Banner";


export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PublicHeader />
      <main className="flex-1 w-full max-w-screen-2xl mx-auto p-4 md:p-8">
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
      </main>
    </div>
  );
}
