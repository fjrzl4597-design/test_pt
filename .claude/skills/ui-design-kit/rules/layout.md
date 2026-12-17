# 레이아웃 패턴

"깔끔하게 배치"처럼 막연하게 정하지 말고 이름으로 정한다. 이름이 없으면 매번 다른 화면이 나온다.

| # | 패턴 | 생김새 | 쓰는 곳 |
|---|---|---|---|
| 01 | 히어로 (Hero section) | 맨 위를 크게 쓴다 | 첫 화면, 게임 타이틀, 랜딩 상단 |
| 02 | 벤토 그리드 (Bento grid) | 크기가 다른 카드를 섞는다 | 기능 소개, 홈, 요약 대시보드 |
| 03 | 스플릿 (Split screen) | 화면을 반으로 나눈다 | 비교, 이미지와 설명, 로그인 |
| 04 | 카드 그리드 (Card grid) | 같은 카드를 쭉 늘어놓는다 | 목록, 상품, 레벨 선택 |
| 05 | 사이드바 (Sidebar layout) | 왼쪽 고정 메뉴와 본문 | 도구형 앱, 설정, 편집기 |
| 06 | 매거진 (Magazine layout) | 큰 이미지와 단 나눔 본문 | 읽는 콘텐츠, 리포트 |
| 07 | 대시보드 (Dashboard) | 수치 카드와 차트 | 모니터링, 통계 |
| 08 | Z 패턴 (Z-pattern) | 좌→우, 대각선 시선 흐름 | 소개, 랜딩 섹션 |
| 09 | 풀블리드 (Full bleed) | 가장자리까지 꽉 찬 이미지 | 몰입형 화면, 게임 플레이 |

프롬프트 예: "맨 위는 히어로로 크게, 아래는 카드 그리드 3열로."

## 정렬
- **왼쪽 정렬**이 기본이다. 무조건 가운데 정렬은 AI 티가 난다(타이틀 화면처럼 의도할 때만 쓴다).
- **왼쪽 시작선을 하나로** 맞춘다. 카드 안팎 글자의 시작점이 다르면 삐뚤어 보인다.
- 여백은 꼭 대칭일 필요가 없다. 의도한 비대칭이 자연스럽다.

## 벤토 그리드 CSS 예
```css
.bento { display:grid; gap:var(--sp-16); grid-template-columns:repeat(4,1fr); grid-auto-rows:160px; }
.bento .lg { grid-column:span 2; grid-row:span 2; }
.bento .wide { grid-column:span 2; }
@media (max-width:640px){ .bento{ grid-template-columns:1fr 1fr; } }
```

출처: @uxwoodytips 레이아웃 9가지, 골든플래닛(벤토 그리드, Notion 사례), @kelseygraphy_(왼쪽 정렬, 비대칭)
