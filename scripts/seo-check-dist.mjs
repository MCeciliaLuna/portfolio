#!/usr/bin/env node
// seo-check-dist.mjs — verificación estática post-build (solo lectura).
// Origen: Apéndice E del prompt maestro SEO (20/12/2026). Regex simple: no reemplaza a un parser HTML ni a los validadores de Google.
// Sale con código 1 si encuentra un P0. En este repo: npm run seo:check (después de npm run build).
// Uso: node seo-check-dist.mjs <carpeta_build> <https://dominio-canonico> [--allow-noindex=/gracias,/404]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const [dir, base, ...flags] = process.argv.slice(2);
if (!dir || !base) { console.error('Uso: node seo-check-dist.mjs <carpeta_build> <https://dominio> [--allow-noindex=/a,/b]'); process.exit(2); }
const allowNoindex = (flags.find(f => f.startsWith('--allow-noindex=')) || '').split('=')[1]?.split(',').filter(Boolean) ?? [];
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
// Los archivos de verificación de Search Console (google*.html) no son páginas
const files = walk(dir), htmls = files.filter(f => f.endsWith('.html') && !/\/google[\w-]*\.html$/.test(f));
const problems = []; const add = (sev, file, msg) => problems.push({ sev, file, msg });
const routeOf = f => '/' + relative(dir, f).replace(/index\.html$/, '').replace(/\.html$/, '');
const resolves = href => { const p = href.split('#')[0].split('?')[0]; if (!p || p === '/') return true;
  return [p, p + '.html', join(p, 'index.html')].some(c => existsSync(join(dir, c)) && statSync(join(dir, c)).isFile()); };

for (const f of htmls) {
  const html = readFileSync(f, 'utf8'), route = routeOf(f), bytes = Buffer.byteLength(html);
  if (bytes > 2 * 1024 * 1024) add('P1', route, `HTML pesa ${bytes} bytes (>2 MB)`);
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]?.trim();
  if (!title) add('P1', route, 'sin <title> en HTML inicial');
  if (!/<meta[^>]+name=["']description["'][^>]*content=["'][^"']+/i.test(html)) add('P1', route, 'sin meta description');
  const canon = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)/i)?.[1];
  const noindexAutorizado = allowNoindex.some(a => route.startsWith(a));
  if (!canon) { if (!noindexAutorizado) {add('P1', route, 'sin canonical');} } else if (!canon.startsWith(base)) add('P0', route, `canonical fuera de ${base}: ${canon}`);
  if ((html.match(/rel=["']canonical["']/gi) || []).length > 1) add('P1', route, 'más de un canonical');
  if (!/<h1[\s>]/i.test(html)) add('P1', route, 'sin <h1> en HTML inicial');
  if (!/<html[^>]+lang=["']es-AR["']/i.test(html)) add('P2', route, '<html lang="es-AR"> ausente');
  if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html) && !allowNoindex.some(a => route.startsWith(a))) add('P0', route, 'noindex no autorizado');
  for (const k of ['og:title', 'og:description', 'og:url', 'og:image']) if (!new RegExp(`property=["']${k}["']`, 'i').test(html)) add('P2', route, `falta ${k}`);
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { JSON.parse(m[1]); } catch { add('P1', route, 'JSON-LD inválido'); } }
  for (const m of html.matchAll(/<a\s[^>]*href=["'](\/[^"']*)["']/gi)) if (!resolves(m[1])) add('P2', route, `enlace interno sin archivo: ${m[1]}`);
}
const sm = join(dir, 'sitemap.xml');
if (existsSync(sm)) {
  const x = readFileSync(sm, 'utf8');
  if (/<sitemapindex/i.test(x)) add('P1', 'sitemap.xml', 'es índice: verificar que no haya índices anidados');
  const locs = [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  if (locs.length > 50000) add('P1', 'sitemap.xml', '>50.000 URLs');
  locs.forEach(l => { if (!l.startsWith(base)) add('P0', 'sitemap.xml', `URL fuera de host canónico: ${l}`); });
  if (/<(priority|changefreq)>/i.test(x)) add('P3', 'sitemap.xml', 'priority/changefreq presentes (Google los ignora)');
  for (const m of x.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2}))?$/.test(m[1])) add('P2', 'sitemap.xml', `lastmod no W3C: ${m[1]}`);
} else add('P1', 'sitemap.xml', 'no existe en la carpeta de build (¿se genera en runtime?)');
if (!existsSync(join(dir, 'robots.txt'))) add('P1', 'robots.txt', 'no existe en la carpeta de build (¿se genera en runtime?)');
console.log(`HTML revisados: ${htmls.length}`);
problems.forEach(p => console.log(`${p.sev}\t${p.file}\t${p.msg}`));
process.exit(problems.some(p => p.sev === 'P0') ? 1 : 0);
