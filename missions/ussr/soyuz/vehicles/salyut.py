"""DOS-1 during its two visits. Stations in millimetres from the aft end. See salyut.md."""

import math

from mathutils import Matrix

import srlib
from soyuz_7kok import box, metres, palette, polar, rod, surface
from srlib import MeshBuilder, frame, group, mark_shells, material

FACE = 15800
GAP = 90


def skin(parent, name, paint, profile):
    mark_shells([surface(parent, name, paint, profile).name])


def panels(parent, paints, radius, first, end, count):
    """Removable equipment panels. Leave the centre clear for the hand-over-hand route."""
    bays = 12
    colors = ("grey", "green", "green", "yellow", "yellow", "green", "grey", "grey", "back", "back", "back", "grey")
    faces = {c: MeshBuilder() for c in sorted(set(colors))}
    rails, catches, lamps = MeshBuilder(), MeshBuilder(), MeshBuilder()
    pitch = (end - first) / count
    width = 2 * radius * math.tan(math.pi / bays)
    for i, color in enumerate(colors):
        turn = Matrix.Rotation(math.tau * i / bays, 4, "Z")

        def tile(mesh, x, y, z, size, rotation=turn):
            mesh.box(metres(size), rotation @ Matrix.Translation(metres((x, y, z))))

        for k in range(count):
            z = first + pitch * (k + 0.5)
            tile(faces[color], radius, 0, z, (40, width - 26, pitch - 14))
            tile(catches, radius - 22, width * 0.31, z, (12, 44, 68))
            if i in (2, 4):
                tile(lamps, radius - 25, 0, z, (20, 78, pitch * 0.68))
        if i in (0, 6):
            tile(rails, radius - 88, -72, (first + end) / 2, (26, 26, end - first - 90))
            for z in (first + 80, end - 80):
                tile(rails, radius - 50, -72, z, (76, 20, 23))
    for name, mesh in [*faces.items(), ("lamp", lamps), ("alloy", catches), ("foil", rails)]:
        mesh.build(f"{parent.name}_{name}", paints[name], parent)


def rooms(p):
    ward, lab, lock = group("Wardroom"), group("Laboratory"), group("Vestibule")
    if not srlib.interior():
        return
    panels(lock, p, 819, 12150, 14620, 4)
    panels(ward, p, 1190, 7490, 11110, 6)
    panels(lab, p, 1760, 2240, 6210, 7)
    surface(lab, "ScienceCone", p["grey"], [(1200, 2190), (610, 2840), (482, 3010), (0, 3010)])
    surface(lab, "InstrumentCap", p["dark"], [(0, 3014), (260, 3014), (275, 3042), (252, 3054), (0, 3054)])
    # A work table on the port side, the astropost on the opposite wall. Positions approximate.
    desk, switches, displays, dark = (MeshBuilder() for _ in range(4))
    box(desk, (-849, -142, 9280), (619, 55, 1130))
    for z in (8870, 9690):
        rod(desk, (-1070, -459, z), (-707, -173, z), 29)
    box(desk, (1020, 0, 10120), (161, 640, 1190))
    box(dark, (930, 0, 10120), (25, 586, 1120))
    for k in range(2):
        box(displays, (914, 90, 9870 + k * 500), (12, 232, 336))
    for i in range(15):
        for j in range(3):
            box(switches, (909, -226 + 46 * j, 9660 + 64 * i), (22, 24, 29))
    for mesh, name, paint in ((desk, "Table", "white"), (dark, "Astropost", "dark"), (displays, "Screens", "green"), (switches, "Keys", "yellow")):
        mesh.build(name, p[paint], ward)
    # The wider section carries the scientific equipment and sleeping bags.
    bags, belts = MeshBuilder(), MeshBuilder()
    for i in (-1, 1):
        box(bags, (i * 1480, 0, 4460), (280, 650, 1910))
        for h in (3820, 4530, 5020):
            box(belts, (i * 1330, 0, h), (26, 663, 66))
    bags.build("SleepBags", p["green"], lab)
    belts.build("SleepBelts", p["white"], lab)


