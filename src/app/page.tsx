import Link from "next/link";
import Image from "next/image";
import {
  ArrowRightIcon,
  ChatsCircleIcon,
  FilesIcon,
  PenNibIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ArticleCard } from "@/components/content/article-card";
import { DebateCard } from "@/components/content/debate-card";
import { ResourceCard } from "@/components/content/resource-card";
import { listArticles } from "@/lib/data/articles";
import { listDebates } from "@/lib/data/debates";
import { listRecentResources } from "@/lib/data/resources";
import { getPublicStats } from "@/lib/data/stats";
import { SOURCES, SPACES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { IMAGES, unsplash } from "@/lib/images";

export const revalidate = 60;

export default async function HomePage() {
  const [debates, articles, resources, stats] = await Promise.all([
    listDebates({ limit: 3 }),
    listArticles(3),
    listRecentResources(3),
    getPublicStats(),
  ]);

  return (
    <>
      {/* Hero : manifeste + debat vivant */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="pb-16 pt-14 sm:pb-20 sm:pt-20">
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-16">
            <div>
              <h1 className="display text-[clamp(2.2rem,4.4vw,3.15rem)] leading-[1.08]">
                Faire des économies, certes. Mais pas{" "}
                <span className="marker">sur votre dos.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">
                La tarification de la physiothérapie change en 2027. Ici, la
                branche romande s&apos;informe, débat et documente.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/debats"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
                >
                  Rejoindre les débats
                  <ArrowRightIcon size={16} weight="bold" />
                </Link>
                <Link
                  href="/a-propos"
                  className="inline-flex items-center rounded-full border border-[var(--border)] px-5 py-3 text-sm font-semibold transition-colors hover:bg-[var(--surface-secondary)] active:scale-[0.97]"
                >
                  Comprendre la réforme
                </Link>
              </div>
            </div>

            {/* Video de la campagne, lecture automatique en boucle */}
            <div className="lg:pl-4">
              <div className="relative overflow-hidden rounded-image border border-[var(--border)] bg-[var(--surface)] shadow-[var(--surface-shadow)]">
                <video
                  src="https://cdn.shopify.com/videos/c/o/v/33170942c8904ca1b3441ebbe5ae2b7d.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-label="Vidéo de la campagne #jesuisphysio"
                  className="aspect-square w-full object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Ce qui se joue : bande de chiffres, pas de cartes */}
      <section className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
        <Container size="wide" className="py-14">
          <div className="grid gap-8 md:grid-cols-[1fr_1.4fr] md:items-start md:gap-14">
            <h2 className="display-md text-2xl sm:text-3xl">
              Ce qui se joue en 2027
            </h2>
            <div className="grid gap-6 sm:grid-cols-3">
              <Fact
                value="2027"
                label="Entrée en vigueur de la nouvelle structure tarifaire de la physiothérapie."
              />
              <Fact
                value="1 séance"
                label="Une durée et un contenu redéfinis, avec un impact direct sur la prise en charge."
              />
              <Fact
                value="26 cantons"
                label="Une réforme nationale, négociée sans que la branche se sente entendue."
              />
            </div>
          </div>
          <p className="mt-10 border-t border-[var(--border)] pt-5 text-sm text-[var(--muted)]">
            Source de référence :{" "}
            <a
              href={SOURCES.rts.url}
              target="_blank"
              rel="noreferrer noopener"
              className="font-medium text-[var(--accent)] underline underline-offset-4"
            >
              {SOURCES.rts.label}
            </a>
          </p>
        </Container>
      </section>

      {/* Ce que porte le collectif : la position, en trois arguments */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="display text-3xl sm:text-4xl">
              Ce que porte <span className="marker">#jesuisphysio</span>
            </h2>
            <p className="mt-4 text-[var(--muted)] leading-relaxed">
              Derrière la mobilisation, une position claire. Trois constats qui
              résument ce que la branche romande défend face à la réforme.
            </p>
          </div>

          <div className="mt-10 grid gap-8 border-t border-[var(--foreground)] pt-10 sm:grid-cols-3 sm:gap-10">
            <Argument
              n="01"
              title="Une séance ne se résume pas à une durée"
              text="La réforme fixe des minutages sans reconnaître la spécificité de chaque prise en charge, compétences, formation continue et équipement compris."
            />
            <Argument
              n="02"
              title="La physiothérapie n'est pas le problème des coûts"
              text="Désigner la profession comme responsable de la hausse des coûts ignore qu'elle réduit la morbidité et le recours aux médicaments, face au vieillissement."
            />
            <Argument
              n="03"
              title="Des conditions de travail qui se dégradent"
              text="Indépendants comme salariés verraient leurs conditions d'exercice se durcir, avec un risque direct sur la qualité du suivi proposé aux patients."
            />
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/a-propos"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-5 py-3 text-sm font-semibold transition-colors hover:bg-[var(--surface-secondary)] active:scale-[0.97]"
            >
              Comprendre la réforme en détail
              <ArrowRightIcon size={16} weight="bold" />
            </Link>
            <a
              href={SOURCES.campagne.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] transition-transform hover:gap-2.5"
            >
              Lire la position complète
              <ArrowRightIcon size={15} weight="bold" />
            </a>
          </div>
        </Container>
      </section>

      {/* Marqueur de niche : la physiotherapie en image, signee du collectif */}
      <section className="relative border-b border-[var(--border)]">
        <div className="relative h-[54vh] min-h-[22rem] w-full overflow-hidden sm:h-[62vh]">
          <Image
            src="/physio-niche.jpg"
            alt="Physiothérapeute au travail avec un patient"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          <Container size="wide" className="absolute inset-x-0 bottom-0">
            <div className="pb-10 sm:pb-14">
              <span className="display text-4xl tracking-[-0.04em] text-white sm:text-6xl">
                <span className="text-[var(--accent)]">#</span>jesuisphysio
              </span>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
                Derrière chaque séance, une expertise. La branche romande, au
                travail.
              </p>
            </div>
          </Container>
        </div>
      </section>

      {/* Les trois espaces : bento asymetrique 1 + 2 */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="display text-3xl sm:text-4xl">
              Quatre espaces, une question à la fois
            </h2>
            <p className="mt-4 text-[var(--muted)]">
              Chaque débat pose une question fermée. Vous répondez oui ou non,
              puis vous argumentez. Sans compte si vous préférez.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 md:grid-rows-3">
            {SPACES.map((space, i) => (
              <Reveal
                key={space.value}
                delay={i * 0.07}
                className={i === 0 ? "md:row-span-3" : "md:row-span-1"}
              >
                <Link
                  href={`/debats/${space.value}`}
                  className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-card border border-[var(--border)] p-6 transition-colors hover:border-[var(--accent)] ${
                    i === 0 ? "min-h-[19rem] sm:p-8" : "min-h-[9rem]"
                  }`}
                >
                  {i === 0 ? (
                    <Image
                      src={unsplash(IMAGES.mains, 900)}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 66vw"
                      className="absolute inset-0 -z-10 object-cover opacity-[0.13] grayscale"
                    />
                  ) : null}
                  <span className="kicker">{space.label}</span>
                  <div>
                    <p
                      className={`display-md mt-8 transition-colors group-hover:text-[var(--accent)] ${
                        i === 0 ? "text-3xl sm:text-[2.5rem]" : "text-xl"
                      }`}
                    >
                      {space.question}
                    </p>
                    {i === 0 ? (
                      <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--muted)]">
                        {space.description}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Debats en cours */}
      {debates.length > 0 ? (
        <section className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
          <Container size="wide" className="py-16 sm:py-20">
            <SectionHead
              title="Les débats ouverts"
              href="/debats"
              linkLabel="Tous les débats"
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {debates.map((debate, i) => (
                <Reveal key={debate.id} delay={i * 0.06}>
                  <DebateCard debate={debate} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Actualites : une mise en avant + deux breves */}
      {articles.length > 0 ? (
        <section className="border-b border-[var(--border)]">
          <Container size="wide" className="py-16 sm:py-20">
            <SectionHead
              kicker="Actualités"
              title="Ce que la branche raconte"
              href="/actualites"
              linkLabel="Toutes les actualités"
            />
            <div className="mt-10 space-y-12">
              <ArticleCard article={articles[0]} featured />
              {articles.length > 1 ? (
                <div className="grid gap-8 border-t border-[var(--border)] pt-10 sm:grid-cols-2">
                  {articles.slice(1).map((article, i) => (
                    <Reveal key={article.id} delay={i * 0.06}>
                      <ArticleCard article={article} />
                    </Reveal>
                  ))}
                </div>
              ) : null}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Ressources recentes */}
      {resources.length > 0 ? (
        <section className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
          <Container size="wide" className="py-16 sm:py-20">
            <SectionHead
              title="Dernières ressources déposées"
              href="/ressources"
              linkLabel="Toute la bibliothèque"
            />
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {resources.map((resource, i) => (
                <Reveal key={resource.id} delay={i * 0.06}>
                  <ResourceCard resource={resource} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Contribuer */}
      <section>
        <Container size="wide" className="py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
            <div>
              <h2 className="display text-3xl sm:text-[2.75rem]">
                Votre voix compte,
                <br />
                même sans compte.
              </h2>
              <p className="mt-5 max-w-lg text-[var(--muted)]">
                Un pseudonyme et votre situation suffisent pour publier. Chaque
                contribution passe par la modération avant mise en ligne.
              </p>
              {stats.votes + stats.arguments > 0 ? (
                <p className="data mt-6 text-sm text-[var(--muted)]">
                  {formatNumber(stats.votes)} votes et{" "}
                  {formatNumber(stats.arguments)} arguments déjà publiés.
                </p>
              ) : null}
            </div>

            <ul className="grid gap-3">
              <ContributeRow
                href="/contribuer/debat"
                Icon={ChatsCircleIcon}
                title="Lancer un débat"
                text="Posez une question fermée à toute la branche."
              />
              <ContributeRow
                href="/contribuer/actualite"
                Icon={PenNibIcon}
                title="Proposer une actualité"
                text="Un témoignage, une analyse, une info de terrain."
              />
              <ContributeRow
                href="/contribuer/ressource"
                Icon={FilesIcon}
                title="Déposer une ressource"
                text="PDF, vidéo, modèle de courrier, visuel de campagne."
              />
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-t border-[var(--foreground)] pt-4">
      <p className="display text-2xl sm:text-3xl">{value}</p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{label}</p>
    </div>
  );
}

function Argument({
  n,
  title,
  text,
}: {
  n: string;
  title: string;
  text: string;
}) {
  return (
    <div>
      <p className="data text-sm text-[var(--accent)]">{n}</p>
      <p className="display-md mt-3 text-lg leading-snug">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{text}</p>
    </div>
  );
}

function SectionHead({
  kicker,
  title,
  href,
  linkLabel,
}: {
  kicker?: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
      <div>
        {kicker ? <p className="kicker mb-2">{kicker}</p> : null}
        <h2 className="display text-3xl sm:text-4xl">{title}</h2>
      </div>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] transition-transform hover:gap-2.5"
      >
        {linkLabel}
        <ArrowRightIcon size={15} weight="bold" />
      </Link>
    </div>
  );
}

function ContributeRow({
  href,
  Icon,
  title,
  text,
}: {
  href: string;
  Icon: typeof ChatsCircleIcon;
  title: string;
  text: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group flex items-center gap-4 rounded-card border border-[var(--border)] p-5 transition-colors hover:border-[var(--accent)]"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--surface-secondary)] text-[var(--accent)]">
          <Icon size={21} weight="duotone" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="display-md block text-base transition-colors group-hover:text-[var(--accent)]">
            {title}
          </span>
          <span className="mt-0.5 block text-sm text-[var(--muted)]">
            {text}
          </span>
        </span>
        <ArrowRightIcon
          size={16}
          weight="bold"
          className="shrink-0 text-[var(--muted)] transition-all group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
        />
      </Link>
    </li>
  );
}
