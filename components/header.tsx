import Link from "next/link";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { SignOutButton } from "./sign-out-button";
import { getUser, isCurator } from "@/lib/session";

export async function Header() {
  const user = await getUser();
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-[1800px] flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Korekutā, bosh sahifa" className="text-fg">
          <Logo className="h-6 w-auto" />
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/gallery" className="hover:text-accent">Galereya</Link>
          {user && <Link href="/upload" className="hover:text-accent">Yuklash</Link>}
          {user && isCurator(user.role) && <Link href="/curate" className="hover:text-accent">Kuratsiya</Link>}
          {user?.role === "ADMIN" && <Link href="/admin" className="hover:text-accent">Admin</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-sm">
          <ThemeToggle />
          {user ? (
            <>
              <Link href="/my" className="hover:text-accent">Suratlarim</Link>
              <Link href={`/u/${user.username}`} className="text-muted hover:text-fg">@{user.username}</Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-accent">Kirish</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Qo&apos;shilish</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
