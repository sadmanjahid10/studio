
import React, { Suspense } from 'react';
import ProductDetailsClient from '@/components/ProductDetailsClient';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Metadata, ResolvingMetadata } from 'next';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

// Fetch product data for SEO on the server side
async function getProduct(id: string) {
  try {
    const PROJECT_ID = "studio-2032972937-67d30";
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/products/${id}`,
      { next: { revalidate: 3600 } } // Cache for 1 hour
    );
    if (!response.ok) return null;
    const data = await response.json();
    
    // Map Firestore REST response to a cleaner object
    return {
      name: data.fields?.name?.stringValue,
      description: data.fields?.description?.stringValue,
      price: data.fields?.price?.integerValue || data.fields?.price?.doubleValue,
      imageUrl: data.fields?.imageUrls?.arrayValue?.values?.[0]?.stringValue,
      category: data.fields?.category?.stringValue,
    };
  } catch (error) {
    return null;
  }
}

export async function generateMetadata(
  { params }: ProductPageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const id = (await params).id;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: 'Product Not Found | Dhaka Windows',
    };
  }

  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: `${product.name} - Dhaka Windows`,
    description: product.description?.substring(0, 160) || `Buy ${product.name} at the best price in Bangladesh from Dhaka Windows.`,
    openGraph: {
      title: product.name,
      description: product.description?.substring(0, 160),
      images: product.imageUrl ? [product.imageUrl, ...previousImages] : previousImages,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description?.substring(0, 160),
      images: product.imageUrl ? [product.imageUrl] : [],
    },
    keywords: [product.name, product.category || '', 'Dhaka Windows', 'Vape Bangladesh', 'Tech Gadgets Dhaka'],
  };
}

export default async function ProductDetailsPage({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  return (
    <div className="bg-white dark:bg-background min-h-screen pb-20">
      <Suspense fallback={<LoadingSpinner />}>
        <ProductDetailsClient id={id} />
      </Suspense>
    </div>
  );
}
