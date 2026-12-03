"use client";

import { useActionState, useEffect, useRef } from "react";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react/dist/ssr";
import { inviteMember } from "@/lib/actions/moderation";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { Field, FormFooter, fieldClass } from "@/components/form/primitives";
import { ROLE_LABEL, type AppRole } from "@/lib/constants";

const ROLES = Object.keys(ROLE_LABEL) as AppRole[];

export function InviteMemberForm() {
  const [state, formAction] = useActionState(inviteMember, EMPTY_STATE);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="mt-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="invite-email"
          label="Email"
          error={state.fieldErrors?.email}
          hint="Un lien d'invitation lui est envoyé pour créer son mot de passe."
          className="sm:col-span-2"
        >
          <input
            id="invite-email"
            name="email"
            type="email"
            required
            placeholder="prenom.nom@exemple.ch"
            className={fieldClass}
          />
        </Field>

        <Field id="invite-firstName" label="Prénom" optional>
          <input
            id="invite-firstName"
            name="firstName"
            maxLength={60}
            className={fieldClass}
          />
        </Field>

        <Field id="invite-lastName" label="Nom" optional>
          <input
            id="invite-lastName"
            name="lastName"
            maxLength={60}
            className={fieldClass}
          />
        </Field>

        <Field
          id="invite-role"
          label="Rôle attribué"
          hint="Administrateur et modérateur accèdent au panneau de gestion."
          className="sm:col-span-2"
        >
          <select
            id="invite-role"
            name="role"
            defaultValue="member"
            className={fieldClass}
          >
            {ROLES.map((value) => (
              <option key={value} value={value}>
                {ROLE_LABEL[value]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <FormFooter
        state={state}
        label="Envoyer l'invitation"
        pendingLabel="Envoi..."
        icon={<PaperPlaneTiltIcon size={16} weight="fill" />}
      />
    </form>
  );
}
