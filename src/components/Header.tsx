import Link from "next/link";
import { AppWindow, Eye } from "lucide-react";
import { Button } from "./ui/button";

export default function Header() {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline text-primary">
          <AppWindow className="h-6 w-6" />
          Dhaka Inventory
        </Link>
        <div className="flex items-center gap-4">
            <Link href="/public" passHref>
                <Button variant="outline">
                    <Eye className="mr-2 h-4 w-4" />
                    Public View
                </Button>
            </Link>
        </div>
      </div>
    </header>
  );
}
