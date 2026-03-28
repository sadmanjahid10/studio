
import React, { Suspense } from 'react';
import ProductDetailsClient from '@/components/ProductDetailsClient';
import LoadingSpinner from '@/components/LoadingSpinner';

interface ProductPageProps {
  params: Promise<{ id: string }>;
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
