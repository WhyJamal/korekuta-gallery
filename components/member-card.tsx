import Link from "next/link";
import { Flag } from "./flag";
import { Avatar } from "./avatar";

// 1x.com dagi kabi: 1, 2, 3-o'rin uchun oltin, havorang va bronza halqa; qolganlariga halqa yo'q.
const RING = ["#d4a62a", "#a9cfdc", "#b4743a"];

export function MemberCard({ rank, name, username, avatar, country, note }: { rank: number; name: string; username: string; avatar: string | null; country: string; note?: string }) {
  const color = RING[rank - 1];
  return (
    <li className="min-w-0 text-center">
      <Link href={`/u/${username}`} className="group block">
        <span
          className="mx-auto grid size-[9.5rem] place-items-center rounded-full sm:size-[11.5rem] lg:size-[12.5rem]"
          style={color ? { boxShadow: `0 0 0 5px ${color}`, padding: 5 } : undefined}
        >
          <Avatar name={name} avatar={avatar} size={190} className="size-full! transition-opacity group-hover:opacity-90" />
        </span>
        <span className="mt-4 block truncate font-serif text-[1.7rem] leading-tight">{name}</span>
        <Flag code={country} className="mt-1 text-lg" />
        {rank > 0 && (
          <span className="block font-serif text-5xl leading-none" style={{ color: color ?? "var(--muted)" }}>
            #{rank}
          </span>
        )}
        {note && <span className="mt-1 block text-xs uppercase tracking-wide text-muted">{note}</span>}
      </Link>
    </li>
  );
}