def wings(p):
    for end, z in (("Aft", 1190), ("Forward", 13380)):
        pair = group(end + "Arrays")
        beams, cells, frames = MeshBuilder(), MeshBuilder(), MeshBuilder()
        for sign in (-1, 1):
            rod(beams, (sign * 940, 0, z), (sign * 1498, 0, z), 50)
            for k in range(4):
                x = sign * (1500 + 875 * (k + 0.5))
                box(frames, (x, 0, z), (857, 42, 2000))
                for i in range(4):
                    for j in range(10):
                        box(cells, (x + (i - 1.5) * 207, -24, z + (j - 4.5) * 194), (198, 9, 186))
                rod(beams, (x - 438, 0, z + 994), (x + 438, 0, z + 994), 17)
        beams.build(end + "Hinges", p["alloy"], pair)
        frames.build(end + "Frames", p["back"], pair)
        cells.build(end + "Cells", p["cells"], pair)


def joint(p, opened):
    port = group("ReceivingPort")
    shell = group("FerryEnd")
    skin(port, "DrogueHousing", p["alloy"], [(697, 15160), (606, 15492), (554, FACE), (422, FACE), (405, 15753), (405, 15160)])
    start = FACE if opened else FACE + GAP
    skin(
        shell, "ActiveRim", p["foil"], [(544, start), (544, start + 141), (505, start + 162), (505, 16750), (403, 16750), (403, start), (544, start)]
    )
    if opened:
        eyes = group("TransferEyes", shell)
        eyes.location = metres((0, 0, 16500))
        eyes.rotation_euler.x = math.pi / 2
        eyes.rotation_euler.z = math.pi  # overhead lights above the arriving visitor
    else:
        skin(port, "ReceivingCone", p["white"], [(0, 15365), (62, 15365), (402, 15760)])
        skin(shell, "ClosedHatch", p["grey"], [(0, 15960), (405, 15960), (405, 16010), (0, 16010)])
        surface(shell, "CapturedProbe", p["alloy"], [(0, 15375), (32, 15415), (24, 15445), (24, 15875), (135, 15960)])
    bolts = MeshBuilder()
    for angle in range(0, 360, 30):
        rod(bolts, polar(572, angle, 15620), polar(564, angle, 15768), 21)
    bolts.build("CollarLatches", p["dark"], port)


def build(opened):
    p = palette()
    for name, color in (("green", (0.40, 0.59, 0.29)), ("yellow", (0.86, 0.74, 0.38)), ("grey", (0.53, 0.56, 0.54))):
        p[name] = material("dos-" + name, color, roughness=0.73, double_sided=True)
    p["lamp"] = material("dos-light", (1, 0.94, 0.78), emission=(1, 0.93, 0.7), emission_strength=1)
    hull = material("dos-enamel", (0.76, 0.74, 0.62), roughness=0.56, double_sided=True)
    aft, body, fore = group("Propulsion"), group("WorkingHull"), group("TransferHull")
    surface(aft, "Drive", p["quilt"], [(0, 426), (1050, 426), (1100, 495), (1100, 1960), (1530, 2160)])
    for i, x in enumerate((-420, 345, 700)):
        r = 305 if i == 0 else 145
        surface(aft, f"Bell{i}", p["alloy"], [(r - 14, 3), (r, 0), (r * 0.57, 308), (r * 0.68, 428)], Matrix.Translation(metres((x, 0, 0))))
    skin(
        body,
        "Body",
        hull,
        [(0, 2170), (1920, 2170), (2067, 2275), (2067, 6270), (1450, 7470), (1450, 11270), (1010, 11800), (405, 11800), (405, 11750)],
    )
    skin(fore, "Lock", hull, [(406, 11804), (954, 11804), (1000, 11844), (1000, 14640), (920, 14804), (695, 15164), (404, 15164)])
    for node, rings in ((fore, [(1008, 11990), (1008, 14560)]), (body, [(2075, 2370), (2075, 6130), (1458, 7580), (1458, 11110)])):
        for r, z in rings:
            skin(node, f"Band{z}", p["tape"], [(r - 12, z), (r, z - 5), (r, z + 61), (r - 12, z + 66)])
    # Broad longitudinal seams stay within the published envelope.
    if srlib.DETAIL >= 0.5:
        strips = MeshBuilder()
        for az in range(0, 360, 15):
            rod(strips, polar(2064, az, 2450), polar(2064, az, 6100), 11)
        mark_shells([strips.build("DetectorSeams", p["foil"], body).name])
    flange = frame(metres((0, -992, 13120)), (0, -1, 0))
    surface(fore, "EvaHatch", p["alloy"], [(0, 12), (433, 12), (427, 65), (386, 76), (376, 36), (0, 36)], flange)
    wings(p)
    rooms(p)
    joint(p, opened)
    return "DOS-1, 15.800 m to port, 4.150 m hull, 10.000 m array span, ferry end shown in section"
