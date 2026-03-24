/** Returns a safe in-app path or null (avoids open redirects). */
export function safeNextPath(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const t = raw.trim();
  if (!t.startsWith('/') || t.startsWith('//') || t.includes('\\')) return null;
  return t;
}
