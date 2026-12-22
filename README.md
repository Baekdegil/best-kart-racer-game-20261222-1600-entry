# SUNSET GRAND PRIX — Kart Racer

[![make.fun bounty](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![make.fun rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Baekdegil/best-kart-racer-game-20261222-1600-entry/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![make.fun reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Baekdegil/best-kart-racer-game-20261222-1600-entry/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

Entry for the [make.fun best kart racer game bounty](https://make.fun/bounty/best-kart-racer-game-20261222-1600).

**One sunset circuit, eight karts, three laps, first across the line wins.**
You start fourth on the **grid** under the chequered gantry, with Zara,
Bolt and Mimi ahead of you and four more karts on your bumper. The whole
**track** is always in frame — hairpin, S-bends, pond infield, grandstand —
so every overtake is one you can see coming. Five rows of glowing **item
boxes** hand out **turbo** flames, a sparkling **star**, a homing **shell**
and a **banana** to drop in someone's path. The **lap counter**, position
and race clock never leave the HUD, the live tower tracks all eight racers,
and the **finish** is a chequered line under a banner, crossed first or not
at all.

## How to race

- **↑ / W** drive, **↓ / S** brake, **← → / A D** steer across the track
  (grass is slow — stay on the asphalt), **Space** use your item.
- **Mouse** — hold to drive, hold left or right half to steer, click the
  item slot to fire it. **P** pause, **M** mute, **R** race again.
- Rivals hunt item boxes too, rubber-band gently, spin on bananas and
  shells, and bump you if they catch a star. Final lap is called out;
  the results panel ranks all eight at the flag.

## Screenshots

Real 1280×480 renders of the shipped code (`?shot=grid|race|item|finish`):
the eight-kart grid under the gantry at the countdown; lap 2 with turbo
flames and item boxes ahead; a shell hit and star power mid-field; and
crossing the chequered finish first under confetti. `?test=1` runs the
self-test — it checks the grid, boxes and every item, then autopilots a
full three-lap race to the finish.

Static files only, keyboard and mouse, WebAudio synth, no network,
deterministic art (no `Math.random` anywhere). MIT licensed.
