// Proves the title numbers and the one rule: lamplight sees, tunnel hides,
// luggage cuts the cone, waiting for the tunnel pays 60%.
import assert from "node:assert";
import { CARS_24, CONDUCTOR_TYPES_9, PARCELS_60, PASSENGERS_48, TOOLS_36, STATIONS_5 }
  from "../game/src/cars-24-conductors-9-parcels-60.js";
import { suspicionRate, coneLengthInLight } from "../game/src/conductors-see-only-in-lamplight.js";
import { lampPhaseAt, pricedParcelOffer } from "../game/src/tunnel-forecast-and-priced-parcel.js";

assert.equal(CARS_24.length, 24); assert.equal(CONDUCTOR_TYPES_9.length, 9);
assert.equal(PARCELS_60.length, 60); assert.equal(PASSENGERS_48.length, 48);
assert.equal(TOOLS_36.length, 36); assert.equal(STATIONS_5.length, 5);
const base = { dist: 120, coneLen: 240, inCone: true, behindCover: false,
  crouching: false, dashing: false, lampPhase: "light", carryingGold: false };
assert.ok(suspicionRate(base) > 40, "seen in lamplight fills alarm");
assert.ok(suspicionRate({ ...base, behindCover: true, crouching: true }) < 0, "luggage hides");
assert.ok(suspicionRate({ ...base, lampPhase: "tunnel", coneLen: 74 }) < 0, "tunnel hides at range");
assert.ok(suspicionRate({ ...base, dashing: true }) > suspicionRate(base), "dash is louder to eyes");
assert.equal(coneLengthInLight({ cone: 240 }, "tunnel"), 74);
assert.equal(lampPhaseAt(2).phase, "light");
assert.equal(lampPhaseAt(15).phase, "warning");
assert.equal(lampPhaseAt(20).phase, "tunnel");
const offer = pricedParcelOffer({ name: "X", value: 1000 });
assert.equal(offer.takeNow, 1000); assert.equal(offer.waitForTunnel, 600);
console.log("LOGIC TESTS PASS: 24 cars, 9 conductors, 60 parcels, 48 passengers, 36 tools, 5 stations");
