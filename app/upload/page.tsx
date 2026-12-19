import { redirect } from "next/navigation";
import { UploadForm } from "@/components/upload-form";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("upload.title") };
}

export default async function UploadPage() {
  const [{ t }, user] = await Promise.all([getT(), getUser()]);
  if (!user) redirect("/login");
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <h1 className="mb-8 font-serif text-4xl">{t("upload.title")}</h1>
      <UploadForm />
    </div>
  );
}
