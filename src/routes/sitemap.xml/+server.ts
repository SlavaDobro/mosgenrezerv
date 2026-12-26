import { site } from '#lib/site.js';

export const prerender = true;

const pages = ['/', '/policy'];

export function GET() {
	const urls = pages.map((p) => `\t<url><loc>${site.url}${p}</loc></url>`).join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
