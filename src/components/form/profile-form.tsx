"use client";

import { useActionState } from "react";
import { FloppyDiskIcon } from "@phosphor-icons/react/dist/ssr";
import { updateProfile } from "@/lib/actions/account";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { IdentityFields, type IdentityDefaults } from "./identity-fields";
import { FormFooter } from "./primitives";

export function ProfileForm({ defaults }: { defaults: IdentityDefaults }) {
  const [state, formAction] = useActionState(updateProfile, EMPTY_STATE);

  return (
    <form action={formAction} className="mt-8">
      <IdentityFields defaults={defaults} errors={state.fieldErrors} />
      <FormFooter
        state={state}
        label="Enregistrer"
        pendingLabel="Enregistrement..."
        icon={<FloppyDiskIcon size={16} weight="bold" />}
      />
    </form>
  );
}
