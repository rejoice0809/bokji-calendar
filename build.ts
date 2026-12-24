import { mkdirSync, rmSync, writeFileSync, cpSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { site } from './src/site.config.ts';
import { makePages, chrome, pathOf, esc, type Page } from './src/templates.ts';
import { css } from './src/css.ts';

const root = new URL('.', import.meta.url).pathname;
const out = root + 'dist';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(root + 'public', out, { recursive: true });
const link = (id: string) => { if (!pathOf[id]) throw new Error(`없는 페이지로 가는 링크: ${id}`); return pathOf[id]; };
const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 10);
const style = css(), script = readFileSync(root + 'src/client/calc.js', 'utf8') + readFileSync(root + 'src/client/app.js', 'utf8');
const cssName = `/assets/style.${hash(style)}.css`, jsName = `/assets/app.${hash(script)}.js`;
mkdirSync(out + '/assets', { recursive: true });
writeFileSync(out + cssName, style); writeFileSync(out + jsName, script);
const { header, footer } = chrome(link);
const v = site.verification;

function html(p: Page) {
  const title = p.id === 'home' ? p.title : `${p.title} | ${site.name}`, url = site.baseUrl + p.path;
  const ads = site.ads.enabled && site.ads.client;
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${esc(p.desc)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="${p.jsonld && p.id !== 'home' ? 'article' : 'website'}"><meta property="og:site_name" content="${site.name}"><meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site.baseUrl}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffce3a"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
${v.google ? `<meta name="google-site-verification" content="${v.google}">` : ''}${v.naver ? `<meta name="naver-site-verification" content="${v.naver}">` : ''}
<link rel="preload" href="/fonts/bokji-num.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${cssName}"><link rel="stylesheet" href="/fonts/pretendard.css">
${ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.ads.client}" crossorigin="anonymous"></script>` : ''}
${(p.jsonld ?? []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('')}
</head><body>${header.replace(`data-nav="${p.id}"`, 'aria-current="page"').replace(/ data-nav="\w+"/g, '')}<main id="main">${p.main}</main>${footer}
<script src="${jsName}" defer></script>${ads ? '<script>document.querySelectorAll(".adsbygoogle").forEach(()=>(window.adsbygoogle=window.adsbygoogle||[]).push({}))</script>' : ''}</body></html>`.replace(/\n{2,}/g, '\n');
}

const pages = makePages(link);
for (const p of pages) { mkdirSync(out + p.path, { recursive: true }); writeFileSync(`${out}${p.path}index.html`, html(p)); }
writeFileSync(out + '/404.html', html({ id: '404', path: '/404.html', title: '찾는 페이지가 없어요', desc: '주소가 바뀌었거나 없는 페이지예요.', noindex: true, lastmod: site.asOf, main: `<div class="wrap page"><h1>찾는 페이지가 없어요</h1><p class="ans">주소가 바뀌었거나 잘못 적힌 것 같아요.</p><p><a class="btn" href="${link('calendar')}">날짜순 전체 목록 보기</a></p></div>` }));
writeFileSync(out + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${site.baseUrl}${p.path}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(out + '/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.baseUrl}/sitemap.xml\n`);
writeFileSync(out + '/CNAME', new URL(site.baseUrl).host + '\n');
writeFileSync(out + '/.nojekyll', '');
if (site.ads.enabled && site.ads.client) writeFileSync(out + '/ads.txt', `google.com, ${site.ads.client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
console.log(`${pages.length + 1}개 페이지를 dist에 만들었어요.`);
