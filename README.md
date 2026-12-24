# 복지달력 2027

2027년에 바뀌거나 새로 생기는 복지사업을 시작하는 날짜로 정리한 안내 사이트입니다. 정부와 관계없는 개인 사이트입니다.

설치할 것은 Node.js 22.18 이상뿐이고, 다른 패키지는 쓰지 않습니다.

| 할 일 | 명령 |
| --- | --- |
| 만들기 | `npm run build` (결과는 `dist`) |
| 내 컴퓨터에서 보기 | `npm run serve` 뒤 http://localhost:4173 |
| 숫자와 형식 검사 | `npm test` |
| 링크와 다시 볼 날짜 검사 | `npm run check` |
| 한 파일 미리보기 | `npm run preview` (결과는 `preview/index.html`) |

## 어디에 무엇이 있나

- `src/data/`: 사업 내용. 분야마다 파일 하나입니다. 내용을 고칠 때는 여기만 봅니다.
- `src/site.config.ts`: 주소, 기준일, 광고 설정, 검색엔진 확인 코드.
- `src/templates.ts`: 페이지 모양.
- `src/client/`: 달력 넘기기, 찾기, 계산기.
- `src/styles.css`, `src/dark.css`: 색과 글자.

내용을 고치는 순서와 광고를 켜는 순서는 [UPDATE.md](UPDATE.md)에 있습니다.

## 글꼴

Pretendard와 Black Han Sans(숫자 일부)를 씁니다. 둘 다 SIL Open Font License 1.1이고, 라이선스 글은 `public/fonts`에 있습니다.
