import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRightIcon,
  ChatsCircleIcon,
  FilesIcon,
  PenNibIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Container, PageHeader } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { Timeline } from "@/components/ui/timeline";

export const metadata: Metadata = {
  title: "JSP",
  description:
    "#jesuisphysio, collectif indépendant de physiothérapeutes romands : notre point de départ, nos principes fondateurs, notre engagement et notre histoire.",
};

const PRINCIPLES: { title: string; text: string }[] = [
  {
    title: "La légitimité du terrain",
    text: "La réalité de la profession se vit d'abord sur le terrain. L'expérience quotidienne des physiothérapeutes est une expertise qui doit être entendue et prise en compte.",
  },
  {
    title: "L'indépendance de la parole",
    text: "Le collectif ne reçoit de mandat d'aucun parti, institution ou intérêt économique. Son indépendance est la condition d'une parole libre et crédible.",
  },
  {
    title: "L'intérêt des patients",
    text: "La physiothérapie existe pour répondre aux besoins des patients. Cet intérêt demeure le point de référence des réflexions et des engagements du collectif.",
  },
  {
    title: "L'unité dans la diversité",
    text: "La profession rassemble des parcours, des pratiques et des sensibilités variés. Cette diversité est une force lorsqu'elle permet de construire plutôt que de diviser.",
  },
  {
    title: "Le dialogue plutôt que la division",
    text: "Les désaccords sont inévitables. Ils doivent nourrir le débat et la réflexion plutôt que fragiliser la profession.",
  },
  {
    title: "La responsabilité professionnelle",
    text: "L'avenir de la profession ne peut être laissé aux seules décisions d'autrui. Les physiothérapeutes ont la responsabilité de participer aux choix qui les concernent.",
  },
  {
    title: "La transmission et le partage",
    text: "Une profession progresse lorsque les connaissances, les expériences et les savoir-faire circulent. Le partage est une condition de son développement.",
  },
  {
    title: "Le pouvoir d'agir",
    text: "Les physiothérapeutes ne sont pas condamnés à subir les évolutions de leur profession. Ils ont la capacité et la légitimité d'agir pour les influencer.",
  },
  {
    title: "La biodiversité intellectuelle",
    text: "Aucune vision unique ne peut résumer la profession. La confrontation d'idées, d'expériences et de points de vue différents est indispensable à son évolution.",
  },
  {
    title: "Le catalyseur d'initiatives",
    text: "Les changements naissent souvent d'initiatives venues du terrain. Le collectif favorise leur émergence, leur rencontre et leur transformation en actions concrètes.",
  },
];

const CHANGES = [
  "Nous voulons que la physiothérapie soit reconnue comme une composante essentielle du système de santé, et non comme une dépense isolée à réduire.",
  "Nous voulons que les conditions tarifaires et professionnelles permettent des soins de qualité, une pratique viable et un accès équitable pour les patients.",
  "Nous voulons que l'expertise des physiothérapeutes soit entendue dans les décisions qui concernent leur profession, leur pratique et la santé de la population.",
  "Nous défendons une physiothérapie capable d'évoluer, de faire valoir son utilité et de préserver la liberté nécessaire pour répondre aux besoins réels des patients.",
];

const CYCLE = [
  "Une actualité fait émerger un sujet.",
  "Des ressources le documentent.",
  "Une question devient un débat.",
  "Les contributions produisent des arguments.",
  "Une synthèse devient une ressource.",
];

