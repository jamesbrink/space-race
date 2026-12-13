import type { Measure, Part, Spec } from '../../../../src/types.ts';
import { CRAFT, descent, iglaMoves, orbital, parachuteCover, service, soyuzGallery, soyuzGallerySpecs, wingMoves } from './gallery.ts';

const HARDWARE = 'David S. F. Portree, Mir Hardware Heritage, NASA RP-1357, §1.7';

export const ferrySpecs: Spec[] = [
  ...soyuzGallerySpecs
    .filter((spec) =>
      [
        'Height on the pad',
        'Span across the booster rudders',
        'Descent module length',
        'Descent module diameter',
        'Orbital module side hatch',
      ].includes(spec.label),
    )
    .map((spec) => ({ ...spec, confidence: 'assumed' as const })),
  {
    group: CRAFT,
    label: 'Length with probe as modelled',
    value: 7.5,
    unit: 'm',
    confidence: 'estimated',
    note: `${HARDWARE}, §1.7.1 gives about 7.5 m overall. The model takes this from the aft nozzle plane to the probe tip.`,
  },
  {
    group: CRAFT,
    label: 'Maximum diameter',
    value: 2.72,
    unit: 'm',
    confidence: 'assumed',
    note: `${HARDWARE}, §1.7.1, Salyut 1-type spacecraft.`,
  },
  {
    group: CRAFT,
    label: 'Orbital module length',
    value: 2.65,
    unit: 'm',
    confidence: 'assumed',
    note: `${HARDWARE}, §1.7.2. The model uses this from the descent-module hatch datum to the forward docking face.`,
  },
  {
    group: CRAFT,
    label: 'Span across the deployed solar arrays',
    value: 8.37,
    unit: 'm',
    confidence: 'assumed',
    note: 'Czech Academy of Sciences Space Catalogue, 1971-034A. Portree §1.7.1 gives 10 m for the type.',
  },
  {
    group: CRAFT,
    label: 'Forward transfer opening as modelled',
    value: 0.808,
    unit: 'm',
    confidence: 'estimated',
    note: `${HARDWARE}, fig. 1-19 shows the later docking unit used as a guide for the opening. The mission-specific opening diameter is unverified.`,
  },
];
export function stationFerry(number: 10 | 11, altitude: Measure) {
  const occupied = number === 11;
  const [commander, port, right] = occupied
    ? (['Dobrovolskiy', 'Patsayev', 'Volkov'] as const)
    : (['Shatalov', 'Rukavishnikov', 'Yeliseyev'] as const);
  const spacecraft: Part[] = [
    {
      node: 'OrbitalModule',
      name: 'Orbital module',
      group: CRAFT,
      order: 2,
      explode: orbital,
      summary: 'The forward room led to a new pressurized passage to Salyut.',
      detail:
        'The 7K-OKS adapted the earlier Soyuz living compartment for station visits. After a complete docking, the crew would move from the descent cabin through this room and the forward hatch into Salyut 1.',
      facts: [['Module', 'БО · бытовой отсек']],
    },
    {
      node: 'DockingCollar',
      name: 'Docking collar and transfer hatch',
      group: CRAFT,
      order: 2,
      explode: orbital,
      ...(occupied
        ? {
            summary: 'The collars closed, sealing a passage between the two ships.',
            detail:
              'Once the pressure checks were complete, the crews could remove the docking hardware from the tunnel. Patsayev was first through to the station.',
            facts: [['Transfer', 'Inside the pressurised joint']],
          }
        : {
            summary: 'The collars had to meet and seal before anyone could open the passage.',
            detail:
              'The collar carried the interface that was meant to lock against Salyut 1. Soyuz 10 remained about 90 mm short of closing the joint. The crew kept the hatches shut and stayed aboard Soyuz.',
            facts: [['Crew transfer', 'Internal passage · planned']],
          }),
    },
    {
      node: 'DockingProbe',
      name: 'Active docking probe',
      group: CRAFT,
      order: 2,
      explode: orbital,
      ...(occupied
        ? {
            summary: 'A reinforced sleeve guided the probe during retraction.',
            detail:
              'A damaged guide had prevented Soyuz 10 from drawing the collars together. The revised sleeve on this ship is shown around the base of the stem. Its thickness is an estimate.',
            facts: [
              ['Target', 'Salyut 1'],
              ['Outcome', 'Sealed docking · 7 June'],
            ],
          }
        : {
            summary: 'The probe captured Salyut 1 but could not draw the two collars together.',
            detail:
              'The tip caught in the station’s receiving cone. The alignment mechanism was damaged after capture and the probe stopped short of drawing the joint shut. The gallery reconstructs the active mechanism in its approach configuration.',
            facts: [
              ['Target', 'Salyut 1 · uncrewed'],
              ['Outcome', 'Soft capture only · documented'],
            ],
          }),
    },
    {
      node: 'DescentModule',
      name: 'Descent module',
      group: CRAFT,
      order: 3,
      explode: descent,
      ...(occupied
        ? {
            summary: 'The capsule returned automatically after losing its air.',
            detail:
              'A ventilation valve opened prematurely during separation. None of the three crew members had a pressure suit. The capsule completed its descent, but the crew had died before landing.',
            facts: [['Return', '29 June 1971 UTC']],
          }
        : {
            summary: 'All three cosmonauts returned in this capsule after the shortened mission.',
            detail:
              'The orbital and propulsion modules were discarded for entry. The descent module followed a controlled descent and set down in Kazakhstan in the first Soviet crewed landing at night.',
            facts: [['Module', 'СА · спускаемый аппарат']],
          }),
    },
    parachuteCover(altitude),
    {
      node: 'Cabin',
      name: 'Descent cabin',
      group: CRAFT,
      order: 3,
      explode: descent,
      inside: true,
      summary: occupied
        ? 'Dobrovolskiy commanded the station expedition from the centre couch.'
        : 'Shatalov flew the final approach from the centre couch.',
      detail:
        'The Sirius-A8 was a development of the earlier Soyuz display system. The exhibit uses early Sirius instruments as a baseline for the globe, television display and command panels. The arrangement and static readings are reconstructed.',
      facts: [['Display family', 'Sirius-A8 · reconstructed']],
    },
    {
      node: 'Couches',
      name: 'Crew couches',
      group: CRAFT,
      order: 3,
      explode: descent,
      inside: true,
      ...(occupied
        ? {
            summary: 'There was room for three in flight clothes.',
            detail:
              'Dobrovolskiy, Volkov and Patsayev were the backup crew. The next crewed Soyuz would carry just two people to leave room for pressure suits.',
            facts: [
              ['Centre couch', 'Georgiy Dobrovolskiy'],
              ['Side couches', 'Patsayev and Volkov · positions estimated'],
            ],
          }
        : {
            summary: 'Three couches filled the cabin for launch and landing.',
            detail:
              'Vladimir Shatalov commanded, Aleksey Yeliseyev was flight engineer, and Nikolay Rukavishnikov was test engineer. They flew in soft flight clothing with communications headgear. The side positions and clothing details are reconstructed.',
            facts: [
              ['Centre couch', 'Vladimir Shatalov'],
              ['Side couches', 'Aleksey Yeliseyev and Nikolay Rukavishnikov · positions estimated'],
            ],
          }),
    },
    {
      node: 'ServiceModule',
      name: 'Instrument and propulsion module',
      group: CRAFT,
      order: 4,
      explode: service,
      summary: 'The aft module powered the spacecraft and carried the engines for manoeuvre and return.',
      detail:
        'The aft engines changed orbit and braked for entry. Moving the Igla equipment forward and removing a command radio link let engineers omit the original Soyuz’s toroidal equipment compartment around the engine bells.',
      facts: [['Module', 'ПАО · приборно-агрегатный отсек']],
    },
    {
      node: 'InfraredVertical',
      name: 'Infrared vertical sensor',
      group: CRAFT,
      order: 4,
      explode: service,
      summary: 'An Earth sensor that helped establish the local vertical.',
      detail:
        'The gallery carries over the infrared orientation sensor from later original Soyuz hardware. Its mounting and housing are reconstructed.',
      facts: [['Equipment', 'Assumed from late 7K-OK']],
    },
    ...(['Left', 'Right'] as const).map(
      (side): Part => ({
        node: `Solar${side}`,
        name: `${side} solar array`,
        group: CRAFT,
        order: 4,
        explode: service,
        moves: wingMoves(side),
        summary: 'A folding solar wing provided power for independent flight.',
        detail:
          'Both wings open with the modules joined at the gallery slider’s midpoint. The wings could supplement the station’s power after a complete docking. Leaf shapes and antenna travel are reconstructed.',
        facts: [['Deployment', 'Illustrative for the type']],
      }),
    ),
    {
      node: 'Igla',
      name: 'Igla rendezvous antennas',
      group: CRAFT,
      order: 2,
      explode: orbital,
      moves: [
        ...iglaMoves,
        { kind: 'swing', node: 'IglaAuxLeft', axis: [0, 0, 1], angle: Math.PI / 2, from: 0.28, to: 0.47 },
        { kind: 'swing', node: 'IglaAuxRight', axis: [0, 0, 1], angle: -Math.PI / 2, from: 0.28, to: 0.47 },
      ],
      ...(occupied
        ? {
            summary: 'Igla guided the ferry to the station.',
            detail:
              'The antenna booms folded close to the orbital module on the way up. Their mounting and swing are reconstructed from the earlier ferry.',
            facts: [['Approach', '7 June 1971']],
          }
        : {
            summary: 'Igla guided Soyuz 10 toward Salyut 1 before Shatalov took control.',
            detail:
              'After orbit corrections brought the two vehicles within about 16 km, the radio system acquired the station. Shatalov took over for the last part of the approach. The gallery uses the early Soyuz boom mechanism with reconstructed mounting and travel.',
            facts: [
              ['System', 'Игла (Igla), “needle”'],
              ['Manual handover', 'About 200 m · Kamanin’s diary'],
            ],
          }),
    },
  ];

  const vehicle = soyuzGallery(`soyuz-${number}`, `Soyuz ${number}`, commander, spacecraft);
  vehicle.scale = '49.913 m nominal stack · 11A511 type drawing · hardware detail reconstructed';
  vehicle.lights![0]!.position = [0.596, 3.166, 0.502];

  const centre = vehicle.seats![0]!;
  vehicle.seats!.push(
    {
      ...centre,
      node: 'Seat_Port',
      label: port + '’s couch',
      hide: centre.hide?.map((node) => node.replace(commander, port)),
    },
    {
      ...centre,
      node: 'Seat_Starboard',
      label: right + '’s couch',
      hide: centre.hide?.map((node) => node.replace(commander, right)),
    },
  );

  const dock = vehicle.views.find((view) => view.id === 'dock')!;
  dock.label = 'Docking system';
  dock.nodes = ['OrbitalModule', 'DockingCollar', 'DockingProbe'];
  dock.from = [0.7, 0.8, 1];
  vehicle.views.push({
    id: 'transfer',
    label: 'Forward transfer hatch',
    nodes: ['DockingCollar', 'DockingProbe'],
    from: [-0.18, 1, 0.28],
    isolate: true,
  });

  const fairing = vehicle.parts.find((part) => part.node === 'Fairing')!;
  fairing.detail =
    'The shroud enclosed the 7K-OKS and its folded solar wings during ascent. The exhibit slides the two halves apart to reveal the spacecraft. The model assumes the early 11A511 profile and reconstructs the seams and fittings.';

  vehicle.seats![0]!.figure = 'crew';
  vehicle.seats![1]!.figure = 'researcher';
  vehicle.seats![2]!.figure = 'engineer';

  return vehicle;
}
