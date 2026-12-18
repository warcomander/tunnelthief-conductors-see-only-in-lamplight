# TUNNELTHIEF

![make.fun bounty](https://make.fun/badge/best-stealth-game-20261216-1200.svg)
![rank](https://make.fun/badge/best-stealth-game-20261216-1200/warcomander/tunnelthief-conductors-see-only-in-lamplight/rank.svg)
![reward](https://make.fun/badge/best-stealth-game-20261216-1200/warcomander/tunnelthief-conductors-see-only-in-lamplight/reward.svg)

Entry for the [make.fun best stealth game bounty](https://make.fun/bounty/best-stealth-game-20261216-1200).

**Conductors see only in lamplight. Steal the gold parcel between
tunnels, hide behind luggage when the lamps return, reach the EXIT
door unseen.**

A night train seen from above: 24 cars to Dawnport, 9 conductor types
whose hard-edged vision cones are cut by seat benches and luggage
stacks. The lamp rhythm is learnable — 14s lamplight, 3s flicker, 7s
tunnel dark where cones shrink to lantern circles. Answer YOUR CALL:
steal in lamplight for full price while gold glints, or wait for the
tunnel and take 60% in safety while the station clock burns. A tunnel
forecast, conductor intent list, coin lures and spare tickets give a
near miss a way back: break the cone, crouch behind luggage, alarm drains.

- 24 cars, 5 stations, ghost grades
- 9 conductor types, 60 gold parcels, 48 passengers, 36 tools
- Tunnel forecast + priced parcel choice on every car
- Alarm fills in lamplight cones, drains behind cover and in tunnels

## Play

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. No network requests, no build step.

Controls: WASD/arrows move, Shift dash, C crouch behind cover,
E steal, 1/2 answer YOUR CALL, Space or click throw a coin lure,
Q show a spare ticket, N next car, R restart car.

## Layout

- `game/src/tunnelthief-main.js` — game loop, HUD, YOUR CALL panel
- `game/src/conductors-see-only-in-lamplight.js` — the one rule
- `game/src/tunnel-forecast-and-priced-parcel.js` — forecast + priced choice
- `game/src/train-car-props-and-big-figures.js` — car interior, figures, cones
- `game/src/cars-24-conductors-9-parcels-60.js` — depth data
- `game/src/near-miss-alarm-recovery.js` — recoverable detection
- `tests/logic-tests.mjs` — proves the title numbers and the lamp rule

MIT licensed. Original idea, art and names.
