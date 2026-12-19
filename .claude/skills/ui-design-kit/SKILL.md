---
name: ui-design-kit
description: 화면이 있는 결과물(아티팩트, 게임, 웹 페이지, 앱 화면, 대시보드, 카드뉴스, 슬라이드)을 만들거나 고칠 때 먼저 불러온다. 레이아웃 패턴, 8pt 여백, 한글 타이포, 배색, 컴포넌트 이름, 마이크로 인터랙션, 효과(글래스·뉴모피즘·메탈릭 등) CSS 조각, 게임 UI 규칙, 배포 전 체크리스트를 담은 개인 UI/UX 레퍼런스 키트다.
---

# UI/UX 디자인 키트

핵심 한 줄: **여정은 단순하게, 표현은 감각적으로, 방향은 사람 중심으로.**
AI 초안을 그대로 내지 말고, 아래 규칙으로 디테일을 다듬은 뒤 낸다.

## 작업 순서

1. **패턴 고르기**: 화면마다 레이아웃 이름을 정한다 → `rules/layout.md`
2. **토큰 깔기**: `tokens/tokens.css`를 페이지에 그대로 넣고 그 변수만 쓴다(여백, 글자 크기, 색, 모션).
3. **효과 고르기(선택)**: 필요하면 효과 **하나만** 골라 `effects/`의 조각을 붙인다.
4. **인터랙션**: 모든 버튼과 입력에 hover, active, focus, disabled 상태를 만든다 → `rules/motion.md`
5. **게임이면** `rules/game-ui.md`도 본다.
6. **점검**: `checklist.md`로 확인한 뒤 낸다.

## 늘 지키는 10가지 (자세한 내용은 각 파일)

1. 레이아웃은 이름으로 정한다: 히어로, 벤토, 스플릿, 카드 그리드 등 9가지 → `rules/layout.md`
2. 왼쪽 정렬이 기본이고, 왼쪽 시작선을 하나로 맞춘다.
3. 여백은 8, 16, 24(32, 48)만 쓴다. 묶음 안은 8, 묶음 사이는 24, 카드 안쪽 여백은 사방 같게 → `rules/spacing.md`
4. 한글 자간을 줄인다(큰 제목 -2%, 제목 -1%, 본문 0). 제목 행간은 좁게 → `rules/typography.md`
5. 색은 6:3:1(배경, 텍스트, 포인트)로 쓰고, 기본은 톤다운 컬러다 → `rules/color.md`
6. 강조는 한 곳만 한다.
7. 두꺼운 박스와 3D 스티커 대신 1px 선과 옅은 그림자를 쓴다.
8. 터치 영역은 48px 이상, 붙은 버튼 사이는 8px 이상이다.
9. 컴포넌트 이름을 정확히 쓴다: 토글과 체크박스, 모달과 바텀시트, 토스트와 스낵바 → `rules/components.md`
10. 마이크로카피는 다정하게 쓰고, 빈 화면과 에러 화면을 꼭 만든다 → `rules/ux.md`

## 파일 지도

| 필요할 때 | 열 파일 |
|---|---|
| 화면 구조 정하기 | `rules/layout.md` |
| 간격, 터치 영역 | `rules/spacing.md` |
| 글자 크기, 자간, 행간 | `rules/typography.md` |
| 배색, 다크 모드 | `rules/color.md` |
| 컴포넌트 이름과 쓰임 | `rules/components.md` |
| 모션, 마이크로 인터랙션 42가지 | `rules/motion.md` |
| UX 원칙(제로 클릭, 필코노미, 신뢰 시각화, 게임화) | `rules/ux.md` |
| 게임 화면(타이틀, HUD, 메뉴, 보상) | `rules/game-ui.md` |
| 2026 트렌드(언제 과감하게 갈지) | `rules/trends.md` |
| 바로 쓰는 CSS 변수 | `tokens/tokens.css` |
| 효과 CSS 조각 | `effects/glass.css`, `effects/neumorphism.css`, `effects/metallic.css`, `effects/gradient-blend.css`, `effects/depth-3d.css` |
| 배포 전 점검 | `checklist.md` |
| 원본 레퍼런스와 출처 | 저장소의 `library/sources.md`, `library/sites.md` |

## 외부 스킬과 함께 쓰기

이 키트가 기본 규칙(여백, 글자, 색, 레이아웃)이고, 아래 외부 스킬은 디테일과 모션을 더 깊게 다룬다.
겹치는 값은 이 키트를 따른다(예: 터치 영역은 48px).

| 상황 | 함께 부를 스킬 |
|---|---|
| 완성도 다듬기, "뭔가 어색해" | `make-interfaces-feel-better` (19가지 원칙, quick/full 리뷰) |
| 컴포넌트 인터랙션과 디테일 전반 | `emil-design-eng` |
| 새 애니메이션 만들기 | `animate`, 여러 요소가 같이 움직이면 `choreograph` |
| 모션 이름을 모를 때 | `animation-vocabulary` |
| 드래그, 스와이프, 시트 | `gestures`, `apple-design` |
| 끊기거나 버벅이는 모션 | `animation-performance`, `interrupt-ui` |
| 레이아웃이 튀는 문제 | `fix-layout-shift` |
| 모바일에서 앱처럼 | `mobile-native` |
| 극단적인 데이터로 깨보기 | `break-ui` |
| 모션 검토 | `review-animations`, `find-animation-opportunities`, `remove-animations` |
| 만들기 전 조사, 시안 여러 개 | `ui-research`, `prototype` |

출처와 라이선스: 저장소의 `library/external/README.md`

## 새 레퍼런스가 들어오면

사용자가 디자인 관련 링크나 이미지를 주면 `add-design-reference` 스킬의 절차대로
분류해서 `library/sources.md`와 해당 `rules/` 파일에 반영한다.
