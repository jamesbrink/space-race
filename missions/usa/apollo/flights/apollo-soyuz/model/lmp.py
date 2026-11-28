"""Slayton's July 15, 1975 launch garment. Stature from the ASTP crew biographies."""

import sys
from pathlib import Path

mission = Path(__file__).resolve()
sys.path.insert(0, str(mission.parents[6] / "tools/blender"))
sys.path.insert(0, str(mission.parents[3] / "crew"))
from astp_suit import build_suit  # noqa: E402

build_suit("Slayton", 70.5, mission)
