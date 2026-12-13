import type { ModelDef, Part } from '../../../../src/types.ts';

// Stations from workshop.py, inches from the aft seam of the cylindrical wall.
export function insideWorkshop(): ModelDef {
  const port = 268.6 + 10.2 * 12 + (3 + 17.6 + 17.3) * 12;
  const distance = (x: number) => (port - 5 - x) * 0.0254;
  const parts: Part[] = [
    [
      'AxialAdapter',
      'Docking adapter',
      'The crew floated in here from Apollo.',
      'The second, radial port was available for a rescue vehicle. This route starts inside the axial port.',
    ],
    [
      'Tunnel',
      'Airlock tunnel',
      'The narrowest part of the trip to the workshop.',
      'The two orange frames mark the ends of the lock. The doors are shown open for transfer.',
    ],
    [
      'ForwardRoom',
      'Forward compartment',
      'The tunnel opens into the dome of a converted hydrogen tank.',
      'The crew used this high space for work and stowage. An opening in the grid leads down into the living area.',
    ],
    [
      'CrewQuarters',
      'Crew quarters',
      'Three sleep restraints and a table below the grid.',
      'Astronauts could anchor themselves at the table. The fittings indicate the uses of this deck and their placement is estimated.',
    ],
  ].map(([node, name, summary, detail], order) => ({
    node: node!,
    name: name!,
    summary: summary!,
    detail: detail!,
    group: 'Inside Skylab',
    order,
    explode: [0, 0, 0],
    facts: [['Layout', 'MSC 04727 · fittings estimated']],
  }));
  return {
    id: 'interior',
    name: 'Inside Skylab',
    galleryCraft: 'Inside Skylab',
    url: 'models/usa/skylab/skylab-1/interior.glb',
    backdrop: 'studio',
    scale: 'Pressure spaces · workshop diameter 260 in · fittings estimated',
    cutaway: true,
    parts,
    boardingLabel: 'Enter Skylab',
    specGroups: [],
    motorNames: [],
    lights: [80, 220, 354, 477, 579, 705, 803].map((x) => ({
      position: [0.1, (x + 186.2) * 0.0254, 0],
      colour: 0xfff6e7,
      intensity: x < 360 ? 7 : 1.6,
      reach: 6,
    })),
    seats: [
      {
        node: 'TransferEyes',
        label: 'Docking adapter',
        from: 'AxialAdapter',
        open: [0, 1],
        passage: {
          length: Math.round(distance(49) * 100) / 100,
          stops: [
            { at: 0, name: 'Docking adapter' },
            { at: distance(port - 17.3 * 12), name: 'Airlock tunnel' },
            { at: distance(398.6), name: 'Forward compartment' },
            { at: distance(140.5), name: 'Crew quarters' },
          ],
        },
      },
    ],
    views: parts.map((p) => ({ id: p.node.toLowerCase(), label: p.name, nodes: [p.node], isolate: true, onSelect: true })),
  };
}
