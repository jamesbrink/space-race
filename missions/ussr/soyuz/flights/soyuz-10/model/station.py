"""Salyut 1 during the Soyuz 10 visit."""

import sys
from pathlib import Path

root = Path(__file__).resolve().parents[6]
sys.path.insert(0, str(root / "tools" / "blender"))
sys.path.insert(0, str(root / "missions" / "ussr" / "soyuz" / "vehicles"))
from salyut import build  # noqa: E402
from srlib import run  # noqa: E402

if __name__ == "__main__":
    run("Salyut 1, Soyuz 10", lambda: build(opened=False))
