
// ===================== Zschaus Wohnung, Arbeiterhütten, abgelegte Stufen =====================
// Wie im 2D-Spiel: Zu Hause stehen Vitrine (die Stufen sind darin zu sehen), Sammelkiste und Waschschüssel.
// In den Brüchen in Betrieb steht eine Arbeiterhütte mit Strohdach: Die Arbeiter legen Zschau Stufen hinauf, dort sucht
// kein Sammler – nur sonntags finden Ausflügler manchmal etwas (Nachruf 1909, Isis S. XVIII). Im Bruch abgelegte Stufen
// liegen als Lesefund am Boden; andere Sammler nehmen sie mit der Zeit mit.

// ----- Was die Hand gerade erreicht -----
const INTERAKTIONEN = [];
/// Nächstes Ziel für die Hand (nah und ungefähr im Blick)
function zielInteraktion() {
  const vorn = new THREE.Vector3(); camera.updateMatrixWorld(); camera.getWorldDirection(vorn);
  let bester = null, bestWert = Infinity;
  for (const z of INTERAKTIONEN) {
    if (z.wann && !z.wann()) continue;
    const dx = z.x - camera.position.x, dy = z.y - camera.position.y, dz = z.z - camera.position.z, d = Math.hypot(dx, dy, dz);
    if (d > z.r) continue;

    const winkel = (dx * vorn.x + dy * vorn.y + dz * vorn.z) / d;
    if (winkel < Math.cos(z.winkel || 0.4)) continue;
    if (d < bestWert) { bestWert = d; bester = z; }
  }
  return bester;
}

