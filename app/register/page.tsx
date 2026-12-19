import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth-forms";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("nav.join") };
}

export default async function RegisterPage() {
  if (await getUser()) redirect("/");
  return <RegisterForm />;
}
