
import Link from "next/link";
import { AppWindow, Eye, Shield } from "lucide-react";
import { Button } from "./ui/button";

interface HeaderProps {
    isAdminView: boolean;
    setIsAdminView: (isAdmin: boolean) => void;
}

export default function Header({ isAdminView, setIsAdminView }: HeaderProps) {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline text-primary">
          <AppWindow className="h-6 w-6" />
          Dhaka Inventory
        </Link>
        <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setIsAdminView(!isAdminView)}>
                {isAdminView ? (
                    <>
                        <Eye className="mr-2 h-4 w-4" />
                        Public View
                    </>
                ) : (
                    <>
                        <Shield className="mr-2 h-4 w-4" />
                        Admin View
                    </>
                )}
            </Button>
        </div>
      </div>
    </header>
  );
}
