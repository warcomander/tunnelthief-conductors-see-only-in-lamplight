// Tunnel rhythm is learnable: lamplight, warning flicker, tunnel dark.
// The priced choice: steal in lamplight for full price, or wait for the
// tunnel and take 60% while the station clock burns.
export const LAMP_CYCLE = { light: 14, warning: 3, tunnel: 7 };
export function lampPhaseAt(t) {
  const cycle = LAMP_CYCLE.light + LAMP_CYCLE.warning + LAMP_CYCLE.tunnel;
  const s = ((t % cycle) + cycle) % cycle;
  if (s < LAMP_CYCLE.light) return { phase: "light", left: LAMP_CYCLE.light - s, next: "TUNNEL" };
  if (s < LAMP_CYCLE.light + LAMP_CYCLE.warning)
    return { phase: "warning", left: LAMP_CYCLE.light + LAMP_CYCLE.warning - s, next: "DARK" };
  return { phase: "tunnel", left: cycle - s, next: "LAMPS RETURN" };
}
export function tunnelForecast(t) {
  const p = lampPhaseAt(t);
  if (p.phase === "light") return `TUNNEL IN ${Math.ceil(p.left + LAMP_CYCLE.warning)}s — plan your aisle`;
  if (p.phase === "warning") return `LAMPS FLICKER — DARK IN ${p.left.toFixed(1)}s`;
  return `IN THE TUNNEL — LAMPS RETURN IN ${p.left.toFixed(1)}s`;
}
export function pricedParcelOffer(parcel) {
  return {
    name: parcel.name,
    takeNow: parcel.value,
    waitForTunnel: Math.round(parcel.value * 0.6),
    note: "lamplight pays full, darkness pays safe",
  };
}
export function ghostGrade(alarmPeak, seconds) {
  if (alarmPeak < 25) return "GHOST OF THE LINE";
  if (alarmPeak < 55) return "UNSEEN PASSENGER";
  if (alarmPeak < 85) return "NEARLY A RUMOUR";
  return seconds > 0 ? "SEEN, BUT GONE" : "CAUGHT";
}
