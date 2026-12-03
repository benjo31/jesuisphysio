"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@phosphor-icons/react/dist/ssr";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setReady(true);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    const el = document.documentElement;
    el.classList.toggle("dark", next);
    el.dataset.theme = next ? "dark" : "light";
    el.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem("jip-theme", next ? "dark" : "light");
    } catch {
      // navigation privee : on garde le choix pour la session seulement
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      className={`grid size-9 place-items-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:text-[var(--foreground)] active:scale-[0.96] ${className}`}
    >
      {ready && dark ? (
        <SunIcon size={17} weight="bold" />
      ) : (
        <MoonIcon size={17} weight="bold" />
      )}
    </button>
  );
}
