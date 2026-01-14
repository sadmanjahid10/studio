import ProductList from "@/components/ProductList";
import Banner from "@/components/Banner";
import PublicHeader from "@/components/PublicHeader";


export default function PublicPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PublicHeader />
      <main className="flex-1 w-full max-w-screen-xl mx-auto p-4 md:p-8">
        <div className="mb-8">
            <Banner />
        </div>
        <h2 className="text-3xl font-bold mb-6 font-headline text-foreground text-center">
            Our Products
        </h2>
        <ProductList />
      </main>
    </div>
  );
}