// ===================== Die Wohnung =====================
// Liegt weit außerhalb des Tals (z = 1600), damit sie niemand von außen sieht; Tür führt zurück vor das Haus.
const ZIMMER = {x: 0, z: 1600, y: 0, b: 9, t: 7, h: 3.4};
const VITRINE_FACH = [];
{
  // Heute wohnt Juliane modern: weiß lackierte Möbel, helles Eichenparkett, weiße Raufaser
  const Z = ZIMMER, holz = new THREE.MeshLambertMaterial({color: HEUTE ? 0xeeeeea : 0x6a4a30}), dunkel = new THREE.MeshLambertMaterial({color: HEUTE ? 0x9a9a9c : 0x4a3220});
  const dielen = leinwand(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = HEUTE ? `rgb(${200 + (i % 3) * 6},${168 + (i % 2) * 6},${122})` : `rgb(${140 + (i % 3) * 8},${98 + (i % 2) * 6},${62})`; g.fillRect(0, i * 32, w, 32); g.fillStyle = "rgba(60,40,20,.5)"; g.fillRect(0, i * 32, w, 2); g.fillRect((i * 97) % w, i * 32, 2, 32); } });
  dielen.repeat.set(3, 3);
  const tapete = HEUTE ? leinwand(256, 256, (g, w, h) => { g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }) : leinwand(256, 256, (g, w, h) => { g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,90,60,.35)"; g.lineWidth = 3; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.fillStyle = "rgba(140,70,60,.35)"; for (let x = 16; x < w; x += 32) for (let y = 16; y < h; y += 48) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
  tapete.repeat.set(3, 1);
  const zimmer = new THREE.Group(); zimmer.position.set(Z.x, Z.y, Z.z); scene.add(zimmer);
  const flaeche = (b, h, mat, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); zimmer.add(m); return m; };
  flaeche(Z.b, Z.t, new THREE.MeshLambertMaterial({map: dielen}), 0, 0, 0, -Math.PI / 2);
  flaeche(Z.b, Z.t, new THREE.MeshLambertMaterial({color: 0xe8e0cc}), 0, Z.h, 0, Math.PI / 2);
  const wandMat = new THREE.MeshLambertMaterial({map: tapete});
  flaeche(Z.b, Z.h, wandMat, 0, Z.h / 2, -Z.t / 2);                    // Rückwand (Vitrine)
  flaeche(Z.b, Z.h, wandMat, 0, Z.h / 2, Z.t / 2, 0, Math.PI);         // Vorderwand (Tür)
  flaeche(Z.t, Z.h, wandMat, -Z.b / 2, Z.h / 2, 0, 0, Math.PI / 2);    // links (Fenster)
  flaeche(Z.t, Z.h, wandMat, Z.b / 2, Z.h / 2, 0, 0, -Math.PI / 2);    // rechts

  // Fenster mit Tageslicht, Tür, Lampe
  const fenster = flaeche(1.4, 1.6, new THREE.MeshBasicMaterial({color: 0xcfe0f0}), -Z.b / 2 + 0.02, 1.8, -0.5, 0, Math.PI / 2);
  const kreuze = [];
  for (const [b, h, y, zz] of [[0.08, 1.7, 1.8, -0.5], [1.5, 0.08, 1.8, -0.5]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, b === 0.08 ? 0.08 : b), dunkel); k.position.set(-Z.b / 2 + 0.05, y, zz); zimmer.add(k); kreuze.push(k); }
  const tuer = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 0.08), dunkel); tuer.position.set(2.6, 1.15, Z.t / 2 - 0.05); zimmer.add(tuer);
  const licht = new THREE.PointLight(HEUTE ? 0xfff2e0 : 0xffd8a0, 2.2, 14, 1.4); licht.position.set(0, Z.h - 0.4, 0); zimmer.add(licht);
  ZIMMER.fenster = fenster; ZIMMER.fensterKreuz = kreuze; ZIMMER.licht = licht;

  // Vitrine an der Rückwand: Holzrahmen, vier Glasböden, Glasfront
  const vb = 2.6, vh = 2.1, vt = 0.5, vx = -1.2, vz = -Z.t / 2 + vt / 2 + 0.05;
  const rahmen = (b, h, t, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), holz); m.position.set(x, y, z); zimmer.add(m); };
  rahmen(vb + 0.1, 0.4, vt + 0.05, vx, 0.2, vz); rahmen(vb + 0.1, 0.12, vt + 0.05, vx, vh + 0.06, vz);
  rahmen(0.08, vh, vt, vx - vb / 2, vh / 2, vz); rahmen(0.08, vh, vt, vx + vb / 2, vh / 2, vz);
  const rueck = new THREE.Mesh(new THREE.PlaneGeometry(vb, vh - 0.4), new THREE.MeshLambertMaterial({color: HEUTE ? 0x2a2e36 : 0x3a2a22})); rueck.position.set(vx, 0.4 + (vh - 0.4) / 2, -Z.t / 2 + 0.06); zimmer.add(rueck);
  const glas = new THREE.MeshPhongMaterial({color: 0xe8f4ff, transparent: true, opacity: 0.14, shininess: 90, specular: 0xffffff});
  const led = new THREE.MeshBasicMaterial({color: 0xfff6e8});
  for (let i = 0; i < 4; i++) {
    const boden = new THREE.Mesh(new THREE.BoxGeometry(vb - 0.1, 0.02, vt - 0.06), glas); boden.position.set(vx, 0.42 + i * 0.42, vz); zimmer.add(boden);

    // Heute: LED-Leiste vorn unter jedem Glasboden darüber
    if (HEUTE) { const leiste = new THREE.Mesh(new THREE.BoxGeometry(vb - 0.12, 0.012, 0.02), led); leiste.position.set(vx, 0.82 + i * 0.42, vz + vt / 2 - 0.04); zimmer.add(leiste); } for (let j = 0; j < 6; j++) VITRINE_FACH.push({x: Z.x + vx - vb / 2 + 0.25 + j * (vb - 0.5) / 5, y: Z.y + 0.43 + i * 0.42, z: Z.z + vz, vorn: Z.z + vz + vt / 2 - 0.08});
  }
  if (HEUTE) { const vlicht = new THREE.PointLight(0xfff6e8, 1.4, 3, 1.5); vlicht.position.set(vx, 1.6, vz + 0.1); zimmer.add(vlicht); }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(vb, vh - 0.4), glas); front.position.set(vx, 0.4 + (vh - 0.4) / 2, vz + vt / 2); zimmer.add(front);
  ZIMMER.vitrine = {x: Z.x + vx, y: Z.y + 1.2, z: Z.z + vz + 0.4};
  kasten(Z.x + vx - vb / 2, Z.x + vx + vb / 2, Z.z - Z.t / 2, Z.z - Z.t / 2 + vt + 0.2);

  // Sammelkiste unter dem Tischchen am Fenster, Waschtisch rechts mit Schüssel und Krug
  const kiste = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.6), HEUTE ? new THREE.MeshLambertMaterial({color: 0x6a8aa4}) : holz); kiste.position.set(-Z.b / 2 + 0.8, 0.25, 1.4); zimmer.add(kiste);
  const deckel = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 0.64), HEUTE ? new THREE.MeshPhongMaterial({color: 0xdde8f0, transparent: true, opacity: 0.6}) : dunkel); deckel.position.set(-Z.b / 2 + 0.8, 0.53, 1.4); zimmer.add(deckel);
  ZIMMER.kiste = {x: Z.x - Z.b / 2 + 0.8, y: Z.y + 0.5, z: Z.z + 1.4};
  kasten(Z.x - Z.b / 2, Z.x - Z.b / 2 + 1.4, Z.z + 1.0, Z.z + 1.8);
  const tisch = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.6), holz); tisch.position.set(Z.b / 2 - 0.7, 0.85, -1.2); zimmer.add(tisch);
  for (const [dx, dz] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) { const bein = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.05), dunkel); bein.position.set(Z.b / 2 - 0.7 + dx, 0.42, -1.2 + dz); zimmer.add(bein); }
  const porzellan = new THREE.MeshPhongMaterial({color: 0xf4f2ec, shininess: 60});
  const schuessel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.14, 20, 1, true), porzellan); schuessel.position.set(Z.b / 2 - 0.8, 0.95, -1.2); schuessel.material.side = THREE.DoubleSide; zimmer.add(schuessel);
  const wasser = new THREE.Mesh(new THREE.CircleGeometry(0.25, 20), new THREE.MeshPhongMaterial({color: 0x8aa8b8, shininess: 100})); wasser.rotation.x = -Math.PI / 2; wasser.position.set(Z.b / 2 - 0.8, 0.98, -1.2); zimmer.add(wasser);
  const krug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.32, 14), porzellan); krug.position.set(Z.b / 2 - 0.35, 1.04, -1.05); zimmer.add(krug);
  ZIMMER.schuessel = {x: Z.x + Z.b / 2 - 0.8, y: Z.y + 1.0, z: Z.z - 1.2};
  kasten(Z.x + Z.b / 2 - 1.4, Z.x + Z.b / 2, Z.z - 1.6, Z.z - 0.8);

  // Schreibtisch mit Lupe und Etiketten, Stuhl, Bücherbord
  const schreib = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.8), holz); schreib.position.set(1.6, 0.78, -0.4); zimmer.add(schreib);
  for (const [dx, dz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) { const bein = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.05), dunkel); bein.position.set(1.6 + dx, 0.39, -0.4 + dz); zimmer.add(bein); }
  const lupe = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 20), new THREE.MeshLambertMaterial({color: 0x8a7040})); lupe.rotation.x = -Math.PI / 2; lupe.position.set(1.4, 0.82, -0.3); zimmer.add(lupe);
  for (let i = 0; i < 5; i++) { const zettel = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.05), new THREE.MeshBasicMaterial({color: 0xfaf6ea})); zettel.rotation.x = -Math.PI / 2; zettel.rotation.z = i * 0.3; zettel.position.set(1.8 + i * 0.09, 0.815, -0.5); zimmer.add(zettel); }
  kasten(Z.x + 0.75, Z.x + 2.45, Z.z - 0.85, Z.z + 0.05);
  const bord = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.04, 0.25), holz); bord.position.set(2.2, 2.2, -Z.t / 2 + 0.14); zimmer.add(bord);
  for (let i = 0; i < 16; i++) { const buch = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26 + (i % 3) * 0.03, 0.2), new THREE.MeshLambertMaterial({color: [0x6a2a22, 0x2a3a5a, 0x3a4a2a, 0x5a4a2a][i % 4]})); buch.position.set(1.3 + i * 0.11, 2.35, -Z.t / 2 + 0.14); zimmer.add(buch); }

  // Drinnen: Zimmerwände als Grenze
  ZIMMER.erlaubt = (x, z) => Math.abs(x - Z.x) < Z.b / 2 - 0.35 && Math.abs(z - Z.z) < Z.t / 2 - 0.35;
  ZIMMER.tuer = {x: Z.x + 2.6, y: Z.y + 1.3, z: Z.z + Z.t / 2 - 0.1};
}

