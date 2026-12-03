/**
 * Visuels editoriaux du site. Regroupes ici pour pouvoir les remplacer par les
 * photos de la campagne sans toucher aux pages.
 */
export const IMAGES = {
  hero: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b",
  cabinet: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d",
  mains: "https://images.unsplash.com/photo-1519824145371-296894a0daa9",
  mobilisation: "https://images.unsplash.com/photo-1584515933487-779824d29309",
} as const;

export function unsplash(url: string, w = 1600, q = 70): string {
  return `${url}?auto=format&fit=crop&w=${w}&q=${q}`;
}

export function placeholder(seed: string, w = 1200, h = 800): string {
  return `https://picsum.photos/seed/jip-${seed}/${w}/${h}`;
}

/**
 * Vignette d'une ressource video a partir de son URL YouTube ou Vimeo.
 * Renvoie null si la plateforme n'est pas reconnue (on retombe alors sur
 * l'apercu generique de la carte).
 */
export function videoThumbnail(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
    }
    if (host.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") ?? u.pathname.split("/").pop();
      return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
    }
    if (host.endsWith("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? `https://vumbnail.com/${id}.jpg` : null;
    }
    return null;
  } catch {
    return null;
  }
}

/** Hotes declares dans next.config.ts et donc optimisables par next/image. */
const OPTIMIZED_HOSTS = [
  ".supabase.co",
  "images.unsplash.com",
  "picsum.photos",
  "i.ytimg.com",
  "vumbnail.com",
];

/**
 * Les contributeurs peuvent coller l'URL d'une image hebergee n'importe ou.
 * On ne peut pas declarer tous les domaines : hors liste, on sert l'image
 * telle quelle plutot que de faire planter le rendu.
 */
export function isOptimizable(src: string): boolean {
  try {
    const { hostname } = new URL(src);
    return OPTIMIZED_HOSTS.some(
      (h) => hostname === h || hostname.endsWith(h),
    );
  } catch {
    return src.startsWith("/");
  }
}
