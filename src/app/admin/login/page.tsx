import { redirect } from "next/navigation";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { getSession } from "@/lib/auth";

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session?.role === "ADMIN") redirect("/admin");
  return <AdminLogin showDemoHint={process.env.NODE_ENV !== "production" && process.env.PREVIEW_MODE !== "1"} />;
}
