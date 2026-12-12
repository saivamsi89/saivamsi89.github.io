// Content managed in the PHP dashboard (Bluehost build only: PUBLIC_DYNAMIC=1).
export type DynSlide = { id: string; image: string; title: string; accent: string; bullets: string[]; buttonLabel: string; buttonLink: string };
export type DynProduct = { id: string; image: string; model?: string; name: string; category: string; description: string };
export type DynBuiltin = Record<string, { image?: string; video?: string; videoOff?: boolean; hidden?: boolean; full?: boolean; fullCta?: boolean; title?: string; accent?: string; bullets?: string[]; buttonLabel?: string; buttonLink?: string }>;
export type DynVideo = { file?: string; label?: string; title?: string; text?: string; button?: string; hidden?: boolean };
export type DynInsight = { id: string; title: string; tags?: string[]; summary?: string; body: string; image?: string; date?: string };
export type DynContent = { insights?: DynInsight[]; blogs?: DynInsight[]; showBuiltinSlides: boolean; services?: Record<string, string>; video?: DynVideo; builtin?: DynBuiltin; slides: DynSlide[]; products: DynProduct[] };

export const dynamicEnabled = import.meta.env.PUBLIC_DYNAMIC === '1';

export async function loadContent(): Promise<DynContent | null> {
  if (!dynamicEnabled) return null;
  try {
    const res = await fetch('/api/content.php', { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    return res.ok ? ((await res.json()) as DynContent) : null;
  } catch {
    return null; // the built-in content stays
  }
}

export const safeImage = (s: string) => (/^\/uploads\/[a-z0-9]+\.(webp|jpg|png)$/.test(s) ? s : '');
export const safeVideo = (s: string) => (/^\/uploads\/[a-f0-9]+\.(mp4|webm)$/.test(s) ? s : '');
export const safeModel = (s: string) => (/^\/uploads\/[a-f0-9]+\.glb$/.test(s) ? s : '');
export const safeLink = (s: string) => (/^(\/(?!\/)|https:\/\/)/.test(s) ? s : '/contact');
