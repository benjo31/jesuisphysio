"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArticleIcon,
  ChatsCircleIcon,
  FilesIcon,
  HouseIcon,
  PlusCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { isActivePath } from "@/lib/nav";

const TABS = [
  { href: "/", label: "Accueil", Icon: HouseIcon },
  { href: "/actualites", label: "Actus", Icon: ArticleIcon },
  { href: "/debats", label: "Débats", Icon: ChatsCircleIcon },
  { href: "/ressources", label: "Ressources", Icon: FilesIcon },
  { href: "/contribuer", label: "Contribuer", Icon: PlusCircleIcon },
];

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation rapide"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border)] bg-[color-mix(in_oklab,var(--background)_92%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-5">
        {TABS.map(({ href, label, Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                  active ? "text-[var(--accent)]" : "text-[var(--muted)]"
                }`}
              >
                <Icon size={21} weight={active ? "fill" : "regular"} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
