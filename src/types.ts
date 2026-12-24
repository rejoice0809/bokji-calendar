// 사업 한 건을 설명하는 데이터 모양. 새 사업은 src/data/의 분야 파일에 이 모양으로 추가한다.
export type StatusKey = 'fixed' | 'budget' | 'notice' | 'bill' | 'plan';
export type CatKey = 'child' | 'senior' | 'living' | 'disability' | 'youth' | 'work' | 'health';
export type SlotKey = '0101' | '0121' | '01' | 'q1' | '03' | '04' | '0421' | '06' | '0701' | '07' | 'h2' | '09' | 'tbd';

export interface Source { t: string; org: string; url: string; date?: string }
export interface Block { h: string; p?: string[]; ul?: string[]; table?: { head: string[]; rows: string[][]; note?: string } }

export interface Program {
  slug: string;
  cat: CatKey;
  /** 목록과 메뉴에 쓰는 짧은 이름 */
  name: string;
  /** 검색 결과에 보이는 제목 */
  title: string;
  /** 검색 결과 설명 (120자 안팎) */
  desc: string;
  status: StatusKey;
  /** 왜 그 상태로 판단했는지 한두 문장 */
  statusNote: string;
  slot: SlotKey;
  /** 시행 시기를 사람이 읽는 말로 */
  when: string;
  /** 달력과 목록에 쓰는 한 줄 */
  line: string;
  /** 페이지 맨 위의 바로 답 */
  answer: string;
  compare: { head: string[]; rows: string[][]; note?: string };
  who: string[];
  how: string[];
  /** 아직 정해지지 않았거나 확인하지 못한 것 */
  unknown: string[];
  blocks?: Block[];
  faq: { q: string; a: string }[];
  /** 직접 신청하거나 물어볼 곳 */
  official: { t: string; url?: string; tel?: string }[];
  sources: Source[];
  checked: string;
  /** 이 날짜가 지나면 npm run check가 다시 확인하라고 알린다 */
  recheck: string;
  /** 내 상황으로 찾기에서 쓰는 조건 */
  tags: string[];
}
