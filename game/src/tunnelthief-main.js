// TUNNELTHIEF — conductors see only in lamplight. Steal the gold parcel
// between tunnels, hide behind luggage when the lamps return, reach the
// exit door unseen. WASD move, Shift dash, C crouch, E steal, 1/2 answer
// YOUR CALL, Space coin lure, Q spare ticket, N next car, R restart.
import { CARS_24, CONDUCTOR_TYPES_9, PARCELS_60, PASSENGERS_48, TOOLS_36, STATIONS_5, carLayout }
  from "./cars-24-conductors-9-parcels-60.js";
import { playerSeenBy, coneLengthInLight } from "./conductors-see-only-in-lamplight.js";
import { lampPhaseAt, tunnelForecast, pricedParcelOffer, ghostGrade }
  from "./tunnel-forecast-and-priced-parcel.js";
import { recoverAlarm, conductorIntent, nearMissLine } from "./near-miss-alarm-recovery.js";
import { drawCarInterior, drawFigure, drawCone, drawLabel } from "./train-car-props-and-big-figures.js";

const cv = document.getElementById("game"), ctx = cv.getContext("2d");
const W = 1280, H = 720, FIELD = { x: 24, y: 84, w: 920, h: 556 };
const keys = {};
let state;

function coverRects() {
  return [
    { x: 90, y: 205, w: 210, h: 74, kind: "seats" }, { x: 90, y: 335, w: 210, h: 74, kind: "seats" },
    { x: 90, y: 465, w: 210, h: 74, kind: "seats" },
    { x: 395, y: 205, w: 210, h: 74, kind: "seats" }, { x: 395, y: 465, w: 210, h: 74, kind: "seats" },
    { x: 660, y: 205, w: 190, h: 74, kind: "luggage" }, { x: 660, y: 465, w: 190, h: 74, kind: "luggage" },
    { x: 395, y: 335, w: 120, h: 74, kind: "luggage" },
  ];
}
function makeConductors(car) {
  const picks = [car % 9, (car + 3) % 9, (car + 6) % 9];
  const spots = [
    { x: 760, y: 360, angle: Math.PI, wp: [[760, 360], [560, 360]] },
    { x: 340, y: 300, angle: 0.4, wp: [[340, 300], [340, 445]] },
    { x: 610, y: 575, angle: -1.7, wp: [[610, 575], [250, 575]] },
  ];
  return picks.map((p, i) => ({ ...CONDUCTOR_TYPES_9[p], ...spots[i], wi: 1, pause: 0, suspicion: 0 }));
}
function newState(car = 0, banked = 0) {
  const layout = carLayout(car);
  return {
    car, banked, lives: 3, t: 6, alarm: 0, alarmPeak: 0, clock: 150,
    player: { x: 120, y: 360, angle: 0, crouch: false, dash: false, carrying: false },
    conductors: makeConductors(car), parcel: layout.parcel,
    parcelPos: { x: 755, y: 242 }, taken: false, offer: null, paid: 0,
    coins: 5, tickets: 2, message: "Steal the gold parcel. Reach the EXIT door unseen.",
    forecastOverride: null, bannerOverride: null, done: false,
  };
}
function stageShot(n) {
  if (n === 1) { // cover: lamplight crisis, cone on you, tunnel coming
    state = newState(17, 4820); state.t = 11.5; state.alarm = 82; state.alarmPeak = 82;
    state.player = { x: 585, y: 362, angle: 0, crouch: false, dash: false, carrying: true };
    state.taken = true; state.offer = pricedParcelOffer(state.parcel);
    state.conductors[0] = { ...CONDUCTOR_TYPES_9[0], x: 790, y: 362, angle: Math.PI, wp: [[790, 362]], wi: 0, suspicion: 82 };
    state.conductors[1] = { ...CONDUCTOR_TYPES_9[3], x: 255, y: 362, angle: 0.15, wp: [[345, 300]], wi: 0, suspicion: 31 };
    state.conductors[2] = { ...CONDUCTOR_TYPES_9[4], x: 255, y: 578, angle: -0.4, wp: [[255, 578]], wi: 0, suspicion: 0 };
    state.forecastOverride = "TUNNEL IN 4s — hold on, or run?";
    state.bannerOverride = "Alarm 82%! The tunnel saves you in 4s — hide, or dash for EXIT?";
  } else if (n === 2) { // tunnel dark: cones are lantern circles
    state = newState(8, 2910); state.t = 19; state.alarm = 18;
    state.player = { x: 712, y: 330, angle: -0.6, crouch: false, dash: true, carrying: false };
    state.offer = pricedParcelOffer(state.parcel);
    state.conductors[0] = { ...CONDUCTOR_TYPES_9[2], x: 345, y: 362, angle: 0, wp: [[345, 362]], wi: 0, suspicion: 12 };
    state.conductors[1] = { ...CONDUCTOR_TYPES_9[5], x: 255, y: 578, angle: -0.4, wp: [[255, 578]], wi: 0, suspicion: 0 };
    state.conductors[2] = { ...CONDUCTOR_TYPES_9[4], x: 610, y: 578, angle: 3.0, wp: [[610, 578]], wi: 0, suspicion: 4 };
    state.forecastOverride = "IN THE TUNNEL — LAMPS RETURN IN 5.0s";
    state.bannerOverride = "Dark: cones shrink to lanterns. Steal now, at 60% — or wait?";
  } else if (n === 3) { // luggage cover cuts the cone, alarm drains
    state = newState(11, 3640); state.t = 8; state.alarm = 34;
    state.player = { x: 455, y: 432, angle: 0, crouch: true, dash: false, carrying: true };
    state.taken = true; state.offer = pricedParcelOffer(state.parcel);
    state.conductors[0] = { ...CONDUCTOR_TYPES_9[2], x: 640, y: 372, angle: Math.PI, wp: [[640, 372]], wi: 0, suspicion: 34 };
    state.forecastOverride = "TUNNEL IN 9s — hide till then";
    state.bannerOverride = "Behind luggage the cone breaks. Alarm drains while you crouch.";
  } else { // final car, captain, dawn
    state = newState(23, 8940); state.t = 12.5; state.alarm = 64;
    state.player = { x: 700, y: 362, angle: 0, crouch: false, dash: true, carrying: true };
    state.taken = true; state.offer = pricedParcelOffer(PARCELS_60[59]);
    state.parcel = PARCELS_60[59];
    state.conductors[0] = { ...CONDUCTOR_TYPES_9[8], x: 430, y: 362, angle: 0, wp: [[430, 362]], wi: 0, suspicion: 64 };
    state.conductors[1] = { ...CONDUCTOR_TYPES_9[1], x: 820, y: 575, angle: -2.2, wp: [[820, 575]], wi: 0, suspicion: 20 };
    state.conductors[2] = { ...CONDUCTOR_TYPES_9[6], x: 250, y: 170, angle: 0.8, wp: [[250, 170]], wi: 0, suspicion: 0 };
    state.forecastOverride = "DAWNPORT IN 2:06 — last tunnel in 5s";
    state.bannerOverride = "Car 24: the Captain's cone is longest. EXIT is ten steps away.";
  }
}
state = newState();
const shot = Number(new URLSearchParams(location.search).get("shot") || 0);
if (shot >= 1 && shot <= 4) stageShot(shot);

addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (shot) return;
  if (e.key === "1" && state.offer && !state.taken) takeParcel(state.offer.takeNow, "Full price — and every lamp saw the glint.");
  if (e.key === "2" && state.offer && !state.taken) takeParcel(state.offer.waitForTunnel, "Tunnel price. Safe, and 40% poorer.");
  if (e.key.toLowerCase() === "e" && !state.taken) state.offer = pricedParcelOffer(state.parcel);
  if (e.key === " " && state.coins > 0) { state.coins--; lureNearest(); e.preventDefault(); }
  if (e.key.toLowerCase() === "q" && state.tickets > 0) {
    state.tickets--; state.alarm *= 0.4; state.message = "Spare ticket shown. The conductor nods and moves on.";
  }
  if (e.key.toLowerCase() === "n" && state.done) state = newState(Math.min(23, state.car + 1), state.banked);
  if (e.key.toLowerCase() === "r") state = newState(state.car, state.banked);
});
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
cv.addEventListener("click", () => { if (!shot && state.coins > 0) { state.coins--; lureNearest(); } });

function takeParcel(amount, msg) {
  state.taken = true; state.paid = amount; state.player.carrying = true; state.message = msg + " Now the EXIT door.";
}
function lureNearest() {
  const c = state.conductors[0];
  c.angle = Math.atan2(state.player.y - 90 - c.y, state.player.x - c.x); c.pause = 2.2;
  state.message = "Coin clinks on the floorboards. A head turns.";
}
function update(dt) {
  if (shot || state.done) return;
  state.t += dt; state.clock = Math.max(0, state.clock - dt);
  const p = state.player, phase = lampPhaseAt(state.t).phase;
  p.crouch = !!keys["c"]; p.dash = !!keys["shift"] && !p.crouch;
  const sp = p.crouch ? 85 : p.dash ? 300 : 185;
  let dx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
  let dy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
  if (dx || dy) { const m = Math.hypot(dx, dy); p.x += dx / m * sp * dt; p.y += dy / m * sp * dt; p.angle = Math.atan2(dy, dx); }
  p.x = Math.max(FIELD.x + 34, Math.min(FIELD.x + FIELD.w - 30, p.x));
  p.y = Math.max(FIELD.y + 86, Math.min(FIELD.y + FIELD.h - 34, p.y));
  for (const r of coverRects()) {
    if (p.x > r.x - 16 && p.x < r.x + r.w + 16 && p.y > r.y - 16 && p.y < r.y + r.h + 16) {
      const push = Math.min(p.x - (r.x - 16), r.x + r.w + 16 - p.x, p.y - (r.y - 16), r.y + r.h + 16 - p.y);
      if (push === p.x - (r.x - 16)) p.x = r.x - 16; else if (push === r.x + r.w + 16 - p.x) p.x = r.x + r.w + 16;
      else if (push === p.y - (r.y - 16)) p.y = r.y - 16; else p.y = r.y + r.h + 16;
    }
  }
  let best = -26;
  for (const c of state.conductors) {
    if (c.pause > 0) c.pause -= dt;
    else if (c.wp.length > 1) {
      const [tx, ty] = c.wp[c.wi], ddx = tx - c.x, ddy = ty - c.y, d = Math.hypot(ddx, ddy);
      if (d < 8) c.wi = (c.wi + 1) % c.wp.length;
      else { c.x += ddx / d * c.speed * dt; c.y += ddy / d * c.speed * dt; c.angle = Math.atan2(ddy, ddx); }
    }
    const seen = playerSeenBy(c, p, coverRects(), phase);
    c.suspicion = Math.max(0, Math.min(100, c.suspicion + seen.rate * dt));
    best = Math.max(best, seen.rate);
  }
  state.alarm = recoverAlarm(state.alarm, best, dt, phase === "tunnel");
  state.alarmPeak = Math.max(state.alarmPeak, state.alarm);
  if (state.alarm >= 100) {
    state.lives--; state.alarm = 35; p.x = 120; p.y = 360;
    state.message = state.lives > 0 ? "Caught in lamplight! Back to the car door." : "Thrown off at " + STATIONS_5[0] + ". Press R.";
    if (state.lives <= 0) state.done = true;
  }
  if (!state.taken && Math.hypot(p.x - state.parcelPos.x, p.y - state.parcelPos.y) < 70 && !state.offer)
    state.offer = pricedParcelOffer(state.parcel);
  if (p.x > FIELD.x + FIELD.w - 44 && Math.abs(p.y - 362) < 62) {
    if (state.taken) {
      state.banked += state.paid; state.done = true;
      state.message = `${ghostGrade(state.alarmPeak, 1)} — banked $${state.paid}. Press N for the next car.`;
    } else state.message = "The EXIT door. Empty-handed? The parcel glints behind you.";
  }
}

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(s, x, y, size, color, weight = 700, align = "left") {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(s, x, y);
}
function draw() {
  const phase = lampPhaseAt(state.t).phase;
  ctx.fillStyle = "#14263f"; ctx.fillRect(0, 0, W, H);
  // top bar
  text("TUNNELTHIEF", 24, 30, 34, "#ffd34d", 900);
  text("conductors see only in lamplight", 24, 60, 17, "#cfe3f5", 600);
  text(`CAR ${state.car + 1}/24 · ${CARS_24[state.car]}`, 500, 30, 24, "#ffffff", 800, "center");
  text(`to ${STATIONS_5[Math.min(4, Math.floor(state.car / 5))]} · ${Math.floor(state.clock / 60)}:${String(Math.floor(state.clock % 60)).padStart(2, "0")} · lives ${state.lives}`, 500, 60, 16, "#cfe3f5", 600, "center");
  text(`BANKED $${state.banked}`, 790, 30, 26, "#7be495", 900, "center");
  rr(700, 48, 190, 16, 8); ctx.fillStyle = "#33475f"; ctx.fill();
  rr(700, 48, 190 * state.alarm / 100, 16, 8); ctx.fillStyle = state.alarm > 65 ? "#ff5147" : "#ffb02e"; ctx.fill();
  text(`ALARM ${Math.round(state.alarm)}%`, 795, 56, 13, "#ffffff", 800, "center");
  text(phase === "tunnel" ? "🌑 TUNNEL DARK" : phase === "warning" ? "💡 LAMPS FLICKER" : "💡 LAMPLIGHT", 1256, 30, 22, "#ffd34d", 900, "right");
  text("WASD · SHIFT dash · C crouch · E steal", 1256, 60, 14, "#cfe3f5", 600, "right");

  drawCarInterior(ctx, FIELD, coverRects(), phase, state.car, PASSENGERS_48);
  // parcel
  if (!state.taken) {
    const { x, y } = state.parcelPos;
    ctx.fillStyle = "#ffd34d"; rr(x - 26, y - 20, 52, 40, 6); ctx.fill();
    ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#b0522e"; ctx.fillRect(x - 4, y - 20, 8, 40);
    drawLabel(ctx, "GOLD PARCEL $" + state.parcel.value, x, y - 42, "#7a4d00", "#ffe9a8");
  }
  // exit door
  ctx.fillStyle = "#1e9e57"; rr(FIELD.x + FIELD.w - 58, 300, 50, 124, 8); ctx.fill();
  ctx.strokeStyle = "#0d5c30"; ctx.lineWidth = 4; ctx.stroke();
  text("EXIT", FIELD.x + FIELD.w - 33, 345, 22, "#ffffff", 900, "center");
  text("→", FIELD.x + FIELD.w - 33, 382, 30, "#ffffff", 900, "center");
  // cones, then figures
  for (const c of state.conductors)
    drawCone(ctx, c, coneLengthInLight(c, phase), phase, state.alarm);
  for (const c of state.conductors) {
    drawFigure(ctx, c.x, c.y, c.coat, "#f2c79b", c.angle, false);
    drawLabel(ctx, c.kind, c.x, c.y - 52, "#ffffff", c.suspicion > 45 ? "#c62f24" : "#274b8f");
    if (c.suspicion > 45) text("!", c.x + 30, c.y - 52, 34, "#ff5147", 900, "center");
  }
  const p = state.player;
  if (p.crouch) { ctx.strokeStyle = "#7be495"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, 40, 0, 7); ctx.stroke(); }
  drawFigure(ctx, p.x, p.y, "#0e7c86", "#f2c79b", p.angle, true, p.carrying, p.crouch);
  drawLabel(ctx, p.crouch ? "YOU · HIDDEN" : "YOU", p.x, p.y - 56, "#06333a", "#a8ecf2");

  // bottom banner
  rr(FIELD.x + 90, FIELD.y + FIELD.h - 52, FIELD.w - 180, 42, 12);
  ctx.fillStyle = "rgba(10,24,42,.92)"; ctx.fill();
  text(state.bannerOverride || state.message || nearMissLine(state.alarm, phase),
    FIELD.x + FIELD.w / 2, FIELD.y + FIELD.h - 31, 19, "#ffffff", 750, "center");

  // right panel — three blocks only, readable at a glance
  const px = 964, pw = 292;
  rr(px, 84, pw, 556, 16); ctx.fillStyle = "#f6ecd7"; ctx.fill();
  const offer = state.offer || pricedParcelOffer(state.parcel);
  text("YOUR CALL", px + 20, 118, 27, "#8a5a00", 900);
  text(offer.name, px + 20, 150, 21, "#5b3a8f", 800);
  rr(px + 16, 168, pw - 32, 54, 10); ctx.fillStyle = "#f7c9b8"; ctx.fill();
  text(`[1] STEAL IN LIGHT  +$${offer.takeNow}`, px + pw / 2, 195, 17, "#6e2413", 850, "center");
  rr(px + 16, 232, pw - 32, 54, 10); ctx.fillStyle = "#bfe8cf"; ctx.fill();
  text(`[2] WAIT FOR TUNNEL  +$${offer.waitForTunnel}`, px + pw / 2, 259, 18, "#14532d", 850, "center");
  text("full price is seen · dark is safe", px + pw / 2, 304, 15, "#6b5a3e", 600, "center");

  rr(px + 16, 326, pw - 32, 92, 12); ctx.fillStyle = phase === "tunnel" ? "#1d3350" : "#ffe1a8"; ctx.fill();
  text("TUNNEL FORECAST", px + 32, 350, 19, phase === "tunnel" ? "#ffd34d" : "#8a5a00", 900);
  const fc = state.forecastOverride || tunnelForecast(state.t);
  fc.split(" — ").forEach((line, i) =>
    text(i ? "— " + line : line, px + 32, 380 + i * 26, 19, phase === "tunnel" ? "#ffffff" : "#4a3200", 800));

  text("CONDUCTOR INTENT", px + 20, 448, 19, "#8a5a00", 900);
  state.conductors.forEach((c, i) =>
    text(`${c.kind.split(" ")[0]}: ${conductorIntent(c, c.suspicion).replace("PATROLS THE AISLE", "PATROLS").replace("CHASES THE GLINT", "CHASES YOU").replace("DOUBTS THE LUGGAGE", "DOUBTS LUGGAGE")} ${Math.round(c.suspicion)}%`,
      px + 20, 478 + i * 28, 15, c.suspicion > 45 ? "#c62f24" : "#4a4234", 700));

  rr(px + 16, 560, pw - 32, 54, 12); ctx.fillStyle = "#14263f"; ctx.fill();
  text("24 CARS · 9 CONDUCTORS", px + pw / 2, 578, 16, "#ffd34d", 850, "center");
  text(`60 PARCELS · 48 PASSENGERS · 36 TOOLS`, px + pw / 2, 600, 12, "#cfe3f5", 750, "center");
  text(`5 STATIONS · Coins ${state.coins} · Tickets ${state.tickets}`, px + pw / 2, 630, 14, "#8fa8c0", 600, "center");
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__tunnelthief = { state: () => state, counts: [CARS_24.length, CONDUCTOR_TYPES_9.length, PARCELS_60.length, PASSENGERS_48.length, TOOLS_36.length] };
