"use client";

import { useActionState, useState } from "react";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react/dist/ssr";
import { createArticle, updateArticle } from "@/lib/actions/contributions";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import type { Article, Topic } from "@/lib/types";
import {
  Field,
  FileField,
  FormFooter,
  GuestIdentity,
  fieldClass,
} from "./primitives";
import { TopicPicker } from "./topic-picker";
import { ContentTypeSelect } from "./content-type-select";

const MIN_BODY = 200;

export function ArticleForm({
  signedIn,
  authorName,
  article,
  topics,
}: {
  signedIn: boolean;
  authorName?: string | null;
  article?: Pick<
    Article,
    "id" | "title" | "excerpt" | "cover_url" | "body" | "topic_ids" | "content_type"
  >;
  topics: Topic[];
}) {
  const isEdit = !!article;
  const [state, formAction] = useActionState(
    isEdit ? updateArticle : createArticle,
    EMPTY_STATE,
  );
  const [body, setBody] = useState(article?.body ?? "");

  const remaining = Math.max(0, MIN_BODY - body.trim().length);

  return (
    <form action={formAction} className="mt-10">
      {isEdit ? <input type="hidden" name="id" value={article.id} /> : null}

      <Field
        id="title"
        label="Titre"
        error={state.fieldErrors?.title}
        hint="Une phrase qui dit ce que le lecteur va apprendre."
      >
        <input
          id="title"
          name="title"
          required
          minLength={8}
          maxLength={140}
          defaultValue={article?.title}
          placeholder="Ce que la nouvelle tarification change pour un cabinet de campagne"
          className={fieldClass}
        />
      </Field>

      <Field
        id="excerpt"
        label="Chapeau"
        optional
        error={state.fieldErrors?.excerpt}
        hint="Deux lignes de résumé. Généré automatiquement si vous le laissez vide."
        className="mt-6"
      >
        <textarea
          id="excerpt"
          name="excerpt"
          rows={2}
          maxLength={280}
          defaultValue={article?.excerpt ?? ""}
          className={`${fieldClass} resize-y`}
        />
      </Field>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <FileField
          id="coverFile"
          name="coverFile"
          accept="image/*"
          label="Image de couverture"
          hint={
            isEdit && article?.cover_url
              ? "Laissez vide pour garder l'image actuelle."
              : "JPG ou PNG, 12 Mo maximum."
          }
          error={state.fieldErrors?.coverFile}
        />
        <Field
          id="coverUrl"
          label="ou adresse d'une image"
          optional
          error={state.fieldErrors?.coverUrl}
          hint="Utile si l'image est déjà en ligne."
        >
          <input
            id="coverUrl"
            name="coverUrl"
            type="url"
            defaultValue={isEdit ? (article?.cover_url ?? "") : ""}
            placeholder="https://..."
            className={fieldClass}
          />
        </Field>
      </div>

      <Field
        id="body"
        label="Votre texte"
        error={state.fieldErrors?.body}
        hint={
          remaining > 0
            ? `${body.trim().length} / ${MIN_BODY} caractères : encore ${remaining} avant de pouvoir publier.`
            : `${body.trim().length} caractères ✓ (minimum ${MIN_BODY}). Mise en forme : ## pour un titre, **gras**, *italique*, - pour une liste, > pour une citation, [texte](lien), ![légende](image).`
        }
        className="mt-6"
      >
        <textarea
          id="body"
          name="body"
          rows={16}
          required
          minLength={MIN_BODY}
          maxLength={40000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={"## Ce que je constate\n\nDepuis janvier, ..."}
          className={`${fieldClass} resize-y font-mono text-[13px] leading-relaxed`}
        />
      </Field>

      <div className="mt-8">
        <ContentTypeSelect
          defaultValue={article?.content_type ?? ""}
          className="max-w-sm"
        />
      </div>

      <div className="mt-8">
        <TopicPicker topics={topics} defaultSelected={article?.topic_ids ?? []} />
      </div>

      {isEdit ? (
        <p className="mt-8 text-sm text-[var(--muted)]">
          Vos modifications repassent en relecture avant d&apos;être
          republiées.
        </p>
      ) : signedIn ? (
        <p className="mt-8 text-sm text-[var(--muted)]">
          Publié sous la signature de {authorName ?? "votre compte"}.
        </p>
      ) : (
        <GuestIdentity errors={state.fieldErrors} />
      )}

      <FormFooter
        state={state}
        label={isEdit ? "Enregistrer les modifications" : "Envoyer mon actualité"}
        pendingLabel={isEdit ? "Enregistrement..." : "Envoi..."}
        icon={<PaperPlaneTiltIcon size={16} weight="fill" />}
        disclaimer
      />
    </form>
  );
}
