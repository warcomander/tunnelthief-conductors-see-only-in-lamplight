// Detection is recoverable: break the cone, crouch behind luggage, or
// survive until the tunnel — the alarm drains and conductors forget slowly.
export function recoverAlarm(alarm, bestRate, dt, inTunnel) {
  const next = alarm + bestRate * dt * (inTunnel && bestRate < 0 ? 1.8 : 1);
  return Math.max(0, Math.min(100, next));
}
export function conductorIntent(conductor, alarm) {
  if (alarm > 78) return "CHASES THE GLINT";
  if (alarm > 45) return "DOUBTS THE LUGGAGE";
  if (alarm > 15) return "GLANCES BACK";
  return "PATROLS THE AISLE";
}
export function nearMissLine(alarm, phase) {
  if (alarm > 78) return "Alarm nearly full! Break the cone — luggage, or the tunnel!";
  if (phase === "tunnel") return "Dark. Their cones are lantern circles. Move now.";
  if (phase === "warning") return "Lamps flicker. One breath, then darkness is yours.";
  return "Lamplight is their eyes. Seats and luggage are yours.";
}
