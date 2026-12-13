"""SL-1 on SA-513. Common stage and station drawings in inches. See ../README.md."""

import math
import sys
from pathlib import Path

from mathutils import Matrix

root = next(p for p in Path(__file__).resolve().parents if (p / "tools/blender").is_dir())
sys.path[:0] = [str(root / path) for path in ("tools/blender", "missions/usa/apollo/vehicles", "missions/usa/skylab/vehicles")]
import lunar_stack  # noqa: E402
import saturn_v as sv  # noqa: E402
import workshop as w  # noqa: E402
from srlib import IN, TAU, MeshBuilder, group, mark_shells, material, run  # noqa: E402

HEIGHT = 333.7 * 12
OFFSET = sv.TAPER_TOP - w.AFT_SKIRT_BOTTOM


def build():
    sv.build(two_stage=True)
    sv.sii_external_equipment(13, ullage=False)
    sv.pogo_accumulator(13)
    sv.sic_retrorockets(13)
    lunar_stack.index_on_launcher(513)
    paint = w.paints()

    def placed(name):
        node = group(name)
        node.location.z = (OFFSET + w.X_AFT) * IN
        return node

    w.workshop(placed("OrbitalWorkshop"), paint)
    w.solar_wing(placed("WorkshopSolarWing"), paint, 1)
    w.solar_wing(placed("SecondWing"), paint, 1, side=1)
    w.instrument_unit(placed("InstrumentUnit"), paint)
    w.airlock_shroud(placed("FixedAirlockShroud"), paint)
    w.airlock(placed("AirlockModule"), paint)
    w.docking_adapter(placed("DockingAdapter"), paint)
    shield = MeshBuilder()
    # Leave the wardroom window and both scientific airlocks uncovered.
    start = 0
    for centre, half, station, height in [(32, 2, w.SAL_X, 8), (87, 3, 95, 13), (96, 2, w.SAL_X, 8), (128, 0, 0, 0)]:
        first, last = centre - half, centre + half
        w.ring_strip(shield, 130.6, 0.3, w.CYLINDER - 0.3, start * TAU / 128, first * TAU / 128, first - start)
        if half:
            for low, high in [(0.3, station - height), (station + height, w.CYLINDER - 0.3)]:
                w.ring_strip(shield, 130.6, low, high, first * TAU / 128, last * TAU / 128, 2 * half)
        start = last
    skin = material("sl1-shield", (0.70, 0.73, 0.74), 0.57, 0.35, double_sided=True)
    mark_shells([shield.build("WrappedShield", skin, placed("MeteoroidShield")).name])
    # The deployed telescope points along Skylab Z. Stow it along X above the axial port.
    atm = placed("TelescopeMount")
    w.telescope_mount(atm, paint)
    turn = Matrix.Rotation(math.pi / 2, 4, "X")
    turn.translation = w.P(w.MDA_PORT + 10) - turn @ w.P(w.ATM_X, 0, w.ATM_BASE)
    folded = MeshBuilder()
    for k in range(4):
        angle = (k + 0.5) * math.pi / 2
        direction = w.D(math.cos(angle), math.sin(angle), 0)
        w.slab(folded, w.atm_point(91, angle, w.ATM_BASE + 64), w.D(0, 0, 1), direction.cross(w.D(0, 0, 1)), (104.3, 101.5, 11))
    folded.build("FoldedArrays", paint["dark"], atm)
    # Build the stowed rack in the same axes as its fairing.
    for mesh in atm.children:
        mesh.data.transform(turn)
    # Four separately jettisoned sectors. A small joint remains legible with the shroud assembled.
    shell = material("sl1-shroud", (0.89, 0.88, 0.83), roughness=0.62, double_sided=True)
    tip = HEIGHT - OFFSET
    for k in range(4):
        panel = MeshBuilder()
        seam = k * TAU / 4
        w.turn(
            panel,
            [(130, w.FAS_TOP + 0.5), (130, tip - 75), (122, tip - 50), (106, tip - 30), (85, tip - 15), (45, tip - 4), (5, tip), (0, tip)],
            32,
            (seam + 0.001, seam + TAU / 4 - 0.001),
        )
        mark_shells([panel.build(f"ShieldPanel{k}", shell, placed(f"Shroud{k + 1}")).name])
    return f"SA-513 with Skylab, {HEIGHT * IN:.3f} m, 333.7 ft to the nose"


run("Skylab 1", build, [("sl1.png", (0, 0, 51), 235, dict(azimuth=33, elevation=8, res=(900, 1400), lens=50))])
