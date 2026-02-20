export function isAuthed(userId: string | null): boolean {
  return Boolean(userId);
}

export function requireAuth(userId: string | null): { ok: true } | { ok: false; redirectTo: string } {
  if (isAuthed(userId)) {
    return { ok: true };
  }
  return { ok: false, redirectTo: "/login" };
}
