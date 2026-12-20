import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth-forms";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("login.title") };
}

export default async function LoginPage() {
  if (await getUser()) redirect("/gallery");
  return <LoginForm />;
}
