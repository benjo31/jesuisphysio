"use client";

import { useActionState } from "react";
import { SignInIcon } from "@phosphor-icons/react/dist/ssr";
import { signIn } from "@/lib/actions/account";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { Field, FormFooter, fieldClass } from "./primitives";

export function SignInForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signIn, EMPTY_STATE);

  return (
    <form action={formAction} className="mt-8">
      <input type="hidden" name="suite" value={next} />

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
        className="mt-6"
      >
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={fieldClass}
        />
      </Field>

      <FormFooter
        state={state}
        label="Se connecter"
        pendingLabel="Connexion..."
        icon={<SignInIcon size={16} weight="bold" />}
      />
    </form>
  );
}
