// Train-car interior with supporting detail: windows, lamps, seat benches
// with sleeping passengers, luggage stacks, rugs, tea trolley, parcels.
// Figures are big and labelled; cones are hard-edged and readable shrunk.
export function drawLabel(ctx, s, x, y, fg, bg) {
  ctx.font = "800 15px system-ui, sans-serif";
  const w = ctx.measureText(s).width + 18;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 26, 8);
  ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y + 1);
}
export function drawCone(ctx, c, len, phase, alarm) {
  if (phase === "tunnel") { // lantern circle
    const g = ctx.createRadialGradient(c.x, c.y, 8, c.x, c.y, len);
    g.addColorStop(0, "rgba(255,205,80,.55)"); g.addColorStop(1, "rgba(255,205,80,.05)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, len, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,205,80,.8)"; ctx.lineWidth = 2; ctx.stroke();
    return;
  }
  const hot = c.suspicion > 45;
  ctx.beginPath(); ctx.moveTo(c.x, c.y);
  ctx.arc(c.x, c.y, len, c.angle - 0.42, c.angle + 0.42); ctx.closePath();
  ctx.fillStyle = hot ? "rgba(255,60,45,.38)" : "rgba(255,176,46,.34)"; ctx.fill();
  ctx.strokeStyle = hot ? "rgba(214,40,28,.9)" : "rgba(214,138,20,.85)";
  ctx.lineWidth = 3; ctx.stroke();
}
export function drawFigure(ctx, x, y, coat, skin, angle, isPlayer, carrying, crouch) {
  const s = crouch ? 0.82 : 1;
  ctx.fillStyle = "rgba(0,0,0,.25)";
  ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 30, 10, 0, 0, 7); ctx.fill();
  // coat body
  ctx.fillStyle = coat; ctx.beginPath();
  ctx.roundRect(x - 24 * s, y - 8 * s, 48 * s, 42 * s, 14); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3; ctx.stroke();
  // arms toward facing
  ctx.strokeStyle = coat; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y + 8);
  ctx.lineTo(x + Math.cos(angle) * 34, y + 8 + Math.sin(angle) * 22); ctx.stroke();
  // head + hat
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - 24 * s, 17, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = isPlayer ? "#ffd34d" : "#101a2e";
  ctx.beginPath(); ctx.arc(x, y - 30 * s, 18, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 21, y - 32 * s, 42, 6);
  if (isPlayer) { // red scarf, the thief's mark
    ctx.fillStyle = "#e23b3b"; ctx.beginPath(); ctx.roundRect(x - 15, y - 12, 30, 9, 4); ctx.fill();
  }
  if (carrying) { // gold parcel in arms
    ctx.fillStyle = "#ffd34d"; ctx.beginPath();
    ctx.roundRect(x + Math.cos(angle) * 26 - 15, y + 2 + Math.sin(angle) * 16, 30, 24, 4); ctx.fill();
    ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 3; ctx.stroke();
  }
}
export function drawCarInterior(ctx, F, covers, phase, car, passengers) {
  const dark = phase === "tunnel";
  // floor: warm planks, dimmer (never black) in tunnel
  ctx.fillStyle = dark ? "#4a5a78" : "#e8cf9f";
  ctx.beginPath(); ctx.roundRect(F.x, F.y, F.w, F.h, 16); ctx.fill();
  ctx.strokeStyle = dark ? "rgba(255,255,255,.12)" : "rgba(140,95,40,.35)"; ctx.lineWidth = 2;
  for (let x = F.x + 46; x < F.x + F.w; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, F.y + 70); ctx.lineTo(x, F.y + F.h); ctx.stroke();
  }
  // aisle rug
  ctx.fillStyle = dark ? "#5d4a72" : "#9e3d4e";
  ctx.beginPath(); ctx.roundRect(F.x + 30, 322, F.w - 110, 80, 10); ctx.fill();
  ctx.strokeStyle = "#ffd34d"; ctx.lineWidth = 3; ctx.stroke();
  // window wall with passing night / tunnel streaks
  ctx.fillStyle = dark ? "#0d1626" : "#1d3a5f";
  ctx.beginPath(); ctx.roundRect(F.x, F.y, F.w, 68, 16); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const wx = F.x + 34 + i * 128;
    ctx.fillStyle = dark ? "#16263f" : "#7fb2d9";
    ctx.beginPath(); ctx.roundRect(wx, F.y + 12, 96, 44, 10); ctx.fill();
    ctx.strokeStyle = "#c9973f"; ctx.lineWidth = 4; ctx.stroke();
    if (dark) { ctx.strokeStyle = "rgba(255,211,77,.7)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx + 8, F.y + 34); ctx.lineTo(wx + 88, F.y + 34); ctx.stroke(); }
    else { ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(wx + 70, F.y + 26, 9, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff"; [[20, 22], [44, 40], [82, 44]].forEach(([a, b]) => ctx.fillRect(wx + a, F.y + b, 3, 3)); }
  }
  // ceiling lamps: bright in lamplight, dead in tunnel
  for (let i = 0; i < 6; i++) {
    const lx = F.x + 110 + i * 150;
    ctx.fillStyle = dark ? "#5a6a82" : "#ffd34d";
    ctx.beginPath(); ctx.arc(lx, F.y + 82, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 3; ctx.stroke();
    if (!dark) { const g = ctx.createRadialGradient(lx, F.y + 82, 4, lx, F.y + 82, 95);
      g.addColorStop(0, "rgba(255,220,120,.35)"); g.addColorStop(1, "rgba(255,220,120,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, F.y + 82, 95, 0, 7); ctx.fill(); }
  }
  // cover: seat benches with passengers / luggage stacks
  covers.forEach((r, ri) => {
    if (r.kind === "seats") {
      ctx.fillStyle = ri % 2 ? "#2e7d6b" : "#7a3b54";
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 12); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 3;
      for (let i = 1; i < 3; i++) { ctx.beginPath();
        ctx.moveTo(r.x + r.w * i / 3, r.y + 6); ctx.lineTo(r.x + r.w * i / 3, r.y + r.h - 6); ctx.stroke(); }
      for (let i = 0; i < 3; i++) { // sleeping passenger heads = alibi cover
        const px = r.x + 38 + i * (r.w - 76) / 2, py = r.y + r.h / 2;
        ctx.fillStyle = ["#f2c79b", "#c98a5e", "#8a5a3b"][(ri + i) % 3];
        ctx.beginPath(); ctx.arc(px, py, 16, 0, 7); ctx.fill();
        ctx.fillStyle = ["#33475f", "#93333f", "#3c5a2e"][(ri + i) % 3];
        ctx.beginPath(); ctx.arc(px, py - 6, 16, Math.PI, 0); ctx.fill();
      }
      drawLabel(ctx, "SEATS · COVER", r.x + r.w / 2, r.y - 2, "#ffffff", "rgba(20,38,63,.85)");
    } else {
      const cols = ["#b0522e", "#274b8f", "#2e7d6b", "#8f6a1d"];
      for (let i = 0; i < 4; i++) {
        const bx = r.x + 8 + (i % 2) * (r.w / 2), by = r.y + 6 + Math.floor(i / 2) * (r.h / 2);
        ctx.fillStyle = cols[(ri + i) % 4];
        ctx.beginPath(); ctx.roundRect(bx, by, r.w / 2 - 14, r.h / 2 - 10, 7); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = "#ffd34d"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bx + (r.w / 2 - 14) / 2, by); ctx.lineTo(bx + (r.w / 2 - 14) / 2, by + r.h / 2 - 10); ctx.stroke();
      }
      drawLabel(ctx, "LUGGAGE · HIDE", r.x + r.w / 2, r.y - 2, "#3a2400", "#ffe1a8");
    }
  });
  // tea trolley + plant + timetable: supporting detail, never stripped
  ctx.fillStyle = "#c0c8d4"; ctx.beginPath(); ctx.roundRect(560, 560, 86, 44, 8); ctx.fill();
  ctx.strokeStyle = "#5a6a82"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffffff"; [578, 606, 632].forEach((x) => { ctx.beginPath(); ctx.arc(x, 578, 9, 0, 7); ctx.fill(); });
  drawLabel(ctx, "TEA TROLLEY", 603, 552, "#ffffff", "rgba(20,38,63,.85)");
  ctx.fillStyle = "#b0522e"; ctx.beginPath(); ctx.roundRect(56, 560, 40, 44, 6); ctx.fill();
  ctx.fillStyle = "#2e7d4f";
  [[66, 548], [86, 538], [76, 556]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill(); });
  ctx.fillStyle = "#fff8e6"; ctx.beginPath(); ctx.roundRect(856, 540, 64, 84, 6); ctx.fill();
  ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#4a3200"; ctx.font = "800 13px system-ui"; ctx.textAlign = "center";
  ctx.fillText("TIMES", 888, 560); ctx.font = "600 11px system-ui";
  ctx.fillText("tunnel 7s", 888, 582); ctx.fillText("lamps 14s", 888, 600);
  void car; void passengers;
}
