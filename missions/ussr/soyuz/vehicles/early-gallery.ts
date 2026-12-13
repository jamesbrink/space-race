import { assumed, doc } from '../../../../src/measure.ts';
import type { Part, Spec } from '../../../../src/types.ts';
import { CRAFT, descent, iglaMoves, orbital, parachuteCover, service, soyuzGallery, soyuzGallerySpecs, wingMoves } from './gallery.ts';

export const activeSpecs: Spec[] = soyuzGallerySpecs.map((s) => ({
  ...s,
  confidence: s.confidence === 'documented' ? ('assumed' as const) : s.confidence,
}));
export const independentSpecs = activeSpecs.filter((s) => s.label !== 'Length with probe as modelled');
export const passiveSpecs: Spec[] = [
  ...activeSpecs.filter((s) => !s.label.startsWith('Length')),
  {
    group: CRAFT,
    label: 'Length to docking face',
    value: 7.19,
    unit: 'm',
    confidence: 'estimated',
    note: 'Reconstructed from the longer passive frustum in Portree, Mir Hardware Heritage, fig. 1-8. The socket is blind.',
  },
];

type Crew = { commander: string; port?: string; starboard: string };
type Joint = { kind: 'passive'; partner: string } | { kind: 'active'; partner: string } | { kind: 'independent' };
type Room = { summary: string; detail: string };
type Visit = {
  joint: Joint;
  crew?: Crew;
  transfer?: boolean;
  room: Room;
  landing: Room;
  equipment?: Part[];
  headset?: boolean;
};

/** Hardware of the early ships. A receiving cone did not imply either a crew or an EVA. */
export function earlyGallery(id: string, name: string, visit: Visit) {
  const { joint, crew, transfer } = visit;
  const occupants = crew ? [crew.port, crew.commander, crew.starboard].filter(Boolean).join(' · ') : 'None';
  const parts: Part[] = [
    {
      node: 'OrbitalModule',
      name: 'Orbital module',
      group: CRAFT,
      order: 2,
      explode: orbital,
      ...visit.room,
      facts: [['Side hatch', '640 mm · assumed for this unit']],
    },
    ...(visit.equipment ?? []),
  ];
  if (joint.kind === 'passive')
    parts.push({
      node: 'DockingCone',
      name: 'Passive docking cone',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The sloping face guided the other ship’s probe into a socket.',
      detail:
        'The passive unit had a longer nose than the active one. Catches in the socket could hold the probe while the two rims came together. Contacts carried power and voice signals across the joint. There was no tunnel.',
      facts: [
        ['Approaching ship', joint.partner],
        ['Cone and contact layout', 'Estimated from Portree, fig. 1-8'],
      ],
    });
  if (joint.kind === 'active')
    parts.push({
      node: 'DockingProbe',
      name: 'Active docking probe',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The projecting pin had to meet the socket in the other ship.',
      detail:
        'Shatalov needed to know both range and closing speed. Without reliable automatic guidance he could see the lamps but could not safely close the gap.',
      facts: [
        ['Intended target', joint.partner],
        ['Probe geometry', 'Reconstructed from the earlier active ships'],
      ],
    });
  if (joint.kind !== 'independent')
    parts.push(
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
        summary:
          joint.kind === 'active'
            ? 'The approaching ship needed radio measurements to close the gap.'
            : 'The target answered radio signals from the approaching ship.',
        detail:
          'Igla was meant to guide the closing manoeuvre before the pilot took control. The model uses the early Soyuz boom as an approximation of the target equipment.',
        facts: [['Role', joint.kind + ' · antenna shape and movement estimated']],
      },
    );
  parts.push(
    {
      node: 'DescentModule',
      name: 'Descent module',
      group: CRAFT,
      order: 3,
      explode: descent,
      ...visit.landing,
      facts: [['Occupants at landing', transfer && crew ? crew.commander : occupants]],
    },
    parachuteCover(
      transfer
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
      summary: transfer
        ? 'Three occupied couches at launch, two empty on return.'
        : !crew
          ? 'All three places are empty.'
          : crew.port
            ? 'Three people left and returned in these couches.'
            : 'Two crew members and a vacant couch.',
      detail: transfer
        ? 'The exhibit holds the crew at launch. Volynov sits between the two men who would return aboard Soyuz 4. Their outboard positions are estimates.'
        : crew
          ? 'The commander sits between the two outboard places. The side assignments and the flight clothing are reconstructed.'
          : 'The three restraint shells show the crewed type’s layout. The exact equipment carried in place of crew on this test is uncertain.',
      facts: [['Crew at launch', occupants]],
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
          'Four leaves fold tightly against the service module inside the launch shroud. Move the slider halfway to see the wings spread and the shortwave antennas extend.',
        facts: [['Deployment', 'Illustrative sequence']],
      }),
    ),
  );
  if (transfer)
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
  const vehicle = soyuzGallery(id, name, crew?.commander ?? '', parts, visit.headset ? ['LowerCap'] : []);
  const dock = vehicle.views.find((v) => v.id === 'dock')!;
  if (joint.kind === 'passive') {
    dock.label = 'Receiving cone';
    dock.nodes = ['OrbitalModule', 'DockingCone'];
    dock.from = [0.4, 1, 0.55];
    vehicle.views.push({ id: 'socket', label: 'Probe socket', nodes: ['DockingCone'], from: [0.12, 1, 0.22], isolate: true });
  } else if (joint.kind === 'independent') {
    dock.id = 'crown';
    dock.label = 'Orbital module';
    dock.nodes = ['OrbitalModule'];
    dock.from = [0.4, 0.8, 1];
  }
  if (transfer)
    vehicle.views.push({
      id: 'transfer',
      label: 'Spacewalk route',
      nodes: ['OrbitalModule', 'EvaHandrails', 'DockingCone'],
      from: [-0.18, 0.12, 1],
      isolate: true,
    });
  if (crew) {
    vehicle.lights![0]!.position = [0.596, 3.166, 0.502];
    const centre = vehicle.seats![0]!;
    centre.figure = 'crew';
    for (const [side, person, figure] of [
      ['Port', crew.port, 'researcher'],
      ['Starboard', crew.starboard, 'engineer'],
    ] as const) {
      if (!person) continue;
      vehicle.seats!.push({
        ...centre,
        node: 'Seat_' + side,
        figure,
        label: person + '’s couch',
        hide: centre.hide?.filter((n) => !n.endsWith('_LowerCap')).map((n) => n.replace(crew.commander, person)),
      });
    }
  } else vehicle.seats = [];
  return vehicle;
}
