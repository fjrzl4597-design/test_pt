# 외부 스킬 (서드파티)

R012(@ai_freaks.kr)에서 소개된 스킬을 받아 `.claude/skills/`에 넣었다. 둘 다 MIT 라이선스이고, 각 스킬 폴더에 LICENSE를 같이 두었다.

| 출처 | 커밋 | 넣은 스킬 |
|---|---|---|
| [jakubkrehel/make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) | 10f53d8 | make-interfaces-feel-better |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | 82d613b | emil-design-eng, animate, animation-vocabulary, animation-performance, apple-design, ask-emil, break-ui, choreograph, find-animation-opportunities, fix-layout-shift, gestures, improve-animations, interrupt-ui, learn-taste, mobile-native, pick-ui-library, prototype, remove-animations, review-animations, ui-research |

빼고 넣지 않은 것: write-swift(Swift 전용), animate-expo(React Native/Expo 전용), ask-sonner(React 토스트 라이브러리 전용).
`ui-cheatsheet.md`, `performance-cheatsheet.md`는 emilkowalski/skills의 참고 문서다.

업데이트하려면 원본 저장소를 다시 받아 같은 폴더를 덮어쓰고, 위 커밋 값을 바꾼다.
