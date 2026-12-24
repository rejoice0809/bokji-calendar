import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { programs } from '../src/data/index.ts';
import { cats, statuses, slots } from '../src/site.config.ts';
import { makePages, pathOf } from '../src/templates.ts';

const ctx: any = {}; vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../src/client/calc.js', import.meta.url), 'utf8') + ';this.api={MEDIAN,incomePct,birthSum,firstTwoYears}', ctx);
const { MEDIAN, incomePct, birthSum, firstTwoYears } = ctx.api;
const num = (s: string) => Number(s.replace(/[^\d]/g, ''));

test('사업 이름과 주소가 겹치지 않고 필수 내용이 있다', () => {
  assert.equal(new Set(programs.map((p) => p.slug)).size, programs.length);
  for (const p of programs) {
    assert.ok(cats[p.cat] && statuses[p.status] && slots[p.slot], p.slug);
    assert.ok(p.sources.length && p.who.length && p.how.length && p.faq.length >= 2 && p.official.length, p.slug);
    assert.ok(p.compare.rows.every((r) => r.length === p.compare.head.length && r.every((c) => c)), p.slug + ' 표');
    for (const b of p.blocks ?? []) assert.ok(!b.table || b.table.rows.every((r) => r.length === b.table!.head.length), p.slug + ' ' + b.h);
    for (const s of p.sources) assert.match(s.url, /^https:\/\/[^/]+\/.+/, p.slug);
    assert.ok(p.title.length <= 48, `${p.slug} 제목 ${p.title.length}자`);
    assert.ok(p.desc.length >= 60 && p.desc.length <= 160, `${p.slug} 설명 ${p.desc.length}자`);
    assert.match(p.recheck, /^20\d\d-\d\d-\d\d$/); assert.ok(p.recheck > p.checked);
    if (p.status !== 'fixed' && p.slug !== 'x') assert.ok(p.unknown.length, p.slug + ' 아직 모르는 것');
  }
});
test('사람이 읽는 글에 긴 줄표나 물결 겹침이 없다', () => {
  const all = JSON.stringify(programs); assert.doesNotMatch(all, /[—–]/);
});
test('기준 중위소득의 급여별 기준이 비율과 맞는다', () => {
  const p = programs.find((x) => x.slug === 'median-income')!;
  p.compare.rows.forEach((r, i) => {
    const m = num(r[1]); assert.equal(m, MEDIAN[i + 1]);
    [32, 40, 48, 50].forEach((pc, j) => assert.ok(Math.abs(num(r[j + 2]) - m * pc / 100) <= 1.5, `${r[0]} ${pc}% ${r[j + 2]}`));
  });
  for (const r of p.blocks![0].table!.rows) [60, 75, 100, 120, 150].forEach((pc, j) => assert.equal(num(r[j + 1]), Math.round(MEDIAN[parseInt(r[0])] * pc / 100)));
});
test('올해와 내년 금액의 차이가 맞는다', () => {
  for (const slug of ['long-term-care', 'livelihood-benefit', 'education-benefit']) for (const r of programs.find((x) => x.slug === slug)!.compare.rows) assert.equal(num(r[2]) - num(r[1]), num(r[3]), `${slug} ${r[0]}`);
});
test('최저임금과 구직급여 하한액', () => {
  assert.equal(10700 * 209, 2236300); assert.equal(10320 * 209, 2156880); assert.equal(10700 * .8 * 8, 68480); assert.equal(68480 * 30, 2054400); assert.equal(66048 * 30, 1981440);
});
test('계산기', () => {
  assert.equal(Math.round(incomePct(1, 273.6042)), 100);
  assert.equal(birthSum('b271', 1, 0).neuSum, 4840); assert.equal(birthSum('b271', 1, 0).oldSum, 3560);
  assert.equal(birthSum('b272', 3, 1).neuSum, 2000 + 30 * 156 + 720); assert.equal(birthSum('b26', 2, 0).neu, null); assert.equal(birthSum('b26', 2, 0).oldSum, 3660);
  assert.equal(firstTwoYears(1, 0).n, 2200); assert.equal(firstTwoYears(1, 0).o, 2240);
});
test('광고를 켜기 전에는 광고 코드가 한 줄도 없다', () => {
  for (const p of makePages((id) => pathOf[id])) assert.doesNotMatch(p.main, /adsbygoogle|class="ad"/);
});
