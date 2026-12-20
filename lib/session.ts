import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { db } from "./db";

// Rolni har safar bazadan oladi, shuning uchun admin rolni o'zgartirsa darhol kuchga kiradi.
// cache(): bir so'rov ichida Sidebar, TopBar va sahifa getUser() ni chaqirsa ham bazaga bitta marta boriladi.
export const getUser = cache(async () => {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  return db.user.findUnique({
    where: { id },
    select: { id: true, name: true, username: true, email: true, role: true, avatar: true },
  });
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

export const isCurator = (role: string) => role === "CURATOR" || role === "ADMIN";
