import "server-only";

import { createAdminClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/constants";
import { EMAIL_FROM, getResend } from "./resend";

export type ApprovalKind = "articles" | "debates" | "resources" | "comments";

export type ModerationKind = "article" | "debate" | "resource" | "comment";

const SUBJECT: Record<ApprovalKind, string> = {
  articles: "Votre actualité est en ligne",
  debates: "Votre débat est en ligne",
  resources: "Votre ressource est en ligne",
  comments: "Votre argument est en ligne",
};

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ] ?? char,
  );
}

function template(kind: ApprovalKind, title: string, url: string): string {
  return `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#111;">
  <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#c2007a;font-weight:700;margin:0 0 16px;">#jesuisphysio</p>
  <h1 style="font-size:22px;line-height:1.3;margin:0 0 12px;">${SUBJECT[kind]}</h1>
  <p style="font-size:15px;line-height:1.6;color:#333;margin:0 0 24px;">
    Votre contribution &laquo;&nbsp;${escapeHtml(title)}&nbsp;&raquo; vient d'être validée par l'équipe de modération et est désormais visible par tous.
  </p>
  <a href="${url}" style="display:inline-block;background:#c2007a;color:#fff;font-weight:600;font-size:14px;padding:12px 22px;border-radius:999px;text-decoration:none;">
    Voir la publication
  </a>
  <p style="margin-top:32px;font-size:12px;color:#888;">
    Vous recevez ce message car une adresse email a été renseignée lors d'une contribution anonyme sur jesuisphysio.
  </p>
</div>`;
}

/**
 * Notifie un contributeur anonyme que sa publication a ete approuvee.
 * N'echoue jamais la moderation elle-meme : erreurs et absence de cle
 * Resend sont journalisees dans email_log plutot que remontees.
 */
export async function notifyApproval(params: {
  kind: ApprovalKind;
  to: string | null | undefined;
  title: string;
  path: string;
}): Promise<void> {
  const { kind, to, title, path } = params;
  if (!to) return;

  const admin = createAdminClient();
  const resend = getResend();
  const url = `${siteUrl()}${path}`;

  if (!resend) {
    await admin?.from("email_log").insert({
      kind,
      to_email: to,
      status: "skipped",
      error: "RESEND_API_KEY absente",
    });
    return;
  }

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to,
      subject: SUBJECT[kind],
      html: template(kind, title, url),
    });

    await admin?.from("email_log").insert({
      kind,
      to_email: to,
      status: error ? "failed" : "sent",
      provider_id: data?.id ?? null,
      error: error?.message ?? null,
    });
  } catch (err) {
    await admin?.from("email_log").insert({
      kind,
      to_email: to,
      status: "failed",
      error: err instanceof Error ? err.message : "erreur inconnue",
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Alerte de moderation : prevenir l'equipe d'un contenu a relire              */
/* -------------------------------------------------------------------------- */

const MODERATION_SUBJECT: Record<ModerationKind, string> = {
  article: "Une actualité à relire",
  debate: "Un débat à relire",
  resource: "Une ressource à relire",
  comment: "Un argument à relire",
};

const MODERATION_LABEL: Record<ModerationKind, string> = {
  article: "Actualité",
  debate: "Débat",
  resource: "Ressource",
  comment: "Argument",
};

function moderationTemplate(
  kind: ModerationKind,
  title: string,
  author: string,
  url: string,
): string {
  return `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#111;">
  <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#c2007a;font-weight:700;margin:0 0 16px;">#jesuisphysio, modération</p>
  <h1 style="font-size:22px;line-height:1.3;margin:0 0 12px;">${MODERATION_SUBJECT[kind]}</h1>
  <p style="font-size:15px;line-height:1.6;color:#333;margin:0 0 20px;">
    Un contenu vient d'être soumis et attend votre relecture avant sa mise en ligne.
  </p>
  <table style="width:100%;border-collapse:collapse;font-size:14px;color:#333;margin:0 0 24px;">
    <tr><td style="padding:6px 0;color:#888;width:90px;">Type</td><td style="padding:6px 0;">${MODERATION_LABEL[kind]}</td></tr>
    <tr><td style="padding:6px 0;color:#888;">Intitulé</td><td style="padding:6px 0;">${escapeHtml(title)}</td></tr>
    <tr><td style="padding:6px 0;color:#888;">Auteur</td><td style="padding:6px 0;">${escapeHtml(author)}</td></tr>
  </table>
  <a href="${url}" style="display:inline-block;background:#c2007a;color:#fff;font-weight:600;font-size:14px;padding:12px 22px;border-radius:999px;text-decoration:none;">
    Ouvrir la modération
  </a>
  <p style="margin-top:32px;font-size:12px;color:#888;">
    Vous recevez ce message en tant qu'administrateur ou modérateur de jesuisphysio.
  </p>
</div>`;
}

/**
 * Previent les administrateurs et moderateurs qu'un nouveau contenu attend une
 * validation. N'echoue jamais l'enregistrement du contenu : tout est journalise
 * dans email_log plutot que remonte a l'appelant.
 */
export async function notifyModerators(params: {
  kind: ModerationKind;
  title: string;
  author: string;
}): Promise<void> {
  const { kind, title, author } = params;

  const admin = createAdminClient();
  if (!admin) return;

  const resend = getResend();
  if (!resend) {
    await admin.from("email_log").insert({
      kind: `moderation:${kind}`,
      to_email: "-",
      status: "skipped",
      error: "RESEND_API_KEY absente",
    });
    return;
  }

  // Destinataires : tous les comptes staff (admin + moderateur). Les emails
  // vivent dans auth.users, hors de portee de RLS : d'ou le client service_role.
  const { data: staff } = await admin
    .from("profiles")
    .select("id")
    .in("role", ["admin", "moderator"]);

  const ids = new Set(
    ((staff ?? []) as { id: string }[]).map((row) => row.id),
  );
  if (ids.size === 0) return;

  const { data: users } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  const list = (users?.users ?? []) as { id: string; email: string | null }[];
  const emails = Array.from(
    new Set(
      list
        .filter((user) => user.email && ids.has(user.id))
        .map((user) => user.email as string),
    ),
  );
  if (emails.length === 0) return;

  const url = `${siteUrl()}/gestion`;

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: emails,
      subject: MODERATION_SUBJECT[kind],
      html: moderationTemplate(kind, title, author, url),
    });

    await admin.from("email_log").insert({
      kind: `moderation:${kind}`,
      to_email: emails.join(", "),
      status: error ? "failed" : "sent",
      provider_id: data?.id ?? null,
      error: error?.message ?? null,
    });
  } catch (err) {
    await admin.from("email_log").insert({
      kind: `moderation:${kind}`,
      to_email: emails.join(", "),
      status: "failed",
      error: err instanceof Error ? err.message : "erreur inconnue",
    });
  }
}
