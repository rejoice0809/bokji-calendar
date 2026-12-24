import type { Program, SlotKey, StatusKey, CatKey, Source, Block } from './types.ts';
import { site, statuses, cats, slots } from './site.config.ts';
import { programs } from './data/index.ts';
import { etc } from './data/etc.ts';
import { updates } from './data/updates.ts';

export interface Page { id: string; path: string; title: string; desc: string; main: string; jsonld?: object[]; noindex?: boolean; lastmod: string }

export const slotOrder: SlotKey[] = ['0101', '01', '0121', 'q1', '03', '04', '0421', '06', '0701', '07', '09', 'h2', 'tbd'];
export const statusOrder: StatusKey[] = ['fixed', 'budget', 'notice', 'bill', 'plan'];
export const catOrder: CatKey[] = ['child', 'senior', 'living', 'disability', 'youth', 'work', 'health'];
/** 1월 1일처럼 항목이 많은 날에 먼저 보여 줄 순서 */
const first = ['minimum-wage', 'median-income', 'child-allowance-under-10', 'pension-credit', 'rent-tax-credit', 'livelihood-benefit', 'food-voucher', 'rural-basic-income', 'senior-jobs', 'childcare-helper'];
const rank = (p: Program) => { const i = first.indexOf(p.slug); return i < 0 ? 99 : i; };
export const bySlot = (k: SlotKey) => programs.filter((p) => p.slot === k).sort((a, b) => rank(a) - rank(b));

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** 링크 표시를 뺀 글자만 */
export const plain = (s: string) => s.replace(/\[([^\]]+)\]\(#[\w-]+\)/g, '$1');
export const koDate = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return `${y}년 ${m}월 ${dd}일`; };

export const pathOf: Record<string, string> = {
  home: '/', calendar: '/calendar/', status: '/status/', find: '/find/', income: '/income/', birth: '/birth/',
  more: '/more/', about: '/about/', privacy: '/privacy/', updates: '/updates/',
  ...Object.fromEntries(catOrder.map((c) => [c, `/${c}/`])),
  ...Object.fromEntries(programs.map((p) => [p.slug, `/${p.cat}/${p.slug}/`])),
};

/** 소득 기준(중위소득 %)과 해당 사업 */
export const incomeLines: [number, string, string][] = [
  [32, '생계급여', 'livelihood-benefit'], [40, '의료급여', 'median-income'], [48, '주거급여', 'housing-benefit'], [50, '교육급여', 'education-benefit'], [50, '청년내일저축계좌', 'youth-tomorrow-savings'],
  [66, '한부모가족 복지급여', 'single-parent'], [75, '아이돌봄 85% 지원', 'childcare-helper'], [100, '청년월세 지원', 'youth-rent'], [120, '아이돌봄 60% 지원', 'childcare-helper'], [150, '우리아이자립펀드 정부 지원', 'child-fund'], [250, '아이돌봄 15% 지원', 'childcare-helper'],
];

