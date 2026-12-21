import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function Messages() {
  const [{ t, locale }, user] = await Promise.all([getT(), getUser()]);
  if (!user) redirect("/login");
  const list = await db.message.findMany({ where: { recipientId: user.id }, orderBy: { createdAt: "desc" }, take: 100, include: { sender: { select: { name: true, username: true } } } });
  await db.message.updateMany({ where: { id: { in: list.filter((m) => !m.readAt).map((m) => m.id) } }, data: { readAt: new Date() } });
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-serif text-5xl italic">{t("msg.inbox")}</h1>
      {!list.length && <p className="mt-10 text-muted">{t("msg.empty")}</p>}
      <ul className="mt-8 divide-y divide-line">
        {list.map((m) => (
          <li key={m.id} className="py-6">
            <p className="text-sm text-muted">
              <Link href={`/u/${m.sender.username}`} className="font-semibold text-fg hover:text-accent">{m.sender.name}</Link> {m.createdAt.toLocaleDateString(locale)}
            </p>
            <h2 className={`mt-1 text-lg ${m.readAt ? "" : "font-semibold"}`}>{m.subject}</h2>
            <p className="mt-2 whitespace-pre-line break-words">{m.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
