import React from 'react';

const products = [
  { id: 1, name: 'Vape Kit Pro', price: '4500 BDT' },
  { id: 2, name: 'Advanced Mod', price: '6000 BDT' },
  { id: 3, name: 'Blueberry Blast E-Juice', price: '1200 BDT' },
  { id: 4, name: 'Smart Watch X', price: '8500 BDT' },
];

export default function HomePage() {
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-center mb-8">Our Products</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <div key={product.id} className="border rounded-lg p-4 shadow-lg bg-card text-card-foreground">
            <div className="bg-muted h-48 mb-4 rounded-md"></div>
            <h2 className="text-xl font-semibold mb-2">{product.name}</h2>
            <p className="text-primary font-bold">{product.price}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
