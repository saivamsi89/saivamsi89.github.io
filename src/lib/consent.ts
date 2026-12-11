// Cookie-consent state shared by the banner and everything that must wait for permission.
// The choice lives in this browser's localStorage; the server keeps a log of it (time, policy version) when available.
export const CONSENT_KEY = 'nf-consent-v1';
/** Cookie-policy version. Raise it (and CONSENT_VERSION in server/api/lib.php) when categories or purposes change: visitors are asked again. */
export const CONSENT_VERSION = '1.0';

export type Choices = { analytics: boolean; functional: boolean; marketing: boolean };
export type Stored = Choices & { v: string; id: string; ts: string };

const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** The saved choice, or null when the visitor has not chosen yet or the policy version changed (so we ask again). */
export function readConsent(version: string): Stored | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
    return c && c.v === version && typeof c.id === 'string' ? c : null;
  } catch { return null; }
}

export function saveConsent(version: string, method: 'accept_all' | 'reject_all' | 'custom', choices: Choices, endpoint: string) {
  let id = '';
  try { id = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null')?.id ?? ''; } catch {}
  if (!/^[a-f0-9]{32}$/.test(id)) id = newId();
  const stored: Stored = { v: version, id, ts: new Date().toISOString(), ...choices };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(stored)); } catch {}
  const announce = () => window.dispatchEvent(new CustomEvent('nf-consent', { detail: stored })); // Analytics.astro starts or stops optional scripts
  if (!endpoint) return announce();
  // log first, so the server already knows the choice when the visit counter checks it
  fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ id, version, method, ...choices, page: location.pathname }),
  }).catch(() => {}).finally(announce);
}
