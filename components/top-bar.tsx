import Link from "next/link";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

// Yuqori o'ng burchakdagi oddiy havolalar (rangsiz, faqat o'qilishi uchun neytral fon). Tor ekranda bular menyuda.
export async function TopBar() {
  const [user, { t }] = await Promise.all([getUser(), getT()]);
  const link = "hover:text-accent";
  return (
    <div className="fixed right-6 top-4 z-20 hidden items-center gap-6 rounded-lg bg-bg/85 px-4 py-2 text-[15px] backdrop-blur lg:flex">
      {user ? (
        <>
          <Link href="/upload" className={link}>{t("nav.upload")}</Link>
          <Link href={`/u/${user.username}`} className={link}>@{user.username}</Link>
        </>
      ) : (
        <>
          <Link href="/register" className={link}>{t("nav.signUp")}</Link>
          <Link href="/about" className={link}>{t("nav.about")}</Link>
          <Link href="/login" className={link}>{t("nav.login")}</Link>
        </>
      )}
    </div>
  );
}
