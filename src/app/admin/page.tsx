import { redirect } from "next/navigation";
import { Navigation } from "@/components/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export default async function AdminPage() {
  let user;
  try {
    user = await getSessionUser();
  } catch (error) {
    console.error("Admin dashboard access check failed.", error);
    redirect("/login");
  }
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");
  return <main className="min-h-screen"><Navigation /><AdminDashboard /></main>;
}
