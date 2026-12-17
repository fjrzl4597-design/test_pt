---
name: add-design-reference
description: 사용자가 디자인 관련 링크(인스타그램 게시물이나 릴, 아티클, 사이트)나 이미지를 주며 레퍼런스로 저장, 추가, 정리, 분류하라고 하거나, 링크만 붙여 넣고 UI/UX 참고용이라고 할 때 쓴다. 내용을 읽고 분류해서 library/sources.md 카탈로그와 ui-design-kit 규칙 파일에 반영한다.
---

# 디자인 레퍼런스 추가 절차

## 1. 읽기
- **인스타그램 게시물, 릴**: Firecrawl `alexandria_library_read`로 `influencers-club` / `content/details`
  (`platform: instagram`, `content_type: data`, `post_id`: 추적용 쿼리를 뗀 URL)를 부른다.
  여러 개면 한 번에 묶어 부른다. 캡션은 `data.result.text`, 미디어는 `video_versions[0].url`과
  `carousel_media[].image_versions.items[0].url`에 있다.
- **미디어 확인**: 캡션만으로 부족하면(이미지 전용 캐러셀, 화면 위 글자로 설명하는 릴) 미디어를 내려받는다.
  - 호스트 `ig.socialapi-v2.workers.dev`가 환경 네트워크에 허용돼 있어야 한다(`test_pt` 환경에는 허용됨).
  - 이미지는 그대로 보고, 영상은 ffmpeg로 프레임 시트를 만들어 본다:
    `ffmpeg -i in.mp4 -vf "fps=16/<길이초>,scale=270:-1,tile=4x4" -frames:v 1 sheet.jpg`
    글자가 작으면 한 장면을 크게 뽑는다: `ffmpeg -ss <초> -i in.mp4 -frames:v 1 -vf scale=900:-1 f.jpg`
  - 작업 파일은 스크래치패드에 두고 저장소에 넣지 않는다.
- **아티클과 사이트**: Firecrawl `firecrawl_scrape`(markdown, onlyMainContent).

## 2. 분류
태그(여러 개 가능): `layout` `spacing` `type` `color` `component` `motion` `effect` `ux` `game` `trend` `workflow` `sites`

| 태그 | 반영할 파일 |
|---|---|
| layout | `ui-design-kit/rules/layout.md` |
| spacing | `rules/spacing.md` (+ `tokens/tokens.css`) |
| type | `rules/typography.md` (+ tokens) |
| color | `rules/color.md` (+ tokens) |
| component | `rules/components.md` |
| motion | `rules/motion.md` |
| effect | `effects/<이름>.css` 새로 만들거나 고치고, `rules/trends.md` 표에 추가 |
| ux, workflow | `rules/ux.md` |
| game | `rules/game-ui.md` |
| trend | `rules/trends.md` |
| sites | `library/sites.md` |

## 3. 반영
1. `library/sources.md` 맨 아래에 다음 ID(R0xx)로 한 줄 추가: 날짜, 출처 링크, 형식, 태그, 핵심 한 줄, 반영 파일.
2. 해당 규칙 파일에 **바로 쓸 수 있는 규칙이나 수치**로 넣는다(감상 말고 "~한다" 형태). 출처 줄에 작성자를 덧붙인다.
3. 기존 규칙과 충돌하면 지우지 말고 "언제 무엇을 쓰는지" 조건을 붙여 둘 다 남긴다.
4. 효과는 CSS 조각으로 만들고, 맨 위 주석에 쓰는 곳과 주의할 점을 적는다.
5. `SKILL.md`의 파일 지도나 10가지 규칙이 바뀌면 같이 고친다.
6. 커밋 메시지: `Add design reference R0xx: <한 줄>`.

## 4. 보고
사용자에게 무엇을 읽었는지, 어느 분류로 넣었는지, 못 읽은 것은 무엇인지 짧게 알린다.
