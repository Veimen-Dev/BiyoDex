import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminManager } from "@/features/admin/admin-manager";
import { getAdminSession } from "@/lib/admin-auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const admin = await getAdminSession();
  if (!admin) redirect("/admin/login");
  return <div className="module-page"><div className="eyebrow"><span>MODULE 06</span><span className="eyebrow-line"/><span>RESTRICTED RESEARCH MANAGEMENT</span></div>
    <div className="module-heading"><div><h1>Admin</h1><p>Manage plant profiles and regional evidence records. Changes are audit logged.</p></div><span className="status-badge status-success"><i/>ADMIN SESSION ACTIVE</span></div>
    <AdminManager email={admin.email}/>
  </div>;
}
