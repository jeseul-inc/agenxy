"""특허청(특허로) 전자 상표출원용 문자상표 견본 이미지 생성.

900x900 px, 300 DPI, RGB JPEG(품질 95), 흰 바탕 · 검정 글자, 테두리 없음.
글자(실제 잉크) 너비가 캔버스의 약 67%가 되도록 크기를 자동 계산하고 시각적 중앙에 둔다.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

SIZE = 900
TARGET_RATIO = 0.67  # 65~70% 사이
OUT_DIR = sys.argv[1] if len(sys.argv) > 1 else os.getcwd()

# 한글 · 영문을 모두 담은 OS 기본 고딕 후보 (ttc 는 face index 포함)
FONT_CANDIDATES = [
    ("/System/Library/Fonts/AppleSDGothicNeo.ttc", 0),          # macOS
    ("C:/Windows/Fonts/malgun.ttf", 0),                          # Windows
    ("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", 1),  # Linux (KR)
    ("/usr/share/fonts/truetype/noto/NotoSansKR-Regular.ttf", 0),
]

SPECIMENS = [("agenxy.jpg", "agenxy"), ("jeseul.jpg", "제슬")]


def find_font():
    for path, index in FONT_CANDIDATES:
        if os.path.exists(path):
            return path, index
    raise SystemExit("한글을 지원하는 고딕 폰트를 찾지 못했습니다.")


def fit_font(path, index, text, target_w):
    draw = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    lo, hi = 10, 2000
    while lo < hi:  # target_w 이하가 되는 가장 큰 크기
        mid = (lo + hi + 1) // 2
        font = ImageFont.truetype(path, mid, index=index)
        l, t, r, b = ink_bbox(text, font)
        if r - l <= target_w:
            lo = mid
        else:
            hi = mid - 1
    return ImageFont.truetype(path, lo, index=index)


def ink_bbox(text, font):
    """실제로 칠해지는 픽셀 기준 경계(좌우 여백 · 어센더 제외)."""
    l, t, r, b = ImageDraw.Draw(Image.new("L", (1, 1))).textbbox((0, 0), text, font=font)
    pad = 20
    tmp = Image.new("L", (r - l + 2 * pad, b - t + 2 * pad), 0)
    ImageDraw.Draw(tmp).text((pad - l, pad - t), text, font=font, fill=255)
    il, it, ir, ib = tmp.getbbox()
    return il - pad + l, it - pad + t, ir - pad + l, ib - pad + t


def render(text, font):
    img = Image.new("RGB", (SIZE, SIZE), (255, 255, 255))
    draw = ImageDraw.Draw(img)
    l, t, r, b = ink_bbox(text, font)
    x = (SIZE - (r - l)) / 2 - l
    y = (SIZE - (b - t)) / 2 - t
    draw.text((x, y), text, font=font, fill=(0, 0, 0))
    return img


def main():
    path, index = find_font()
    for filename, text in SPECIMENS:
        font = fit_font(path, index, text, SIZE * TARGET_RATIO)
        img = render(text, font)
        out = os.path.join(OUT_DIR, filename)
        img.save(out, "JPEG", quality=95, dpi=(300, 300), subsampling=0)

        with Image.open(out) as chk:
            bbox = Image.eval(chk.convert("L"), lambda v: 255 - v).point(lambda v: 255 if v > 128 else 0).getbbox()
            ink_w = bbox[2] - bbox[0]
            print(f"[{filename}] 텍스트: {text!r}")
            print(f"  픽셀 크기 : {chk.size[0]} x {chk.size[1]} px, 모드 {chk.mode}")
            print(f"  DPI       : {chk.info.get('dpi')}")
            print(f"  용량      : {os.path.getsize(out) / 1024:.1f} KB")
            print(f"  폰트      : {' '.join(font.getname())} ({os.path.basename(path)}), {font.size}pt")
            print(f"  글자 영역 : {bbox}, 너비 {ink_w}px = {ink_w / SIZE:.1%}")
            cx, cy = (bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2
            print(f"  중심 오차 : x {cx - SIZE / 2:+.1f}px, y {cy - SIZE / 2:+.1f}px")


if __name__ == "__main__":
    main()
