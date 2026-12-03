"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/** Incremente le compteur de lectures une fois par montage de page. */
export function ArticleViewPing({ slug }: { slug: string }) {
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      void supabase.rpc("increment_article_views", { p_slug: slug });
    }, 4000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slug]);

  return null;
}
