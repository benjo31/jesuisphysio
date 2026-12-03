import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { ArticleForm } from "@/components/form/article-form";
import { Container } from "@/components/ui/container";
import { requireSession } from "@/lib/auth";
import { getArticleById } from "@/lib/data/articles";
import { listTopics } from "@/lib/data/resources";

export const metadata: Metadata = {
  title: "Modifier une actualité",
  robots: { index: false },
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditArticlePage({ params }: Props) {
  const { id } = await params;
  const session = await requireSession("/compte/contributions");
  const article = await getArticleById(id);

  if (!article || article.author_id !== session.userId) notFound();

  const topics = await listTopics();

  return (
    <Container size="narrow" className="py-8 sm:py-12">
      <Link
        href="/compte/contributions"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
      >
        <ArrowLeftIcon size={15} weight="bold" />
        Mes contributions
      </Link>

      <h1 className="display mt-6 text-3xl sm:text-4xl">
        Modifier votre actualité
      </h1>
      <p className="mt-4 text-[17px] leading-relaxed text-[var(--muted)]">
        Corrigez ou complétez votre texte. Une fois enregistré, il repasse en
        relecture avant d&apos;être republié.
      </p>

      <ArticleForm
        signedIn
        topics={topics}
        article={{
          id: article.id,
          title: article.title,
          excerpt: article.excerpt,
          cover_url: article.cover_url,
          body: article.body,
          topic_ids: article.topic_ids,
          content_type: article.content_type,
        }}
      />
    </Container>
  );
}
