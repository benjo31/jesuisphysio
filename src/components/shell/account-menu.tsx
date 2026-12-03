"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dropdown } from "@heroui/react";
import {
  GearIcon,
  ShieldCheckIcon,
  SignOutIcon,
  UserCircleIcon,
  UserIcon,
} from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/client";
import { ROLE_LABEL } from "@/lib/constants";
import type { Profile } from "@/lib/types";

type Props = {
  profile: Profile | null;
  isStaff: boolean;
  signedIn: boolean;
  /** Contributions en attente de relecture, pour le staff uniquement. */
  pending?: number;
};

function initials(profile: Profile | null): string {
  if (!profile) return "?";
  const base =
    profile.pseudonym ??
    [profile.first_name, profile.last_name].filter(Boolean).join(" ");
  if (!base) return "?";
  return base
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function AccountMenu({
  profile,
  isStaff,
  signedIn,
  pending = 0,
}: Props) {
  const router = useRouter();

  if (!signedIn) {
    return (
      <Link
        href="/compte/connexion"
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] px-3 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface-secondary)] active:scale-[0.97]"
      >
        <UserIcon size={16} weight="bold" />
        <span className="hidden sm:inline">Se connecter</span>
      </Link>
    );
  }

  const name =
    profile?.pseudonym ??
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ??
    "Mon compte";

  async function signOut() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <Dropdown>
      <Dropdown.Trigger
        aria-label={
          pending > 0
            ? `Mon compte, ${pending} contribution(s) à relire`
            : "Mon compte"
        }
        className="relative grid size-9 shrink-0 place-items-center rounded-full bg-[var(--foreground)] text-xs font-bold text-[var(--background)] outline-none transition-transform data-[pressed=true]:scale-95"
      >
        {initials(profile)}
        {pending > 0 ? (
          <span
            aria-hidden="true"
            className="data absolute -top-1 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-[var(--background)] bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--accent-foreground)]"
          >
            {pending > 99 ? "99+" : pending}
          </span>
        ) : null}
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu className="min-w-56">
          <Dropdown.Section>
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="kicker mt-0.5">
                {ROLE_LABEL[profile?.role ?? "member"]}
              </p>
            </div>
          </Dropdown.Section>
          <Dropdown.Item href="/compte/profil" textValue="Mon profil">
            <UserCircleIcon size={18} />
            Mon profil
          </Dropdown.Item>
          <Dropdown.Item href="/compte/contributions" textValue="Mes contributions">
            <GearIcon size={18} />
            Mes contributions
          </Dropdown.Item>
          {isStaff ? (
            <Dropdown.Item href="/gestion" textValue="Gestion">
              <ShieldCheckIcon size={18} />
              Gestion
              {pending > 0 ? (
                <span className="data ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-[var(--accent)] px-1.5 text-[11px] font-bold text-[var(--accent-foreground)]">
                  {pending}
                </span>
              ) : null}
            </Dropdown.Item>
          ) : null}
          <Dropdown.Item onAction={signOut} textValue="Se déconnecter">
            <SignOutIcon size={18} />
            Se déconnecter
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
