"""Flight-specific equipment in the orbital room. Estimated dimensions and locations, in millimetres."""

import math

from mathutils import Matrix

import srlib
from soyuz_7kok import MM, box, cine_camera, metres, polar, rod, surface
from srlib import MeshBuilder, group, material


def vulkan(paints):
    """Paton Welding Journal 10/2019, pp. 8–9. White pressure vessel, open upper chamber and sample table."""
    unit = group("Vulkan", lineup_enclosed=True)
    camera = group("ObservationCamera", lineup_enclosed=True)
    if not srlib.interior():
        return
    # Reconstruct the observer's camera from the earlier ship. The finish, controls and lens are estimates.
    charcoal = material("observation-camera-body", (0.115, 0.127, 0.131), 0.24, 0.56)
    cine_camera(camera, {**paints, "dark": charcoal})
    optics, trim = MeshBuilder(), MeshBuilder()
    rod(optics, (-620, -114, 5821), (-620, -132, 5821), 42, 36)
    rod(trim, (-620, -133, 5821), (-620, -138, 5821), 57, 36)
    rod(optics, (-620, -138, 5821), (-620, -142, 5821), 40, 36)
    box(trim, (-620, 42, 5740), (145, 202, 10))
    box(trim, (-626, 69, 5954), (97, 138, 5))
    rod(trim, (-682, 6, 5813), (-693, 6, 5813), 31, 32)
    rod(optics, (-694, 6, 5813), (-696, 6, 5813), 23, 32)
    for i in range(6):
        box(trim, (-682, 82 + i * 9, 5808), (5, 4, 54))
    trim.build("ObservationCamera_Fittings", paints["alloy"], camera)
    optics.build("ObservationCamera_Glass", material("observation-camera-glass", (0.029, 0.068, 0.092), 0.4, 0.14), camera)
    # The supports straddle the right-hand stowage unit. The sample table is shown exposed for inspection.
    x, y, z = 405, 25, 6068
    base = Matrix.Translation(metres((x, y, z)))
    surface(unit, "Vulkan_Vessel", paints["white"], [(0, 0), (120, 0), (155, 14), (177, 39), (184, 68), (184, 311), (175, 328), (0, 328)], base)
    for i, h in enumerate((67, 292, 324)):
        surface(unit, f"Vulkan_Band{i}", paints["alloy"], [(181, h), (190, h), (190, h + 9), (180, h + 9)], base)
    surface(unit, "Vulkan_Table", paints["dark"], [(0, 339), (167, 339), (167, 353), (0, 353)], base)
    copper = material("vulkan-copper", (0.57, 0.222, 0.072), 0.7, 0.29)
    surface(unit, "Vulkan_Rim", copper, [(161, 354), (174, 354), (174, 371), (161, 371), (161, 354)], base)
    rack, samples, heads, leads = (MeshBuilder() for _ in range(4))
    box(rack, (x, y, z - 8), (285, 296, 16))
    for side in (-1, 1):
        rod(rack, (x + 130, y + 112 * side, z - 18), (x + 130, y + 112 * side, z - 53), 12)
        rod(leads, (x - 53 + side * 27, y - 211, z + 139), (x - 53 + side * 27, y - 201, z + 292), 8)
    for i in range(12):
        a = i * math.pi / 6
        point = (x + 114 * math.cos(a), y + 114 * math.sin(a), z + 357)
        samples.box(metres((66, 38, 7)), Matrix.Translation(metres(point)) @ Matrix.Rotation(a, 4, "Z"))
    for a in (30, 150, 270):

        def at(r, h, angle=a):
            dx, dy, _ = polar(r, angle, h)
            return x + dx, y + dy, z + h

        rod(rack, at(186, 331), at(204, 467), 8)
        rod(rack, at(204, 462), at(108, 462), 10)
        rod(heads, at(108, 482), at(108, 411), 23, 20)
        rod(samples, at(108, 410), at(108, 380), 10)
    box(leads, (x - 53, y - 193, z + 120), (96, 57, 64))
    rack.build("Vulkan_Frame", paints["alloy"], unit)
    samples.build("Vulkan_Coupons", paints["white"], unit)
    heads.build("Vulkan_Heads", copper, unit)
    leads.build("Vulkan_Leads", paints["dark"], unit)


def chess(paints):
    """Klevtsov's captive pieces. The two halves of each square leave a channel for the sliding stem."""
    board = group("Chessboard", lineup_enclosed=True)
    if not srlib.interior():
        return
    timber = material("soyuz-chess-walnut", (0.188, 0.062, 0.024), roughness=0.5)
    ivory = material("soyuz-chess-maple", (0.80, 0.57, 0.29), roughness=0.6)
    frame, light, dark, slots = (MeshBuilder() for _ in range(4))
    # Demonstration position on the stowage bench. A channel beside the files lets a man change file.
    x, y, z = -585, 0, 5750
    box(frame, (x, y, z - 8), (288, 280, 14))
    box(slots, (x, y, z + 1), (268, 260, 4))
    for sign in (-1, 1):
        box(frame, (x + sign * 139, y, z + 4), (10, 280, 10))
        box(frame, (x, y + sign * 135, z + 4), (268, 10, 10))
    for file in range(8):
        for rank in range(8):
            a, b = x + (file - 3.5) * 31, y + (rank - 3.5) * 31
            tile = dark if (file + rank) % 2 == 0 else light
            for sign in (-1, 1):
                box(tile, (a + sign * 8.5, b, z + 5.5), (13, 30, 5))
            if 2 <= rank <= 5:
                continue
            piece = light if rank < 2 else dark
            kind = "p" if rank in (1, 6) else "rnbqkbnr"[file]
            h = {"p": 19, "r": 23, "n": 26, "b": 29, "q": 33, "k": 36}[kind]
            shape = [(0, 9), (10, 9), (10, 12), (8, 14), (6, 15), (4, h - 2), (7, h), (7, h + 2), (4, h + 3), (6, h + 7), (4, h + 11), (0, h + 12)]
            if kind == "r":
                shape = shape[:6] + [(8, h), (8, h + 7), (0, h + 7)]
            if kind == "n":
                shape = shape[:6] + [(6, h + 1), (5, h + 10), (0, h + 11)]
                box(piece, (a, b + (5 if rank == 0 else -5), z + h + 6), (7, 12, 6))
            if kind == "k":
                box(piece, (a, b, z + h + 15), (3, 3, 9))
                box(piece, (a, b, z + h + 16), (10, 6, 3))
            piece.lathe([(r * MM, t * MM) for r, t in shape], 16, matrix=Matrix.Translation(metres((a, b, z))))
            rod(slots, (a, b, z + 3), (a, b, z + 10), 1.5)
    frame.build("Chess_Case", timber, board)
    light.build("Chess_Light", ivory, board)
    dark.build("Chess_Dark", timber, board)
    slots.build("Chess_Runners", paints["dark"], board)
