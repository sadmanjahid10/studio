import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-background border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold text-primary">
              Dhaka Windows
            </Link>
          </div>
          <div className="flex items-baseline space-x-4">
            <Link href="/" className="px-3 py-2 rounded-md text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
              Home
            </Link>
            <Link href="/admin" className="px-3 py-2 rounded-md text-sm font-medium text-foreground/80 hover:text-primary transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