// Vitrineninhalt als Stufenbilder auf den Glasböden
let vitrinenBilder = [];
function aktualisiereVitrine3D() {
  for (const m of vitrinenBilder) scene.remove(m);
  vitrinenBilder = [];
  Object.values(STAND.vitrine).sort((a, b) => a.bruch.localeCompare(b.bruch) || a.m.localeCompare(b.m)).slice(0, VITRINE_FACH.length).forEach((s, i) => {
    const f = VITRINE_FACH[i], m = stufe3D(s); m.scale.setScalar(1.25); m.rotation.y = 0.3 + (i % 3) * 0.4; m.position.set(f.x, f.y + 0.01, f.z); scene.add(m); vitrinenBilder.push(m);
  });
}

/// Hinein und hinaus: draußen merkt sich das Spiel die Stelle vor der Haustür
const haustuer = GEBAEUDE.find(g => g.name === "Zuhause").tuer;
function tritEin() {
  DRINNEN.an = true; DRINNEN.raum = "zuhause"; DRINNEN.y = ZIMMER.y; DRINNEN.erlaubt = ZIMMER.erlaubt; zschau.x = ZIMMER.tuer.x; zschau.z = ZIMMER.tuer.z - 1.2; zschau.y = ZIMMER.y; zschau.gier = 0; zschau.nick = 0;
  aktualisiereVitrine3D(); meldung(HEUTE ? "Zu Hause. Hinten die beleuchtete Vitrine, links am Fenster der Sortierkasten, am Schreibtisch der Laptop." : "Zu Hause. Links die Sammelkiste am Fenster, hinten die Vitrine, rechts der Waschtisch.", 4);
}
function gehHinaus() {
  DRINNEN.an = false; DRINNEN.raum = null; zschau.x = haustuer.x + haustuer.nx * 2.2; zschau.z = haustuer.z + haustuer.nz * 2.2; zschau.y = bodenHoehe(zschau.x, zschau.z); zschau.gier = Math.atan2(-haustuer.nx, -haustuer.nz);
}
INTERAKTIONEN.push(
  {x: haustuer.x, y: haustuer.y, z: haustuer.z, r: 3.4, winkel: 0.9, text: "Eintreten", wann: () => !DRINNEN.an, aktion: tritEin},
  {...ZIMMER.tuer, r: 2.6, winkel: 0.6, text: "Hinausgehen", wann: () => DRINNEN.raum === "zuhause", aktion: gehHinaus},
  {...ZIMMER.vitrine, r: 3.8, winkel: 0.5, text: "Vitrine öffnen – Stufen hineinstellen oder herausnehmen", wann: () => DRINNEN.raum === "zuhause", aktion: () => zeigeRucksackPanel("Vitrine")},
  {...ZIMMER.kiste, r: 3, winkel: 0.5, text: "Sammelkiste öffnen", wann: () => DRINNEN.raum === "zuhause", aktion: () => zeigeRucksackPanel("Sammelkiste")},
  {...ZIMMER.schuessel, r: 3, winkel: 0.5, text: "Waschschüssel – verdreckte Stufen waschen", wann: () => DRINNEN.raum === "zuhause", aktion: () => {
    const dreckig = STAND.rucksack.filter(s => s.schmutzig);
    if (!dreckig.length) { meldung("Im Rucksack ist nichts Verdrecktes.", 3); return; }
    dreckig.forEach(s => { s.schmutzig = false; ZEIT.minuten += 10; if (MINERALE[s.m].fossil && s.q > 1 && Math.random() < 0.25) s.q--; });
    speichere(); zeigeHudRucksack(); meldung(`${dreckig.length} ${dreckig.length === 1 ? "Stufe" : "Stufen"} in der Waschschüssel gewaschen – jetzt sieht man die Kristalle.`, 4);
  }}
);

