import { Pill } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { MemberActions } from "@/components/gestion/member-row";
import { InviteMemberForm } from "@/components/gestion/invite-member-form";
import { requireAdmin } from "@/lib/auth";
import { PROFESSION_LABEL, ROLE_LABEL } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { listMembers } from "@/lib/data/moderation";

export const metadata = { title: "Comptes" };

export default async function GestionMembersPage() {
  const session = await requireAdmin();
  const members = await listMembers();

  return (
    <>
      <section className="mt-8 border-b border-[var(--border)] pb-8">
        <h2 className="display-md text-xl">Inviter un membre</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Envoyez une invitation par email et attribuez d'emblée le bon rôle. La
          personne reçoit un lien pour créer son mot de passe et rejoindre la
          plateforme.
        </p>
        <div className="max-w-xl">
          <InviteMemberForm />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="display-md text-xl">Comptes inscrits</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          {members.length} compte{members.length > 1 ? "s" : ""}. Supprimer un
          compte efface son profil et sa connexion, pas ses contributions déjà
          publiées.
        </p>
      </section>

      {members.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Aucun compte"
            description="Personne ne s'est encore inscrit."
          />
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {members.map((member) => {
            const full = [member.first_name, member.last_name]
              .filter(Boolean)
              .join(" ");
            const total =
              member.counts.articles +
              member.counts.debates +
              member.counts.resources;

            return (
              <li
                key={member.id}
                className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">
                      {full || member.pseudonym || "Compte sans nom"}
                    </p>
                    {member.role !== "member" ? (
                      <Pill className="border-[var(--accent)] text-[var(--accent)]">
                        {ROLE_LABEL[member.role]}
                      </Pill>
                    ) : null}
                    {member.profession ? (
                      <Pill>{PROFESSION_LABEL[member.profession]}</Pill>
                    ) : null}
                  </div>

                  <p className="data mt-1.5 text-xs text-[var(--muted)]">
                    {member.pseudonym ? `${member.pseudonym} · ` : ""}
                    {member.email ?? "email masqué"} · inscrit le{" "}
                    {formatDate(member.created_at)}
                  </p>

                  <p className="data mt-1 text-xs text-[var(--muted)]">
                    {total === 0
                      ? "Aucune contribution"
                      : `${member.counts.articles} actualité(s) · ${member.counts.debates} débat(s) · ${member.counts.resources} ressource(s)`}
                  </p>

                  {member.bio ? (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
                      {member.bio}
                    </p>
                  ) : null}
                </div>

                <div className="shrink-0 lg:pl-6">
                  <MemberActions
                    id={member.id}
                    role={member.role}
                    self={member.id === session.userId}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
