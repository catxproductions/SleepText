#!/usr/bin/env python3
"""Convert a SleepText Training Mode export into the official JSONL dataset.

Usage:
  python training/import_personal_training.py exported.json
  python training/import_personal_training.py exported.json --append
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "training" / "training-data.jsonl"
ALLOWED_TOPICS = {
    "gaming", "school", "animals", "food", "technology", "friends", "family",
    "music", "sports", "weather", "travel", "chores", "shopping", "dreams", "random"
}
ALLOWED_MOODS = {"panicked", "worried", "neutral", "happy", "sad", "scared", "angry"}
ALLOWED_LEVELS = {"mild", "nonsense", "what"}
ALLOWED_LOCATIONS = {
    "bedroom", "kitchen", "basement", "school", "outside", "underwater",
    "bathroom", "garage", "mall", "forest", "beach", "rooftop", "spaceship", "none"
}
ALLOWED_OBJECTS = {
    "cat", "dog", "computer", "phone", "banana", "chair", "spoon", "submarine",
    "fridge", "keyboard", "door", "sock", "toaster", "fish", "pillow", "lamp",
    "remote", "backpack", "bicycle", "pizza", "clock", "umbrella", "book", "trophy"
}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export_file", type=Path)
    parser.add_argument("--append", action="store_true", help="append to the existing official dataset")
    args = parser.parse_args()

    payload = json.loads(args.export_file.read_text(encoding="utf-8"))
    if payload.get("format") != "sleeptext-personal-training-v1" or not isinstance(payload.get("examples"), list):
        raise SystemExit("This is not a supported SleepText personal-training export.")

    accepted = []
    for index, item in enumerate(payload["examples"], 1):
        if not isinstance(item, dict):
            continue
        text = str(item.get("text", "")).strip()
        topic, mood, level = item.get("topic"), item.get("mood"), item.get("level")
        location = item.get("location", "none")
        objects = item.get("objects", [])
        if (not text or topic not in ALLOWED_TOPICS or mood not in ALLOWED_MOODS
                or level not in ALLOWED_LEVELS or location not in ALLOWED_LOCATIONS
                or not isinstance(objects, list) or any(obj not in ALLOWED_OBJECTS for obj in objects)):
            print(f"Skipping invalid example #{index}.")
            continue
        accepted.append({
            "topic": topic, "mood": mood, "level": level,
            "location": location, "objects": list(dict.fromkeys(objects)),
            "text": text
        })

    if not accepted:
        raise SystemExit("No valid examples found in that export.")

    existing = []
    if args.append and OUTPUT.exists():
        existing = [line for line in OUTPUT.read_text(encoding="utf-8").splitlines() if line.strip()]
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", encoding="utf-8") as output:
        for line in existing:
            output.write(line + "\n")
        for item in accepted:
            output.write(json.dumps(item, ensure_ascii=False) + "\n")

    print(f"Imported {len(accepted)} reviewed example(s) into {OUTPUT}.")
    print("Review the dataset before training or publishing a shared model.")


if __name__ == "__main__":
    main()
