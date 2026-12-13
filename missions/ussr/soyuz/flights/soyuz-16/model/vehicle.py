"""Soyuz 16, 7K-TM No. 73 with its test ring, and Soyuz-U. Stations in millimetres."""

from __future__ import annotations

import sys
from pathlib import Path

_root = next(path for path in Path(__file__).resolve().parents if (path / "tools" / "blender").is_dir())
sys.path.insert(0, str(_root / "tools" / "blender"))
sys.path.insert(0, str(_root / "missions" / "ussr" / "voskhod" / "crew"))
for _programme in ("vostok", "voskhod", "soyuz"):
    sys.path.insert(0, str(_root / "missions" / "ussr" / _programme / "vehicles"))

import soyuz_7ktm  # noqa: E402
import soyuz_11a511  # noqa: E402
from flight_suit import Wearer  # noqa: E402
from srlib import run  # noqa: E402

COMMANDER = Wearer("Filipchenko", breadth=0.98)
ENGINEER = Wearer("Rukavishnikov", breadth=0.96)


def build() -> str:
    return soyuz_7ktm.build(COMMANDER, ENGINEER, rehearsal=True)


if __name__ == "__main__":
    mid = (soyuz_11a511.BASE_Z + soyuz_7ktm.LAUNCH_HEIGHT / 2) * soyuz_7ktm.MM
    run(
        "soyuz-16 vehicle",
        build,
        [
            ("stack.png", (0, 0, mid), 145, dict(azimuth=-60, elevation=6, res=(900, 1900))),
            ("upper.png", (0, 0, 7), 52, dict(azimuth=30, elevation=8, res=(1100, 1900))),
        ],
    )
