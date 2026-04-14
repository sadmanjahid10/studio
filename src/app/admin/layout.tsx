
import { Metadata, Viewport } from "next";
import AdminPwaManager from "@/components/AdminPwaManager";

export const metadata: Metadata = {
  title: "Admin Dashboard | Dhaka Windows",
  description: "Secure Administrative Terminal for Dhaka Windows Operations",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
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
  viewportFit: "cover",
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
