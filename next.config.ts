import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // L'ancienne page « À propos » est remplacee par la page JSP.
  async redirects() {
    return [{ source: "/a-propos", destination: "/jsp", permanent: true }];
  },
  turbopack: {
    root: __dirname,
  },
  experimental: {
    serverActions: {
      // couvertures d'articles et PDF de ressources
      bodySizeLimit: "12mb",
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "vumbnail.com" },
    ],
  },
};

export default nextConfig;
