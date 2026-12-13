import type { ModelDef, Part } from '../../../../src/types.ts';

/** The same station on the two visits, measured from the aft end (salyut.py, salyut.md). */
export function salyut(visit: 10 | 11): ModelDef {
  const open = visit === 11;
  const parts: Part[] = [];
  function part(node: string, name: string, summary: string, detail: string, facts: Part['facts'], inside = false) {
    parts.push({ node, name, summary, detail, facts, inside, group: 'Salyut 1', explode: [0, 0, 0], order: parts.length });
  }
  part(
    'FerryEnd',
    'Soyuz collar in section',
    open ? 'The two faces meet. Patsayev was first through.' : 'The probe caught, but the faces stayed about nine centimetres apart.',
    open
      ? 'After the pressure checks the crew cleared the probe and receiving cone out of the passage. Enter from the Soyuz side and follow the handrails aft.'
      : 'The gap prevented a seal. The three cosmonauts had to free their ship from the station and go home without ever opening this hatch.',
    [
      ['Visit', open ? 'Soyuz 11 · 7 June 1971' : 'Soyuz 10 · 24 April 1971'],
      ['Seal', open ? 'Complete' : 'About 90 mm short · Chertok'],
    ],
  );
  part(
    'ReceivingPort',
    'Station docking port',
    'The station had only one entrance for a visiting ship.',
    'A probe on Soyuz slid into a cone on the station. Capturing the tip was only the first step. The mechanism then had to pull the two collars together.',
    [['Cone', open ? 'Removed for transfer' : 'Probe captured']],
  );
  part(
    'TransferHull',
    'Transfer compartment',
    'A narrow chamber joined the visiting Soyuz to the living quarters.',
    'The cylinder carried its own solar wings and a side hatch. The crew entered along its axis from the docking port.',
    [['Diameter', '2 m · Portree §2.2']],
  );
  part(
    'WorkingHull',
    'Working compartment',
    'Two cylinders of different diameters joined by a taper.',
    'The narrow end held the controls and a folding table. The room expanded towards the instruments in the stern.',
    [
      ['Large section', '4.15 m across · Portree §2.2'],
      ['Small section', '2.9 m across'],
    ],
  );
  part(
    'Propulsion',
    'Propulsion compartment',
    'The station could change its own orbit.',
    'The builders adapted hardware from the Soyuz service module. The engines occupied the end opposite the docking port.',
    [['Length', '2.17 m · Portree §2.2']],
  );
  for (const end of ['Forward', 'Aft'])
    part(
      end + 'Arrays',
      end + ' solar wings',
      'One of two pairs borrowed from Soyuz.',
      'The two pairs together provided roughly 28 square metres of solar cells. Both faced the same way, so pointing the station also pointed the cells.',
      [['Span', 'About 10 m · Portree §2.2']],
    );
  part(
    'Vestibule',
    'Inside the transfer compartment',
    'A handrail on each side leads away from the hatch.',
    'The panels conceal equipment and supplies. Their colours and arrangement here are approximate.',
    [['Route', open ? 'Open to the crew' : 'Unoccupied']],
    true,
  );
  part(
    'Wardroom',
    'Control post and table',
    'Eating and operating the station shared the narrow part of the working compartment.',
    'The table projects into the room opposite the control post. Colours help distinguish the walls in weightlessness.',
    [['Fittings', 'Estimated layout']],
    true,
  );
  part(
    'Laboratory',
    'Laboratory and bunks',
    'A cone of scientific instruments fills the far end.',
    'Look back along the centreline from the sleeping bags to see the change in diameter. The bunks and restraints are representative.',
    [['Fittings', 'Estimated layout']],
    true,
  );
  return {
    id: 'station',
    name: open ? 'Salyut 1 · occupied' : 'Salyut 1 · soft capture',
    galleryCraft: 'Salyut 1',
    url: `models/ussr/soyuz/soyuz-${visit}/station.glb`,
    scale: '15.8 m to the docking face · 4.15 m across the hull · Soyuz collar shown in section',
    backdrop: 'studio',
    galleryFrom: [0.55, 0.2, 1],
    cutaway: true,
    specGroups: [],
    motorNames: [],
    parts,
    lights: [4.6, 8.2, 10.7, 13.5, 15.8].map((y) => ({
      position: [0.22, y, 0],
      colour: 0xfff3dc,
      intensity: y > 12 ? 0.85 : 3.2,
      reach: 5,
    })),
    boardingLabel: 'Enter Salyut 1',
    seats: open
      ? [
          {
            node: 'TransferEyes',
            label: 'Transfer tunnel',
            from: 'FerryEnd',
            open: [0, 1],
            passage: {
              length: 12.45,
              stops: [
                { at: 0, name: 'Soyuz collar' },
                { at: 0.7, name: 'Transfer compartment' },
                { at: 4.7, name: 'Control post' },
                { at: 10.23, name: 'Laboratory' },
              ],
            },
          },
        ]
      : [],
    views: [
      { id: 'joint', label: open ? 'Sealed joint' : '90 mm gap', nodes: ['ReceivingPort', 'FerryEnd'], from: [0.85, 0.12, 1] },
      { id: 'hatch', label: open ? 'Open hatch' : 'Closed hatch', nodes: ['FerryEnd'], from: [0.15, 1, 0.22] },
      { id: 'wings', label: 'Solar wings', nodes: ['ForwardArrays', 'AftArrays'], from: [0.12, 0.16, 1] },
      ...parts
        .filter((p) => p.inside)
        .map((p) => ({ id: p.node.toLowerCase(), label: p.name, nodes: [p.node], isolate: true, onSelect: true })),
    ],
  };
}
