{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const won = (m) => m.toLocaleString('ko-KR') + '만 원';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 달력 넘기기
  const cal = $('[data-cal]');
  if (cal) {
    const sheets = $$('.sheet', cal), turn = $('[data-turn]'), chips = $$('[data-go]', turn), row = $('.days', turn);
    cal.classList.add('js'); turn.hidden = false;
    let at = 0;
    const show = (i, tear) => {
      i = (i + sheets.length) % sheets.length; if (i === at && tear) return;
      const old = sheets[at];
      sheets.forEach((s, j) => s.toggleAttribute('data-on', j === i));
      chips.forEach((c, j) => c.setAttribute('aria-pressed', j === i));
      if (tear && !calm) {
        $$('.ghost', cal).forEach((g) => g.remove());
        const g = old.cloneNode(true); g.className = 'sheet ghost'; g.removeAttribute('data-on'); g.setAttribute('aria-hidden', 'true'); g.inert = true;
        cal.append(g); g.addEventListener('animationend', () => g.remove());
      }
      at = i;
      const c = chips[i]; row.scrollTo({ left: c.offsetLeft - row.clientWidth / 2 + c.offsetWidth / 2, behavior: calm || !tear ? 'auto' : 'smooth' });
    };
    // 지난 날짜는 넘긴 상태로 시작한다
    const start = { '0101': '2027-01-01', '01': '2027-01-31', '0121': '2027-01-21', q1: '2027-03-31', '03': '2027-03-31', '04': '2027-04-30', '0421': '2027-04-21', '06': '2027-06-30', '0701': '2027-07-01', '07': '2027-07-31', '09': '2027-09-30', h2: '2027-12-31' };
    const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const i0 = sheets.findIndex((s) => !start[s.dataset.slot] || start[s.dataset.slot] >= today);
    show(i0 < 0 ? 0 : i0, false);
    $('[data-prev]', turn).onclick = () => show(at - 1, true);
    $('[data-next]', turn).onclick = () => show(at + 1, true);
    chips.forEach((c, i) => c.onclick = () => show(i, true));
  }

  // 내 상황으로 찾기
  const find = $('[data-find]');
  if (find) {
    const box = $('[data-results]'), items = $$('li[data-tags]', box), head = $('[data-found]'), order = new Map(items.map((x, i) => [x, i]));
    // 가족이나 나이처럼 꼭 맞아야 하는 조건. 하나라도 골랐는데 사업의 조건과 겹치지 않으면 뺀다.
    const must = ['baby', 'preg', 'kid', 'teen', 'single', 'newly', 'student', 'youth', 'senior', 'disabled', 'veteran', 'rural'];
    const run = () => {
      const on = $$('input:checked', find), mine = on.flatMap((c) => c.value.split(' ')).filter((t) => must.includes(t));
      const hit = items.map((li) => {
        const tags = li.dataset.tags.split(' '), why = on.filter((c) => c.value.split(' ').some((t) => tags.includes(t)));
        const need = tags.filter((t) => must.includes(t)), all = tags.includes('all');
        const off = !all && mine.length && need.length && !need.some((t) => mine.includes(t));
        return { li, n: off ? 0 : why.length, all };
      });
      hit.forEach((h) => { h.li.hidden = !on.length || !(h.n || h.all); });
      hit.sort((a, b) => b.n - a.n || order.get(a.li) - order.get(b.li)).forEach((h) => box.append(h.li));
      const n = hit.filter((h) => !h.li.hidden).length;
      head.textContent = on.length ? `읽어 볼 만한 사업 ${n}개` : '누르면 여기에 나와요';
    };
    find.addEventListener('change', run); find.addEventListener('submit', (e) => e.preventDefault()); run();
  }

  // 중위소득 계산기
  const inc = $('[data-income]');
  if (inc) {
    const lines = $$('[data-lines] li'), ruler = $('[data-ruler]');
    ruler.innerHTML = '<i></i>' + [32, 50, 100, 150].map((p) => `<span style="left:${p / 2}%">${p}%</span>`).join('');
    const run = () => {
      const n = +$('#in-n').value, raw = $('#in-w').value.replace(/[^\d.]/g, ''), w = parseFloat(raw);
      const ok = raw !== '' && w >= 0, p = ok ? incomePct(n, w) : 0;
      $('[data-pct]').textContent = ok ? `중위소득의 약 ${p < 1000 ? Math.round(p) : '1000'}%${p >= 1000 ? ' 이상' : ''}` : '소득을 숫자로 넣어 주세요';
      $('[data-pctnote]').textContent = ok ? `${n}인 가구의 2027년 기준 중위소득은 월 ${MEDIAN[n].toLocaleString('ko-KR')}원이에요.` : '';
      $('i', ruler).style.width = Math.min(p / 2, 100) + '%';
      lines.forEach((li) => { const yes = ok && p <= +li.dataset.p; li.classList.toggle('yes', yes); $('b', li).textContent = !ok ? '' : yes ? '기준 안' : '기준 넘음'; });
    };
    $('#in-w').addEventListener('focus', (e) => e.target.select());
    inc.addEventListener('input', run); inc.addEventListener('submit', (e) => e.preventDefault()); run();
  }

  // 출생일별 지원금
  const br = $('[data-birth]');
  if (br) {
    const v = (n) => $(`input[name=${n}]:checked`, br).value;
    const col = (t, rows, sum, cls, max) => `<div class="${cls}"><h3>${t}</h3><p class="sum">${won(sum)}</p><div class="stack" style="width:${sum / max * 100}%">${rows.map((r, i) => `<i class="s${i}" style="flex:${r[1]}"></i>`).join('')}</div><ul>${rows.map((r, i) => `<li><i class="s${i}"></i><span>${r[0]}</span><b>${won(r[1])}</b></li>`).join('')}</ul></div>`;
    const run = () => {
      const born = v('bt'), order = +v('bo'), zone = +v('ba'), r = birthSum(born, order, zone), two = firstTwoYears(order, zone), max = Math.max(r.oldSum, r.neuSum || 0);
      $('[data-bsum]').textContent = r.neu ? `새 제도면 모두 ${won(r.neuSum)}` : `모두 ${won(r.oldSum)}`;
      $('[data-bnote]').textContent = !r.neu ? '2026년까지 태어난 아이는 새 제도 대상이 아니에요. 지금 제도를 그대로 받아요.'
        : `만 13세까지 합치면 지금 제도보다 ${won(r.neuSum - r.oldSum)} 많아요. 첫 두 해만 보면 새 제도 ${won(two.n)}, 지금 제도 ${won(two.o)}이에요. ${born === 'b271' ? '1~6월생은 지금 제도로 먼저 받고, 새 제도가 시작되면 차액을 받는 계획이에요.' : '7월 이후에 태어나면 처음부터 새 제도로 받는 계획이에요.'}`;
      $('[data-bvs]').innerHTML = (r.neu ? col('새 제도(국회 통과 전)', r.neu, r.neuSum, 'new', max) : '') + col('지금 제도', r.old, r.oldSum, 'old', max);
    };
    br.addEventListener('change', run); run();
  }
}
