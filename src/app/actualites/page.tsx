import type { Metadata } from "next";
import Link from "next/link";
import { NewspaperIcon } from "@phosphor-icons/react/dist/ssr";
import { ArticleCard } from "@/components/content/article-card";
import { Container, PageHeader } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";
import { Timeline } from "@/components/ui/timeline";
import { listArticles } from "@/lib/data/articles";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Actualités",
  description:
    "Analyses, témoignages et prises de position sur la nouvelle tarification de la physiothérapie.",
};

export default async function ActualitesPage() {
  const articles = await listArticles(30);
  const [lead, ...rest] = articles;

  return (
    <Container className="py-10 sm:py-14">
      <PageHeader
        title="Actualités"
        lead="Analyses, témoignages et prises de position sur la réforme tarifaire qui entre en vigueur en 2027."
        action={
          <Link
            href="/contribuer/actualite"
            className="inline-flex h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
          >
            Proposer une actualité
          </Link>
        }
      />

      <section className="mt-12 grid gap-10 border-t border-[var(--border)] pt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <h2 className="display text-2xl sm:text-3xl">
            Un espace pour informer, échanger et faire avancer la physiothérapie
          </h2>
          <p className="mt-4 text-[var(--muted)] leading-relaxed">
            La plateforme rassemble les professionnels, associations, étudiants,
            chercheurs, décideurs et partenaires de la physiothérapie autour de
            sujets d&apos;actualité, de débats, de ressources et de retours
            d&apos;expérience. Parce que la physiothérapie se construit
            collectivement, chacun peut contribuer à la réflexion et partager
            son expertise.
          </p>
        </div>
        <Timeline />
      </section>

      {articles.length === 0 ? (
        <div className="mt-12">
          <EmptyState
            icon={<NewspaperIcon size={20} />}
            title="Aucune actualité publiée"
            description="Les premières publications arrivent. Vous pouvez déjà proposer un texte : il sera relu avant mise en ligne."
            actionHref="/contribuer/actualite"
            actionLabel="Proposer une actualité"
          />
        </div>
      ) : (
        <>
          <Reveal className="mt-12">
            <ArticleCard article={lead} featured />
          </Reveal>

          {rest.length > 0 ? (
            <div className="mt-14 grid gap-x-8 gap-y-12 border-t border-[var(--border)] pt-12 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article, i) => (
                <Reveal key={article.id} delay={i * 0.04}>
                  <ArticleCard article={article} />
                </Reveal>
              ))}
            </div>
          ) : null}
        </>
      )}
    </Container>
  );
}
