"use client";

import { CONTENT_TYPES, type ContentType } from "@/lib/constants";
import { Field, fieldClass } from "./primitives";

/**
 * Selecteur simple du type de contenu (« Sous quelle forme l'information
 * est-elle presentee ? »). Utilise sur actualites + ressources uniquement.
 */
export function ContentTypeSelect({
  defaultValue = "",
  className = "",
}: {
  defaultValue?: ContentType | "";
  className?: string;
}) {
  return (
    <Field
      id="contentType"
      label="Type de contenu"
      optional
      hint="Sous quelle forme l'information est-elle présentée ?"
      className={className}
    >
      <select
        id="contentType"
        name="contentType"
        defaultValue={defaultValue}
        className={fieldClass}
      >
        <option value="">Non précisé</option>
        {CONTENT_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