// ===================== Arbeiterhütten mit Strohdach =====================
const BUDEN = [];
{
  const bretter = new THREE.MeshLambertMaterial({color: 0x7a5a3a}), stroh = new THREE.MeshLambertMaterial({color: 0xc8a858, flatShading: true}), dunkel = new THREE.MeshLambertMaterial({color: 0x3a2818});
  for (const q of BRUCH_ORTE) {
    if (!q.b.aktiv || HEUTE) continue;

    // Am Rand der Sohle, nicht weit von der Ausfahrt
    // Bei zusammengewachsenen Gruben (Dölzschen, Hurban/Lorenz) ist die Grube verbreitert: die Hütte muss dort stehen,
    // wo der eigene Bruch gilt, und nicht drüben beim Nachbarn
    const S = q.breite / 2 - WAND - wandVor(q, 48) - 3.5, a = -q.tiefe / 2 + 9;
    let x = null, z = null;
    for (const s of [-S, S, -S * 0.66, S * 0.66, -S * 0.33, S * 0.33, 0]) {
      const px = q.x + a * q.ux - s * q.uz, pz = q.z + a * q.uz + s * q.ux;
      if (bruchInnen(q, px, pz) < 3 || imBruch(px, pz) !== q || BUDEN.some(b => Math.hypot(b.x - px, b.z - pz) < 12)) continue;
      x = px; z = pz; break;
    }
    if (x === null) continue;
    const dreh = Math.atan2(q.ux, q.uz), y = q.sohle, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = dreh + Math.PI / 2; scene.add(g);
    const wand = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.6), bretter); wand.position.y = 1.1; g.add(wand);
    const tuer = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.06), dunkel); tuer.position.set(0.6, 0.9, 1.32); g.add(tuer);

    // Strohdach: dickes Satteldach mit Überstand, zottelige Kante
    const form = new THREE.Shape([new THREE.Vector2(-1.75, 0), new THREE.Vector2(1.75, 0), new THREE.Vector2(0, 1.5)]);
    const dach = new THREE.ExtrudeGeometry(form, {depth: 3.9, bevelEnabled: false}); dach.translate(0, 0, -1.95); dach.rotateY(Math.PI / 2);
    const dm = new THREE.Mesh(dach, stroh); dm.position.y = 2.15; dm.scale.set(1, 1, 1.05); g.add(dm);
    kasten(x - 2.2, x + 2.2, z - 2.2, z + 2.2);
    const bude = {q, x, z, y: y + 3.3, dreh, schilder: []}; BUDEN.push(bude);
    INTERAKTIONEN.push({x, y: y + 1.6, z, r: 4.2, winkel: 0.6, text: "Arbeiterhütte – Stufen aufs Strohdach legen lassen oder abholen", aktion: () => zeigeRucksackPanel("Auf dem Strohdach")});
  }
}
/// Steht Zschau an einer Hütte? (nur Zschau – Bindrich kommt später)
function beiDerBude() { return DRINNEN.an ? null : BUDEN.find(b => Math.hypot(b.x - zschau.x, b.z - zschau.z) < 5.5) || null; }
function aufsDach(s) {
  const b = beiDerBude(); if (!b) return;
  STAND.rucksack = STAND.rucksack.filter(x => x !== s);
  (STAND.dach[b.q.b.id] = STAND.dach[b.q.b.id] || []).push(s);
  if (typeof STAND.dachGeprueft[b.q.b.id] !== "number") STAND.dachGeprueft[b.q.b.id] = tagNummer();
  nachAenderung(`Die Arbeiter legen dir ${stufenTitel(s)} oben aufs Strohdach der Arbeiterhütte – dort sucht kein Sammler. Nur sonntags kommen manchmal Ausflügler vorbei …`);
}
function vomDach(s) {
  const b = beiDerBude(); if (!b || !passtInRucksack(s)) return;
  STAND.dach[b.q.b.id] = (STAND.dach[b.q.b.id] || []).filter(x => x !== s); STAND.rucksack.push(s);
  nachAenderung(`${stufenTitel(s)} vom Strohdach geholt und eingesteckt.`);
}
/// Stufen auf den Dächern sichtbar machen
function aktualisiereDaecher3D() {
  for (const b of BUDEN) {
    for (const m of b.schilder) scene.remove(m);
    b.schilder = (STAND.dach[b.q.b.id] || []).slice(0, 6).map((s, i) => {
      // Längs des Firsts aufgereiht (der First läuft in Richtung der lokalen x-Achse der Hütte)
      const m = stufe3D(s), o = (i - 2.5) * 0.55, rot = b.dreh + Math.PI / 2; m.scale.setScalar(1.6); m.position.set(b.x + Math.cos(rot) * o, b.y + 0.32, b.z - Math.sin(rot) * o); m.rotation.y = rot + i; scene.add(m); return m;
    });
  }
}

