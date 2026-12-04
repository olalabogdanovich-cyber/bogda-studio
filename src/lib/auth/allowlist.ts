export function isAllowedEmail(email: string | null | undefined, allowlist: string): boolean {
  const normalized = email?.trim().toLowerCase()
  if (!normalized) return false

  return allowlist.split(',').some((entry) => entry.trim().toLowerCase() === normalized)
}
