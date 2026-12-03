"use client";

import { PROFESSIONS, type Profession } from "@/lib/constants";
import { Field, fieldClass } from "./primitives";

export type IdentityDefaults = {
  firstName?: string;
  lastName?: string;
  pseudonym?: string;
  profession?: Profession;
  bio?: string;
};

/** Champs d'identite partages par l'inscription et l'edition de profil. */
export function IdentityFields({
  defaults,
  errors,
}: {
  defaults?: IdentityDefaults;
  errors?: Record<string, string>;
}) {
  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="firstName" label="Prénom" error={errors?.firstName}>
          <input
            id="firstName"
            name="firstName"
            required
            maxLength={60}
            autoComplete="given-name"
            defaultValue={defaults?.firstName}
            className={fieldClass}
          />
        </Field>
        <Field id="lastName" label="Nom" error={errors?.lastName}>
          <input
            id="lastName"
            name="lastName"
            required
            maxLength={60}
            autoComplete="family-name"
            defaultValue={defaults?.lastName}
            className={fieldClass}
          />
        </Field>
      </div>

      <Field
        id="pseudonym"
        label="Pseudonyme"
        optional
        error={errors?.pseudonym}
        hint="S'il est rempli, c'est lui seul qui s'affiche à la place de votre nom."
        className="mt-6"
      >
        <input
          id="pseudonym"
          name="pseudonym"
          maxLength={40}
          defaultValue={defaults?.pseudonym}
          className={fieldClass}
        />
      </Field>

      <fieldset className="mt-6">
        <legend className="mb-2 block text-sm font-medium">Vous êtes</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PROFESSIONS.map((p) => (
            <label
              key={p.value}
              className="flex cursor-pointer items-start gap-3 rounded-card border border-[var(--border)] p-4 transition-colors has-checked:border-[var(--accent)] has-checked:bg-[var(--surface-secondary)]"
            >
              <input
                type="radio"
                name="profession"
                value={p.value}
                defaultChecked={(defaults?.profession ?? "physio") === p.value}
                className="mt-1 accent-[var(--accent)]"
              />
              <span>
                <span className="block text-sm font-semibold">{p.label}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[var(--muted)]">
                  {p.hint}
                </span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--muted)]">
          Affiché à côté de vos contributions.
        </p>
      </fieldset>

      <Field
        id="bio"
        label="Biographie"
        optional
        error={errors?.bio}
        hint="Deux lignes sur votre pratique ou votre point de vue."
        className="mt-6"
      >
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={400}
          defaultValue={defaults?.bio}
          className={`${fieldClass} resize-y`}
        />
      </Field>
    </>
  );
}
