// 공개하기 전에 바꿀 값은 모두 이 파일에 있다.
export const site = {
  name: '복지달력 2027',
  tagline: '2027년에 바뀌는 복지, 언제부터 무엇이',
  baseUrl: 'https://bokji.rejoice.kr',
  /** 이 사이트 내용을 마지막으로 확인한 날 */
  asOf: '2026-12-24',
  verification: { google: '', naver: '' },
  ads: {
    /** 애드센스 승인 전에는 false. false이면 광고 스크립트와 빈칸이 전혀 나오지 않는다. */
    enabled: false,
    client: '',
    slots: { article1: '', article2: '', list: '' },
  },
};
export const statuses = {
  fixed: { label: '확정', long: '법 공포, 고시, 위원회 의결로 정해졌어요.' },
  budget: { label: '예산 확정', long: '국회가 예산을 통과시켰고, 신청 방법 같은 세부 공고가 남았어요.' },
  notice: { label: '고시 예정', long: '정부가 바꾸겠다고 미리 알린 단계예요. 최종 고시가 남았어요.' },
  bill: { label: '국회 통과 전', long: '법안이 국회 본회의를 아직 통과하지 못했어요. 바뀔 수 있어요.' },
  plan: { label: '계획 단계', long: '정부가 계획을 발표했고, 시행 방법은 정해지지 않았어요.' },
} as const;
export const cats = {
  child: { name: '아이·가족', path: 'child', desc: '출산, 양육, 돌봄, 결혼과 한부모 가족 지원' },
  senior: { name: '어르신', path: 'senior', desc: '기초연금, 일자리, 장기요양, 치과 치료' },
  living: { name: '생활·저소득', path: 'living', desc: '기초생활보장, 먹거리, 장려금, 지역 기본소득' },
  disability: { name: '장애인', path: 'disability', desc: '장애인연금, 활동지원, 자립지원' },
  youth: { name: '청년', path: 'youth', desc: '적금, 월세, 첫 취업, 등록금, 문화비' },
  work: { name: '일·세금', path: 'work', desc: '최저임금, 고용보험, 국민연금, 월세 공제' },
  health: { name: '건강·보훈', path: 'health', desc: '건강보험료, 예방접종, 보훈 수당' },
} as const;
export const slots = {
  '0101': { day: '1', month: '1월', week: '금요일', label: '1월 1일', kind: 'holiday' },
  '0121': { day: '21', month: '1월', week: '목요일', label: '1월 21일', kind: 'day' },
  '01': { day: '1월', month: '', week: '중에 시작', label: '1월 중', kind: 'month' },
  q1: { day: '1~3월', month: '', week: '사이에 모집', label: '1~3월', kind: 'month' },
  '03': { day: '3월', month: '', week: '중에 시작', label: '3월', kind: 'month' },
  '04': { day: '4월', month: '', week: '시행 목표', label: '4월', kind: 'month' },
  '0421': { day: '21', month: '4월', week: '수요일', label: '4월 21일', kind: 'day' },
  '06': { day: '6월', month: '', week: '부터', label: '6월', kind: 'month' },
  '0701': { day: '1', month: '7월', week: '목요일', label: '7월 1일', kind: 'day' },
  '07': { day: '7월', month: '', week: '시행 목표', label: '7월', kind: 'month' },
  h2: { day: '하반기', month: '', week: '7월 이후 예정', label: '하반기', kind: 'month' },
  '09': { day: '9월', month: '', week: '신청분부터', label: '9월', kind: 'month' },
  tbd: { day: '날짜 미정', month: '', week: '2027년 안에', label: '날짜 미정', kind: 'month' },
} as const;
