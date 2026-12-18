// The one rule: conductors see only in lamplight. In a tunnel their
// vision cones shrink to a lantern circle; behind luggage, cover cuts them.
export function coneLengthInLight(conductor, lampPhase) {
  if (lampPhase === "tunnel") return 74; // lantern circle only
  if (lampPhase === "warning") return conductor.cone * 0.72;
  return conductor.cone;
}
export function angleGap(a, b) {
  let d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}
export function segmentHitsRect(x1, y1, x2, y2, r) {
  const steps = 24;
  for (let i = 2; i < steps - 1; i++) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
  }
  return false;
}
export function suspicionRate({ dist, coneLen, inCone, behindCover, crouching, dashing, lampPhase, carryingGold }) {
  if (!inCone || dist > coneLen) return -26; // unseen: alarm drains
  if (behindCover) return crouching ? -18 : -6; // luggage cuts the cone
  if (lampPhase === "tunnel") return dist < 74 ? 34 : -26;
  let rate = 30 + 55 * (1 - dist / coneLen);
  if (crouching) rate *= 0.45;
  if (dashing) rate *= 1.7;
  if (carryingGold) rate *= 1.25; // gold parcel glints in lamplight
  return rate;
}
export function playerSeenBy(conductor, player, coverRects, lampPhase) {
  const dx = player.x - conductor.x, dy = player.y - conductor.y;
  const dist = Math.hypot(dx, dy);
  const coneLen = coneLengthInLight(conductor, lampPhase);
  const inCone = angleGap(Math.atan2(dy, dx), conductor.angle) < 0.42;
  const behindCover = coverRects.some((r) => segmentHitsRect(conductor.x, conductor.y, player.x, player.y, r));
  return { dist, coneLen, inCone, behindCover,
    rate: suspicionRate({ dist, coneLen, inCone, behindCover,
      crouching: player.crouch, dashing: player.dash, lampPhase, carryingGold: player.carrying }) };
}
