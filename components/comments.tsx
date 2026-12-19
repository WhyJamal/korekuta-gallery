import Link from "next/link";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n/server";
import { ActionButton } from "./action-button";
import { CommentForm } from "./comment-form";

export async function Comments({ photoId, viewer }: { photoId: string; viewer: { id: string; role: string } | null }) {
  const [{ t }, comments] = await Promise.all([
    getT(),
    db.comment.findMany({
      where: { photoId },
      orderBy: { createdAt: "asc" },
      take: 200,
      include: { user: { select: { name: true, username: true, role: true } } },
    }),
  ]);
  return (
    <section aria-label={t("comments.title")} className="mx-auto w-full max-w-2xl px-[7vw] sm:px-6">
      {comments.length === 0 ? (
        <p>{t("comments.none")}</p>
      ) : (
        <ul className="space-y-5">
          {comments.map((c) => (
            <li key={c.id} className="text-[15px]">
              <p className="text-sm">
                <Link href={`/u/${c.user.username}`} className="text-base font-semibold hover:text-accent">{c.user.name}</Link>
                {c.user.role !== "MEMBER" && <span className="ml-2 rounded-md border border-line px-2 py-0.5 text-[11px] uppercase tracking-wide text-muted">{t(`role.${c.user.role}`)}</span>}
                <span className="ml-2 text-muted">{c.createdAt.toISOString().slice(0, 10)}</span>
                {viewer && (viewer.id === c.userId || viewer.role === "ADMIN") && (
                  <span className="ml-3">
                    <ActionButton url={`/api/comments/${c.id}`} method="DELETE">{t("comments.delete")}</ActionButton>
                  </span>
                )}
              </p>
              <p className="mt-1 whitespace-pre-line">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
      {viewer ? <CommentForm photoId={photoId} /> : <p className="mt-6 text-sm text-muted"><Link href="/login" className="underline">{t("comments.login")}</Link></p>}
    </section>
  );
}
