import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsData } from "@/lib/cms/store";
import { logoutAction } from "./actions";
import { AdminApp } from "./AdminApp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verwaltung",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  return <AdminApp initialData={await getCmsData()} logoutAction={logoutAction} />;
}
