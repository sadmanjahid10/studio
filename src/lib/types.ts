export type ProductCategory = "Gadgets" | "Vape" | "Electronics" | "Accessories";

export type Product = {
  id: string;
  name: string;
  oldPrice?: number;
  newPrice: number;
  description: string;
  imageUrl: string;
  category: string;
  createdAt: any;
  updatedAt?: any;
};

export type Category = {
  id: string;
  name: string;
  createdAt: any;
};

export type Banner = {
  title: string;
  subtitle: string;
  buttonText: string;
  imageUrl: string;
};