// ===================== Im Bruch ablegen =====================
const imBruchJetzt = () => !DRINNEN.an && !!bruchBereich(zschau.x, zschau.z);
let abgelegtBilder = [];
function legeAb(s) {
  const q = bruchBereich(zschau.x, zschau.z); if (!q) return;

  // Vor die Füße, ein Stück in Blickrichtung
  const x = zschau.x - Math.sin(zschau.gier) * 1.2, z = zschau.z - Math.cos(zschau.gier) * 1.2;
  STAND.rucksack = STAND.rucksack.filter(v => v !== s);
  STAND.abgelegt.push({s, x, z, y: bodenHoehe(x, z), bruch: q.b.id, aktiv: q.b.aktiv, tag: tagNummer(), geprueft: tagNummer()});
  nachAenderung(`${stufenTitel(s)} abgelegt – es liegt jetzt hier als Lesefund. Hol es bald ab, bevor ein anderer Sammler schneller ist.`);
}
function aktualisiereAbgelegt3D() {
  // Am Boden: das 3D-Modell, dazu ein Glitzern, damit man es zwischen den Steinen findet
  for (const m of abgelegtBilder) { scene.remove(m); const i = GLITZER.indexOf(m); if (i >= 0) GLITZER.splice(i, 1); }
  abgelegtBilder = [];
  for (const a of STAND.abgelegt) {
    const m = stufe3D(a.s); m.scale.setScalar(1.7); m.position.set(a.x, a.y, a.z); m.rotation.y = (a.s.id * 1.7) % 6.3; scene.add(m); abgelegtBilder.push(m);
    const g = new THREE.Sprite(GLITZER_MAT.clone()); g.scale.setScalar(0.35); g.position.set(a.x, a.y + 0.3, a.z); g.userData = {phase: a.s.id}; scene.add(g); GLITZER.push(g); abgelegtBilder.push(g);
  }

  // Jede abgelegte Stufe kann wieder aufgehoben werden
  for (let i = INTERAKTIONEN.length - 1; i >= 0; i--) if (INTERAKTIONEN[i].ablage) INTERAKTIONEN.splice(i, 1);
  for (const a of STAND.abgelegt) INTERAKTIONEN.push({ablage: a, x: a.x, y: a.y + 0.2, z: a.z, r: 3.4, winkel: 0.5, text: "Aufheben und ansehen", wann: () => !DRINNEN.an && !BLICK.an, aktion: () => betrachte(a.s, {neu: true, ablage: a, zusatz: a.hinweis})});
}
function aktualisiereAnzeigen3D() { aktualisiereVitrine3D(); aktualisiereDaecher3D(); aktualisiereAbgelegt3D(); }
aktualisiereAnzeigen3D();

