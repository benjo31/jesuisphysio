"use client";

import { useActionState } from "react";
import { UserPlusIcon } from "@phosphor-icons/react/dist/ssr";
import { signUp } from "@/lib/actions/account";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { IdentityFields } from "./identity-fields";
import { Field, FormFooter, fieldClass } from "./primitives";

export function SignUpForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signUp, EMPTY_STATE);

  return (
    <form action={formAction} className="mt-8">
      <input type="hidden" name="suite" value={next} />

      <IdentityFields errors={state.fieldErrors} />

      <div className="mt-8 grid gap-6 border-t border-[var(--border)] pt-8 sm:grid-cols-2">
        <Field id="email" label="Email" error={state.fieldErrors?.email}>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={fieldClass}
          />
        </Field>
        <Field
          id="password"
          label="Mot de passe"
          error={state.fieldErrors?.password}
          hint="8 caractères minimum."
        >
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={fieldClass}
          />
        </Field>
      </div>

      <FormFooter
        state={state}
        label="Créer mon compte"
        pendingLabel="Création..."
        icon={<UserPlusIcon size={16} weight="bold" />}
      />
    </form>
  );
}
