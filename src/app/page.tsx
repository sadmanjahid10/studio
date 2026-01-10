import AddProductForm from "@/components/AddProductForm";
import ProductList from "@/components/ProductList";
import Header from "@/components/Header";
import AddCategoryForm from "@/components/AddCategoryForm";
import { Separator } from "@/components/ui/separator";
import AddBannerForm from "@/components/AddBannerForm";
import Banner from "@/components/Banner";


export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 w-full max-w-screen-xl mx-auto grid md:grid-cols-12 gap-8 p-4 md:p-8">
        <aside className="md:col-span-4 lg:col-span-3">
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
        </aside>
        <section className="md:col-span-8 lg:col-span-9">
          <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
            Site Banner Preview
          </h2>
          <div className="mb-8">
            <Banner />
          </div>
          <Separator className="mb-8" />
          <h2 className="text-2xl font-bold mb-4 font-headline text-foreground">
            Inventory
          </h2>
          <ProductList />
        </section>
      </main>
    </div>
  );
}
