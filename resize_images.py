"""
이미지 일괄 리사이즈 스크립트
- 가로 기준 최대 1600px (비율 유지)
- JPG 품질 80%
- 원본은 images/original/ 에 백업
- JPG, JPEG, PNG 포함
- .crdownload 등 불완전 파일 자동 스킵
"""

import shutil
import sys
from pathlib import Path
from PIL import Image

# ── 설정 ──────────────────────────────────────────────────
IMAGES_DIR  = Path(__file__).parent / "images"
BACKUP_DIR  = IMAGES_DIR / "original"
MAX_WIDTH   = 1600
JPG_QUALITY = 80
SUPPORTED   = {".jpg", ".jpeg", ".png"}
# ──────────────────────────────────────────────────────────


def resize_and_save(src: Path, dst: Path) -> tuple[str, str]:
    """이미지를 리사이즈해서 dst에 저장. (before, after) 크기 문자열 반환."""
    with Image.open(src) as img:
        orig_w, orig_h = img.size
        before = f"{orig_w}×{orig_h}"

        # 이미 기준 이하면 그대로 복사
        if orig_w <= MAX_WIDTH:
            shutil.copy2(src, dst)
            return before, f"{orig_w}×{orig_h} (스킵)"

        # 비율 유지 리사이즈
        ratio   = MAX_WIDTH / orig_w
        new_w   = MAX_WIDTH
        new_h   = round(orig_h * ratio)
        resized = img.resize((new_w, new_h), Image.LANCZOS)

        # PNG는 PNG로, 나머지는 JPEG로 저장
        ext = src.suffix.lower()
        if ext == ".png":
            resized.save(dst, format="PNG", optimize=True)
        else:
            # EXIF 유지 시도
            exif = img.info.get("exif", b"")
            save_kwargs = {"format": "JPEG", "quality": JPG_QUALITY, "optimize": True}
            if exif:
                save_kwargs["exif"] = exif
            resized.save(dst, **save_kwargs)

        after = f"{new_w}×{new_h}"
        return before, after


def main():
    if not IMAGES_DIR.exists():
        print(f"[오류] 폴더 없음: {IMAGES_DIR}")
        sys.exit(1)

    # original 백업 폴더 생성
    BACKUP_DIR.mkdir(exist_ok=True)

    # images/ 직속 이미지 파일만 (하위 폴더 제외)
    files = sorted(
        f for f in IMAGES_DIR.iterdir()
        if f.is_file() and f.suffix.lower() in SUPPORTED
    )

    if not files:
        print("처리할 이미지가 없습니다.")
        return

    print(f"{'파일명':<30} {'원본':>12} {'변환후':>14}  {'파일크기 절감'}")
    print("─" * 75)

    total_before = 0
    total_after  = 0

    for src in files:
        backup = BACKUP_DIR / src.name

        # 백업 (이미 백업 있으면 스킵)
        if not backup.exists():
            shutil.copy2(src, backup)

        size_before = src.stat().st_size

        try:
            before, after = resize_and_save(src, src)  # 원본 위치에 덮어쓰기
        except Exception as e:
            print(f"  [스킵] {src.name}: {e}")
            continue

        size_after = src.stat().st_size
        saved_kb   = (size_before - size_after) / 1024
        total_before += size_before
        total_after  += size_after

        print(f"  {src.name:<28} {before:>12} → {after:<14}  -{saved_kb:>6.1f} KB")

    saved_total = (total_before - total_after) / 1024
    print("─" * 75)
    print(f"  {'합계':<28} {total_before/1024:>10.1f} KB → {total_after/1024:<12.1f} KB  -{saved_total:>6.1f} KB 절감")
    print(f"\n  원본 백업 위치: {BACKUP_DIR}")


if __name__ == "__main__":
    main()
