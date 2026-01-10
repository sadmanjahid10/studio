"use client";

import Image from "next/image";
import placeholderImages from "@/lib/placeholder-images.json";
import { Button } from "./ui/button";
import { useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { Banner as BannerType } from "@/lib/types";
import { doc } from "firebase/firestore";
import { Loader2 } from "lucide-react";

export default function Banner() {
  const firestore = useFirestore();

  const bannerDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, "config", "banner");
  }, [firestore]);

  const { data: banner, isLoading, error } = useDoc<BannerType>(bannerDocRef);

  const defaultBanner = {
    title: "Dhaka Window",
    subtitle: "Your one-stop shop for the latest gadgets and vape products.",
    buttonText: "Shop Now",
    imageUrl: placeholderImages.placeholderImages.find(p => p.id === "banner_image")?.imageUrl || "https://picsum.photos/seed/banner/1920/400"
  };

  const bannerData = banner || defaultBanner;

  if (isLoading) {
    return (
      <div className="relative w-full h-64 md:h-80 bg-muted flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
      </div>
    );
  }
  
  if (error) {
    console.error("Failed to load banner", error);
  }


  return (
    <div className="relative w-full h-64 md:h-80 bg-muted">
      <Image
        src={bannerData.imageUrl}
        alt={bannerData.title}
        fill
        className="object-cover"
        data-ai-hint="storefront banner"
        priority
      />
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
        <div className="text-center text-white p-4">
          <h1 className="text-4xl md:text-6xl font-bold font-headline">
            {bannerData.title}
          </h1>
          <p className="mt-2 text-lg md:text-xl max-w-2xl mx-auto">
            {bannerData.subtitle}
          </p>
          <Button className="mt-6" size="lg" variant="secondary">
            {bannerData.buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
}
