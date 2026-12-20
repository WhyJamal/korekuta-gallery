import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { getVotesNeeded } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import { ActionButton } from "@/components/action-button";
import { RoleSelect, SettingsForm } from "@/components/admin-controls";
import { StatusLabel } from "@/components/status-label";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t("admin.title") };
}

const TABS = ["queue", "photos", "users", "settings"];

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const [{ t }, user] = await Promise.all([getT(), getUser()]);
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/gallery");
  const { tab: requested } = await searchParams;
  const tab = requested && TABS.includes(requested) ? requested : "queue";

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <h1 className="mb-6 font-serif text-4xl">{t("admin.title")}</h1>
      <nav className="mb-8 flex gap-6 border-b border-line text-sm">
        {TABS.map((id) => (
          <Link key={id} href={`/admin?tab=${id}`} className={`-mb-px border-b-2 pb-3 ${tab === id ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg"}`}>
            {t(`admin.tab.${id}`)}
          </Link>
        ))}
      </nav>
      {tab === "queue" && <Queue />}
      {tab === "photos" && <AllPhotos />}
      {tab === "users" && <Users currentId={user.id} />}
      {tab === "settings" && <SettingsForm votesNeeded={await getVotesNeeded()} />}
    </div>
  );
}

async function Queue() {
  const [{ t }, photos, needed] = await Promise.all([
    getT(),
    db.photo.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { name: true } }, votes: { select: { value: true } } },
    }),
    getVotesNeeded(),
  ]);
  if (!photos.length) return <p className="py-12 text-center text-muted">{t("admin.queueEmpty")}</p>;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {photos.map((p) => {
        const yes = p.votes.filter((v) => v.value === 1).length;
        const no = p.votes.length - yes;
        return (
          <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
            <Link href={`/photo/${p.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${p.id}-t.webp`} alt={p.title} className="h-20 w-28 bg-soft object-cover" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{p.title}</p>
              <p className="text-sm text-muted">{p.user.name} · {t(`cat.${p.category}`)}</p>
            </div>
            <span className="text-sm text-muted">{t("admin.votesLine", { yes, no, needed })}</span>
            <div className="flex gap-2">
              <ActionButton url={`/api/admin/photos/${p.id}`} method="PATCH" body={{ status: "PUBLISHED" }}>{t("admin.publish")}</ActionButton>
              <ActionButton url={`/api/admin/photos/${p.id}`} method="PATCH" body={{ status: "REJECTED" }}>{t("admin.reject")}</ActionButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

async function AllPhotos() {
  const [{ t }, photos] = await Promise.all([
    getT(),
    db.photo.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { user: { select: { name: true } } },
    }),
  ]);
  if (!photos.length) return <p className="py-12 text-center text-muted">{t("admin.noPhotos")}</p>;
  return (
    <ul className="divide-y divide-line border-y border-line">
      {photos.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center gap-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/media/${p.id}-t.webp`} alt="" className="h-14 w-20 bg-soft object-cover" />
          <div className="min-w-0 flex-1">
            <Link href={`/photo/${p.id}`} className="font-medium hover:text-accent">{p.title}</Link>
            <p className="text-sm text-muted">{p.user.name} · {t(`cat.${p.category}`)}</p>
          </div>
          <StatusLabel status={p.status} />
          <div className="flex gap-2">
            {p.status !== "PUBLISHED" && <ActionButton url={`/api/admin/photos/${p.id}`} method="PATCH" body={{ status: "PUBLISHED" }}>{t("admin.publish")}</ActionButton>}
            {p.status === "PUBLISHED" && <ActionButton url={`/api/admin/photos/${p.id}`} method="PATCH" body={{ status: "REJECTED" }}>{t("admin.unpublish")}</ActionButton>}
            <ActionButton url={`/api/photos/${p.id}`} method="DELETE" confirmText={t("admin.deleteConfirm")}>{t("admin.delete")}</ActionButton>
          </div>
        </li>
      ))}
    </ul>
  );
}

async function Users({ currentId }: { currentId: string }) {
  const [{ t }, users] = await Promise.all([
    getT(),
    db.user.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { photos: true } } },
    }),
  ]);
  return (
    <ul className="divide-y divide-line border-y border-line">
      {users.map((u) => (
        <li key={u.id} className="flex flex-wrap items-center gap-4 py-3">
          <div className="min-w-0 flex-1">
            <Link href={`/u/${u.username}`} className="font-medium hover:text-accent">{u.name}</Link>
            <p className="text-sm text-muted">{t("admin.userLine", { username: u.username, email: u.email, n: u._count.photos })}</p>
          </div>
          <span className="sr-only">{t(`role.${u.role}`)}</span>
          <RoleSelect userId={u.id} role={u.role} disabled={u.id === currentId} />
        </li>
      ))}
    </ul>
  );
}
