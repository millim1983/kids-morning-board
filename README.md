# 아침 보드

아이패드에 세워 두는 아이용 아침 대시보드. 정적 페이지 한 장(`index.html`)이며 서버와 DB가 없다.

- 시계, 날짜, 날씨(Open-Meteo, API 키 없음)
- 아침 준비 체크리스트, 오늘 할 일(학기 중과 겨울방학 단계에 따라 자동 전환), 오늘 일정
- 마인크래프트 요일 카드(그날 할 일을 다 하면 열림)
- 마일리지, 레벨, 연속 달성 보너스, 보상 가게(부모 번호로 확인)
- 부모 설정: 보상 목록, 점수 조정, 아침 체크, 마인크래프트 요일, 이름, 번호, 날씨 지역, 백업

## 저장
모든 기록은 그 기기 브라우저(localStorage)에만 남는다. 기기를 바꿀 때는 부모 설정 > 백업에서 복사해 옮긴다.
아이 이름은 저장소에 넣지 않고 처음 열 때 입력한다.

## 점수 규칙
| 항목 | 점수 |
|---|---|
| 아침 준비 1개 | 5 |
| 아침 준비 전부 | +20 |
| 오늘 할 일 1개 | 10 |
| 오늘 할 일 전부 | +30 |
| 7일 연속 달성 | +100 |
| 레벨 | 300 XP마다 1 |

## 방학 계획 수정
`index.html` 의 `START` · `END` · `OPEN` · `PHASES` · `HOL` · `SCHED` 를 고친다.

## 배포
- 정본 주소 : https://kids-morning-board.vercel.app (Vercel 프로젝트 kids-morning-board, GitHub 저장소 연결)
- main 에 push 하면 Vercel 과 GitHub Pages 가 함께 다시 배포된다
- 예비 주소 : https://millim1983.github.io/kids-morning-board/
- 수동 배포 : `npx vercel@latest deploy --prod --yes` (로그인 만료 시 `npx vercel@latest login`, 입력 창이 있는 곳에서 실행)
