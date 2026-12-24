// 계산만 하는 함수. 화면 코드와 테스트가 함께 쓴다.
const MEDIAN = [0, 2736042, 4480645, 5718091, 6929885, 8063019, 9129201, 10152665];
function incomePct(people, manwon) { return manwon * 10000 / MEDIAN[people] * 100; }
/** 만 원 단위. born: b26 | b271 | b272 */
function birthSum(born, order, zone) {
  const old = [['첫만남이용권', order === 1 ? 200 : 300], ['부모급여 24개월', 100 * 12 + 50 * 12], ['아동수당 156개월', 10 * 156]];
  const neu = [['아이맞이지원금', [1000, 1200, 1500][order - 1] + (zone ? 500 : 0)], ['아동기본수당 156개월', (zone ? 30 : 20) * 156], ['가정 돌봄 추가 24개월', 30 * 24]];
  const sum = (a) => a.reduce((t, x) => t + x[1], 0);
  return { old, neu: born === 'b26' ? null : neu, oldSum: sum(old), neuSum: born === 'b26' ? null : sum(neu) };
}
/** 만 2세 생일 전까지 받는 돈 */
function firstTwoYears(order, zone) {
  const o = (order === 1 ? 200 : 300) + 1800 + 240;
  const n = [1000, 1200, 1500][order - 1] + (zone ? 500 : 0) + ((zone ? 30 : 20) + 30) * 24;
  return { o, n };
}
