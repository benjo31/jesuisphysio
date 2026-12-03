import { getArticle } from "@/lib/data/articles";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "#jesuisphysio";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);

  return renderOgImage({
    kicker: "Actualité",
    title: article?.title ?? "#jesuisphysio",
  });
}