// ===================== Andere Sammler und Ausflügler (einmal je Spieltag geprüft) =====================
let letzterTag = tagNummer();
function pruefeTag() {
  const tag = tagNummer();
  if (tag === letzterTag) return;
  letzterTag = tag;
  const meldungen = [];

  // Lesefunde im Bruch: je Tag nimmt ein anderer Sammler sie mit (in Betrieb öfter)
  const weg = STAND.abgelegt.filter(a => { const tage = tag - a.geprueft; a.geprueft = tag; return tage > 0 && Math.random() < 1 - Math.pow(1 - (a.aktiv ? 0.2 : 0.1), tage); });
  if (weg.length) { STAND.abgelegt = STAND.abgelegt.filter(a => !weg.includes(a)); meldungen.push(`${weg.length === 1 ? "Eine abgelegte Stufe ist" : weg.length + " abgelegte Stufen sind"} weg – ein anderer Sammler war schneller.`); }

  // Strohdächer: nur sonntags findet ein Ausflügler etwas
  for (const id of Object.keys(STAND.dach)) {
    const liste = STAND.dach[id]; if (!liste.length) continue;
    const seit = typeof STAND.dachGeprueft[id] === "number" ? STAND.dachGeprueft[id] : tag; STAND.dachGeprueft[id] = tag;
    let sonntage = 0; for (let d = seit + 1; d <= tag; d++) if (datumVonTag(d).getDay() === 0) sonntage++;
    if (!sonntage) continue;
    const vorher = liste.length; STAND.dach[id] = liste.filter(() => Math.random() > 1 - Math.pow(0.85, sonntage));
    if (STAND.dach[id].length < vorher) meldungen.push(`Auf dem Strohdach ${imBruchText(id, "in")} fehlt etwas. Am Sonntag war wohl ein Lehrer mit seinen Schülern im Grund … „Wenn sie nur in die rechten Hände gekommen sind!“`);
  }
  if (meldungen.length) { speichere(); aktualisiereAnzeigen3D(); meldung(meldungen.join(" "), 7); }
}

// Fenster hell bei Tag, Zimmerlicht wärmer am Abend
RAUM_ORT.zuhause = HEUTE ? {name: "Zuhause", zusatz: "Julianes Wohnung nahe Dölzschen · Vitrine, Regal und Laptop"} : {name: "Zuhause", zusatz: "Zschaus Wohnung in Plauen · Vitrine, Sammelkiste und Waschschüssel"};
function hausSchritt() {
  pruefeTag();
  if (DRINNEN.raum !== "zuhause") return;
  const h = uhrStunden(), tag = h > 5.5 && h < 20.5;
  ZIMMER.fenster.material.color.set(tag ? 0xcfe0f0 : 0x1a2030); ZIMMER.licht.intensity = tag ? 1.6 : 3;
}
