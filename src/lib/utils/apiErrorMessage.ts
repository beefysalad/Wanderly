import { isAxiosError } from "axios";

/** The API's own message for a failed request, or `fallback` when it didn't send one. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  const message = isAxiosError<{ error?: unknown } | undefined>(error) ? error.response?.data?.error : null;
  return typeof message === "string" && message ? message : fallback;
}
