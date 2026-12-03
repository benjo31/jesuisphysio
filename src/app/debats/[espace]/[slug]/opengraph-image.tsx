import { getSpace, type DebateSpace } from "@/lib/constants";
import { getDebate } from "@/lib/data/debates";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "#jesuisphysio";

export default async function Image({
  params,
}: {
  params: Promise<{ espace: string; slug: string }>;
}) {
  const { espace, slug } = await params;
  const space = getSpace(espace);
  const debate = space ? await getDebate(espace as DebateSpace, slug) : null;

  return renderOgImage({
    kicker: space?.label ?? "Débat",
    title: debate?.question ?? "Rejoignez le débat",
  });
}
