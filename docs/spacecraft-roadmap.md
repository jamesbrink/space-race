# Spacecraft roadmap

The catalogue and the simulator progress separately. A ship in the Gallery can stand on a dated launch pad before it can fly. The [flight table](../README.md#flights) distinguishes those stages. A shared event on two timelines alone does not count as a simulated rendezvous.

## 1. Complete the pairs

| Pair | Available | Remaining flight work |
| --- | --- | --- |
| [Soyuz 4](../missions/ussr/soyuz/flights/soyuz-4/README.md) and [Soyuz 5](../missions/ussr/soyuz/flights/soyuz-5/README.md) | Active probe, passive cone, two launch sites, four launch seats and both transfer routes | Fly No. 13 from Site 1, bring both ships to the joint, transfer the two people and their mass outside, then fly the two returns including Volynov's late separation. |
| [Apollo](../missions/usa/apollo/flights/apollo-soyuz/README.md) and [Soyuz 19](../missions/ussr/soyuz/flights/soyuz-19/README.md) | Both launch stacks and crews, the docking module, two APAS interfaces and one set of UTC events | Fly both launches, retrieve the docking module, capture first with Apollo active and then with Soyuz active. Reproduce the intervening eclipse geometry. |
| [Soyuz 2](../missions/ussr/soyuz/flights/soyuz-2/README.md) and [Soyuz 3](../missions/ussr/soyuz/flights/soyuz-3/README.md) | Empty target and crewed chaser, including their different ends of the joint | Propagate the target from the preceding day, reproduce the unsuccessful approach without forcing a capture, and recover the target separately. |

Start the flight work with the 1968 pair. It exercises two launch times and relative navigation without requiring a successful latch or a crew transfer. Use the existing flight roster and target propagation, with the observed separation as a check. Keep the active and passive hardware distinct when moving on to January 1969. APAS needs its own capture behaviour.

## 2. Finish the original Soyuz series

The Gallery and Launch site now cover Soyuz 1 through 9. All nine crew members of the four latest additions can walk to the lift and board. Soyuz 6 and 8 use Site 31 two days apart with separate weather observations.

| Flight | Launch UTC | Spacecraft and pad | What to inspect |
| --- | --- | --- | --- |
| [Soyuz 6](../missions/ussr/soyuz/flights/soyuz-6/README.md) | 11 Oct 1969 11:10:00 | No. 14 · Site 31 | A closed nose, the Vulkan welding apparatus and an observation camera. History compares three reported gaps between the other ships. |
| [Soyuz 7](../missions/ussr/soyuz/flights/soyuz-7/README.md) | 12 Oct 1969 10:44:42 | No. 15 · Site 1 | The receiving cone and all three crew. The [early gallery](../missions/ussr/soyuz/vehicles/early-gallery.ts) selects the January transfer fittings separately. |
| [Soyuz 8](../missions/ussr/soyuz/flights/soyuz-8/README.md) | 13 Oct 1969 10:19:09 | No. 16 · Site 31 | The active probe and the same unsuccessful approach on all three clocks. |
| [Soyuz 9](../missions/ussr/soyuz/flights/soyuz-9/README.md) | 1 Jun 1970 19:00:00 | No. 17 · Site 31 | The independent configuration, a blunt neck estimated from an integration photograph, and the chess set. The [coast test](../tests/soyuz-endurance.test.mjs) covers the full elapsed time. |

The 60-launch Lineup used 218 of the [220 permitted draw calls](../tools/lineup-test.mjs) at 1280 × 800 on Hal 9000. The phone held 115 MiB with the row up. Check both limits again before adding the station launches.

**Remaining flight work** includes the three separate insertions, the failed approach under relative navigation, and the four returns. The range diagram has no measured bearing or intermediate trajectory. Keep the ships apart on the recorded run. Soyuz 9 needs the orbit changes and a full browser memory test once Fly is available. See the [sources](sources.md#soyuz-6-through-9).

## 3. Open the first stations

The [Salyut 1 exhibits](../missions/ussr/soyuz/vehicles/salyut.md) compare the incomplete April seal with the June transfer. [Soyuz 11](../missions/ussr/soyuz/flights/soyuz-11/README.md) adds the reinforced probe, the first-person passage and a separate record of the fatal return. Rendezvous and the return remain unflown. [Skylab 1](../missions/usa/skylab/flights/skylab-1/README.md) now compares the intact SA-513 stack with three dated workshop exhibits and opens a first-person passage through both decks. The transfer routes follow the hatch axes. Free movement, the SL-1 pad and a flown ascent are still open.

## 4. Sustain station operations

Add Salyut 6 with both docking ports, visiting Soyuz ferries and Progress cargo ships. Track port occupancy and visits over time. Connect Soyuz T-2 to the station's aft port.

## 5. Fly Columbia

Start with Columbia as flown on STS-1, including the white external tank, both boosters, crew decks, payload bay and the Shuttle conversion of Pad 39A. Follow the vehicle through orbital operations, lifting entry, approach, landing and rollout at Edwards. Record the changes for STS-2 through STS-4 by flight.

## Existing flight plans

Finish Gemini 10, Apollo 9, Skylab 3 and 4 alongside this work. Check the existing Gemini 10 and Skylab 3 branches before starting fresh. Use the same checks on the archived and player-flown trajectories. Keep known misses in the simulator's record.
