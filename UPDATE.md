# 내용 고치기와 광고 켜기

## 사업 내용 고치기

1. `npm run check`를 실행하면 다시 확인할 날짜가 지난 사업이 나옵니다.
2. 정부 발표나 법령에서 바뀐 내용을 확인합니다.
3. `src/data/`에서 그 사업을 찾아 `status`, `statusNote`, `when`, `slot`, 표, `unknown`을 고칩니다.
4. `sources`에 확인한 자료를 더하고 `checked`와 `recheck` 날짜를 바꿉니다.
5. `src/data/updates.ts` 맨 위에 무엇을 고쳤는지 한 줄 적고, `src/site.config.ts`의 `asOf`를 바꿉니다.
6. `npm test && npm run build && npm run check`가 모두 통과하면 올립니다.

상태는 다섯 가지입니다. `fixed` 확정, `budget` 예산 확정, `notice` 고시 예정, `bill` 국회 통과 전, `plan` 계획 단계.

## 국회 통과 전 사업이 통과되면

`child-basic-allowance`, `baby-welcome-grant`, `basic-pension` 세 개를 먼저 고칩니다. 함께 볼 곳은 다음과 같습니다.

- `src/templates.ts`의 출생일별 지원금 소개 글과 첫 화면 "지금 챙길 것"
- `src/client/app.js`의 "새 제도(국회 통과 전)" 글자

통과된 법이 지금 적힌 금액과 다르면 `src/client/calc.js`의 숫자와 `tests/data.test.ts`도 바꿉니다.

## 애드센스 광고 켜기

광고는 꺼져 있고, 꺼져 있는 동안에는 광고 코드가 페이지에 전혀 들어가지 않습니다.

1. 애드센스 사이트 목록에는 `rejoice.kr` 같은 대표 도메인만 넣을 수 있습니다. 하위 주소는 따로 넣지 못합니다.
2. 승인이 나면 애드센스에서 광고 단위 세 개를 만듭니다.
3. `src/site.config.ts`의 `ads`에 게시자 번호(`ca-pub-`로 시작)와 광고 단위 번호 세 개를 넣고 `enabled`를 `true`로 바꿉니다.
4. 다시 만들면 광고, `ads.txt`, 개인정보 처리방침의 쿠키 설명이 함께 켜집니다. `ads.txt`는 대표 도메인(`rejoice.kr`)에도 있어야 합니다.
5. 유럽 방문자에게 광고를 보여 주려면 애드센스의 동의 메시지 설정도 켭니다.

광고 자리는 사업 페이지의 비교표 아래와 자주 묻는 것 아래, 목록 중간입니다. 계산기 입력칸과 신청 링크 옆에는 넣지 않습니다.
