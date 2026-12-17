# 디자인 레퍼런스 라이브러리

디자인 레퍼런스(인스타그램, 아티클, 사이트)를 모으고 분류해서, Claude가 화면을 만들 때 바로 쓰게 하는 곳이다.

## 구조

```
.claude/skills/
  ui-design-kit/            ← 만들 때 쓰는 스킬 (자동으로 불러옴)
    SKILL.md                  작업 순서, 늘 지키는 10가지, 파일 지도
    rules/                    분류별 규칙: layout, spacing, typography, color,
                              components, motion, ux, game-ui, trends
    tokens/tokens.css         바로 붙여 쓰는 CSS 변수와 기본 컴포넌트
    effects/                  효과 CSS 조각: glass, neumorphism, metallic,
                              gradient-blend, depth-3d
    checklist.md              배포 전 점검
  add-design-reference/     ← 새 레퍼런스를 넣을 때 쓰는 스킬
  (그 밖의 폴더)            ← 외부 디자인 스킬 21개, library/external/README.md 참고
library/
  sources.md                  모든 레퍼런스 카탈로그 (ID, 태그, 핵심, 반영 위치)
  sites.md                    분야별 레퍼런스 사이트
```

## 쓰는 법

- **만들 때**: "게임 만들어줘", "대시보드 아티팩트 만들어줘"처럼 말하면 `ui-design-kit`이 적용된다.
  특정 규칙을 짚을 수도 있다: "벤토 그리드로", "HUD는 글래스로", "24 토스트 넣어줘".
- **넣을 때**: 링크나 이미지를 주고 "레퍼런스에 추가해줘"라고 하면 `add-design-reference` 절차대로
  읽고 분류해서 카탈로그와 해당 규칙 파일에 반영한다.
- **꺼내 볼 때**: "레퍼런스에서 타이포 규칙 보여줘", "effect 태그 레퍼런스 뭐 있어?"

`_old-design-guide.md`는 이전 한 장짜리 가이드다(내용은 스킬로 옮겼다).
