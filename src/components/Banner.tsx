import Image from "next/image";
import placeholderImages from "@/lib/placeholder-images.json";
import { Button } from "./ui/button";

export default function Banner() {
  const bannerImage = placeholderImages.placeholderImages.find(
    (p) => p.id === "banner_image"
  );

  return (
    <div className="relative w-full h-64 md:h-80 bg-muted">
      {bannerImage && (
        <Image
          src={bannerImage.imageUrl}
          alt="Banner Image"
          fill
          className="object-cover"
          data-ai-hint={bannerImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
        <div className="text-center text-white p-4">
          <h1 className="text-4xl md:text-6xl font-bold font-headline">
            Dhaka Window
          </h1>
          <p className="mt-2 text-lg md:text-xl max-w-2xl mx-auto">
            Your one-stop shop for the latest gadgets and vape products.
          </p>
          <Button className="mt-6" size="lg" variant="secondary">
            Shop Now
          </Button>
        </div>
      </div>
    </div>
  );
}
