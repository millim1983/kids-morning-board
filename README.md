# 아침 보드

아이패드에 세워 두는 아이용 아침 · 저녁 대시보드. 화면은 정적 페이지 한 장(`index.html`), 기록은 Vercel 서버 함수(`api/`) + Upstash Redis 에 저장한다. 등급 C(가족 공유)

- 시계, 날짜, 날씨(Open-Meteo, API 키 없음)
- 아침 준비 체크리스트, 오늘 할 일(학기 중과 겨울방학 단계에 따라 자동 전환), 오늘 일정
- 마인크래프트 요일 카드(그날 할 일을 다 하면 열림)
- 마일리지, 레벨, 연속 달성 보너스, 보상 가게(부모 번호로 확인)
- 부모 설정: 보상 목록, 점수 조정, 아침 체크, 마인크래프트 요일, 이름, 번호, 날씨 지역, 백업

## 저장
- 정본 : Upstash Redis `kids-board-kv` (Vercel 프로젝트 kids-morning-board 에 연결, 환경변수 KV_REST_API_URL · KV_REST_API_TOKEN)
- 가족 코드로 기록을 나눈다. 부모 설정 > 기기 연결의 주소를 다른 기기에서 열면 같은 기록을 본다
- 기기에는 사본과 못 보낸 대기열만 둔다. 서버에 못 닿으면 화면 위 빨간 띠, 복구되면 자동 전송
- 구조 : `docs/데이터모델.md`, 결정 : `docs/설계결정.md`
- 아이 이름은 저장소에 넣지 않는다(서버 칸에만)

## 백업과 복구
- 매일 03:00(KST) Vercel Cron(`/api/backup`)이 가족별 사본을 90일 보관
- 부모 설정 > 백업 : 파일로 내려받기(JSON), 서버 사본 날짜를 골라 되돌리기, 글자 복사 · 붙여 넣기
- Upstash 대시보드 : Vercel > Storage > kids-board-kv > Open in Upstash

## 하지 말 것
- 예비 주소(github.io)나 미리보기 주소로 쓰기 : 기록이 저장되지 않는다
- 파일(index.html)을 직접 열어 쓰기 : 저장하지 않는다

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
- 사용자에게 주는 주소는 운영 주소 하나
- 예비 주소(https://millim1983.github.io/kids-morning-board/)는 서버가 없어 저장되지 않는다. 열면 빨간 띠로 운영 주소를 안내
- 배포 : `npx vercel@latest deploy --prod --yes` (서버 함수 · Cron 포함)
- 로컬 시험 : `npx vercel@latest env pull .env.local` 후 `npx vercel@latest dev --listen 3311` (로그인 만료 시 `npx vercel@latest login`, 입력 창이 있는 곳에서 실행)

## 검증
| 날짜 | 어디서 | 결과 |
|---|---|---|
| 2026-12-07 | 로컬(vercel dev) + 운영 주소, Edge 두 프로필(아이패드 · 부모 폰 역할) | 10개 통과 : 예전 기록 이관(체크 · 보석 · 이름), 체크 서버 저장, 새로고침 유지, 다른 프로필에서 같은 기록, 해제 반영, 오프라인 빨간 띠 + 대기열, 복구 후 전송. 서버 HGETALL 로 14칸 확인 뒤 시험 데이터 삭제. 백업 함수 사본 생성 · 목록 · 조회 확인, 운영에서 비밀키 없는 호출 401 |
