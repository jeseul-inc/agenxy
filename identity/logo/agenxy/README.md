# agenxy — 로고 키트 (2026-11-30)

> 마케팅 사이트의 공개 브랜드 **agenxy**(언제나 소문자) 로고. 제품 · 앱 · 엔진 · CLI 이름은 그대로 **SoloSquad** 다 — 이 로고를 거기 쓰지 않는다.
> 시안과 고른 과정은 [`../../_drafts/agenxy-logo/`](../../_drafts/agenxy-logo/README.md)(1차 A 를 골랐다 — 2차 A1 이 아님).

**보기: [`tests/kit-board.png`](tests/kit-board.png)** — 랜딩 머리줄 실제 크기(라이트 · 다크), 심볼 굵기 전 → 후, 작은 크기 컷 비교, 16/32/64px, 색 다섯 가지, 심볼.

## 결정
- **방향 A "열린 x"**(사용자 2026-11-30): 얇은 소문자 워드마크, x 는 네 모서리에서 가운데로 모이다 멈춘 네 획 — 가운데가 비어 있다(에이전트들이 모이는 자리, AX 의 x). 따로 쓰는 심볼 = 그 x.
- **포인트색 = 분홍**(사용자: *"기존 디자인 시스템에 맞춰서 분홍색 primary로"*): DESIGN.md `--cheek` — 라이트 `#E01FAE` · 다크 `#F25CC8`. **x(또는 심볼)에만**, 나머지 글자는 `--ink` 한 색.
  `--cheek` 는 캐릭터 전용 토큰이고 UI 요소에는 여전히 쓰지 않는다 — 로고만 예외(DESIGN.md `## 색`에 적음). `--accent`(#2867D0)는 바꾸지 않았다.

## 파일
| 폴더 | 무엇 |
|---|---|
| `svg/` | 마스터 20개 = {`wordmark` · `symbol`} × {보통, `-small`} × {`ink` · `pink` · `pink-dark` · `black` · `white`} |
| `png/` | 투명 PNG — 심볼 512 · 1024, 워드마크 높이 100 · 200 · 360(폭 1600px 이하) (pink · pink-dark · ink · white) |
| `web/` | `favicon.ico`(16/32/48) · `favicon.svg` · `favicon-16/32/48.png` · `apple-touch-icon.png`(180) · `icon-192/512.png` · `maskable-512.png` · `site.webmanifest` · `head-snippet.html` · `agenxy-app-icon.svg` · `agenxy-square.svg` · `brand-mark.json`(사이트 머리줄용 경로) |
| `tests/` | `kit-board.png`(+ `board.html`) · `svg-audit.txt` |
| `scripts/` | `kit.py`(그림) · `board.py`(테스트 시트) · `build.sh`(전부) · `letters.py` · `pen.py` · `geom.py`(시안에서 복사) |

색 이름: `ink` = `#1E1C17` 한 색(기본) · `pink` = ink + 포인트 `#E01FAE` · `pink-dark` = `#ECE8DF` + 포인트 `#F25CC8`(어두운 바탕, 획 6 % 얇게) · `black` = `#000` · `white` = `#FFF`(획 6 % 얇게).

## 심볼 굵기 (2026-11-30 얇게 — 사용자: *"심볼만 있는 경우 x 너무 두껍지 않게 해"*)
256 캔버스 기준 그린 획: **보통 30.3 → 21.9** · **작은 컷(파비콘 · 앱 아이콘 · maskable · 192/512) 40.3 → 29.3**. 워드마크 안의 x 는 그대로.
16px 파비콘에서 획 약 2.6px(전 3.5px) — x 꼴과 가운데 빈 자리가 남는다(보드 "전 → 후" 줄).

## 쓰는 규칙
- **컷**: 워드마크 높이(viewBox 전체)가 **48px 이상이면 보통 컷**, 그 아래는 `-small`(획 ×1.5). 사이트 머리줄(높이 24px)은 작은 컷이다 — 보통 컷의 분홍 x 는 20px 에서 흐리다(보드 "작은 크기" 줄).
  심볼은 32px 이상 보통, 그 아래(파비콘)는 `-small`.
- **최소 크기**: 워드마크 14px(작은 컷), 심볼 16px.
- **심볼과 워드마크를 나란히 쓰지 않는다 — 둘 중 하나만**(사용자 2026-11-30: *"심볼+워드마크는 없는걸로 해. 워드마크만 있거나, 심볼만 있거나"*). 가로 · 세로 록업은 없다.
- **포인트는 한 곳**: 워드마크는 x 만 분홍, 심볼은 전체가 분홍(또는 단색).
- **바탕**: `pink` 는 밝은 바탕(--bg · --surface · 흰색), `pink-dark` 는 어두운 바탕(--bg 다크 #15161B 등). 분홍 바탕 위에는 `white`. 사진 위에는 단색(`black`/`white`)만.
- **여백**: 둘레에 x 높이(소문자 높이)의 ½ 이상, 심볼은 캔버스 여백 그대로.
- **하지 말 것**: 글자 사이 · 비율 바꾸기, x 를 다른 색(accent 파랑 등)으로, 그라디언트 · 그림자 · 외곽선, 분홍을 x 밖의 글자에, 굵게 만들기(굵은 것이 필요하면 `-small` 컷), 첫 글자 대문자.

## 대비 (WCAG 상대 휘도, 로고는 권고 3:1)
| 포인트 | 바탕 | 대비 |
|---|---|---|
| `#E01FAE` | `--surface` #FBF9F4 | 4.0 |
| `#E01FAE` | `--bg` #EEE9DF | 3.5 |
| `#F25CC8` | `--bg` 다크 #15161B | 6.1 |
| `#FFFFFF` | `#E01FAE` 타일(앱 아이콘) | 4.2 |

분홍은 잉크보다 밝아서 같은 굵기여도 가늘게 보인다. 24px 머리줄의 작은 컷(획 약 1.8px)에서는 x 가 또렷하다(보드 확인), 보통 컷(1.2px)은 흐려서 쓰지 않는다.

## 테스트 (2026-11-30)
- `svg_audit.py` 30개 — **FAIL 0 · WARN 0**(INFO: viewBox 소수점 일부). 결과 `tests/svg-audit.txt`.
- 보드에서 실제로 렌더해 봄: 머리줄 24px 라이트 · 다크, 16/32/64px 파비콘 라이트 · 다크, favicon PNG 1:1, 단색 · 반전.
- PDF · CMYK 는 만들지 않았다(Inkscape 없음). 인쇄가 필요하면 사람이 SVG 에서 변환 — 분홍 #E01FAE 는 CMYK 에서 탁해질 수 있으니 별색(Pantone) 확인.

## 웹에 넣기
- 마케팅 사이트: `web/src/marketing/BrandMark.tsx` 가 `web/brand-mark.json` 의 경로를 인라인 SVG 로 쓴다(글자 = `currentColor`, x = `var(--cheek)` — 테마 따라 바뀜).
  파비콘 · apple-touch 는 `web/src/marketing/brand/` 사본을 `vite.config.ts marketingHtml` 이 머리에 넣는다(마케팅 빌드만, 고객 빌드의 SoloSquad 아이콘 · 매니페스트는 그대로).
- `head-snippet.html` · `site.webmanifest` 는 일반 사이트용 예시다. agenxy 사이트는 설치형 앱이 아니라 매니페스트를 넣지 않았고, `theme-color` 는 사이트의 `--bg` 값을 쓴다(스니펫의 분홍 값을 쓰지 않는다).

## 다시 만들기 (저장소 루트에서)
```sh
sh identity/logo/agenxy/scripts/build.sh     # svg · web · png · tests 전부 (Chrome 필요 — render_png.py)
```
사이트의 경로를 바꿨다면 `web/brand-mark.json` 의 `body` · `point` 를 `BrandMark.tsx` 에 다시 붙인다.

## 남은 일 · 인수인계
- **상표 조사 안 함** — 'agenxy' 문자와 열린 x 도형을 KIPRIS · USPTO(9 · 35 · 42류)에서 확인할 것. "등록 가능"이라고 단정하지 않는다.
- 글꼴 없음 — 글자는 코드로 직접 그린 경로(`letters.py`). AI 보조로 만든 벡터이므로 최종 인쇄 · 등록 전에 사람이 한 번 다듬기를 권한다.
