import type { Source } from '../types.ts';
/** 정책브리핑 기사 */
export const K = (id: string, t: string, date?: string): Source => ({ t, org: '정책브리핑', url: `https://www.korea.kr/news/policyNewsView.do?newsId=${id}`, date });
/** 정책브리핑 카드뉴스 */
export const V = (id: string, t: string, date?: string): Source => ({ t, org: '정책브리핑 카드뉴스', url: `https://www.korea.kr/multi/visualNewsView.do?newsId=${id}`, date });
export const S = (org: string, t: string, url: string, date?: string): Source => ({ t, org, url, date });

export const budgetMohw = K('148977274', '보건복지부 2027년 예산 확정', '2026-12-04');
export const budgetAll = K('148977090', '2027년 나라 예산 국회 확정', '2026-12-03');
export const econ2027: Source = S('정책브리핑', '2027년 경제정책방향', 'https://m.korea.kr/news/policyNewsView.do?newsId=148978499', '2026-12-22');
export const focus27: Source = S('정책브리핑', '2027년 예산안, 분야별 달라지는 지원', 'https://www.korea.kr/news/policyFocusView.do?newsId=148971059&pkgId=49500845', '2026-09-02');

export const bokjiro = { t: '복지로', url: 'https://www.bokjiro.go.kr' };
export const tel129 = { t: '보건복지상담센터', tel: '129' };
export const center = { t: '사는 곳 읍면동 주민센터' };
export const work24 = { t: '고용24', url: 'https://www.work24.go.kr' };
export const tel1350 = { t: '고용노동부 상담', tel: '1350' };
export const tel1355 = { t: '국민연금공단 상담', tel: '1355' };
export const nts = { t: '국세청', url: 'https://www.nts.go.kr' };
