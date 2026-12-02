import AdminApp from "@/components/admin/AdminApp";
import "./admin.css";

export const metadata = {
  title: "لوحة التحكم",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
