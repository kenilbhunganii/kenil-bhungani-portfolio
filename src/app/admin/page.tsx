import { redirect } from "next/navigation";
import { currentUser } from "@/lib/http";
import { textKeys, defaultText } from "@/lib/defaults";
import { locales } from "@/lib/i18n";
import { Dashboard } from "@/components/Dashboard";
export const dynamic = "force-dynamic";
export default async function Admin() {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  return <Dashboard email={user.email} textKeys={textKeys} defaults={Object.fromEntries(locales.map(l => [l, defaultText(l)]))} />;
}
