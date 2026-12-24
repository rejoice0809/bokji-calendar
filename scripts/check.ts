// 공개 전 점검: 데이터 빠짐, 끊어진 내부 링크, 다시 확인할 날짜가 지난 사업.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { programs } from '../src/data/index.ts';
const dist = new URL('../dist', import.meta.url).pathname;
const errors: string[] = [], warns: string[] = [];
const files: string[] = [];
(function walk(d: string) { for (const f of readdirSync(d)) { const p = `${d}/${f}`; statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(dist);
const linked = new Set<string>();
for (const f of files) {
  const h = readFileSync(f, 'utf8'), name = f.slice(dist.length);
  for (const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { const u = m[1].split('#')[0]; linked.add(u); if (!existsSync(dist + (u.endsWith('/') ? u + 'index.html' : u))) errors.push(`${name}: 없는 주소 ${u}`); }
  if ((h.match(/<h1/g) ?? []).length !== 1) errors.push(`${name}: h1이 하나가 아니에요`);
  if (/undefined|NaN|\]\(#/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) errors.push(`${name}: 빠진 값이 보여요`);
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); if (new Set(ids).size !== ids.length) errors.push(`${name}: id가 겹쳐요`);
}
for (const f of files) { const u = f.slice(dist.length).replace('index.html', ''); if (!linked.has(u) && u !== '/404.html') errors.push(`${u}: 어디에서도 연결되지 않아요`); }
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
for (const p of programs) if (p.recheck <= today) warns.push(`${p.recheck} ${p.name} (${p.slug}): 다시 확인할 날짜가 지났어요. ${p.statusNote}`);
warns.sort().forEach((w) => console.log('확인 필요  ' + w)); errors.forEach((e) => console.log('오류  ' + e));
const soon = programs.filter((p) => p.recheck > today).sort((a, b) => a.recheck.localeCompare(b.recheck)).slice(0, 5);
console.log(`페이지 ${files.length}개, 오류 ${errors.length}개, 지금 다시 볼 사업 ${warns.length}개`);
console.log('다음에 볼 것: ' + soon.map((p) => `${p.recheck} ${p.name}`).join(', '));
if (errors.length) process.exit(1);
