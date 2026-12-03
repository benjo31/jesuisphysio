export type FormState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

export const EMPTY_STATE: FormState = { ok: false };
