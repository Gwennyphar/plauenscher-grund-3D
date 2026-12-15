
// ===================== Karte: Messtischblatt aus dem 2D-Spiel =====================
// Übernommen aus plauenscher_grund.html (erzeugeKartenGrund / zeichneKarte), für die 3D-Welt angepasst:
// Die Karte zeigt das echte Tal (KARTE: Längen/Breiten), die Welt ist verdichtet – kartePunkt rechnet Welt → Länge/Breite → Bild.

/// Länge/Breite in Kartenpixel
const aufKarte = (lng, lat, b, h) => [(lng - KARTE.lngMin) / (KARTE.lngMax - KARTE.lngMin) * b, (KARTE.latMax - lat) / (KARTE.latMax - KARTE.latMin) * h];
/// Weltpunkt in Kartenpixel (Umkehrung von welt())
function kartePunkt(x, z, b, h) {
  const lat = MITTE.lat - z / (111320 * MASS), lng = MITTE.lng + x / (111320 * Math.cos(MITTE.lat * Math.PI / 180) * MASS);
  return aufKarte(lng, lat, b, h);
}
const kartenSaat = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const kOval = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };
const kBegrenze = (v, a, b) => Math.max(a, Math.min(b, v));
function kRundRechteck(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/// Naechster Punkt der Weisseritz und Abstand dazu (in Bildpunkten)
function flussNaehe(x, y, P) {
  let best = {d: 1e9, fx: 0, fy: 0};
  for (let k = 0; k < P.length - 1; k++) {
    const [ax, ay] = P[k], [bx, by] = P[k + 1];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const t = kBegrenze(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1);
    const fx = ax + t * dx, fy = ay + t * dy, d = Math.hypot(x - fx, y - fy);
    if (d < best.d) best = {d, fx, fy};
  }
  return best;
}

/// Kleine Kirche als Kartenzeichen (Kreis mit Kreuz)
function kirche(c, x, y) {
  kOval(c, x, y, 3.2, 3.2); c.fillStyle = "#2a2018"; c.fill();
  c.strokeStyle = "#2a2018"; c.lineWidth = 1; c.beginPath();
  c.moveTo(x, y - 3); c.lineTo(x, y - 9);
  c.moveTo(x - 2.5, y - 7); c.lineTo(x + 2.5, y - 7);
  c.stroke();
}

/// Kartenhintergrund im Stil eines alten Messtischblatts: Felder, Hangschraffen, Wald, Doerfer, Brueche, Bahn, Fluss
let kartenGrund = null;
function erzeugeKartenGrund(b, h) {
  const leinwand = document.createElement("canvas"); leinwand.width = b; leinwand.height = h;
  const c = leinwand.getContext("2d"), r = kartenSaat(1920);
  const auf = (lng, lat) => aufKarte(lng, lat, b, h);
  const P = WEISSERITZ.map(([lng, lat]) => auf(lng, lat));
  const orte = KARTEN_ZIELE.map(z => kartePunkt(z.x, z.z, b, h));

  const linie = (punkte, farbe, breite, strich) => {
    c.beginPath(); punkte.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y));
    c.strokeStyle = farbe; c.lineWidth = breite; c.lineJoin = "round"; c.lineCap = "round"; c.setLineDash(strich || []); c.stroke(); c.setLineDash([]);
  };
  const versetzt = (dx, dy) => P.map(([x, y]) => [x + dx, y + dy]);

  // Doerfer und Stadt (Bereiche ohne Wald und Felder)
  const doerfer = [{name: "Dölzschen", pos: auf(13.6876, 51.0247), r: 22, n: 26}, {name: "Coschütz", pos: auf(13.6920, 51.0188), r: 24, n: 24}];
  const plauenMitte = auf(13.7031, 51.0270);
  const inStadt = (x, y) => x > b * 0.86 && y < h * 0.43 && flussNaehe(x, y, P).d > 20;
  const frei = (x, y, abstand) => orte.every(([ox, oy]) => Math.hypot(x - ox, y - oy) > abstand) && doerfer.every(d => Math.hypot(x - d.pos[0], y - d.pos[1]) > d.r + 6) && !inStadt(x, y);

  // Papier mit leichter Koernung
  c.fillStyle = "#ece3c8"; c.fillRect(0, 0, b, h);
  for (let k = 0; k < b * h / 80; k++) { c.fillStyle = r() < 0.5 ? "rgba(120, 90, 40, 0.05)" : "rgba(255, 255, 255, 0.10)"; c.fillRect(r() * b, r() * h, 2, 2); }

  // Felder auf den Hochflaechen
  const feldFarben = ["rgba(214, 204, 136, 0.55)", "rgba(192, 208, 138, 0.5)", "rgba(228, 214, 168, 0.65)", "rgba(176, 198, 126, 0.45)"];
  for (let k = 0; k < 170; k++) {
    const x = r() * b, y = r() * h;
    if (flussNaehe(x, y, P).d < 75 || !frei(x, y, 0)) continue;

    c.save(); c.translate(x, y); c.rotate(-0.35 + r() * 0.7);
    const w = 28 + r() * 42, fh = 10 + r() * 16;
    c.fillStyle = feldFarben[k % 4]; c.fillRect(-w / 2, -fh / 2, w, fh);
    c.strokeStyle = "rgba(120, 100, 60, 0.25)"; c.lineWidth = 0.6; c.strokeRect(-w / 2, -fh / 2, w, fh);
    c.restore();
  }

  // Talaue (Wiesen am Fluss)
  linie(P, "#d4e0b0", 50);

  // Schraffen an den steilen Talhaengen
  c.strokeStyle = "rgba(110, 80, 50, 0.5)"; c.lineWidth = 0.9; c.lineCap = "round";
  for (let k = 0; k < P.length - 1; k++) {
    const [ax, ay] = P[k], [bx, by] = P[k + 1];
    const l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l;

    for (let t = 0; t < l; t += 3.2) {
      const x = ax + (bx - ax) * t / l, y = ay + (by - ay) * t / l;

      for (const s of [1, -1]) {
        const anfang = 25 + r() * 3, ende = anfang + 8 + r() * 13;
        const qx = x + nx * s * anfang, qy = y + ny * s * anfang;
        if (flussNaehe(qx, qy, P).d < 23 || inStadt(qx, qy)) continue;
        c.beginPath(); c.moveTo(qx, qy); c.lineTo(x + nx * s * ende, y + ny * s * ende); c.stroke();
      }
    }
  }

  // Wald an den Haengen, fleckig wie auf alten Karten
  const baeume = [];
  for (let k = 0; k < 1400; k++) {
    const x = r() * b, y = r() * h, d = flussNaehe(x, y, P).d;
    const flecken = Math.sin(x * 0.035) + Math.cos(y * 0.05 + x * 0.012);
    const amHang = d > 30 && d < 100 && flecken > 0.1, imWaeldchen = d >= 100 && flecken > 1.45;
    if ((!amHang && !imWaeldchen) || !frei(x, y, 22)) continue;
    baeume.push({x, y, laub: r() < 0.62});
  }
  c.fillStyle = "rgba(160, 196, 128, 0.45)";
  baeume.forEach(t => { kOval(c, t.x, t.y, 7, 6); c.fill(); });
  baeume.forEach(t => {

    // Laubbaum: Kreis; Nadelbaum: kleines Dreieck mit Stamm
    c.lineWidth = 0.8; c.strokeStyle = "#3e5e30";
    if (t.laub) { kOval(c, t.x, t.y, 2.6, 2.6); c.fillStyle = "#86ac66"; c.fill(); c.stroke(); }
    else {
      c.beginPath(); c.moveTo(t.x, t.y - 3.5); c.lineTo(t.x + 2.6, t.y + 1.5); c.lineTo(t.x - 2.6, t.y + 1.5); c.closePath();
      c.fillStyle = "#5e8a4a"; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(t.x, t.y + 1.5); c.lineTo(t.x, t.y + 3.2); c.stroke();
    }
  });

  // Unterer Forsthausbruch (später Ratssteinbruch): der groesste Bruch, zieht sich am Hang bis kurz vor den Oberen Forsthausbruch
  const brR = BRUECHE.find(x => x.id === "R"), brF = BRUECHE.find(x => x.id === "F");
  const ratsA = auf(brR.lng, brR.lat), forst = auf(brF.lng, brF.lat);
  const ratsB = [ratsA[0] + (forst[0] - ratsA[0]) * 0.72, ratsA[1] + (forst[1] - ratsA[1]) * 0.72];
  {
    const mx = (ratsA[0] + ratsB[0]) / 2, my = (ratsA[1] + ratsB[1]) / 2;
    const laenge = Math.hypot(ratsB[0] - ratsA[0], ratsB[1] - ratsA[1]) / 2 + 16, achse = Math.atan2(ratsB[1] - ratsA[1], ratsB[0] - ratsA[0]);
    const f = flussNaehe(mx, my, P), weg = Math.atan2(my - f.fy, mx - f.fx), seite = Math.sin(weg - achse) >= 0 ? 1 : -1;
    c.save(); c.translate(mx, my); c.rotate(achse);
    c.beginPath(); c.ellipse(0, 0, laenge, 15, 0, seite > 0 ? 0 : Math.PI, seite > 0 ? Math.PI : Math.PI * 2); c.closePath();
    c.fillStyle = "#cbbfb2"; c.fill();
    c.strokeStyle = "#5a4a3a"; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(0, 0, laenge, 15, 0, seite > 0 ? 0 : Math.PI, seite > 0 ? Math.PI : Math.PI * 2); c.stroke();
    c.lineWidth = 1;
    for (let w = 0.08; w < Math.PI - 0.08; w += 0.12) {
      const ww = seite > 0 ? w : w + Math.PI;
      c.beginPath(); c.moveTo(Math.cos(ww) * laenge, Math.sin(ww) * 15); c.lineTo(Math.cos(ww) * (laenge - 5), Math.sin(ww) * 10); c.stroke();
    }
    c.restore();
  }

  // Luftbad oberhalb des Ratssteinbruchs
  const [luftbadX, luftbadY] = auf(13.7005, 51.0279);
  c.save(); c.translate(luftbadX, luftbadY);
  c.fillStyle = "#aabc82"; c.fillRect(-10, -6, 20, 12);
  c.strokeStyle = "#6b754f"; c.lineWidth = 0.8; c.setLineDash([2, 2]); c.strokeRect(-10, -6, 20, 12); c.setLineDash([]);
  c.fillStyle = "#b86d52"; c.fillRect(4, -5, 4, 3);
  c.fillStyle = "#3a3024"; c.font = "italic 10px Georgia, serif"; c.fillText("Luftbad", 13, 3);
  c.restore();

  // Steinbrueche: Grube mit Zahnkante, offen zur Weisseritz
  BRUECHE.forEach(br => {
    if (br.id === "R") return;
    const [x, y] = auf(br.lng, br.lat), f = flussNaehe(x, y, P), mitte = Math.atan2(f.fy - y, f.fx - x) + Math.PI;

    c.beginPath(); c.moveTo(x, y); c.arc(x, y, 17, mitte - 1.75, mitte + 1.75); c.closePath();
    c.fillStyle = !br.aktiv ? "#c2c8a6" : br.gestein === "plaener" ? "#e2dcc6" : "#cbbfb2"; c.fill();
    c.strokeStyle = br.aktiv ? "#5a4a3a" : "#7a7a62"; c.lineWidth = 1.2;
    c.beginPath(); c.arc(x, y, 17, mitte - 1.75, mitte + 1.75); c.stroke();
    c.lineWidth = 1;

    // Stillgelegt: lockere Zahnkante und Baeumchen in der Grube
    if (!br.aktiv) {
      [[-0.8, 11], [0.2, 13], [0.9, 10]].forEach(([w, a]) => {
        kOval(c, x + Math.cos(mitte + w) * a, y + Math.sin(mitte + w) * a, 2.6, 2.6);
        c.fillStyle = "#86ac66"; c.fill(); c.strokeStyle = "#3e5e30"; c.lineWidth = 0.8; c.stroke();
      });
      c.strokeStyle = "#7a7a62"; c.lineWidth = 1;
    }
    for (let w = mitte - 1.65; w <= mitte + 1.65; w += br.aktiv ? 0.3 : 0.55) {
      c.beginPath(); c.moveTo(x + Math.cos(w) * 17, y + Math.sin(w) * 17); c.lineTo(x + Math.cos(w) * 12, y + Math.sin(w) * 12); c.stroke();
    }
  });

  // Doerfer: rote Daecher, Dorfstrasse, Kirche
  doerfer.forEach(d => {
    const [dx, dy] = d.pos;
    linie([[dx - d.r, dy + 4], [dx + d.r, dy - 4]], "#c8a870", 3);
    for (let k = 0; k < d.n; k++) {
      const w = r() * Math.PI * 2, a = 4 + r() * (d.r - 4);
      c.save(); c.translate(dx + Math.cos(w) * a, dy + Math.sin(w) * a * 0.6); c.rotate(-0.15 + r() * 0.3);
      c.fillStyle = "#c0604a"; c.fillRect(-3, -2.2, 6, 4.4);
      c.strokeStyle = "#5a2a20"; c.lineWidth = 0.7; c.strokeRect(-3, -2.2, 6, 4.4);
      c.restore();
    }
    kirche(c, dx + 4, dy - 8);
  });

  // Plauen: wenige Haeuser
  [[-13, -11], [5, -15], [-12, 5], [6, 9]].forEach(([dx, dy], k) => {
    c.save(); c.translate(plauenMitte[0] + dx, plauenMitte[1] + dy); c.rotate(k % 2 ? 0.08 : -0.06);
    c.beginPath(); c.moveTo(-6, -1); c.lineTo(0, -6); c.lineTo(6, -1); c.lineTo(5, 4); c.lineTo(-5, 4); c.closePath();
    c.fillStyle = "#d8c8a4"; c.fill(); c.strokeStyle = "#5a2a20"; c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.moveTo(-6, -1); c.lineTo(0, -6); c.lineTo(6, -1); c.lineTo(0, 1); c.closePath();
    c.fillStyle = k % 2 ? "#c8785c" : "#c0604a"; c.fill(); c.stroke();
    c.restore();
  });

  // Gasanstalt Plauen mit Gasometern beim Plaener-Bruch
  const [gx, gy] = auf(13.7004, 51.0291);
  [[0, 0], [10, 4]].forEach(([ox, oy]) => { kOval(c, gx + ox, gy + oy, 5, 5); c.fillStyle = "#9a9aa4"; c.fill(); c.strokeStyle = "#3a3a44"; c.lineWidth = 0.8; c.stroke(); });

  // Begerburg ueber den Doelzschener Bruechen
  const [bgx, bgy] = auf(13.68897, 51.0238);
  c.fillStyle = "#8a7a6a"; c.fillRect(bgx - 5, bgy - 4, 10, 7); c.fillRect(bgx - 2, bgy - 10, 4, 6);
  c.strokeStyle = "#3a2a20"; c.lineWidth = 0.8; c.strokeRect(bgx - 5, bgy - 4, 10, 7); c.strokeRect(bgx - 2, bgy - 10, 4, 6);

  // Strasse (gelb mit Randlinien); die Bahn (schwarz-weiss) gibt es im Spiel nur heute
  const strasse = versetzt(-12, -10);
  linie(strasse, "#7a5a30", 6); linie(strasse, "#f0d68a", 3.6);
  if (HEUTE) { const bahn = versetzt(10, 12); linie(bahn, "#2a2a2a", 4); linie(bahn, "#f4f0e4", 2, [7, 7]); }

  // Weisseritz mit Uferlinie
  linie(P, "#3a6a98", 10); linie(P, "#86bce0", 7);

  // Schrift wie auf alten Karten
  c.fillStyle = "#2a5a7a"; c.font = "italic 15px Georgia, serif"; c.fillText("Weißeritz", P[3][0] + 14, P[3][1] + 30);
  c.fillStyle = "#3a3024"; c.font = "13px Georgia, serif"; c.fillText("← Potschappel", 14, h - 18);
  c.font = "italic 12px Georgia, serif"; if (HEUTE) c.fillText("Bahn", P[6][0] - 20, P[6][1] + 34);
  c.font = "italic 11px Georgia, serif"; c.fillText("Begerburg", bgx + 8, bgy - 4); c.fillText("Gasanstalt", gx - 54, gy + 4);
  c.font = "bold 13px Georgia, serif"; doerfer.forEach(d => c.fillText(d.name, d.pos[0] - 26, d.pos[1] - d.r * 0.6 - 6));
  const plauen = auf(13.7031, 51.0270);
  c.fillText("PLAUEN", Math.min(plauen[0] + 8, b - c.measureText("PLAUEN").width - 8), plauen[1] - 30);
  c.font = "italic 17px Georgia, serif"; c.fillStyle = "rgba(70, 50, 30, 0.75)";
  const tal = auf(13.6795, 51.0213);
  c.save(); c.translate(tal[0], tal[1] + 44); c.rotate(-0.12); c.fillText("P l a u e n s c h e r   G r u n d", 0, 0); c.restore();

  // Titelfeld oben links
  kRundRechteck(c, 12, 40, 196, 46, 3); c.fillStyle = "rgba(248, 242, 222, 0.94)"; c.fill();
  c.strokeStyle = "#4a3a2a"; c.lineWidth = 1.5; c.stroke(); c.strokeRect(15, 43, 190, 40);
  c.fillStyle = "#2a2018"; c.font = "bold 15px Georgia, serif"; c.fillText("Der Plauensche Grund", 24, 61);
  c.font = "italic 11px Georgia, serif"; c.fillText(`bei Dresden · Steinbrüche ${jetzt().getFullYear()}`, 24, 76);

  // Nordpfeil und Massstab unten rechts (Kartenbreite etwa 2,45 km)
  const nx = b - 30, ny = h - 62;
  c.beginPath(); c.moveTo(nx, ny - 16); c.lineTo(nx + 6, ny + 6); c.lineTo(nx, ny + 2); c.lineTo(nx - 6, ny + 6); c.closePath();
  c.fillStyle = "#2a2018"; c.fill();
  c.font = "bold 11px Georgia, serif"; c.textAlign = "center"; c.fillText("N", nx, ny - 20);
  const laenge = 500 / ((KARTE.lngMax - KARTE.lngMin) * 70000 / b), sx = b - 24 - laenge, sy = h - 24;
  c.fillRect(sx, sy, laenge / 2, 4); c.strokeStyle = "#2a2018"; c.lineWidth = 1; c.strokeRect(sx, sy, laenge, 4);
  c.font = "10px Georgia, serif"; c.fillText("0", sx, sy - 3); c.fillText("500 m", sx + laenge, sy - 3); c.textAlign = "start";

  // Doppelter Kartenrahmen
  c.strokeStyle = "#4a3a2a"; c.lineWidth = 2; c.strokeRect(3, 3, b - 6, h - 6);
  c.lineWidth = 0.8; c.strokeRect(7, 7, b - 14, h - 14);
  return leinwand;
}

