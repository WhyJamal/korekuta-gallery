import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getUser, type CurrentUser } from "./session";
import { getT, hasKey } from "./i18n/server";
import type { Vars } from "./i18n/core";

// `message` — lug'atdagi kalit (masalan "err.photoNotFound"). Foydalanuvchining tiliga fail() tarjima qiladi.
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public vars?: Vars,
  ) {
    super(message);
  }
}

export async function fail(e: unknown) {
  const { t } = await getT();
  if (e instanceof HttpError) return NextResponse.json({ error: t(e.message, e.vars) }, { status: e.status });
  if (e instanceof ZodError) {
    const m = e.issues[0]?.message;
    return NextResponse.json({ error: t(m && hasKey(m) ? m : "err.invalid") }, { status: 400 });
  }
  console.error(e);
  return NextResponse.json({ error: t("err.server") }, { status: 500 });
}

type Role = "MEMBER" | "CURATOR" | "ADMIN";

export async function requireUser(...roles: Role[]): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) throw new HttpError(401, "err.mustLogin");
  if (roles.length && !roles.includes(user.role as Role)) throw new HttpError(403, "err.forbidden");
  return user;
}
