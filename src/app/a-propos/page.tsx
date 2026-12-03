import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRightIcon,
  ChatsCircleIcon,
  FilesIcon,
  PenNibIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Container, PageHeader } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { Timeline } from "@/components/ui/timeline";
import { SOURCES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Pourquoi #jesuisphysio existe : le contexte de la réforme tarifaire 2027, la position du collectif et comment participer.",
};

export default function AProposPage() {
  return (
    <>
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-14 sm:py-20">
          <PageHeader
            kicker="À propos"
            title="Faire entendre les voix du terrain."
            lead="#jesuisphysio est un collectif indépendant de physiothérapeutes romands. Ni syndicat, ni parti, nous voulons faire entendre les voix du terrain, soutenir la vie associative et valoriser la parole des patients."
          />
        </Container>
      </section>

      {/* Le contexte : chiffres sources, pas d'invention */}
      <section className="border-b border-[var(--border)]">
        <Container size="wide" className="py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="display text-3xl sm:text-4xl">Le contexte</h2>
              <p className="mt-4 text-[var(--muted)] leading-relaxed">
                Dès 2027, la physiothérapie suisse passe à une tarification à
                la prestation, découpée en tranches de 5 minutes. Le projet
                oppose Physioswiss, l&apos;association historique de la
                profession, à PROphysio, née en réaction au projet, tandis que
                H+ et les assureurs défendent la réforme au nom de la
                maîtrise des coûts.
              </p>
              <p className="mt-4 text-[var(--muted)] leading-relaxed">
                Sur le terrain, la crainte est simple : des séances trop
                courtes pour des prises en charge qui demandent compétences,
                formation continue et équipement spécifique, avec un impact
                direct sur le temps consacré à chaque patient.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Fact
                value="2027"
                label="Entrée en vigueur de la nouvelle structure tarifaire, à la prestation."
              />
              <Fact
                value="5 min"
                label="Unité de découpe des tranches de facturation prévues par le projet."
              />
              <Fact
                value="70%+"
                label="Des 2800 physiothérapeutes sondés jugent la réforme négativement."
              />
              <Fact
                value="140.-/h"
                label="Le minimum brut horaire revendiqué par PROphysio pour la profession."
              />
            </div>
          </div>

          <p className="mt-10 border-t border-[var(--border)] pt-5 text-sm text-[var(--muted)]">
            Chiffres et faits sourcés auprès de{" "}
            <a
              href={SOURCES.rts.url}
              target="_blank"
              rel="noreferrer noopener"
              className="font-medium text-[var(--accent)] underline underline-offset-4"
            >
              {SOURCES.rts.label}
            </a>
            .
          </p>
        </Container>
      </section>

      {/* Ce que dit le collectif */}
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
                Ce que porte <span className="marker">#jesuisphysio</span>
              </h2>
              <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-[var(--muted)]">
                <p>
                  Avant d&apos;être employés, indépendants, chercheurs,
                  spécialistes ou étudiants, nous partageons la même
                  responsabilité envers les patients et le même besoin d&apos;une
                  profession forte, reconnue et durable.
                </p>
                <p>
                  Nous défendons une physiothérapie qui attire les talents,
                  développe la science, garantit des soins de qualité et permet
                  à chaque physiothérapeute d&apos;exercer dans des conditions
                  compatibles avec ses responsabilités.
                </p>
                <p className="display-md text-xl text-[var(--foreground)]">
                  Notre diversité est une force. Notre unité est une nécessité.
                </p>
                <p>
                  Cette plateforme sert à faire émerger les réalités du terrain,
                  à en documenter les effets et à faire vivre un débat ouvert sur
                  l&apos;avenir de notre profession.
                </p>
              </div>
              <a
                href={SOURCES.campagne.url}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] transition-transform hover:gap-2.5"
              >
                Lire la position complète sur {SOURCES.campagne.label}
                <ArrowRightIcon size={15} weight="bold" />
              </a>
            </div>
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
              chacun peut lire, voter et contribuer. Un compte n&apos;est
              jamais obligatoire.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <HowStep
              Icon={ChatsCircleIcon}
              title="Débattre"
              text="Quatre espaces, Association, Profession, Patient, Santé. Une question fermée, un vote oui ou non, puis vos arguments."
            />
            <HowStep
              Icon={PenNibIcon}
              title="S'informer"
              text="Actualités de la branche et bibliothèque de ressources, PDF, vidéos, modèles de courrier, mises à jour au fil de la réforme."
            />
            <HowStep
              Icon={FilesIcon}
              title="Contribuer"
              text="Toute publication passe par une modération avant mise en ligne. Sans compte, un pseudonyme et votre situation suffisent."
            />
          </div>

          <div className="mt-10 flex items-start gap-4 rounded-card border border-[var(--border)] p-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--surface-secondary)] text-[var(--accent)]">
              <UsersThreeIcon size={21} weight="duotone" />
            </span>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Les comptes créés précisent un rôle, Physiothérapeute, Autre
              soignant, Patient ou Autre, affiché à titre statistique sur
              chaque profil. Les administrateurs et modérateurs relisent
              chaque contribution avant publication.
            </p>
          </div>
        </Container>
      </section>

      {/* CTA final */}
      <section>
        <Container size="wide" className="py-16 sm:py-24">
          <Reveal className="flex flex-col items-start gap-6 border-t border-[var(--foreground)] pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="display text-3xl sm:text-[2.75rem]">
                À vous de jouer.
              </h2>
              <p className="mt-4 max-w-lg text-[var(--muted)]">
                Un avis, une expérience de terrain, une ressource utile.
                Chaque contribution compte pour la branche.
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