let kartenHover = null;
/// Übersichtskarte: Hintergrund, Brüche und Orte, „Hier bist du“, Name unter der Maus, nachts dunkler
function zeichneKarte() {
  const leinwand = $("kartenBild"), c = leinwand.getContext("2d"), b = leinwand.width, h = leinwand.height;
  if (!kartenGrund) kartenGrund = erzeugeKartenGrund(b, h);
  c.drawImage(kartenGrund, 0, 0);

  // Brueche und Orte
  for (const z of KARTEN_ZIELE) {
    const [x, y] = kartePunkt(z.x, z.z, b, h), hover = kartenHover === z;

    if (z.bruch) {
      kOval(c, x, y, hover ? 13 : 10, hover ? 13 : 10);
      c.fillStyle = HEUTE ? {frei: "#3a8a4a", sicht: "#8a8478", weg: "#f0ece4"}[zugangHeute(z.bruch)] : z.aktiv ? "#8a5a3a" : "#8a8478"; c.fill();
      c.strokeStyle = "#2a201a"; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#fffaf0"; c.font = "bold 10px Georgia, serif"; c.textAlign = "center"; c.fillText(z.kurz, x, y + 3.5); c.textAlign = "start";
    } else {
      c.fillStyle = z.name === "Museum im Zwinger" ? "#4a3a7a" : z.name === "Felsenkeller" ? "#7a4a2a" : z.name === "Zuhause" ? "#7a2a5a" : "#5a5a4a";
      c.beginPath(); c.moveTo(x, y - (hover ? 12 : 9)); c.lineTo(x + (hover ? 10 : 8), y + 6); c.lineTo(x - (hover ? 10 : 8), y + 6); c.closePath(); c.fill();
      c.fillStyle = "#2a201a"; c.font = "12px Georgia, serif";
      const breite = c.measureText(z.name).width;
      c.fillText(z.name, x + 11 + breite > b - 4 ? x - 11 - breite : x + 11, y + 4);
    }
  }

  // Hier bist du: roter Ring, Pfeil in Blickrichtung und Schild
  const [px, py] = kartePunkt(zschau.x, zschau.z, b, h);
  kOval(c, px, py, 16, 16); c.strokeStyle = "rgba(224, 64, 46, 0.85)"; c.lineWidth = 3; c.stroke();
  c.save(); c.translate(px, py); c.rotate(-zschau.gier); c.fillStyle = "#b8402e"; c.beginPath(); c.moveTo(0, -11); c.lineTo(7, 8); c.lineTo(-7, 8); c.closePath(); c.fill(); c.restore();
  c.font = "bold 12px Georgia, serif";
  const text = "Hier bist du", tb = c.measureText(text).width + 12, sx = kBegrenze(px, 40, b - 40), unten = py < 75, schildY = unten ? py + 22 : py - 40;
  kRundRechteck(c, sx - tb / 2, schildY, tb, 18, 5); c.fillStyle = "rgba(224, 64, 46, 0.92)"; c.fill();
  c.fillStyle = "#fffaf0"; c.textAlign = "center"; c.fillText(text, sx, schildY + 13); c.textAlign = "start";

  // Nacht ueber der Karte
  const stunde = uhrStunden(), nacht = stunde < 5 || stunde > 21.5 ? 1 : stunde < 6 ? 6 - stunde : stunde > 20.5 ? stunde - 20.5 : 0;
  if (nacht > 0) { c.fillStyle = `rgba(10, 12, 30, ${0.5 * nacht})`; c.fillRect(0, 0, b, h); }

  // Name unter der Maus
  if (kartenHover) {
    const [x, y] = kartePunkt(kartenHover.x, kartenHover.z, b, h), z = kartenHover;
    const t = z.bruch ? `${z.kurz} · ${z.name}${HEUTE ? {frei: " (zugänglich)", sicht: " (Privatgrund)", weg: " (verschwunden)"}[zugangHeute(z.bruch)] : z.aktiv ? " (in Betrieb)" : " (still)"}` : z.name;
    c.font = "14px Georgia, serif";
    const w = c.measureText(t).width + 16, tx = kBegrenze(x - w / 2, 4, b - w - 4), ty = y < 50 ? y + 20 : y - 40;
    kRundRechteck(c, tx, ty, w, 24, 6); c.fillStyle = "rgba(255, 250, 238, 0.96)"; c.fill();
    c.strokeStyle = "#5a4030"; c.lineWidth = 1; c.stroke();
    c.fillStyle = "#2a241c"; c.fillText(t, tx + 8, ty + 17);
  }
}
/// Welches Ziel liegt unter der Maus?
function kartenZielBei(e) {
  const c = $("kartenBild"), r = c.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width * c.width, my = (e.clientY - r.top) / r.height * c.height;
  let best = null, bd = 16;
  for (const z of KARTEN_ZIELE) { const [x, y] = kartePunkt(z.x, z.z, c.width, c.height), d = Math.hypot(x - mx, y - my); if (d < bd) { bd = d; best = z; } }
  return best;
}
$("kartenBild").onmousemove = (e) => { const z = kartenZielBei(e); if (z !== kartenHover) { kartenHover = z; zeichneKarte(); } };
