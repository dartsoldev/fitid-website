/** Shared form-state shape for server actions + client forms. */
export interface FormState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
}

export const initialFormState: FormState = { status: "idle" };
