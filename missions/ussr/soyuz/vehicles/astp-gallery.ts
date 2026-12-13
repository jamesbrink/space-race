import type { Measure, Move, Part } from '../../../../src/types.ts';
import { CRAFT, descent, moduleTravel, orbital, parachuteCover, service, soyuzGallery } from './gallery.ts';

function solarMoves(side: 'Left' | 'Right'): Move[] {
  const sign = side === 'Left' ? 1 : -1;
  return [
    moduleTravel(service, 4),
    ...[Math.PI / 2, -Math.PI, Math.PI].map(
      (angle, index): Move => ({
        kind: 'swing',
        node: `Solar${side}Leaf${index + 1}`,
        axis: [0, 1, 0],
        angle: sign * angle,
        from: 0.28,
        to: 0.47,
      }),
    ),
  ];
}

/** The rehearsal alone flew with a second, breakaway ring representing Apollo. */
export function astpGallery(id: string, name: string, pilot: string, engineer: string, altitude: Measure, rehearsal: boolean) {
  const spacecraft: Part[] = [
    {
      node: 'OrbitalModule',
      name: 'Orbital module',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The forward room carried the hatch through which visiting astronauts could enter.',
      detail: rehearsal
        ? 'For this rehearsal the two cosmonauts used the room as their own living and working space. The forward hatch and the peripheral docking system above it were the path between cabins planned for the joint flight.'
        : 'Stafford opened the hatch into this room for the handshake with Leonov. The American docking module served as an airlock between two different cabin atmospheres.',
      facts: [['Module', 'БО · бытовой отсек']],
    },
    {
      node: 'ApasCollar',
      name: 'APAS-75 collar and transfer hatch',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'A broad annular collar left the crew passage clear.',
      detail:
        'American and Soviet engineers designed matching interfaces that could each take the active or passive role. After initial capture, the mechanism pulled the mating faces together to seal the passage.',
      facts: [['System', 'Androgynous Peripheral Assembly System']],
    },
    {
      node: 'ApasCaptureRing',
      name: 'APAS-75 capture ring',
      group: CRAFT,
      order: 2,
      explode: orbital,
      moves: [moduleTravel(orbital, 2), { kind: 'slide', by: [0, 0.27, 0], from: 0.51, to: 0.55 }],
      summary: 'Three outward-facing guides aligned the mating hardware.',
      detail:
        'The active side extended its ring for initial capture. The guides steered it against the opposite ring, and attenuators absorbed motion before the collars closed. The model reconstructs the guides and mechanism from the ASTP type.',
      facts: [['Geometry', 'Reconstructed from ASTP technical drawings']],
    },
    ...(rehearsal
      ? ([
          {
            node: 'TestDockingRing',
            name: 'Apollo simulator ring',
            group: CRAFT,
            order: 2,
            explode: orbital,
            moves: [moduleTravel(orbital, 2), { kind: 'slide', by: [0, 1.5, 0], from: 0.48, to: 0.55 }],
            summary: 'The extra ring represented the American side of the docking interface.',
            detail:
              'It rode on Soyuz 16’s nose so the crew could test capture and release in orbit. The crew released it during the emergency undocking test on 7 December. The slider shows the ring moving clear before the exhibit separates the spacecraft modules.',
            facts: [
              ['Configuration', 'Mounted simulator ring · documented'],
              ['Exhibit motion', 'Illustrative separation'],
            ],
          },
        ] satisfies Part[])
      : []),
    {
      node: 'RendezvousTarget',
      name: 'Optical rendezvous target',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'A visual reference for the approaching spacecraft.',
      detail:
        'The ASTP Soyuz carried visual aids compatible with the Apollo approach and docking procedure. The exhibit reconstructs the target and its mount from the joint-mission configuration.',
      facts: [['Configuration', 'Assumed from ASTP Soyuz type']],
    },
    {
      node: 'VhfAntennas',
      name: 'Air-to-air antennas and beacons',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The joint flight required the two spacecraft to talk directly.',
      detail:
        'The radio gave the crews a shared communications link, and beacons helped mark Soyuz for Apollo’s approach. The exhibit reconstructs both fittings and their placement.',
      facts: [['Equipment layout', 'Reconstructed']],
    },
    {
      node: 'DescentModule',
      name: 'Descent module',
      group: CRAFT,
      order: 3,
      explode: descent,
      summary: 'Only the central capsule brought the cosmonauts home.',
      detail:
        'After the braking burn and module separation the capsule protected the crew through atmospheric entry. A parachute and soft-landing rockets brought it down on the Kazakh steppe.',
      facts: [['Module', 'СА · спускаемый аппарат']],
    },
    parachuteCover(altitude),
    {
      node: 'Cabin',
      name: 'Descent cabin',
      group: CRAFT,
      order: 3,
      explode: descent,
      inside: true,
      summary: 'Two suited cosmonauts shared the flight controls in the central capsule.',
      detail:
        'The ASTP spacecraft had revised control systems. The exhibit uses the earlier Soyuz Sirius layout for the globe, television display and command panels, with reconstructed legends and idle readings.',
      facts: [['Display layout', 'Sirius-family reconstruction']],
    },
    {
      node: 'Couches',
      name: 'Crew couches',
      group: CRAFT,
      order: 3,
      explode: descent,
      inside: true,
      summary: pilot + ' and ' + engineer + ' flew in Sokol-K pressure suits.',
      detail:
        'The two couches restrained the crew for launch and landing. The gallery opens the capsule to show the suit hoses, controls and what each cosmonaut could see from his couch.',
      facts: [
        ['Commander', pilot],
        ['Flight engineer', engineer],
      ],
    },
    {
      node: 'LifeSupport',
      name: 'Atmosphere and suit equipment',
      group: CRAFT,
      order: 3,
      explode: descent,
      inside: true,
      summary: 'The crew could lower cabin pressure and increase the proportion of oxygen.',
      detail:
        'The change reduced the pressure difference crews would have to cross when visiting from Apollo. The redesigned system could support four occupants during a visit. Its visible packing, hoses and fittings are reconstructed.',
      facts: [['Equipment layout', 'Reconstructed']],
    },
    {
      node: 'ServiceModule',
      name: 'Instrument and propulsion module',
      group: CRAFT,
      order: 4,
      explode: service,
      summary: 'The aft module carried the propulsion, power and control equipment.',
      detail:
        'The main engine changed the orbit and later supplied the braking burn. The solar arrays supplied electrical power throughout the mission.',
      facts: [['Module', 'ПАО · приборно-агрегатный отсек']],
    },
    ...(['Left', 'Right'] as const).map(
      (side): Part => ({
        node: `Solar${side}`,
        name: `${side} solar array`,
        group: CRAFT,
        order: 4,
        explode: service,
        moves: solarMoves(side),
        summary: 'The Apollo–Soyuz variant brought back solar power for independent flight.',
        detail:
          'Both wings folded against the spacecraft under the fairing. The gallery unfolds their reconstructed panels after the shroud opens.',
        facts: [['Deployed span', '8.37 m across both wings']],
      }),
    ),
    {
      node: 'InfraredVertical',
      name: 'Infrared vertical sensor',
      group: CRAFT,
      order: 4,
      explode: service,
      summary: 'The Earth’s horizon gave Soyuz a reference for its orientation.',
      detail:
        'The Soyuz orientation system used an infrared horizon sensor as one reference for the local vertical. The exhibit carries over the reconstructed housing from the earlier ferry.',
      facts: [['Housing', 'Assumed from Soyuz ferry type']],
    },
  ];

  const vehicle = soyuzGallery(id, name, pilot, spacecraft, ['SokolHood', 'SokolRim', 'SokolVisor', 'SokolFittings']);
  vehicle.name = name + ' · Soyuz-U';
  vehicle.scale = '49.3 m nominal stack · NASA ASTP reference · hardware detail reconstructed';
  vehicle.lights![0]!.position = [0.596, 3.166, 0.502];
  vehicle.cabin!.within.push('LifeSupport');

  const commander = vehicle.seats![0]!;
  commander.hide = commander.hide?.filter((node) => node !== pilot + '_Helmet_Cap');
  commander.label = pilot + '’s couch';
  if (rehearsal) commander.open = [-9000, -5400]; // Ingress to hatch closure, NASA SP-4209, Soyuz 16 life-support timeline.
  vehicle.seats!.push({
    ...commander,
    node: 'Seat_Port',
    label: engineer + '’s couch',
    hide: commander.hide?.map((node) => node.replace(pilot, engineer)),
  });

  vehicle.views.find((view) => view.id === 'launcher')!.label = 'Soyuz-U';
  const dock = vehicle.views.find((view) => view.id === 'dock')!;
  dock.label = 'APAS-75 docking system';
  dock.nodes = ['ApasCollar', 'ApasCaptureRing'];
  dock.from = [-0.7, 0.65, 1];
  vehicle.views.find((view) => view.id === 'cabin')!.nodes = ['Cabin', 'Couches', 'LifeSupport'];
  vehicle.views.find((view) => view.id === 'service')!.nodes = ['ServiceModule', 'SolarLeft', 'SolarRight', 'InfraredVertical'];
  if (rehearsal)
    vehicle.views.push({
      id: 'test-ring',
      label: 'Apollo simulator ring',
      nodes: ['TestDockingRing'],
      from: [0.55, 1, 0.78],
      isolate: true,
    });

  const fairing = vehicle.parts.find((part) => part.node === 'Fairing')!;
  fairing.summary = 'The fairing enclosed the folded solar arrays and the wide APAS docking hardware.';
  fairing.detail =
    'The ASTP shroud was modified to clear the docking guides. The model reconstructs the profile from the joint-flight type and the Soyuz 16 launch photograph. Its two halves slide outward for inspection.';
  const tower = vehicle.parts.find((part) => part.node === 'EscapeTower')!;
  tower.detail =
    'The escape tower could pull both crew compartments clear of the launcher. The gallery reconstructs the tower silhouette from the Soyuz 16 launch photograph and uses shared hardware for the smaller fittings.';
  const core = vehicle.parts.find((part) => part.node === 'CoreStage')!;
  core.detail =
    'Block A lit with the four boosters and continued burning after they separated. The Soyuz-U model uses shared R-7 geometry for hardware whose flight-specific drawings are unavailable.';
  const upper = vehicle.parts.find((part) => part.node === 'BlockI')!;
  upper.detail =
    'Block I carried the four-chamber RD-0110 and continued the climb after the core separated. The model reconstructs the stage outline and internal stations from shared Soyuz hardware.';

  vehicle.seats![0]!.figure = 'crew';
  vehicle.seats![1]!.figure = 'engineer';
  return vehicle;
}
