// List of the built-in banners, read by the Bluehost dashboard so it can show each banner with its photo.
import { getImage } from 'astro:assets';
import { heroSlides } from '@/data/home';
import { heroPhoto } from '@/lib/assets';

export async function GET() {
  const list = await Promise.all(heroSlides.map(async (s, i) => ({
    id: s.id,
    n: i + 1,
    tab: s.tab,
    title: s.title,
    accent: s.accent ?? '',
    bullets: s.bullets ?? [],
    button: s.cta.label,
    link: s.cta.href,
    video: s.video ?? '',
    photo: s.photo ? (await getImage({ src: heroPhoto(s.photo)!, width: 480 })).src : '',
  })));
  return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } });
}
