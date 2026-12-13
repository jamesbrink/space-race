"""The crew's ASTP A7LB intravehicular garments. JSC-10607 fig. A-21 and KSC 75PC-415. Dimensions in centimetres."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

import a7l
import figurelib as fl
from srlib import MeshBuilder, anchor, frame, group, load_font, run, text_mesh

# Reuse the draped launch webbing, photographed on both the Skylab and ASTP crews.
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "skylab/crew"))
from a7lb_emblems import flag_image  # noqa: E402
from skylab_suit import launch_webbing  # noqa: E402

# Stack on the wearer's right: electrical connector, inlet/diverter, exhaust. JSC-10607, fig. A-21.
CONNECTIONS = ((-0.51, 20.7, True), (-0.56, 12.7, True), (-0.54, 4.4, False))
VENT_HEIGHT = 41.0
VENT_HOSE_R = 1.65


def name_tape(who, torso, parent):
    waist = fl.B.waist_z - fl.B.torso_z0
    tape = MeshBuilder()
    torso.patch(tape, waist + 25.6, waist + 28.0, -2.01, -1.47, 0.42)
    fl.emit(tape, "Torso_NameTape", a7l.paint("astp-name-tape", (0.74, 0.73, 0.67), roughness=0.9), parent)
    verts, faces = text_mesh(who.upper(), 1.5, load_font(), cuts=1)
    centre = (min(x for x, _, _ in verts) + max(x for x, _, _ in verts)) / 2
    lettering = MeshBuilder()
    lettering.add([torso.at(waist + 26.15 + y, -1.74 + (x - centre) / 18, 0.59) for x, y, _ in verts], faces)
    fl.emit(lettering, f"Torso_{who}", a7l.paint("astp-name-lettering", (0.055, 0.043, 0.038)), parent)


def astp_sleeve_patches(arms, shoulder, artwork):
    flag = flag_image()
    worm = bpy.data.images.load(str(artwork), check_existing=True)
    for sign, w, h, name, picture in ((1, 10, 6.1, "Flag", flag), (-1, 8.7, 3.2, "NASA", worm)):
        forearm = arms[sign]
        station = 15.0
        middle = forearm.toward((sign, -0.2, 0), station)
        span = w * 0.1 / (forearm.at(station, middle + 0.05) - forearm.at(station, middle - 0.05)).length
        patch = MeshBuilder()
        grid = [i / 4 - 1 for i in range(9)]
        patch.grid(
            lambda u, v: forearm.at(station - v * h / 2, middle - u * span / 2, 0.50),
            grid,
            grid,
            uv=lambda u, v: ((0.5 + 0.48 * u) / fl.CM, (0.5 + 0.48 * v) / fl.CM),
        )
        patch.share = [1.0] * len(patch.verts)
        fl.emit(patch, f"Torso_{name}", a7l.paint(f"astp-sleeve-{name.lower()}", (1, 1, 1), roughness=0.93, image=picture), shoulder)


def launch_details(torso, left):
    base = fl.B
    leg_node = bpy.data.objects["Legs"]
    right = fl.Tube([(-x, y, z) for x, y, z, _, _ in base.leg], [(a, b) for *_, a, b in base.leg], resample=12)
    # Fig. A-21 locates the dosimeter above the right knee and the transfer fitting inboard. Sizes estimated.
    d = right.key_d(base.knee_at) + 23
    at = right.toward((0.18, -1, 0), d)
    pocket = MeshBuilder()
    right.patch(pocket, d - 1.85, d + 3.05, at - 0.27, at + 0.27, 0.6)
    fl.emit(pocket, "Legs_DosimeterPocket", a7l.paint("astp-pocket-cloth", (0.82, 0.81, 0.75), roughness=0.92), leg_node)
    d -= 4.1
    at += 0.56
    fitting = MeshBuilder()
    fitting.lathe([(0, 0), (1.62, 0), (1.62, 0.65), (1.18, 1), (0, 1)], 20, matrix=frame(right.at(d, at), right.normal(d, at)))
    fl.emit(fitting, "Legs_TransferAssemblyConnection", bpy.data.materials["apollo-suit-anodised-blue"], leg_node)

    # Yellow toe covers appear on all three men as they leave the transfer van in KSC 75PC-415.
    boots = bpy.data.objects["Boots_Upper"].data
    finish = a7l.paint("astp-yellow-toe-cover", (0.81, 0.58, 0.10), roughness=0.87)
    boots.materials.append(finish)
    for face in boots.polygons:
        if face.center.y < -0.105 and face.center.z < 0.085:
            face.material_index = len(boots.materials) - 1

    station = left.length - 5.1
    around = left.toward((1, -0.45, 0), station)
    gauge, dial = MeshBuilder(), MeshBuilder()
    mount = frame(left.at(station, around, -0.25), left.normal(station, around))
    gauge.lathe([(0, 0), (2.05, 0), (2.05, 1.09), (1.84, 1.45), (1.55, 1.45)], 24, matrix=mount)
    dial.lathe([(1.56, 1.27), (0, 1.27)], 24, matrix=mount)  # (rim to middle: the face looks out)
    bpy_arms = bpy.data.objects["Arms"]
    fl.emit(gauge, "Arms_PressureGauge", bpy.data.materials["apollo-suit-aluminium"], bpy_arms)
    fl.emit(dial, "Arms_PressureGaugeDial", a7l.paint("astp-wrist-dial", (0.9, 0.87, 0.70)), bpy_arms)

    az, rise, _ = CONNECTIONS[1]
    height = base.waist_z - base.torso_z0 + rise
    at = az - math.pi / 2
    normal = torso.normal(height, at)
    seat = torso.at(height, at, 2.58)
    return seat, normal


def ventilator(inlet, axis):
    # KSC 75PC-415: tall blue case with an intake, polished side fittings, protective white end pad and a white hose.
    # Envelope and materials estimated. The case rests beside the standing figure and attaches to Grip.R on foot.
    held = Vector((-44, -2, VENT_HEIGHT + 4.7))
    top = held.z - 4.7
    case = group("Ventilator")
    blue = a7l.paint("astp-ventilator-blue", (0.055, 0.19, 0.39), metallic=0.26, roughness=0.56)
    metal = a7l.paint("astp-ventilator-fittings", (0.60, 0.62, 0.62), metallic=0.77, roughness=0.42)
    grille = a7l.paint("astp-ventilator-grille", (0.13, 0.15, 0.15), roughness=0.69)
    hose_mat = a7l.paint("astp-ventilator-hose", (0.81, 0.79, 0.71), roughness=0.81)
    shell, controls, vents, pad, hose = (MeshBuilder() for _ in range(5))

    def pt(x, y, z):
        return Vector((held.x + x, held.y + y, top + z))

    def box(mesh, size, x, y, z):
        mesh.box(size, Matrix.Translation(pt(x, y, z)))

    box(shell, (18.8, 21.8, VENT_HEIGHT), 0, 0, -VENT_HEIGHT / 2)
    box(vents, (9, 9, 0.4), -1.6, -1.7, 0.72)
    for i in range(5):
        box(controls, (7.8, 0.32, 0.20), -1.6, -4.5 + i * 1.4, 1.02)
    for y in (-7.1, 7.1):
        controls.tube(pt(0, y, -0.05), pt(0, y * 0.84, 4.7), 0.64, segs=16)
    controls.tube(pt(0, -5.96, 4.7), pt(0, 5.96, 4.7), 0.64, segs=16)
    for y in (-5.8, 3.8, 7.7):
        controls.lathe([(0, -0.22), (1.4, -0.22), (1.4, 0.65), (1.03, 1.05), (0, 1.05)], 20, matrix=frame(pt(-9.45, y, -12.5), (-1, 0, 0)))
    # The strapped-on dark canister and padded cover on the front of Stafford's case.
    shell.tube(pt(0, -12.7, -34), pt(0, -12.7, -10), 4.0, segs=24)
    controls.tube(pt(0, -12.7, -30.6), pt(0, -12.7, -30.1), 4.36, segs=24)
    controls.tube(pt(0, -12.7, -21.1), pt(0, -12.7, -20.6), 4.36, segs=24)
    box(pad, (13.8, 3.35, 8), 0, -16.1, -7.8)
    for z in (-29.0, -33.5):
        controls.tube(pt(-8.8, -11.05, z), pt(8.8, -11.05, z), 0.38, segs=14)
    port_at = pt(7.4, -6.2, 2.35)
    controls.lathe([(0, 0), (2.15, 0), (2.15, 1.9), (1.78, 2.3), (0, 2.3)], 24, matrix=Matrix.Translation(pt(7.4, -6.2, 0.0)))
    path = [
        port_at,
        port_at + Vector((3, -6, 7)),
        pt(16.0, -23, -3),
        pt(18.5, -25, -21.0),
        pt(23, -32, -7),
        tuple(inlet + axis * 14),
        tuple(inlet + axis * 6),
        inlet,
    ]
    segments = 20 if fl.srlib.interior() else 10
    bend = fl.Tube(path, [(VENT_HOSE_R, VENT_HOSE_R)] * len(path), resample=6)
    fl.hose(hose, bend.centres, VENT_HOSE_R, segments)  # (not bend.add: its rings would be wrung where the hose runs fore and aft)
    for mesh, name, mat in (
        (shell, "Case", blue),
        (controls, "Fittings", metal),
        (vents, "Grille", grille),
        (pad, "Pad", hose_mat),
        (hose, "Hose", hose_mat),
    ):
        fl.emit(mesh, f"Ventilator_{name}", mat, case)
    location = held * fl.CM
    case.location = location
    for child in case.children:
        child.data.transform(Matrix.Translation(-location))
    anchor(
        "ASTPVentilatorHosePort",
        case,
        port_at * fl.CM,
        (0, 0, 1),
        hose_radius=VENT_HOSE_R * fl.CM,
        hose_length=bend.length * fl.CM,
    )


def build_suit(who, inches, script):
    def build():
        a7l.fit(who, inches * 2.54)
        # Seat each stature's torso beneath the rigid ring, as on Skylab.
        fl.B.torso[-3:] = [(z, x - 1.0, y - 1.0) for z, x, y in fl.B.torso[-3:]]
        z, x, y = fl.B.torso[-1]
        fl.B.torso[-1] = (z - 0.55, x, y)
        fl.start()
        a7l.garment(
            who,
            a7lb=True,
            insignia=script.with_name("astp-insignia.jpg"),
            sleeve_emblems=lambda arms, shoulder: astp_sleeve_patches(arms, shoulder, script.with_name("nasa-worm.jpg")),
            chest_layout=CONNECTIONS,
            rear_entry_lift=1.4,
        )
        body = fl.B
        torso = fl.Tube([(0, 0, z) for z, _, _ in body.torso], [(x, y) for _, x, y in body.torso], resample=10)
        parent = bpy.data.objects["Torso"]
        # The coarse cloth tessellation needs extra separation to keep the draped webbing clear.
        launch_webbing(parent, body, 0.65, stand_off=0.018)
        name_tape(who, torso, parent)
        left_arm = fl.Tube([(x, y, z) for x, y, z, _, _ in body.arm], [(a, b) for *_, a, b in body.arm], resample=12)
        inlet, axis = launch_details(torso, left_arm)
        ventilator(inlet, axis)
        skeleton = fl.rig_standing()
        anchor("ASTPSuitAirInlet", skeleton, inlet * fl.CM, axis, bone="Spine")
        return f"{who}, {inches:g} in, ASTP A7LB intravehicular launch garment"

    run(f"Apollo–Soyuz {who}", build, [(f"{who.lower()}.png", (-0.12, 0, 0.95), 4.5, dict(azimuth=-82, elevation=4, res=(700, 880), lens=55))])
