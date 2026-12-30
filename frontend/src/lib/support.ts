/**
 * Support contact link, driven by VITE_SUPPORT_EMAIL. Returns null when
 * no support address is configured so the UI can omit the button instead
 * of shipping a dead or made-up address.
 */
export function supportMailto(subject: string): string | null {
  const email = import.meta.env.VITE_SUPPORT_EMAIL as string | undefined;
  return email ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : null;
}
