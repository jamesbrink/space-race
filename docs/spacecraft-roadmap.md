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

Check the Lineup before adding the next group. With 56 launches, the full row used 214 of the [220 draw calls](../tools/lineup-test.mjs) allowed at 1280 × 800 on Hal 9000. Run `pnpm test:lineup` with the group in place and check the phone memory figures too. If the row exceeds its budget, look first at what the distant vehicles can share while keeping the selected ship at full detail.

Build Soyuz 6, 7 and 8 as a group. The first and third launches used the same pad two days apart. Share the pad geometry and give each visit its own weather, clock and crew. All seven people came home in the ships they launched in.

| Flight | Launch UTC | Spacecraft and pad | What to build and check |
| --- | --- | --- | --- |
| Soyuz 6 | 11 Oct 1969 11:10:00 | No. 14 · Site 31 | Leave the nose free of docking gear. Show Kubasov's Vulkan experiment inside the orbital module and the observer's view of the other two ships. |
| Soyuz 7 | 12 Oct 1969 10:44:42 | No. 15 · Site 1 | Use the passive cone with three crew. Separate the choice of crew from the January transfer equipment in the [passive gallery](../missions/ussr/soyuz/vehicles/passive-gallery.ts). |
| Soyuz 8 | 13 Oct 1969 10:19:09 | No. 16 · Site 31 | Fit the active probe. Model Shatalov and Yeliseyev's attempted approach to Soyuz 7. Neither ship should latch in the recorded run. |
| Soyuz 9 | 1 Jun 1970 19:00:00 | No. 17 · Site 31 | Check the independent configuration without docking gear against photographs. Test memory use through the full 17 days and 17 hours in orbit. |

The [launch register](https://www.planet4589.org/space/gcat/data/launch/R-7.html) supplies the instants, units and sites. Compare the [variant list](https://space.skyrocket.de/doc_sat/soy_hist.htm) with [Portree, §1.3.3](https://www.nasa.gov/wp-content/uploads/static/history/SP-4225/documentation/mhh/mirheritage.pdf#page=27) and [NASA’s account of the three launches](https://www.nasa.gov/history/50-years-ago-apollo-12-one-month-from-launch/). These identify equipment and crew. Dimensions and precise installations still need evidence.

## 3. Open the first stations

Build Salyut 1 as a shared destination. Compare Soyuz 10's incomplete seal with Soyuz 11's successful occupation. Model the changed probe and document the fatal return separately from the station stay. For Skylab 1, start with the launch configuration of SA-513 and account for the shield and solar wing damage before the first crew arrives. Tie the [three workshop configurations](../missions/usa/skylab/vehicles/workshop.md) to the repairs. Add interiors and walkable transfer routes.

## 4. Sustain station operations

Add Salyut 6 with both docking ports, visiting Soyuz ferries and Progress cargo ships. Track port occupancy and visits over time. Connect Soyuz T-2 to the station's aft port.

## 5. Fly Columbia

Start with Columbia as flown on STS-1, including the white external tank, both boosters, crew decks, payload bay and the Shuttle conversion of Pad 39A. Follow the vehicle through orbital operations, lifting entry, approach, landing and rollout at Edwards. Record the changes for STS-2 through STS-4 by flight.

## Existing flight plans

Finish Gemini 10, Apollo 9, Skylab 3 and 4 alongside this work. Check the existing Gemini 10 and Skylab 3 branches before starting fresh. Use the same checks on the archived and player-flown trajectories. Keep known misses in the simulator's record.
