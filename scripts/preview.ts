// 공개하기 전에 휴대폰에서 볼 수 있도록 모든 페이지를 HTML 한 파일로 묶는다. 결과: preview/index.html
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { makePages, chrome, pathOf } from '../src/templates.ts';
import { css } from '../src/css.ts';
const root = new URL('..', import.meta.url).pathname;
const link = (id: string) => { if (!pathOf[id]) throw new Error(id); return '#' + id; };
const font = readFileSync(root + 'public/fonts/bokji-num.woff2').toString('base64');
const pages = makePages(link), { header, footer } = chrome(link);
const js = readFileSync(root + 'src/client/calc.js', 'utf8') + readFileSync(root + 'src/client/app.js', 'utf8');
const router = `{
  const views = [...document.querySelectorAll('[data-view]')], navs = [...document.querySelectorAll('[data-nav]')];
  const go = (move) => {
    const id = location.hash.slice(1), v = views.find((x) => x.dataset.view === id) || views[0];
    views.forEach((x) => { x.hidden = x !== v; });
    navs.forEach((a) => a.dataset.nav === v.dataset.view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (move) scrollTo(0, 0);
  };
  addEventListener('hashchange', () => go(true)); go(false);
}`;
const hot = readFileSync(root + 'scripts/preview-hot.html', 'utf8').trim();
const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>복지달력 2027</title>
<meta name="claude:search" content="2027년에 바뀌거나 새로 생기는 복지사업 43개를 시작하는 날짜로 정리한 안내 사이트의 미리보기예요. 일력을 넘기며 날짜별 사업을 보고, 확정 현황, 내 상황으로 찾기, 중위소득 계산기, 출생일별 지원금 계산기를 쓸 수 있어요. 노란 벽에 걸린 흰 일력처럼 생겼어요. 정부와 관계없는 비공식 안내예요.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css">
<style>${css().replace('url(/fonts/bokji-num.woff2)', `url(data:font/woff2;base64,${font})`)}</style></head>
<body>${header.replace('정부와 관계없는 개인 안내 사이트예요', '공개 전 미리보기예요. 정부와 관계없어요').replace('href="#main"', 'href="#home"')}<main id="main">${pages.map((p) => `<div data-view="${p.id}"${p.id === 'home' ? '' : ' hidden'}>${p.main}</div>`).join('\n')}</main>${footer}
<script>${js}${router}</script>
${hot}</body></html>`;
mkdirSync(root + 'preview', { recursive: true });
writeFileSync(root + 'preview/index.html', html);
console.log(`미리보기 ${pages.length}쪽, ${Math.round(html.length / 1024)}KB`);
