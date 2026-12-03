import "server-only";

import { Resend } from "resend";

let cached: Resend | null | undefined;

/** Renvoie null en mode degrade si RESEND_API_KEY n'est pas configuree. */
export function getResend(): Resend | null {
  if (cached === undefined) {
    const key = process.env.RESEND_API_KEY;
    cached = key ? new Resend(key) : null;
  }
  return cached;
}

export const EMAIL_FROM =
  process.env.RESEND_FROM ?? "#jesuisphysio <notifications@jesuisphysio.ch>";