export default function JspPage() {
  return (
    <>
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-14 sm:py-20">
          <PageHeader
            kicker="JSP"
            title="Une parole libre, issue du terrain."
            lead="#jesuisphysio est un collectif indépendant de physiothérapeutes romands. Il fait entendre des voix issues du terrain, sans prétendre parler au nom de toute la profession. Il met en discussion des expériences, des désaccords et des propositions qui trouvent difficilement leur place ailleurs."
          />
        </Container>
      </section>

      {/* Notre point de depart */}
      <section className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
            <div className="relative overflow-hidden rounded-image">
              <Image
                src="/equipe-jesuisphysio.jpg"
                alt="Le collectif #jesuisphysio devant un kiosque, campagne « Les physios romands en ont plein le dos »"
                width={768}
                height={1024}
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div>
              <h2 className="display text-3xl sm:text-4xl">
                Notre point de départ
              </h2>
              <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-[var(--muted)]">
                <p>
                  <span className="font-semibold text-[var(--foreground)]">
                    #jesuisphysio
                  </span>{" "}
                  est né d&apos;un refus : celui de voir la physiothérapie
                  réduite à une durée, à un coût et à une variable
                  d&apos;économie, sans entendre celles et ceux qui soignent.
                  Face à une réforme tarifaire qui menaçait à la fois les
                  conditions de pratique et la qualité des soins, des
                  physiothérapeutes romands ont pris publiquement la parole et
                  se sont mobilisés.
                </p>
                <p className="display-md text-xl text-[var(--foreground)]">
                  Une parole issue du terrain peut rompre l&apos;attente,
                  rassembler rapidement et peser dans le débat.
                </p>
                <p>
                  JSP vient de là : de la conviction que les physiothérapeutes
                  doivent pouvoir nommer eux-mêmes ce qui atteint leur
                  pratique, défendre leur expertise et agir lorsque les
                  décisions prises sans eux deviennent inacceptables.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Pourquoi nous existons + notre cap */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="display text-3xl sm:text-4xl">
                Pourquoi nous existons
              </h2>
              <p className="mt-4 text-[var(--muted)] leading-relaxed">
                Les décisions tarifaires, politiques et professionnelles ont
                des effets directs sur les cabinets, les équipes, les
                conditions de travail et l&apos;accès des patients aux soins.
                Pourtant, l&apos;expérience quotidienne des physiothérapeutes
                reste trop souvent éloignée des lieux où ces décisions sont
                prises. JSP existe pour réduire cet écart : rendre les réalités
                visibles, nommer les problèmes et permettre au terrain de
                prendre part au débat.
              </p>
            </div>
            <div>
              <h2 className="display text-3xl sm:text-4xl">Notre cap</h2>
              <p className="mt-4 text-[var(--muted)] leading-relaxed">
                Nous voulons une physiothérapie reconnue pour son utilité,
                respectée pour son expertise et capable de défendre les
                conditions nécessaires à des soins de qualité. Cette
                reconnaissance ne se demande pas seulement : elle se construit
                par des faits, une parole claire et une mobilisation lorsque la
                situation l&apos;exige.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Notre positionnement */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="display text-3xl sm:text-4xl">
                Notre positionnement
              </h2>
              <p className="mt-4 text-[var(--muted)] leading-relaxed">
                Le collectif ne représente pas automatiquement les
                physiothérapeutes et n&apos;assure pas une médiation permanente
                avec les institutions. Il choisit ses combats selon les
                enjeux, les forces disponibles et la possibilité d&apos;obtenir
                un effet concret.
              </p>
              <p className="mt-4 text-[var(--muted)] leading-relaxed">
                Son rôle est d&apos;ouvrir un espace de parole indépendant, de
                relier des personnes autour d&apos;un problème précis et de
                soutenir le passage d&apos;une préoccupation partagée à une
                action possible.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <Fact value="Ni" label="un syndicat." />
              <Fact value="Ni" label="un parti politique." />
              <Fact value="Ni" label="une association faîtière." />
            </div>
          </div>
        </Container>
      </section>

      {/* Principes fondateurs */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="display text-3xl sm:text-4xl">
              Nos <span className="marker">principes fondateurs</span>
            </h2>
            <p className="mt-4 text-[var(--muted)] leading-relaxed">
              Dix repères qui guident la parole et les engagements du
              collectif.
            </p>
          </div>

          <div className="mt-10 grid gap-x-10 gap-y-10 border-t border-[var(--foreground)] pt-10 sm:grid-cols-2 lg:grid-cols-5">
            {PRINCIPLES.map((p, i) => (
              <Reveal key={p.title} delay={Math.min(i, 4) * 0.05}>
                <Principle
                  n={String(i + 1).padStart(2, "0")}
                  title={p.title}
                  text={p.text}
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Ce que nous cherchons a changer */}
      <section className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="display text-3xl sm:text-4xl">
                Ce que nous cherchons à changer
              </h2>
            </div>
            <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {CHANGES.map((text) => (
                <li
                  key={text}
                  className="flex gap-4 py-5 text-[17px] leading-relaxed"
                >
                  <ArrowRightIcon
                    size={18}
                    weight="bold"
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Notre histoire : frise */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="display text-3xl sm:text-4xl">Notre histoire</h2>
              <p className="mt-4 max-w-md text-[var(--muted)] leading-relaxed">
                Du premier coup de gueule à une plateforme commune, quelques
                étapes qui racontent le collectif.
              </p>
            </div>
            <div>
              <Timeline />
            </div>
          </div>
        </Container>
      </section>

      {/* Comment la plateforme fonctionne */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="display text-3xl sm:text-4xl">
              Comment ça fonctionne
            </h2>
            <p className="mt-4 text-[var(--muted)] leading-relaxed">
              Physios, soignants, patients ou simples citoyens concernés,
              chacun peut lire, voter et contribuer.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <HowStep
              Icon={PenNibIcon}
              title="Actualités"
              text="Suivre ce qui vient de se passer, classé par thématique et par type."
            />
            <HowStep
              Icon={FilesIcon}
              title="Ressources"
              text="Documenter et approfondir : documents, données, analyses et outils."
            />
            <HowStep
              Icon={ChatsCircleIcon}
              title="Débats"
              text="Poser une question et confronter les points de vue, arguments à l'appui."
            />
          </div>

          <div className="mt-14">
            <h3 className="display-md text-xl">Le cycle éditorial</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
              Les trois rubriques se répondent : un sujet passe de
              l&apos;information au débat, puis devient une ressource durable.
            </p>
            <ol className="mt-8 grid gap-6 border-t border-[var(--foreground)] pt-8 sm:grid-cols-5 sm:gap-4">
              {CYCLE.map((step, i) => (
                <li key={step} className="relative sm:pr-6">
                  <p className="data text-sm text-[var(--accent)]">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-2 text-[15px] leading-snug">{step}</p>
                  {i < CYCLE.length - 1 ? (
                    <ArrowRightIcon
                      size={16}
                      weight="bold"
                      aria-hidden
                      className="absolute right-0 top-0.5 hidden text-[var(--muted)] sm:block"
                    />
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* Notre engagement + CTA */}
      <section>
        <Container size="wide" className="py-16 sm:py-24">
          <Reveal className="flex flex-col items-start gap-6 border-t border-[var(--foreground)] pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="display text-3xl sm:text-[2.75rem]">
                Notre engagement
              </h2>
              <p className="mt-4 max-w-xl text-[var(--muted)] leading-relaxed">
                JSP restera un espace libre pour rendre visibles les réalités
                du terrain, confronter les idées et soutenir les mobilisations
                qui paraissent nécessaires. Le collectif ne promet pas
                d&apos;être partout ni de porter chaque demande. Il choisit ses
                combats et s&apos;engage à parler clairement lorsqu&apos;il
                décide d&apos;agir.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/debats"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition-transform hover:brightness-110 active:scale-[0.97]"
              >
                Rejoindre les débats
                <ArrowRightIcon size={16} weight="bold" />
              </Link>
              <Link
                href="/contribuer"
                className="inline-flex items-center rounded-full border border-[var(--border)] px-5 py-3 text-sm font-semibold transition-colors hover:bg-[var(--surface-secondary)] active:scale-[0.97]"
              >
                Contribuer
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-t border-[var(--foreground)] pt-4">
      <p className="display text-2xl sm:text-3xl">{value}</p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        {label}
      </p>
    </div>
  );
}

function Principle({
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

function HowStep({
  Icon,
  title,
  text,
}: {
  Icon: typeof ChatsCircleIcon;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-card border border-[var(--border)] p-6">
      <span className="grid size-11 place-items-center rounded-full bg-[var(--surface-secondary)] text-[var(--accent)]">
        <Icon size={21} weight="duotone" />
      </span>
      <p className="display-md mt-5 text-lg">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        {text}
      </p>
    </div>
  );
}
