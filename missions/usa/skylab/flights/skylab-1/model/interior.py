"""Skylab pressure spaces along the axial transfer path, dimensions in workshop.py. See ../README.md."""

import math
import sys
from pathlib import Path

root = next(p for p in Path(__file__).resolve().parents if (p / "tools/blender").is_dir())
sys.path[:0] = [str(root / path) for path in ("tools/blender", "missions/usa/apollo/vehicles", "missions/usa/skylab/vehicles")]
import workshop as w  # noqa: E402
from srlib import TAU, MeshBuilder, group, mark_shells, material, run  # noqa: E402


def build():
    p = w.paints()
    p["blue"] = material("sl-lockers", (0.16, 0.35, 0.46), roughness=0.7)
    p["cream"] = material("sl-ivory", (0.78, 0.72, 0.54), roughness=0.8)
    shell = material("sl-lining", (0.72, 0.72, 0.69), roughness=0.65, double_sided=True)
    holder = group("AxialAdapter")
    eye = group("TransferEyes", holder)
    eye.location = w.P(w.MDA_PORT - 5)
    eye.rotation_euler = (math.pi / 2, 0, math.pi)
    lock = group("Tunnel")
    upper = group("ForwardRoom")
    lower = group("CrewQuarters")

    def skin(node, profile):
        mesh = MeshBuilder()
        w.turn(mesh, profile, 96)
        mark_shells([mesh.build(node.name + "Skin", shell, node).name])

    skin(holder, [(26, w.MDA_AFT), (60, w.MDA_AFT), (60, w.CONE_AFT), (19, w.CONE_FWD), (19, w.MDA_PORT)])
    skin(
        lock,
        [
            (21.25, w.DOME_APEX + 0.2),
            (21.25, w.TUNNEL_AFT),
            (27.5, w.TUNNEL_AFT),
            (27.5, w.STS_AFT),
            (50, w.STS_AFT + 10),
            (50, w.MDA_AFT - 0.3),
            (26, w.MDA_AFT - 0.3),
        ],
    )
    dome = [(130 * math.cos(k * 1.4 / 24), w.CYLINDER + 130 * math.sin(k * 1.4 / 24)) for k in range(25)]
    skin(upper, [(130, 141), *dome, (21.25, w.DOME_APEX)])
    skin(lower, [(0, 12), (130, 12), (130, 140)])

    # Handholds and equipment along the sides leave the axial hatch open.
    def bays(node, r, low, high, count, rows):
        fittings = {key: MeshBuilder() for key in ["white", "cream", "blue", "dark", "orange", "alloy"]}
        along = w.D(1, 0, 0)
        pitch = (high - low) / rows
        side = 2 * r * math.tan(math.pi / count) - 1.4
        for i in range(count):
            angle = TAU * i / count
            out = w.D(0, math.cos(angle), math.sin(angle))
            across = out.cross(along)
            for j in range(rows):
                x = low + (j + 0.5) * pitch
                color = ("cream", "white", "blue", "white")[(i // 2 + j) % 4]
                w.slab(fittings[color], w.polar(r, angle, x), along, across, (pitch - 0.7, side, 3))
                w.slab(fittings["dark"], w.polar(r - 1.7, angle, x + pitch * 0.28), along, across, (1.5, side * 0.46, 0.7))
                w.slab(fittings["orange"], w.polar(r - 1.7, angle, x - pitch * 0.28), along, across, (2, 3, 0.6))
            if i % 3 == 0:
                w.rod(fittings["alloy"], w.polar(r - 6, angle, low), w.polar(r - 6, angle, high), 0.7)
                for x in (low + 1, high - 1):
                    w.rod(fittings["alloy"], w.polar(r - 6, angle, x), w.polar(r - 1, angle, x), 0.55)
        for key, mesh in fittings.items():
            mesh.build(node.name + key, p[key], node)

    bays(holder, 51, w.MDA_AFT + 4, w.CONE_AFT - 3, 12, 5)
    bays(upper, 112, 146, 270, 16, 4)
    bays(lower, 110, 16, 134, 16, 3)
    collars = MeshBuilder()
    for x in (w.TUNNEL_AFT + 42, w.TUNNEL_AFT + 122):
        w.turn(collars, [(28, x), (20, x), (20, x + 2), (28, x + 2)], 64)
    collars.build("PressureDoors", p["orange"], lock)
    rails = MeshBuilder()
    for angle in (0, math.pi):
        w.rod(rails, w.polar(24, angle, w.TUNNEL_AFT + 3), w.polar(24, angle, w.TUNNEL_FWD - 2), 0.7)
    rails.build("TransferRails", p["alloy"], lock)
    # Open grid separates the working and sleeping levels. Clear radius through it is 24 inches.
    deck = MeshBuilder()
    for i in range(-25, 26):
        d = i * 5
        outer = math.sqrt(129**2 - d**2)
        inner = math.sqrt(max(0, 24**2 - d**2))
        for a, b in [(-outer, -inner), (inner, outer)] if inner else [(-outer, outer)]:
            w.slab(deck, w.P(140.5, d, (a + b) / 2), w.D(0, 0, 1), w.D(0, 1, 0), (b - a, 0.7, 1.5))
            w.slab(deck, w.P(140.5, (a + b) / 2, d), w.D(0, 1, 0), w.D(0, 0, 1), (b - a, 0.7, 1.4))
    w.turn(deck, [(23, 141.5), (27, 141.5), (27, 143), (23, 143), (23, 141.5)], 64)
    deck.build("OpenGrid", p["frame"], upper)
    table, beds, straps = MeshBuilder(), MeshBuilder(), MeshBuilder()
    w.turn_about(table, [(0, 0), (21, 0), (21, 2), (0, 2)], w.P(55, -65, 0), w.D(1, 0, 0))
    w.rod(table, w.P(11, -65, 0), w.P(56, -65, 0), 2)
    for y, z in [(63, 0), (52, 48), (52, -48)]:
        w.slab(beds, w.P(65, y, z), w.D(1, 0, 0), w.D(0, 0, 1), (77, 24, 9))
        for x in (40, 63, 85):
            w.slab(straps, w.P(x, y - 5, z), w.D(1, 0, 0), w.D(0, 0, 1), (3, 25, 1.5))
    table.build("WardroomTable", p["cream"], lower)
    beds.build("SleepRestraints", p["blue"], lower)
    straps.build("Straps", p["white"], lower)
    return "Skylab interior, axial port to crew quarters, 260 inch workshop cylinder"


run("Skylab interior", build, [("inside.png", (0, 0, 15), 55, dict(azimuth=33, elevation=8, res=(900, 1400), lens=50))])
