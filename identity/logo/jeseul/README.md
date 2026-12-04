# jeseul/ — 제슬(주식회사 제슬) 로고

회사 **제슬**의 로고. 영문명은 **Jeseul**. 슬로건은 **나의 슬기를 다하라**.
정식 로고는 아직 정하지 않았다(2026-12-05).

## 지금 쓰는 것 — 임시 워드마크

| 파일 | 무엇 |
|---|---|
| [`svg/jeseul-temp.svg`](svg/jeseul-temp.svg) | 밝은 바탕용(먹색 `#15161B`) |
| [`svg/jeseul-temp-white.svg`](svg/jeseul-temp-white.svg) | 어두운 바탕용(흰색) |

- 두껍고 둥근 Bagel Fat One(Google Fonts, OFL)으로 "제슬"을 쓰고 윤곽선으로 바꿨다. 그래서 글꼴 없이 보인다.
  사용자 지시: "제슬 임시로고는 두껍고 둥글고 뚱뚱한 폰트로 제슬 써서".
- 쓰는 곳: 마케팅 사이트 상단 바의 패밀리 사이트 목록(`web/src/marketing/FamilyMenu.tsx` `JeseulMark`).
  여기서는 글자색(`currentColor`)을 따른다. 웹 쪽 원본은 `web/src/marketing/brand/jeseulMark.ts`이고, 아래 스크립트가 만든다.
- 최소 크기: 높이 16px. 늘이거나 기울이지 않는다.

## 로고 스터디 — 자모가 글꼴을 바꾸는 마크

회사 페이지(`/company`)의 첫 화면이다(`web/src/marketing/JeslMorph.tsx`).

- **배치**: ㅈ ㅔ ㅅ ㅡ ㄹ을 탈네모꼴로 놓는다.
- **변화**: 5초마다 세 자모가 다른 글꼴로 바뀐다. 다섯 자모는 늘 서로 다른 글꼴이다.
- **모핑**: 바뀔 때는 윤곽선의 점이 이전 글자 모양에서 다음 글자 모양으로 그대로 옮겨 간다. 블러나 덩어리는 없다.
  - 획 수가 다르면 획들을 한 윤곽으로 이어서 함께 바꾼다. 겹쳐 보이지 않게 하려는 것이다.
- **정렬**: 칸보다 작은 글자는 이웃 쪽으로 붙는다.
  - ㅈ은 오른쪽(ㅔ 쪽)으로 붙는다.
  - ㅅ은 아래(ㅡ 쪽)로 붙는다.
  - ㄹ은 위(ㅡ 쪽)로 붙는다.
- 마음에 드는 조합이 나오면 그 조합을 정식 로고로 삼는다.

| 파일 | 무엇 |
|---|---|
| [`study/jamo-faces.svg`](study/jamo-faces.svg) | 14개 글꼴 × 다섯 자모 한 장 |
| [`scripts/jamo_paths.py`](scripts/jamo_paths.py) | TrueType 서브셋에서 자모 윤곽을 뽑는다 → `web/src/marketing/brand/jeslGlyphs.ts` · 위 시트 |
| [`scripts/wordmark.py`](scripts/wordmark.py) | 임시 워드마크 → `svg/` · `web/src/marketing/brand/jeseulMark.ts` |

- 겹친 윤곽은 하나로 합친다(Noto Serif KR과 일부 붓글씨체). 너무 작은 조각은 버린다. 둘 다 `jamo_paths.py`가 한다.
- 스크립트는 외부 라이브러리 없이 돈다. 서브셋은 Google Fonts CSS API의 `text=` 매개변수로 받는다(TTF).

```sh
# 서브셋(ㅈㅔㅅㅡㄹ, 글꼴마다 <id>.ttf)을 한 폴더에 받은 뒤
python3 identity/logo/jeseul/scripts/jamo_paths.py <ttf 폴더> web/src/marketing/brand/jeslGlyphs.ts identity/logo/jeseul/study/jamo-faces.svg
# Bagel Fat One 의 '제슬' 서브셋으로
python3 identity/logo/jeseul/scripts/wordmark.py <bagel.ttf> .
```

글꼴(모두 SIL Open Font License 1.1, Google Fonts):
Noto Serif KR · Nanum Myeongjo · Gowun Batang · Song Myung · Yeon Sung · Nanum Brush Script ·
East Sea Dokdo · Nanum Pen Script · Hi Melody · Kirang Haerang · Black Han Sans · Gugi · Diphylleia ·
Bagel Fat One.

## 시안 기록

1~4라운드 시안은 [`../../_drafts/jesl-logo/`](../../_drafts/jesl-logo/README.md)에 있다.
"다 별론데"(2026-12-05) 뒤로 방향은 위 로고 스터디로 옮겼다.
