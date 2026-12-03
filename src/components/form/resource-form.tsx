"use client";

import { useActionState, useState } from "react";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react/dist/ssr";
import { createResource } from "@/lib/actions/contributions";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { RESOURCE_KIND_LABEL, type ResourceKind } from "@/lib/constants";
import type { Topic } from "@/lib/types";
import {
  Field,
  FileField,
  FormFooter,
  GuestIdentity,
  fieldClass,
} from "./primitives";
import { TopicPicker } from "./topic-picker";
import { ContentTypeSelect } from "./content-type-select";

const KINDS = Object.keys(RESOURCE_KIND_LABEL) as ResourceKind[];

/** Devine le format a partir du fichier choisi, pour eviter un clic de plus. */
function kindFromFile(file: File): ResourceKind {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type === "application/pdf") return "pdf";
  return "doc";
}

export function ResourceForm({
  topics,
  signedIn,
  authorName,
}: {
  topics: Topic[];
  signedIn: boolean;
  authorName?: string | null;
}) {
  const [state, formAction] = useActionState(createResource, EMPTY_STATE);
  const [kind, setKind] = useState<ResourceKind>("pdf");

  return (
    <form action={formAction} className="mt-10">
      <input type="hidden" name="kind" value={kind} />

      <Field
        id="title"
        label="Titre"
        error={state.fieldErrors?.title}
        hint="Ce que le document contient, en clair."
      >
        <input
          id="title"
          name="title"
          required
          minLength={4}
          maxLength={160}
          placeholder="Convention tarifaire 2027, version consultation"
          className={fieldClass}
        />
      </Field>

      <Field
        id="description"
        label="Description"
        optional
        error={state.fieldErrors?.description}
        hint="À quoi ça sert et d'où ça vient."
        className="mt-6"
      >
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={600}
          className={`${fieldClass} resize-y`}
        />
      </Field>

      <fieldset className="mt-6">
        <legend className="mb-2 block text-sm font-medium">Format</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setKind(value)}
              aria-pressed={kind === value}
              className={`h-9 rounded-full border px-4 text-sm font-medium transition-colors ${
                kind === value
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {RESOURCE_KIND_LABEL[value]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <FileField
          id="file"
          name="file"
          accept=".pdf,.doc,.docx,.odt,.ppt,.pptx,image/*,video/*"
          label="Fichier"
          hint="12 Mo maximum."
          error={state.fieldErrors?.file}
          onFile={(file) => {
            if (file) setKind(kindFromFile(file));
          }}
        />
        <Field
          id="url"
          label="ou adresse du document"
          optional
          error={state.fieldErrors?.url}
          hint="Une vidéo, un article, un fichier déjà en ligne."
        >
          <input
            id="url"
            name="url"
            type="url"
            placeholder="https://..."
            className={fieldClass}
            onChange={(e) => {
              if (/youtube|youtu\.be|vimeo/i.test(e.target.value))
                setKind("video");
            }}
          />
        </Field>
      </div>

      <div className="mt-8">
        <ContentTypeSelect className="max-w-sm" />
      </div>

      <div className="mt-8">
        <TopicPicker topics={topics} />
      </div>

      {signedIn ? (
        <p className="mt-8 text-sm text-[var(--muted)]">
          Déposé au nom de {authorName ?? "votre compte"}.
        </p>
      ) : (
        <GuestIdentity errors={state.fieldErrors} />
      )}

      <FormFooter
        state={state}
        label="Déposer la ressource"
        pendingLabel="Envoi..."
        icon={<PaperPlaneTiltIcon size={16} weight="fill" />}
        disclaimer
      />
    </form>
  );
}
