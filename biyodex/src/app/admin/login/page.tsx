import type { Metadata } from "next";
import { AdminLogin } from "@/features/admin/admin-login";

export const metadata: Metadata = { title: "Admin Sign In", robots: { index: false, follow: false } };

export default function Page() {
  return <main className="admin-login-page"><div className="eyebrow"><span>RESTRICTED WORKSPACE</span><span className="eyebrow-line"/><span>ADMIN ACCESS</span></div><div className="module-heading"><div><h1>Administrator sign in</h1><p>Use the administrator credentials provided by your instructor or project owner.</p></div></div><AdminLogin /></main>;
}
