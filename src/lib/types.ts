export type ProductCategory = "Gadgets" | "Vape";

export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  category: ProductCategory;
};