/** 같은 템플릿으로 실제 사이트와 한 파일짜리 미리보기를 만든다. 링크 만드는 방법만 다르다. */
export function makePages(link: (id: string) => string): Page[] {
  const chip = (s: StatusKey) => `<span class="st st-${s}">${statuses[s].label}</span>`;
  const ad = (slot: keyof typeof site.ads.slots) => site.ads.enabled && site.ads.client && site.ads.slots[slot]
    ? `<aside class="ad" aria-label="광고"><p>광고</p><ins class="adsbygoogle" data-ad-client="${site.ads.client}" data-ad-slot="${site.ads.slots[slot]}" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>` : '';
  const table = (t: { head: string[]; rows: string[][]; note?: string }, strongLast = false) => {
    const n = t.head.length;
    return `${n >= 5 ? '<p class="swipe">표를 옆으로 밀면 더 보여요</p>' : ''}<div class="scroll${n >= 5 ? ' wide' : ''}" tabindex="0" role="region" aria-label="${esc(t.head[0])}별 표"><table class="c${n}${strongLast ? ' cmp' : ''}"><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => i ? `<td>${esc(c).replace(/[\d,.]*\d(?:만 [\d,]+)?(?:원|만 원|천 원|%)?/g, '<span class="nw">$&</span>')}</td>` : `<th scope="row" class="name">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}`;
  };
  const ul = (a: string[]) => `<ul>${a.map((x) => `<li>${rich(x)}</li>`).join('')}</ul>`;
  const block = (b: Block) => `<h2>${esc(b.h)}</h2>${(b.p ?? []).map((x) => `<p>${rich(x)}</p>`).join('')}${b.ul ? ul(b.ul) : ''}${b.table ? table(b.table) : ''}`;
  const src = (s: Source) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.t)}</a> <span>${esc(s.org)}${s.date ? `, ${koDate(s.date)}` : ''}</span></li>`;
  const row = (p: Program, when = true) => `<li><a href="${link(p.slug)}"><b>${esc(p.name)}</b>${chip(p.status)}<span>${esc(p.line)}</span>${when ? `<small>${esc(p.when)}</small>` : ''}</a></li>`;
  const list = (ps: Program[], when = true) => `<ul class="rows">${ps.map((p) => row(p, when)).join('')}</ul>`;
  const leaf = (k: SlotKey, cls = '') => {
    const s = slots[k];
    return `<div class="leaf ${s.kind}${s.day.length > 3 ? ' long' : ''} ${cls}"><i aria-hidden="true"></i><p class="mon">2027년${s.month ? ` ${s.month}` : ''}</p><p class="num">${s.day}</p><p class="wk">${s.week}</p></div>`;
  };
  const crumb = (items: [string, string | null][]) => `<nav class="crumb" aria-label="현재 위치">${items.map(([t, id]) => id ? `<a href="${link(id)}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`).join('<i aria-hidden="true">›</i>')}</nav>`;
  const official = (p: Program) => `<ul class="call">${p.official.map((o) => `<li>${o.url ? `<a href="${o.url}" rel="noopener" target="_blank">${esc(o.t)} 바로가기</a>` : esc(o.t)}${o.tel ? ` <a class="tel" href="tel:${o.tel}">${o.tel}</a>` : ''}</li>`).join('')}</ul>`;
  /** 본문 안의 [글자](#페이지이름)을 링크로 바꾼다 */
  const rich = (t: string) => esc(t).replace(/\[([^\]]+)\]\(#([\w-]+)\)/g, (_, a, id) => `<a href="${link(id)}">${a}</a>`);
  const pages: Page[] = [];
  const n = programs.length;
  const count = (s: StatusKey) => programs.filter((p) => p.status === s).length;

  // 첫 화면
  const sheets = slotOrder.map((k, i) => {
    const ps = bySlot(k); if (!ps.length) return '';
    return `<section class="sheet" data-slot="${k}"${i ? '' : ' data-on'} aria-label="${slots[k].label}">${leaf(k)}<div class="on"><p class="cnt">${k === 'tbd' ? '날짜를 기다리는' : `${slots[k].label}에 바뀌는`} 것 <b>${ps.length}가지</b></p>${`<ul>${ps.slice(0, 6).map((p) => `<li><a href="${link(p.slug)}"><b>${esc(p.name)}</b>${chip(p.status)}<span>${esc(p.line)}</span></a></li>`).join('')}</ul>`}${ps.length > 6 ? `<a class="more" href="${link('calendar')}">${ps.length - 6}가지 더 보기</a>` : ''}</div></section>`;
  }).join('');
  pages.push({
    id: 'home', path: '/', title: `${site.name}, 언제부터 무엇이 바뀌는지 날짜로 보는 복지`, lastmod: site.asOf,
    desc: `2027년에 바뀌거나 새로 생기는 복지사업 ${n}개를 시작하는 날짜로 정리했어요. 확정된 것과 국회 통과 전인 것을 나눠서 금액, 대상, 신청 방법을 알려 드려요.`,
    main: `<section class="hero"><div class="wrap"><div class="lead"><h1>2027년 복지, 날짜를 넘겨 보세요</h1><p>바뀌거나 새로 생기는 사업 ${n}개를 시작하는 날에 맞춰 적었어요.</p></div>
<div class="pad" data-cal>${sheets}</div>
<div class="turn" data-turn hidden><button type="button" data-prev>앞 장</button><div class="days" role="group" aria-label="날짜 고르기">${slotOrder.filter((k) => bySlot(k).length).map((k) => `<button type="button" data-go="${k}">${slots[k].label}</button>`).join('')}</div><button type="button" data-next>다음 장</button></div></div></section>
<section class="wrap band"><h2>지금 챙길 것</h2><div class="now">
<a href="${link('food-voucher')}"><b>농식품 바우처 신청을 받고 있어요</b><span>생계급여를 받는 가구 가운데 아이, 임산부, 청년이 있으면 1인 가구 월 5만 원이에요.</span></a>
<a href="${link('marriage-grant')}"><b>혼인신고는 해가 바뀌면 혜택이 달라요</b><span>12월 31일까지는 세액공제, 1월 1일부터는 지원금 100만 원이에요.</span></a>
<a href="${link('status')}"><b>아동기본수당은 아직 확정이 아니에요</b><span>국회 통과 전인 사업이 ${count('bill')}개 있어요. 확정 현황에서 구분해 보세요.</span></a></div></section>
<section class="wrap band"><h2>분야로 보기</h2><ul class="cats">${catOrder.map((c) => `<li><a href="${link(c)}"><b>${cats[c].name}</b><span>${cats[c].desc}</span><em>${programs.filter((p) => p.cat === c).length}개</em></a></li>`).join('')}</ul></section>
${ad('list')}
<section class="tools"><div class="wrap"><h2>내 경우를 넣어 보세요</h2><div class="three">
<a href="${link('find')}"><b>내 상황으로 찾기</b><span>해당하는 것만 누르면 읽어 볼 사업을 추려 드려요.</span></a>
<a href="${link('income')}"><b>중위소득 계산기</b><span>우리 집 소득이 몇 %인지, 어떤 지원 기준에 드는지 봐요.</span></a>
<a href="${link('birth')}"><b>출생일별 지원금</b><span>2026년생과 2027년생이 받는 돈을 나란히 놓고 봐요.</span></a></div></div></section>
<section class="wrap band"><h2>얼마나 정해졌나요</h2><p>${n}개 가운데 ${count('fixed')}개가 확정됐어요. 나머지는 단계를 나눠 적었어요.</p>${bar()}<p><a class="btn" href="${link('status')}">확정 현황 모두 보기</a></p></section>`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.baseUrl, inLanguage: 'ko' }],
  });
  function bar() {
    return `<div class="sbar">${statusOrder.map((s) => `<div style="flex:${count(s)}" class="b-${s}"><b>${count(s)}</b></div>`).join('')}</div><ul class="skey">${statusOrder.map((s) => `<li>${chip(s)}<span>${statuses[s].long}</span></li>`).join('')}</ul>`;
  }

  // 분야별
  for (const c of catOrder) {
    const ps = programs.filter((p) => p.cat === c).sort((a, b) => slotOrder.indexOf(a.slot) - slotOrder.indexOf(b.slot));
    pages.push({
      id: c, path: pathOf[c], title: `2027년 ${cats[c].name} 복지, 달라지는 ${ps.length}가지`, lastmod: site.asOf,
      desc: `2027년에 달라지는 ${cats[c].name} 지원 ${ps.length}가지를 시작하는 순서로 정리했어요. ${ps.slice(0, 4).map((p) => p.name).join(', ')} 등이 있어요.`,
      main: `<div class="wrap page">${crumb([['처음', 'home'], [cats[c].name, null]])}<h1>2027년 ${cats[c].name}, 달라지는 ${ps.length}가지</h1><p class="ans">${cats[c].desc}이에요. 시작하는 날이 빠른 것부터 놓았어요.</p>${list(ps.slice(0, 5))}${ad('list')}${ps.length > 5 ? list(ps.slice(5)) : ''}<h2>다른 분야</h2><ul class="pills">${catOrder.filter((x) => x !== c).map((x) => `<li><a href="${link(x)}">${cats[x].name}</a></li>`).join('')}</ul></div>`,
    });
  }

  // 사업별
  for (const p of programs) {
    const rel = programs.filter((q) => q !== p).map((q) => ({ q, s: (q.cat === p.cat ? 2 : 0) + q.tags.filter((t) => t !== 'all' && p.tags.includes(t)).length })).sort((a, b) => b.s - a.s).slice(0, 4).map((x) => x.q);
    pages.push({
      id: p.slug, path: pathOf[p.slug], title: p.title, desc: p.desc, lastmod: p.checked,
      main: `<article class="wrap page prog">${crumb([['처음', 'home'], [cats[p.cat].name, p.cat], [p.name, null]])}
<header><h1>2027년 ${esc(p.name)}</h1><p class="ans">${esc(p.answer)}</p></header>
<div class="cols"><aside class="side">${leaf(p.slot, 'mini')}<div><p class="stl">${chip(p.status)}</p><p>${esc(p.statusNote)}</p><p class="when"><b>시작</b> ${esc(p.when)}</p></div></aside>
<div class="body"><h2>무엇이 바뀌나요</h2>${table(p.compare, true)}${ad('article1')}
<h2>누가 받을 수 있나요</h2>${ul(p.who)}
<h2>어떻게 신청하나요</h2><ol>${p.how.map((x) => `<li>${rich(x)}</li>`).join('')}</ol>
${(p.blocks ?? []).map(block).join('')}
${p.unknown.length ? `<div class="tba"><h2>아직 모르는 것</h2>${ul(p.unknown)}</div>` : ''}
<h2>자주 묻는 것</h2>${p.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${rich(f.a)}</p></details>`).join('')}
${ad('article2')}
<h2>신청하고 물어볼 곳</h2>${official(p)}
<h2>출처</h2><ul class="src">${p.sources.map(src).join('')}</ul><p class="note">${koDate(p.checked)}에 확인했어요. 정부와 관계없는 개인 사이트라서, 신청하기 전에 위의 공식 안내를 꼭 확인하세요.</p></div></div>
<h2>함께 볼 만한 것</h2>${list(rel)}</article>`,
      jsonld: [
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['처음', '/'], [cats[p.cat].name, pathOf[p.cat]], [p.name, pathOf[p.slug]]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.baseUrl + u })) },
        { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.desc, dateModified: p.checked, inLanguage: 'ko', mainEntityOfPage: site.baseUrl + pathOf[p.slug], author: { '@type': 'Organization', name: site.name, url: site.baseUrl }, publisher: { '@type': 'Organization', name: site.name } },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) },
      ],
    });
  }

  // 날짜별
  pages.push({
    id: 'calendar', path: '/calendar/', title: '2027년 달라지는 복지 날짜순 전체 목록', lastmod: site.asOf,
    desc: `2027년 1월 1일부터 하반기까지, 달라지는 복지사업 ${n}개를 시작하는 날짜 순서로 모두 볼 수 있어요.`,
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['날짜별 전체', null]])}<h1>날짜순으로 모두 보기</h1><p class="ans">${n}개 사업을 시작하는 날에 맞춰 놓았어요. 국회 통과 전이거나 계획인 것은 목표 날짜예요.</p>${slotOrder.map((k) => { const ps = bySlot(k); return ps.length ? `<section class="day">${leaf(k, 'mini')}<div>${`<h2 class="vh">${slots[k].label}</h2>`}${list(ps, false)}</div></section>` : ''; }).join('')}</div>`,
  });

  // 확정 현황
  pages.push({
    id: 'status', path: '/status/', title: '2027년 복지 확정 현황, 정해진 것과 아직인 것', lastmod: site.asOf,
    desc: `2027년 복지사업 ${n}개가 확정, 예산 확정, 고시 예정, 국회 통과 전, 계획 단계 가운데 어디에 있는지 한눈에 보여 드려요.`,
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['확정 현황', null]])}<h1>정해진 것과 아직인 것</h1><p class="ans">${koDate(site.asOf)} 기준으로 ${n}개 가운데 ${count('fixed')}개가 확정됐고, ${count('bill')}개는 국회 통과를 기다리고 있어요.</p>${bar()}${[...statusOrder].reverse().map((s) => `<h2>${statuses[s].label} ${count(s)}개</h2><ul class="rows plain">${programs.filter((p) => p.status === s).map((p) => `<li><a href="${link(p.slug)}"><b>${esc(p.name)}</b><span>${esc(p.statusNote)}</span><small>${esc(p.when)}</small></a></li>`).join('')}</ul>`).join('')}</div>`,
  });

  // 찾기
  const conds: [string, string, string][] = [
    ['preg', '임신 중이거나 2027년에 아이가 태어나요', 'baby preg'], ['kid', '초등학생 이하 아이가 있어요', 'kid'], ['teen', '중고등학생이 있어요', 'teen'], ['single', '한부모예요', 'single'], ['newly', '결혼할 예정이에요', 'newly'],
    ['student', '대학생이에요', 'student'], ['youth', '만 19~34세예요', 'youth'], ['senior', '만 65세 이상이에요', 'senior'],
    ['employee', '회사에 다녀요', 'employee'], ['selfemp', '자영업이나 프리랜서예요', 'selfemp'], ['jobseeker', '일자리를 찾고 있어요', 'jobseeker'],
    ['low', '소득이 적은 편이에요', 'low'], ['renter', '월세로 살아요', 'renter'], ['rural', '군 지역에 살아요', 'rural'], ['disabled', '등록 장애인이 있어요', 'disabled'], ['veteran', '보훈 대상이에요', 'veteran'],
  ];
  pages.push({
    id: 'find', path: '/find/', title: '내 상황으로 2027년 복지 찾기', lastmod: site.asOf,
    desc: '나이, 가족, 일, 소득에서 해당하는 것만 누르면 2027년에 달라지는 복지사업 가운데 읽어 볼 것을 추려 드려요. 입력한 내용은 저장하지 않아요.',
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['내 상황으로 찾기', null]])}<h1>내 상황으로 찾기</h1><p class="ans">나나 우리 집에 해당하는 것을 모두 눌러 주세요. 누른 내용은 어디에도 보내거나 저장하지 않아요.</p>
<form data-find><fieldset class="picks"><legend class="vh">해당하는 상황</legend>${conds.map(([id, t, tags]) => `<label><input type="checkbox" id="f-${id}" value="${tags}" data-name="${esc(t)}"><span>${t}</span></label>`).join('')}</fieldset></form>
<h2 data-found aria-live="polite">누르면 여기에 나와요</h2><ul class="rows" data-results>${programs.map((p) => `<li data-tags="${p.tags.join(' ')}" hidden>${row(p).slice(4, -5)}</li>`).join('')}</ul>
<p class="note">읽어 볼 만한 사업을 추린 목록이에요. 실제 대상인지는 각 사업의 조건과 공식 안내에서 확인하세요.</p></div>`,
  });

  // 중위소득 계산기
  pages.push({
    id: 'income', path: '/income/', title: '2027년 중위소득 계산기, 우리 집은 몇 %일까', lastmod: site.asOf,
    desc: '가구원 수와 한 달 소득을 넣으면 2027년 기준 중위소득의 몇 %인지, 생계급여부터 아이돌봄까지 어떤 소득 기준에 드는지 바로 보여 드려요.',
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['중위소득 계산기', null]])}<h1>우리 집은 중위소득 몇 %일까</h1><p class="ans">함께 사는 가족 수와 한 달 소득을 넣어 보세요. 넣은 숫자는 어디에도 보내지 않아요.</p>
<form class="calc" data-income><div class="fld"><label for="in-n">가구원 수</label><select id="in-n">${[1, 2, 3, 4, 5, 6, 7].map((x) => `<option value="${x}"${x === 3 ? ' selected' : ''}>${x}명</option>`).join('')}</select></div><div class="fld"><label for="in-w">가족 모두의 한 달 소득(세전, 만 원)</label><input id="in-w" inputmode="numeric" autocomplete="off" value="350"></div></form>
<div class="out" aria-live="polite"><p class="big" data-pct></p><p data-pctnote></p><div class="ruler" data-ruler aria-hidden="true"></div><h2>소득 기준에 드는지 보기</h2><ul class="lines" data-lines>${incomeLines.map(([pct, name, id]) => `<li data-p="${pct}"><a href="${link(id)}">${name}</a><span>${pct}% 이하</span><b></b></li>`).join('')}</ul></div>
<h2>이렇게 읽어 주세요</h2><ul><li>월 소득만 넣은 어림값이에요. 실제 심사는 일해서 번 돈의 일부를 빼 주고, 집, 예금, 자동차를 소득으로 바꿔 더해요.</li><li>그래서 기준을 조금 넘게 나와도 될 수 있고, 재산이 많으면 기준 안이어도 안 될 수 있어요.</li><li>정확한 금액은 <a href="https://www.bokjiro.go.kr" target="_blank" rel="noopener">복지로</a> 모의계산이나 주민센터에서 확인하세요.</li></ul><p><a class="btn" href="${link('median-income')}">2027년 중위소득 표 보기</a></p></div>`,
  });

  // 출생일별 지원금
  pages.push({
    id: 'birth', path: '/birth/', title: '2026년생과 2027년생 지원금 비교 계산기', lastmod: site.asOf,
    desc: '아이가 태어나는 때와 순서, 사는 지역을 고르면 지금 제도와 2027년 새 제도에서 받는 돈을 나란히 비교해 드려요. 새 제도는 국회 통과 전이에요.',
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['출생일별 지원금', null]])}<h1>언제 태어나면 얼마를 받을까</h1><p class="ans">새 제도인 <a href="${link('child-basic-allowance')}">아동기본수당</a>과 <a href="${link('baby-welcome-grant')}">아이맞이지원금</a>은 아직 국회를 통과하지 못했어요. 통과했을 때를 가정한 비교예요.</p>
<form class="calc" data-birth><fieldset class="seg"><legend>태어나는 때</legend>${[['b26', '2026년'], ['b271', '2027년 1~6월'], ['b272', '2027년 7월 이후']].map(([v, t], i) => `<label><input type="radio" name="bt" id="${v}" value="${v}"${i === 1 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
<fieldset class="seg"><legend>몇째 아이</legend>${[1, 2, 3].map((x) => `<label><input type="radio" name="bo" id="bo${x}" value="${x}"${x === 1 ? ' checked' : ''}><span>${['첫째', '둘째', '셋째 이상'][x - 1]}</span></label>`).join('')}</fieldset>
<fieldset class="seg"><legend>사는 곳</legend><label><input type="radio" name="ba" id="ba0" value="0" checked><span>기본지역</span></label><label><input type="radio" name="ba" id="ba1" value="1"><span>우대지역</span></label></fieldset></form>
<div class="out" aria-live="polite"><p class="big" data-bsum></p><p data-bnote></p><div class="vs" data-bvs></div></div>
<h2>계산에 쓴 기준</h2><ul><li>만 0~1세에 어린이집을 이용하지 않고 집에서 돌보는 경우예요.</li><li>지금 제도는 첫만남이용권(첫째 200만 원, 둘째부터 300만 원), 부모급여(0세 월 100만 원, 1세 월 50만 원), 아동수당 월 10만 원으로 계산했어요. 비수도권의 아동수당 추가액은 넣지 않았어요.</li><li>새 제도는 아이맞이지원금, 아동기본수당(월 20만 원, 우대지역 30만 원), 0~1세 가정 돌봄 추가 월 30만 원으로 계산했어요.</li><li>둘 다 만 13세 생일 전달까지 156개월을 받는다고 보고 이 사이트가 더한 값이에요. 우대지역 목록은 아직 정해지지 않았어요.</li></ul></div>`,
  });

  // 그 밖에
  pages.push({
    id: 'more', path: '/more/', title: '2027년 그 밖에 달라지는 생활 지원', lastmod: site.asOf,
    desc: '천원의 아침밥, 온누리상품권, 초등 방과후 이용권, 그냥드림처럼 2027년에 달라지는 생활 지원을 짧게 모았어요.',
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['그 밖에', null]])}<h1>그 밖에 달라지는 생활 지원</h1><p class="ans">내용이 짧아서 한 줄씩 모았어요. 자세한 기준이 나오면 따로 페이지를 만들게요.</p><ul class="rows plain">${etc.map((e) => `<li><div><b>${esc(e.name)}</b>${chip(e.status)}<span>${esc(e.text)}</span><small><a href="${e.source.url}" target="_blank" rel="noopener">${esc(e.source.t)}</a> ${esc(e.source.org)}</small></div></li>`).join('')}</ul></div>`,
  });

  pages.push({
    id: 'about', path: '/about/', title: '복지달력 2027 소개와 내용을 확인하는 방법', lastmod: site.asOf,
    desc: '복지달력 2027은 정부와 관계없는 개인 안내 사이트예요. 어떤 자료로 확인하고, 확정 여부를 어떻게 나누고, 틀린 내용을 어떻게 고치는지 적었어요.',
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['소개', null]])}<h1>이 사이트는요</h1><p class="ans">2027년에 바뀌는 복지를 "언제부터, 누가, 얼마를" 기준으로 정리한 개인 안내 사이트예요. 정부나 공공기관과 관계가 없고, 신청을 대신 받지 않아요.</p>
<h2>어떻게 확인하나요</h2><ul><li>정부 발표와 법령을 먼저 보고, 언론 보도는 빠진 부분을 맞춰 볼 때 써요.</li><li>금액마다 출처를 적고, 이 사이트가 직접 계산한 값은 계산했다고 밝혀요.</li><li>아직 정해지지 않은 것은 "아직 모르는 것"에 따로 적어요.</li><li>발표 내용을 그대로 옮기지 않고 2026년과 비교해서 다시 써요.</li></ul>
<h2>확정 여부는 이렇게 나눠요</h2><ul class="skey">${statusOrder.map((s) => `<li>${chip(s)}<span>${statuses[s].long}</span></li>`).join('')}</ul>
<h2>언제 고치나요</h2><p>국회 통과, 고시, 접수 공고처럼 내용이 바뀌면 고치고 <a href="${link('updates')}">고친 기록</a>에 남겨요.</p>
<h2>광고</h2><p>${site.ads.enabled ? '운영비를 마련하려고 구글 애드센스 광고를 보여 드려요. 광고는 내용과 구분해서 표시하고, 광고 때문에 내용을 바꾸지 않아요.' : '지금은 광고가 없어요. 앞으로 광고를 넣게 되면 "광고"라고 표시하고, 광고 때문에 내용을 바꾸지 않을게요.'}</p></div>`,
  });
  pages.push({
    id: 'privacy', path: '/privacy/', title: '복지달력 2027 개인정보 처리방침', lastmod: site.asOf,
    desc: '복지달력 2027은 회원가입이 없고 계산기와 찾기에 넣은 내용을 저장하거나 보내지 않아요.',
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['개인정보 처리방침', null]])}<h1>개인정보 처리방침</h1><p class="ans">이 사이트는 회원가입이 없고, 이름이나 연락처를 묻지 않아요.</p>
<h2>계산기와 찾기에 넣은 내용</h2><p>모두 지금 보고 있는 기기 안에서만 계산해요. 서버로 보내거나 저장하지 않고, 화면을 닫으면 사라져요.</p>
<h2>자동으로 남는 기록</h2><p>사이트를 보여 주는 서버(GitHub Pages)가 보안을 위해 접속한 IP 주소 같은 기술 정보를 남길 수 있어요. 이 사이트 운영자는 그 기록을 따로 모으지 않아요.</p>
<h2>쿠키와 광고</h2>${site.ads.enabled ? `<p>구글 같은 제3자 광고 사업자가 쿠키를 써서, 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 보여 줄 수 있어요. <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">구글 광고 설정</a>에서 맞춤 광고를 끌 수 있어요.</p>` : '<p>지금은 쿠키를 쓰지 않고 광고도 없어요. 광고를 시작하면 어떤 쿠키를 쓰는지와 끄는 방법을 이곳에 먼저 적을게요.</p>'}
<h2>다른 사이트로 가는 링크</h2><p>복지로 같은 공식 사이트로 가는 링크가 있어요. 그곳에서는 그 사이트의 방침이 적용돼요.</p><p class="note">${koDate(site.asOf)}부터 적용해요.</p></div>`,
  });
  pages.push({
    id: 'updates', path: '/updates/', title: '복지달력 2027 고친 기록', lastmod: site.asOf,
    desc: '복지달력 2027에서 언제 어떤 내용을 고쳤는지 날짜순으로 남겨요.',
    main: `<div class="wrap page">${crumb([['처음', 'home'], ['고친 기록', null]])}<h1>고친 기록</h1><p class="ans">내용이 바뀌면 날짜와 함께 적어 둬요.</p><ul class="rows plain">${updates.map((u) => `<li><div><b>${koDate(u.date)}</b><span>${esc(u.text)}</span></div></li>`).join('')}</ul></div>`,
  });
  return pages;
}

export function chrome(link: (id: string) => string) {
  const nav: [string, string][] = [['calendar', '날짜별'], ['status', '확정 현황'], ['find', '내 상황으로 찾기'], ['income', '중위소득 계산기'], ['birth', '출생일별 지원금']];
  return {
    header: `<a class="skip" href="#main">본문으로 가기</a><p class="off">정부와 관계없는 개인 안내 사이트예요</p><header class="top"><div class="wrap"><a class="logo" href="${link('home')}"><svg viewBox="0 0 28 30" width="28" height="30" aria-hidden="true"><path d="M2 4h24v20l-7 4H2z" fill="#fff"/><path d="M19 28v-4h7z" fill="#e8b400"/><path d="M2 4h24v6H2z" fill="#d92b2b"/><path d="M8 1v6M20 1v6" stroke="#1c1a17" stroke-width="2.4" stroke-linecap="round"/></svg>복지달력 2027</a><nav aria-label="주요 메뉴">${nav.map(([id, t]) => `<a href="${link(id)}" data-nav="${id}">${t}</a>`).join('')}</nav></div></header>`,
    footer: `<footer class="foot"><div class="wrap"><p><b>복지달력 2027</b>은 정부와 관계없는 개인 안내 사이트예요. 여기서 신청을 받지 않고, 개인정보나 돈을 요구하지 않아요. 신청하기 전에 공식 안내를 확인하세요.</p><nav aria-label="분야">${catOrder.map((c) => `<a href="${link(c)}">${cats[c].name}</a>`).join('')}<a href="${link('more')}">그 밖에</a></nav><nav aria-label="안내"><a href="${link('about')}">소개</a><a href="${link('updates')}">고친 기록</a><a href="${link('privacy')}">개인정보 처리방침</a></nav><p>${koDate(site.asOf)}에 마지막으로 확인했어요.</p></div></footer>`,
  };
}
