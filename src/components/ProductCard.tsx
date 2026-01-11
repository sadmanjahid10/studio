
"use client";

import Image from "next/image";
import type { Product } from "@/lib/types";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteProductAction } from "@/lib/actions";
import { Trash2, Edit } from "lucide-react";
import placeholderImages from "@/lib/placeholder-images.json"
import EditProductForm from "./EditProductForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function ProductCard({ product }: { product: Product }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const getPlaceholderImage = (category: string) => {
    if (category === "Gadgets") {
        return placeholderImages.placeholderImages.find(p => p.id === "gadget_placeholder")?.imageUrl
    }
    if (category === "Vape") {
        return placeholderImages.placeholderImages.find(p => p.id === "vape_placeholder")?.imageUrl
    }
    return "https://picsum.photos/seed/placeholder/600/400";
  }

  const defaultPlaceholder = getPlaceholderImage(product.category) || "https://picsum.photos/seed/default/600/400";
  const [imageSrc, setImageSrc] = useState(product.imageUrl || defaultPlaceholder);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="relative w-full aspect-[3/2] bg-muted">
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          onError={() => { setImageSrc(defaultPlaceholder) }}
        />
      </div>
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle className="font-headline text-xl mb-1">{product.name}</CardTitle>
            <Badge variant={product.category === 'Vape' ? 'secondary' : 'default'} className="whitespace-nowrap">
                {product.category}
            </Badge>
        </div>
        <CardDescription className="flex items-baseline gap-2">
            {product.oldPrice && (
                <span className="text-muted-foreground line-through text-base">
                    {formatPrice(product.oldPrice)}
                </span>
            )}
            <span className="text-primary font-bold text-lg">
                {formatPrice(product.newPrice)}
            </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {product.description}
        </p>
      </CardContent>
      <CardFooter className="bg-secondary/50 p-4 grid grid-cols-2 gap-2">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full bg-background">
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <EditProductForm product={product} onFinished={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
        <form action={deleteProductAction} className="w-full">
          <input type="hidden" name="id" value={product.id} />
          <Button variant="destructive" className="w-full" size="sm">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}


