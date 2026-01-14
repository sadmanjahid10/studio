'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import HeroBanner from '@/components/HeroBanner';
import ProductGrid from '@/components/ProductGrid';
import AdminDashboard from '@/components/AdminDashboard';
import AgeVerificationModal from '@/components/AgeVerificationModal';

export default function Home() {
  const [isAdminView, setIsAdminView] = useState(false);
  const [isAgeVerified, setIsAgeVerified] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      {!isAgeVerified && <AgeVerificationModal onVerify={() => setIsAgeVerified(true)} />}
      {isAgeVerified && (
        <>
          <Header isAdminView={isAdminView} setIsAdminView={setIsAdminView} />
          <main className="flex-grow">
            {isAdminView ? (
              <AdminDashboard />
            ) : (
              <>
                <HeroBanner />
                <ProductGrid />
              </>
            )}
          </main>
        </>
      )}
    </div>
  );
}
