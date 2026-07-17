#!/usr/bin/env python3

from __future__ import annotations

import argparse
import json
from pathlib import Path

from PIL import Image


PROJECT_ROOT = Path(__file__).resolve().parents[1]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Build web-ready COMIC BOX icon assets.")
    parser.add_argument("--source", type=Path, required=True, help="Directory containing source manifest.json and PNG files.")
    parser.add_argument("--output", type=Path, default=PROJECT_ROOT / "public" / "icons")
    parser.add_argument("--size", type=int, default=256)
    parser.add_argument("--quality", type=int, default=82)
    parser.add_argument("--method", type=int, choices=range(0, 7), default=4)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    source_root = args.source.resolve()
    output_root = args.output.resolve()
    manifest_path = source_root / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    production_manifest = []
    total_bytes = 0

    for item in manifest:
        source_path = source_root / item["path"]
        relative_path = Path(item["path"]).with_suffix(".webp")
        output_path = output_root / relative_path
        output_path.parent.mkdir(parents=True, exist_ok=True)

        with Image.open(source_path) as source_image:
            image = source_image.convert("RGBA").resize(
                (args.size, args.size),
                Image.Resampling.LANCZOS,
            )
            temp_path = output_path.with_name(f"{output_path.name}.tmp")
            image.save(temp_path, format="WEBP", quality=args.quality, method=args.method)
            temp_path.replace(output_path)

        with Image.open(output_path) as built_image:
            built_image.load()
            if built_image.format != "WEBP" or built_image.size != (args.size, args.size) or built_image.mode != "RGBA":
                raise RuntimeError(f"Invalid production asset: {output_path}")

        file_bytes = output_path.stat().st_size
        total_bytes += file_bytes
        production_manifest.append(
            {
                **item,
                "path": relative_path.as_posix(),
                "source_path": item["path"],
                "width": args.size,
                "height": args.size,
                "bytes": file_bytes,
                "exists": True,
            }
        )

    output_root.mkdir(parents=True, exist_ok=True)
    manifest_temp = output_root / "manifest.json.tmp"
    manifest_temp.write_text(
        json.dumps(production_manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    manifest_temp.replace(output_root / "manifest.json")
    print(f"Built {len(production_manifest)} icons ({total_bytes / 1024 / 1024:.2f} MiB) in {output_root}")


if __name__ == "__main__":
    main()
