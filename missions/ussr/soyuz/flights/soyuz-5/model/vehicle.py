"""Soyuz 5 on its first-generation 11A511, with the 7K-OK No. 13 inside its launch fairing."""

from __future__ import annotations

import sys
from pathlib import Path

_root = next(path for path in Path(__file__).resolve().parents if (path / "tools" / "blender").is_dir())
sys.path.insert(0, str(_root / "tools" / "blender"))
sys.path.insert(0, str(_root / "missions" / "ussr" / "voskhod" / "crew"))
for _programme in ("vostok", "voskhod", "soyuz"):
    sys.path.insert(0, str(_root / "missions" / "ussr" / _programme / "vehicles"))

import soyuz_7kok  # noqa: E402
import soyuz_11a511  # noqa: E402
import soyuz_cabin  # noqa: E402
from flight_suit import Wearer  # noqa: E402
from srlib import run  # noqa: E402

# Flight clothing and stature reconstructed from period photography.
COMMANDER = Wearer("Volynov", wool_colour=(0.13, 0.087, 0.081))
PORT = Wearer("Khrunov", breadth=0.97, wool_colour=(0.082, 0.088, 0.098))
STARBOARD = Wearer("Yeliseyev", breadth=0.97, wool_colour=(0.145, 0.169, 0.195))


def build() -> str:
    paints = soyuz_7kok.palette()
    soyuz_7kok.service(paints)
    soyuz_7kok.descent(paints)
    soyuz_7kok.orbit(paints, passive=True)
    soyuz_7kok.rendezvous_lights(paints)
    soyuz_7kok.infrared_vertical(paints)
    soyuz_7kok.wing("Left", -1, paints)
    soyuz_7kok.wing("Right", 1, paints)
    soyuz_7kok.eva_handrails(paints)
    soyuz_cabin.build(COMMANDER, port=PORT, starboard=STARBOARD, hand_controls=True)
    launcher = soyuz_11a511.build(soyuz_7kok.BOARDING_HATCH_AZIMUTH, soyuz_7kok.BOARDING_HATCH_STATION)
    return f"{launcher}; {soyuz_7kok.PASSIVE_FACE * soyuz_7kok.MM:.3f} m to mating face"


if __name__ == "__main__":
    base = soyuz_11a511.BASE_Z * soyuz_11a511.MM
    mid = base + soyuz_11a511.LENGTH * soyuz_11a511.MM / 2
    run(
        "soyuz-5 vehicle",
        build,
        [
            ("stack.png", (0, 0, mid), 145, dict(azimuth=-60, elevation=6, res=(900, 1900))),
            ("upper.png", (0, 0, 7), 52, dict(azimuth=30, elevation=8, res=(1100, 1900))),
        ],
    )
