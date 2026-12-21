import { db } from "@/lib/db";
import Link from "next/link";
import { SidebarShell } from "./sidebar-shell";
import { NavLink } from "./nav-link";
import { LangSwitch } from "./lang-switch";
import { ThemeToggle } from "./theme-toggle";
import { SignOutButton } from "./sign-out-button";
import { Avatar } from "./avatar";
import { getUser, isCurator } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

const big = "block font-serif text-[2.4rem] leading-[1.15] tracking-[-0.015em]";
const small = "block text-[13px] leading-[1.3] hover:text-accent";

export async function Sidebar() {
  const [user, { t }] = await Promise.all([getUser(), getT()]);
  const unread = user ? await db.message.count({ where: { recipientId: user.id, readAt: null } }) : 0;
  return (
    <SidebarShell>
      <Link href="/search" className="mb-7 block w-[174px] border-b border-fg pb-1 text-[11px] uppercase tracking-[0.15em] text-muted hover:text-fg">
        {t("nav.search")}
      </Link>
      <nav className="flex flex-col">
        <NavLink href="/gallery" className={big}>{t("nav.gallery")}</NavLink>
        <NavLink href="/curation" className={`${big} italic`}>{t("nav.curation")}</NavLink>
        <NavLink href="/about" className={big}>{t("nav.about")}</NavLink>
      </nav>
      <div className="mt-3 flex flex-col items-start gap-3">
        <NavLink href="/members" className="text-[13px]">{t("nav.members")}</NavLink>
        <LangSwitch />
        <div className="flex flex-col gap-0.5">
          {user ? (
            <>
              <NavLink href="/upload" className={small}>{t("nav.upload")}</NavLink>
              <NavLink href="/activity" className={small}>{t("activity.title")}</NavLink>
              <NavLink href="/messages" className={small}>{t("msg.inbox")}{unread ? ` (${unread})` : ""}</NavLink>
              <NavLink href="/my" className={small}>{t("nav.myPhotos")}</NavLink>
              <NavLink href="/settings" className={small}>{t("nav.settings")}</NavLink>
              {isCurator(user.role) && <NavLink href="/curate" className={small}>{t("nav.queue")}</NavLink>}
              {user.role === "ADMIN" && <NavLink href="/admin" className={small}>{t("nav.admin")}</NavLink>}
              <Link href={`/u/${user.username}`} className={`${small} flex items-center gap-2 text-muted`}>
                <Avatar name={user.name} avatar={user.avatar} size={22} />@{user.username}
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className={small}>{t("nav.login")}</Link>
              <Link href="/register" className={small}>{t("nav.joinSite")}</Link>
            </>
          )}
        </div>
        <ThemeToggle />
      </div>
    </SidebarShell>
  );
}
