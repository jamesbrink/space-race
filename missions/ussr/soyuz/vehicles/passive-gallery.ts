import { assumed, doc } from '../../../../src/measure.ts';
import type { Part, Spec } from '../../../../src/types.ts';
import { CRAFT, descent, iglaMoves, orbital, parachuteCover, service, soyuzGallery, soyuzGallerySpecs, wingMoves } from './gallery.ts';

export const passiveSpecs: Spec[] = [
  ...soyuzGallerySpecs
    .filter((s) => !s.label.startsWith('Length'))
    .map((s) => ({ ...s, confidence: s.confidence === 'documented' ? ('assumed' as const) : s.confidence })),
  {
    group: CRAFT,
    label: 'Length to docking face',
    value: 7.19,
    unit: 'm',
    confidence: 'estimated',
    note: 'Reconstructed from the longer passive frustum in Portree, Mir Hardware Heritage, fig. 1-8. The socket is blind.',
  },
];

/** The receiving side of the first Soyuz joint. Only the January pair carried the transfer rails shown here. */
export function passiveGallery(id: string, name: string, partner: string, crew?: { commander: string; port: string; starboard: string }) {
  const parts: Part[] = [
    {
      node: 'OrbitalModule',
      name: 'Orbital module',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: crew ? 'Two cosmonauts used the forward room as an airlock.' : 'An empty living compartment behind the receiving cone.',
      detail: crew
        ? 'Khrunov and Yeliseyev put on Yastreb suits here. With the hatch to Volynov sealed, they let the air out and left through the side hatch.'
        : 'The side hatch gave access to the cabin on the ground. No one could enter through the docking joint, even if the two ships had locked together.',
      facts: [['Side hatch', '640 mm · assumed for this unit']],
    },
    {
      node: 'DockingCone',
      name: 'Passive docking cone',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The sloping face guided the other ship’s probe into a socket.',
      detail:
        'The passive unit had a longer nose than the active one. Catches in the socket could hold the probe while the two rims came together. Contacts carried power and voice signals across the joint. There was no tunnel.',
      facts: [
        ['Approaching ship', partner],
        ['Cone and contact layout', 'Estimated from Portree, fig. 1-8'],
      ],
    },
    {
      node: 'RendezvousLights',
      name: 'Signal lamps',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'Steady and flashing lamps marked which way up the ship was.',
      detail:
        'A pilot approaching in darkness had to distinguish the two pairs before closing. The mounts are reconstructed from the early Soyuz arrangement.',
      facts: [['Pattern', 'Two steady and two flashing · Soyuz 2/3 account']],
    },
    {
      node: 'Igla',
      name: 'Igla rendezvous antennas',
      group: CRAFT,
      order: 2,
      explode: orbital,
      moves: iglaMoves,
      summary: 'The target answered radio signals from the approaching ship.',
      detail:
        'Igla guided the closing manoeuvre before the pilot took control. The model uses the early Soyuz boom as an approximation of the target equipment.',
      facts: [['Role', 'Passive · antenna shape and movement estimated']],
    },
    {
      node: 'DescentModule',
      name: 'Descent module',
      group: CRAFT,
      order: 3,
      explode: descent,
      summary: crew ? 'Volynov returned alone in a capsule built for three.' : 'The capsule returned to Earth without a pilot.',
      detail: crew
        ? 'The service module stayed attached as entry began, leaving the forward hatch facing the oncoming air. Once the two modules broke apart the capsule could turn its heat shield forward.'
        : 'The automatic return brought the descent module down on 28 October. Beregovoy continued his own mission for two more days.',
      facts: [['Occupants at landing', crew ? crew.commander : 'None']],
    },
    parachuteCover(
      crew
        ? doc(10000, 'Volynov’s account, Afanasyev and Vorontsov, pp. 88–89, rounded altitude')
        : assumed(9500, 'Siddiqi, Challenge to Apollo, p. 472, early Soyuz type'),
    ),
    {
      node: 'Cabin',
      name: 'Descent cabin',
      group: CRAFT,
      order: 3,
      explode: descent,
      inside: true,
      summary: 'The Sirius board grouped the navigation globe and screen above the couches.',
      detail:
        'The cutaway shows the early instrument board with its command panels and hand controls. Instrument faces are static. The installation follows the sister ship.',
      facts: [['Layout', 'Sirius-7K · reconstructed']],
    },
    {
      node: 'Couches',
      name: 'Kazbek couches',
      group: CRAFT,
      order: 3,
      explode: descent,
      inside: true,
      summary: crew ? 'Three occupied couches at launch, two empty on return.' : 'All three places are empty.',
      detail: crew
        ? 'The exhibit holds the crew at launch. Volynov sits between the two men who would return aboard Soyuz 4. Their outboard positions are estimates.'
        : 'The three restraint shells show the crewed type’s layout. The exact equipment carried in place of crew on this test is uncertain.',
      facts: [['Crew at launch', crew ? [crew.port, crew.commander, crew.starboard].join(' · ') : 'Uncrewed']],
    },
    {
      node: 'ServiceModule',
      name: 'Instrument and propulsion module',
      group: CRAFT,
      order: 4,
      explode: service,
      summary: 'The engines and electrical equipment travelled behind the heat shield.',
      detail:
        'The aft section carried the engine that slowed the spacecraft for return. The heat shield could only do its job once the cabin came free of this section.',
      facts: [['Configuration', 'Early 7K-OK · reconstructed']],
    },
    {
      node: 'InfraredVertical',
      name: 'Infrared vertical sensor',
      group: CRAFT,
      order: 4,
      explode: service,
      summary: 'The sensor used the Earth’s horizon as a reference.',
      detail:
        'The small housing on the service module held a sensor that helped the spacecraft orient itself. Its position follows the type drawing.',
      facts: [['Installation', 'Estimated from GCTC cutaway, item 14']],
    },
    ...(['Left', 'Right'] as const).map(
      (side): Part => ({
        node: 'Solar' + side,
        name: side + ' solar array',
        group: CRAFT,
        order: 4,
        explode: service,
        moves: wingMoves(side),
        summary: 'A folded wing opened to charge the batteries in orbit.',
        detail:
          'Four leaves fold tightly against the service module inside the launch shroud. Move the slider halfway to see them spread and the antenna extend.',
        facts: [['Deployment', 'Illustrative sequence']],
      }),
    ),
  ];
  if (crew)
    parts.push({
      node: 'EvaHandrails',
      name: 'Transfer handrails',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The route to Soyuz 4 ran along the outside of both ships.',
      detail:
        'Khrunov went first. Yeliseyev followed him across the joint, carrying letters and newspapers for Shatalov. The rails extend the grab bars by the hatch.',
      facts: [['Tube layout', 'Estimated as on Soyuz 4']],
    });
  const vehicle = soyuzGallery(id, name, crew?.commander ?? '', parts);
  const dock = vehicle.views.find((v) => v.id === 'dock')!;
  dock.label = 'Receiving cone';
  dock.nodes = ['OrbitalModule', 'DockingCone'];
  dock.from = [0.4, 1, 0.55];
  vehicle.views.push({ id: 'socket', label: 'Probe socket', nodes: ['DockingCone'], from: [0.12, 1, 0.22], isolate: true });
  if (crew) {
    vehicle.views.push({
      id: 'transfer',
      label: 'Spacewalk route',
      nodes: ['OrbitalModule', 'EvaHandrails', 'DockingCone'],
      from: [-0.18, 0.12, 1],
      isolate: true,
    });
    vehicle.lights![0]!.position = [0.596, 3.166, 0.502];
    const centre = vehicle.seats![0]!;
    centre.figure = 'crew';
    for (const [side, person, figure] of [
      ['Port', crew.port, 'researcher'],
      ['Starboard', crew.starboard, 'engineer'],
    ] as const)
      vehicle.seats!.push({
        ...centre,
        node: 'Seat_' + side,
        figure,
        label: person + '’s couch',
        hide: centre.hide?.map((n) => n.replace(crew.commander, person)),
      });
  } else vehicle.seats = [];
  return vehicle;
}
