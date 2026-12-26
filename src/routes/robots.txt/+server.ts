import { site } from '#lib/site.js';

export const prerender = true;

/** Пока сайт черновик, он закрыт от индексации целиком. */
export function GET() {
	const body = site.draft
		? 'User-agent: *\nDisallow: /\n'
		: `User-agent: *\nDisallow:\n\nSitemap: ${site.url}/sitemap.xml\n`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
