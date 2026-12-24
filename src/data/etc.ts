import type { Source, StatusKey } from '../types.ts';
import { K, S, focus27 } from './_links.ts';
/** 한 페이지를 따로 만들 만큼 내용이 많지 않은 변화 */
export const etc: { name: string; text: string; status: StatusKey; source: Source }[] = [
  { name: '모두의 생리대', text: '공공시설에 생리용품을 두는 사업이 12개 지역에서 전국으로 넓어져요.', status: 'budget', source: focus27 },
  { name: '천원의 아침밥', text: '나라가 보태는 돈이 한 끼 2,000원에서 3,000원으로 올라요. 우리 학교가 하는지는 학생 식당에 물어보세요.', status: 'budget', source: S('이투데이', '천원의 아침밥 정부 부담 증액', 'https://etoday.co.kr/news/view/2652075') },
  { name: '온누리상품권', text: '1월부터 디지털 온누리상품권을 전통시장에서 쓰면 살 때 5% 할인, 쓸 때 5% 환급으로 모두 10% 혜택이에요. 설과 추석에는 15%까지예요.', status: 'fixed', source: K('148978640', '온누리상품권 할인 안내') },
  { name: '빈 공공임대 입주 기준', text: '석 달 넘게 빈 공공임대는 소득과 재산에 상관없이 무주택자가 신청할 수 있게 바뀔 예정이에요. 1월 4일까지 의견을 받아요.', status: 'notice', source: K('148978630', '공공임대 공실 입주 기준 완화 예고') },
  { name: '초등 방과후 이용권', text: '3학년에서 3~4학년으로 넓어져요. 한 해 약 50만 원이에요.', status: 'budget', source: S('베이비뉴스', '2027년 달라지는 가족 정책', 'https://ibabynews.com/news/articleView.html?idxno=158707') },
  { name: '그냥드림', text: '서류 없이 먹거리와 생필품을 받는 매장이 150곳에서 300곳으로 늘어요.', status: 'budget', source: K('148971270', '위기가구 우선 지원 계획') },
  { name: '소상공인 건강검진', text: '1인 소상공인의 건강검진 비용을 최대 10만 원까지 하반기부터 지원할 예정이에요.', status: 'budget', source: S('헤럴드경제', '소상공인 건강검진 지원', 'https://biz.heraldcorp.com/article/10963809') },
];
