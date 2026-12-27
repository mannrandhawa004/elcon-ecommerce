/**
 * Frontend env access.
 * In Next.js, only NEXT_PUBLIC_* vars are exposed to the browser.
 * Validate/centralize them here to avoid sprinkling process.env everywhere.
 */
export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1",
};
