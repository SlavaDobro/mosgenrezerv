import { hidden, site } from '#lib/site.js';

export const prerender = true;

/** Черновик и демо-сборка закрыты от индексации целиком. */
export function GET() {
	const body = hidden
		? 'User-agent: *\nDisallow: /\n'
		: `User-agent: *\nDisallow:\n\nSitemap: ${site.url}/sitemap.xml\n`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
