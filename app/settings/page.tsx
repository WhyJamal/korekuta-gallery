import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { ProfileForm } from "@/components/profile-form";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("settings.title") };
}

export default async function Settings() {
  const [{ t }, user] = await Promise.all([getT(), getUser()]);
  if (!user) redirect("/login");
  const p = await db.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { name: true, avatar: true, bio: true, location: true, camera: true, website: true, instagram: true, telegram: true },
  });
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="mb-10 font-serif text-4xl">{t("settings.title")}</h1>
      <ProfileForm initial={p} />
    </div>
  );
}
