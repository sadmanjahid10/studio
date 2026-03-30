
import { Metadata, Viewport } from "next";
import AdminPwaManager from "@/components/AdminPwaManager";

export const metadata: Metadata = {
  title: "Admin Dashboard | Dhaka Windows",
  // Fallback static manifest for initial load, will be overridden by AdminPwaManager
  manifest: "/admin-manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "DW Admin",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-pwa-wrapper overflow-x-hidden">
      <AdminPwaManager />
      {children}
    </div>
  );
}
