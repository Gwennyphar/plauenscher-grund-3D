
// ===================== Leben im Bruch: Arbeiter, Bruchmeister, Erlaubnis, Sprengung, Kraft =====================
// Schicht Montag bis Sonnabend 7–16 Uhr, Mittag 12–12:30. Arbeiter klopfen am Wandfuß, tragen Steine zum Werksteinstapel,
// im Ratssteinbruch fahren zwei an den Seilen die Wand ab. Der Bruchmeister steht an der Hütte: Während der Schicht
// braucht Zschau seinen Erlaubnisschein (20 Pfennige, gilt den Tag), sonst wird er hinausgeschickt. Arbeiter verkaufen
// Funde (E) und legen Bekannten Stufen aufs Strohdach. Geschossen wird um 11:40 und 15:40: Horn, Warnruf, alle in Deckung –
// wer zu nah steht, sieht rot, verliert Kraft und Stufen im Rucksack leiden; ganz nah wird man ohnmächtig und wacht zu Hause auf.

const SCHICHT = {von: 7, bis: 16, mittagVon: 12, mittagBis: 12.5, schuesse: [11 + 40 / 60, 15 + 40 / 60]};
STAND.kraft = STAND.kraft ?? 100; STAND.bemmen = STAND.bemmen ?? 3; STAND.erlaubnis = STAND.erlaubnis || {}; STAND.bekannt = STAND.bekannt || {}; STAND.bemmenTag = STAND.bemmenTag ?? -1;
function istSchicht() { const d = jetzt(), h = d.getHours() + d.getMinutes() / 60; return d.getDay() !== 0 && h >= SCHICHT.von && h < SCHICHT.bis; }
function istMittag() { const h = uhrStunden(); return h >= SCHICHT.mittagVon && h < SCHICHT.mittagBis; }
// Der Schein gilt beim Betreiber, also in allen seinen Brüchen (siehe BETREIBER in teil4h_konkurrenz.js)
function hatErlaubnis(q) { return STAND.erlaubnis[betreiberVon(q).id] === tagNummer(); }
/// Braucht Zschau gerade einen Schein? (Bruch in Betrieb, Schicht, kein Schein)
function brauchtSchein(q) { return !HEUTE && !!q && q.b.aktiv && istSchicht() && !hatErlaubnis(q); }

// ----- Figuren in der Bauart des Omaha-Spiels: Kapselglieder mit Gelenken (Hüfte, Knie, Schulter, Ellbogen) -----
// Steinbrecher um 1890: Schirmmütze, Weste über dem Hemd, Ärmel hochgekrempelt, Schnurrbart, Fäustel in der Hand.
// Bruchmeister: dunkler Rock, Melone, Uhrkette.
const FIGUR_MATS = new Map();
const figurMat = (c) => { if (!FIGUR_MATS.has(c)) FIGUR_MATS.set(c, new THREE.MeshLambertMaterial({color: c})); return FIGUR_MATS.get(c); };
function figur({hemd = 0xd8d0c0, weste = 0x4a4038, hose = 0x3a3a40, muetze = 0x2a2a2e, haut = 0xd2a080, bart = 0x4a3a2a, meister = false, modern = false} = {}) {
  const g = new THREE.Group(), koerper = new THREE.Group(); g.add(koerper);
  const kapsel = (r, l, farbe) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 3, 8), figurMat(farbe));
  const bein = (sx) => {
    const huefte = new THREE.Group(); huefte.position.set(sx * 0.1, 0.92, 0); koerper.add(huefte);
    const ober = kapsel(0.08, 0.34, hose); ober.position.y = -0.22; huefte.add(ober);
    const knie = new THREE.Group(); knie.position.y = -0.45; huefte.add(knie);
    const unter = kapsel(0.07, 0.32, hose); unter.position.y = -0.2; knie.add(unter);
    const stiefel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.27), figurMat(0x2a2018)); stiefel.position.set(0, -0.41, 0.05); knie.add(stiefel);
    return {huefte, knie};
  };
  const arm = (sx) => {
    const schulter = new THREE.Group(); schulter.position.set(sx * 0.24, 1.45, 0); koerper.add(schulter);
    const ober = kapsel(0.058, 0.25, meister ? weste : hemd); ober.position.y = -0.16; schulter.add(ober);
    const ellbogen = new THREE.Group(); ellbogen.position.y = -0.32; schulter.add(ellbogen);
    const unter = kapsel(0.05, 0.22, meister ? weste : haut); unter.position.y = -0.14; ellbogen.add(unter);     // hochgekrempelt: Unterarm nackt
    if (!meister) { const krempe = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.06, 10), figurMat(hemd)); krempe.position.y = -0.02; ellbogen.add(krempe); }
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), figurMat(haut)); hand.position.y = -0.3; ellbogen.add(hand);
    return {schulter, ellbogen};
  };
  const beine = [bein(-1), bein(1)], arme = [arm(-1), arm(1)];
  const rumpf = kapsel(0.17, 0.38, meister ? weste : hemd); rumpf.scale.set(1.2, 1, 0.78); rumpf.position.y = 1.22; koerper.add(rumpf);
  if (meister) {
    // Rockschöße und Uhrkette
    const schoss = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.32, 12, 1, true), figurMat(weste)); schoss.position.y = 0.86; schoss.material.side = THREE.DoubleSide; koerper.add(schoss);
    const kette = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 4, 10, Math.PI), figurMat(0xc8a040)); kette.position.set(0.05, 1.08, 0.15); kette.rotation.z = Math.PI; koerper.add(kette);
  } else {
    const w = kapsel(0.175, 0.3, weste); w.scale.set(1.24, 0.9, 0.82); w.position.y = 1.24; koerper.add(w);
    const knoepfe = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.26, 0.01), figurMat(0x8a7a5a)); knoepfe.position.set(0, 1.22, 0.15); koerper.add(knoepfe);
  }
  const gurt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12), figurMat(0x3a2a1c)); gurt.scale.z = 0.8; gurt.position.y = 0.98; koerper.add(gurt);
  const kopf = new THREE.Group(); kopf.position.y = 1.67; koerper.add(kopf);
  const schaedel = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), figurMat(haut)); schaedel.scale.set(0.95, 1.1, 1); kopf.add(schaedel);
  if (bart !== null) { const schnauz = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.03), figurMat(bart)); schnauz.position.set(0, -0.035, 0.1); kopf.add(schnauz); }
  if (meister) {
    const melone = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), figurMat(muetze)); melone.scale.y = 1.05; melone.position.y = 0.06; kopf.add(melone);
    const krempe = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 16), figurMat(muetze)); krempe.position.y = 0.06; kopf.add(krempe);
  } else {
    const muetzeK = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.115, 0.08, 14), figurMat(muetze)); muetzeK.position.y = 0.09; kopf.add(muetzeK);
    const schirm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 12, 1, false, -Math.PI / 2, Math.PI), figurMat(muetze)); schirm.position.set(0, 0.06, 0.1); kopf.add(schirm);
  }
  // Fäustel in der rechten Hand (nur Steinbrecher)
  let hammer = null;
  if (!meister && !modern) {
    hammer = new THREE.Group(); hammer.position.y = -0.3; arme[1].ellbogen.add(hammer);
    const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.42, 6), figurMat(0x7a5634)); stiel.rotation.x = Math.PI / 2; stiel.position.z = 0.16; hammer.add(stiel);
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.14), figurMat(0x444448)); k.position.z = 0.36; k.rotation.x = Math.PI / 2; hammer.add(k);
  }
  return {g, koerper, kopf, beine, arme, hammer, boden: 0};
}
/// Haltung je Tätigkeit (wie bewegeSoldat im Omaha-Spiel: Gelenke drehen, Körper neigt sich)
function pose(f, art, t) {
  const [lb, rb] = f.beine, [la, ra] = f.arme, s = Math.sin(t * 6.5);
  for (const b of f.beine) { b.huefte.rotation.set(0, 0, 0); b.knie.rotation.set(0, 0, 0); }
  for (const a of f.arme) { a.schulter.rotation.set(0, 0, 0); a.ellbogen.rotation.set(0, 0, 0); }
  f.koerper.rotation.set(0, 0, 0); f.koerper.position.set(0, 0, 0); f.kopf.rotation.set(0, 0, 0); f.g.position.y = f.boden;
  if (art === "gehen" || art === "tragen") {
    lb.huefte.rotation.x = -s * 0.5; rb.huefte.rotation.x = s * 0.5; lb.knie.rotation.x = Math.max(0, s) * 0.8; rb.knie.rotation.x = Math.max(0, -s) * 0.8;
    if (art === "tragen") { for (const a of f.arme) { a.schulter.rotation.x = -0.9; a.ellbogen.rotation.x = -1.1; } f.koerper.rotation.x = -0.08; }
    else { la.schulter.rotation.x = s * 0.4; ra.schulter.rotation.x = -s * 0.4; la.ellbogen.rotation.x = -0.25; ra.ellbogen.rotation.x = -0.25; }
  } else if (art === "klopfen") {
    // Ausholen und zuschlagen, leicht gebückt über dem Stein
    const schlag = Math.max(0, Math.sin(t * 4.5));
    f.koerper.rotation.x = 0.25; lb.huefte.rotation.x = -0.35; rb.huefte.rotation.x = 0.1; lb.knie.rotation.x = 0.4; rb.knie.rotation.x = 0.15;
    ra.schulter.rotation.x = -0.6 - schlag * 1.9; ra.ellbogen.rotation.x = -0.4 - schlag * 0.5;
    la.schulter.rotation.x = -0.7; la.ellbogen.rotation.x = -0.9;
  } else if (art === "sitzen") {
    f.g.position.y = f.boden - 0.42; for (const b of f.beine) { b.huefte.rotation.x = -1.5; b.knie.rotation.x = 1.45; }
    for (const a of f.arme) { a.schulter.rotation.x = -0.45; a.ellbogen.rotation.x = -1.0; }
    f.kopf.rotation.x = 0.15;
  } else if (art === "seil") {
    // Füße gegen die Wand, die linke Hand am Seil, rechts der Fäustel
    lb.huefte.rotation.x = -0.9; rb.huefte.rotation.x = -0.6; lb.knie.rotation.x = 0.9; rb.knie.rotation.x = 0.5; f.koerper.rotation.x = -0.25;
    la.schulter.rotation.x = -2.9; la.ellbogen.rotation.x = -0.3;
    const schlag = Math.max(0, Math.sin(t * 3.5)); ra.schulter.rotation.x = -1.0 - schlag * 1.4; ra.ellbogen.rotation.x = -0.5;
  } else if (art === "rufen") {
    la.schulter.rotation.x = -2.6; la.schulter.rotation.z = 0.3; la.ellbogen.rotation.x = -0.4; f.kopf.rotation.x = -0.1;
  } else {
    la.schulter.rotation.z = 0.06; ra.schulter.rotation.z = -0.06; la.ellbogen.rotation.x = -0.15; ra.ellbogen.rotation.x = -0.15;
  }
}
// ----- Belegschaft je Bruch (erst gebaut, wenn Zschau in die Nähe kommt) -----
const BELEGSCHAFTEN = new Map();
const lokal = (q, a, s) => ({x: q.x + a * q.ux - s * q.uz, z: q.z + a * q.uz + s * q.ux});
function belegschaft(q) {
  if (BELEGSCHAFTEN.has(q)) return BELEGSCHAFTEN.get(q);
  const r = zufallAus(saatAus("leute" + q.b.id)), A = q.tiefe / 2 - WAND, S = q.breite / 2 - WAND, bude = BUDEN.find(b => b.q === q);
  const ausfahrt = lokal(q, -q.tiefe / 2 + 2, 0), deckung = bude ? {x: bude.x + 2.6 * q.ux, z: bude.z + 2.6 * q.uz} : lokal(q, -q.tiefe / 2 + 4, S * 0.6);
  const leute = [], gruppe = new THREE.Group(); scene.add(gruppe);
  const zahl = q.b.id === "R" ? 7 : q.b.id === "F" ? 5 : 3, jacken = [0x4a4038, 0x5a4a36, 0x3e4248, 0x5c4a3c, 0x46403a], hosen = [0x3a3a40, 0x4a4036, 0x2e3038], hemden = [0xd8d0c0, 0xc8c0b0, 0xb8c0c8, 0xd0c4a8];
  for (let i = 0; i < zahl; i++) {
    const f = figur({hemd: hemden[i % 4], weste: jacken[i % 5], hose: hosen[i % 3], muetze: [0x2a2a2e, 0x3a3428, 0x2e3240][i % 3], haut: [0xd2a080, 0xc89070, 0xdcae8c][i % 3], bart: [0x4a3a2a, 0x6a5a40, 0x2a2018, 0x8a8478][i % 4]}); gruppe.add(f.g);
    const amSeil = q.seile && i < Math.min(2, q.seile.length);
    // Arbeitsplatz am Wandfuß (Rückwand oder Seiten), dazu der Werksteinstapel nahe der Ausfahrt als Ziel fürs Tragen
    const s = (r() * 2 - 1) * (S - 4), platz = lokal(q, A - wandVor(q, 40) - 1.6, s);
    leute.push({f, rolle: amSeil ? "seil" : i % 3 === 2 ? "traeger" : "klopfer", seil: amSeil ? q.seile[i] : null, platz, stapel: lokal(q, -q.tiefe / 2 + 12, (r() - 0.5) * S), x: ausfahrt.x, z: ausfahrt.z, phase: r() * 10, seilT: 0.3 + r() * 0.4, angebot: null, angebotTag: -1});
  }
  const m = figur({weste: 0x24262e, hose: 0x26262c, muetze: 0x18181c, bart: 0x6a6460, meister: true}); gruppe.add(m.g);
  const meisterPlatz = bude ? {x: bude.x + 2.4 * q.ux - 1.5 * q.uz, z: bude.z + 2.4 * q.uz + 1.5 * q.ux} : lokal(q, -q.tiefe / 2 + 6, 3);
  const b = {q, leute, gruppe, ausfahrt, deckung, meister: {f: m, x: meisterPlatz.x, z: meisterPlatz.z, platz: meisterPlatz, gewarnt: 0, rauswurf: 0}, sprengung: null, letzterSchuss: -1};
  BELEGSCHAFTEN.set(q, b);
  for (const p of leute) INTERAKTIONEN.push({person: p, get x() { return p.x; }, get y() { return p.f.boden + 1.4; }, get z() { return p.z; }, r: 3, winkel: 0.45, text: "Mit dem Steinbrecher reden", wann: () => p.f.g.visible && !BLICK.an && p.rolle !== "seil", aktion: () => redeMitArbeiter(b, p)});
  INTERAKTIONEN.push({get x() { return b.meister.x; }, get y() { return m.boden + 1.4; }, get z() { return b.meister.z; }, r: 3.2, winkel: 0.45, get text() { const bt = betreiberVon(q); return hatErlaubnis(q) ? "Mit dem Bruchmeister reden" : `Erlaubnisschein ${bt.wer} kaufen (${Math.round(bt.preis * 100)} Pf.)`; }, wann: () => m.g.visible && !BLICK.an, aktion: () => redeMitMeister(b)});
  return b;
}
const bodenAn = (q, x, z) => { const h = hoehe(x, z); return Math.min(h, q.sohle + 0.2) > q.sohle - 1 ? Math.min(h, q.sohle + 0.2) : h; };

/// Zum Ziel gehen; true, wenn angekommen
function geheZu(p, ziel, dt, tempo = 1.3) {
  const dx = ziel.x - p.x, dz = ziel.z - p.z, d = Math.hypot(dx, dz);
  if (d < 0.35) return true;
  const s = Math.min(d, tempo * dt); p.x += dx / d * s; p.z += dz / d * s; p.f.g.rotation.y = Math.atan2(dx, dz);
  return false;
}

// ----- Reden: Bruchmeister und Steinbrecher -----
function redeMitMeister(b) {
  const q = b.q;
  if (!q.b.aktiv) return;
  if (hatErlaubnis(q)) { meldung(istSchicht() ? `Bruchmeister: „Ihr Schein gilt heute, ${anrede()}. ${b.sprengung ? "Jetzt aber in Deckung!" : "Zweimal am Tag wird geschossen, gegen Mittag und vor Feierabend – beim Horn bitte zur Hütte."}“` : "Bruchmeister: „Feierabend. Der Bruch ist frei – passen Sie an der Wand auf.“", 5); return; }
  if (!istSchicht()) { meldung("Bruchmeister: „Nach Feierabend brauchen Sie keinen Schein. Nur nicht unter die Wand stellen!“", 4); return; }
  // Der Schein des Betreibers gilt in allen seinen Brüchen; manchmal steht der Besitzer selbst an der Bude
  const bt = betreiberVon(q), preis = bt.preis, pf = Math.round(preis * 100), selbst = bt.selbst && zufallAus(saatAus(bt.id + tagNummer()))() < 0.3;
  if (STAND.geld < preis) { meldung(`Bruchmeister: „${pf} Pfennige, ${anrede()} – ohne Schein kann ich Sie nicht hineinlassen.“`, 4); return; }
  STAND.geld = Math.round((STAND.geld - preis) * 100) / 100; STAND.erlaubnis[bt.id] = tagNummer(); STAND.bekannt[q.b.id] = true; b.meister.gewarnt = 0; b.meister.rauswurf = 0;
  speichere(); zeigeHudRucksack();
  const alle = scheinBrueche(bt), wo = alle.length > 1 ? ` Er gilt heute in allen Brüchen ${bt.wer}: ${alle.join(", ")}.` : "";
  meldung(`${selbst ? bt.selbst + " " : ""}Bruchmeister: „Bitte schön, der Schein ${bt.wer} für heute, ${pf} Pfennige.${wo} Gegen Mittag und vor Feierabend wird geschossen – beim Horn sofort zur Hütte!“`, 7);
}
function redeMitArbeiter(b, p) {
  const q = b.q, tag = tagNummer();
  if (p.angebotTag !== tag) {
    p.angebotTag = tag;
    const r = zufallAus(saatAus(q.b.id + ":" + tag + ":" + b.leute.indexOf(p))), minerale = alleMinerale(q.b).filter(m => !MINERALE[m].fossil);
    p.angebot = minerale.length && r() < 0.45 ? Object.assign({id: STAND.naechsteId++, m: minerale[Math.floor(r() * minerale.length)], q: zufallsQualitaet(r, 0.1), bruch: q.b.id, art: "kluft", schmutzig: r() < 0.6, herkunft: "Steinbrecher", datum: datumKurz()}, {}) : null;
    if (p.angebot) Object.assign(p.angebot, fundZusatz(p.angebot.m, q.b));
  }
  if (!p.angebot) { meldung([`Steinbrecher: „Heute nichts, ${anrede()}. Morgen vielleicht.“`, "Steinbrecher: „Was Schönes hatte ich gestern – hat der Droop schon.“", "Steinbrecher: „Nur Schotter heute.“"][Math.floor(Math.random() * 3)], 3); return; }
  const s = p.angebot, preis = Math.max(0.3, Math.round(ankaufPreis(s) * 0.8 * 10) / 10);
  betrachte(s, {neu: true, preis, zusatz: `Der Steinbrecher hält dir die Stufe hin: „${preis.toFixed(2).replace(".", ",")} Mark, ${anrede()} – ist aus der Kluft von vorgestern.“`, zurueck: null});
  BLICK.nachKauf = () => { p.angebot = null; STAND.bekannt[q.b.id] = true; };
}

// ----- Sprengung -----
let rot = 0, schuetteln = 0, ohnmacht = 0;
function horn() {
  try {
    klang = klang || new AudioContext();
    const o = klang.createOscillator(), l = klang.createGain(); o.type = "sawtooth"; o.frequency.value = 196; l.gain.setValueAtTime(0, klang.currentTime); l.gain.linearRampToValueAtTime(0.18, klang.currentTime + 0.1); l.gain.linearRampToValueAtTime(0, klang.currentTime + 1.6);
    o.connect(l).connect(klang.destination); o.start(); o.stop(klang.currentTime + 1.7);
  } catch (e) { /* ohne Ton */ }
}
function knall(nah) {
  try {
    klang = klang || new AudioContext();
    const n = klang.createBuffer(1, klang.sampleRate * 2.2, klang.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (klang.sampleRate * 0.45));
    const q = klang.createBufferSource(), f = klang.createBiquadFilter(), l = klang.createGain();
    q.buffer = n; f.type = "lowpass"; f.frequency.value = 500; l.gain.value = Math.min(1.4, 0.3 + nah); q.connect(f).connect(l).connect(klang.destination); q.start();
  } catch (e) { /* ohne Ton */ }
}
const STAUB = [];
const STAUB_MAT = new THREE.SpriteMaterial({map: leinwand(64, 64, (g) => { const v = g.createRadialGradient(32, 32, 0, 32, 32, 30); v.addColorStop(0, "rgba(170,150,140,0.9)"); v.addColorStop(1, "rgba(170,150,140,0)"); g.fillStyle = v; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false});
function starteSprengung(b) {
  const q = b.q, A = q.tiefe / 2 - WAND, S = q.breite / 2 - WAND, s = (Math.random() * 2 - 1) * (S - 8);
  const punkt = lokal(q, A - wandVor(q, 40) * 0.5, s);
  b.sprengung = {punkt, zeit: 0, knall: false};
  horn(); meldung("Bruchmeister: „Achtung! Es wird geschossen! Alle in Deckung!“ – Das Horn ruft zur Hütte.", 6);
}
function zuendung(b) {
  const sp = b.sprengung, q = b.q, d = Math.hypot(zschau.x - sp.punkt.x, zschau.z - sp.punkt.z), inDeckung = b.deckung && Math.hypot(zschau.x - b.deckung.x, zschau.z - b.deckung.z) < 4;
  knall(Math.max(0, 1 - d / 120)); schuetteln = Math.max(schuetteln, Math.max(0, 1 - d / 90) * 0.6);
  for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(STAUB_MAT.clone()); s.position.set(sp.punkt.x + (Math.random() - 0.5) * 4, q.sohle + 1 + Math.random() * 6, sp.punkt.z + (Math.random() - 0.5) * 4); s.scale.setScalar(2); s.userData = {v: new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 4, (Math.random() - 0.5) * 6), alter: 0}; scene.add(s); STAUB.push(s); }
  frischesHaufwerk(q, sp.punkt);

  // Im Ratssteinbruch kann der Schuss einen Hohlraum anschießen (Kristallkeller, teil4i_dresden.js)
  kellerAngeschossen(q);

  // Wer zu nah steht: roter Rand, Kraft weg, Stufen leiden; ganz nah ohnmächtig
  if (!inDeckung && bruchBereich(zschau.x, zschau.z) === q) {
    if (d < 12) { ohnmacht = 0.01; }
    else if (d < 32) {
      const t = 1 - (d - 12) / 20; rot = Math.min(1, 0.4 + t * 0.6); STAND.kraft = Math.max(5, STAND.kraft - 40 * t);
      let text = t > 0.6 ? "Ein Steinsplitter trifft dich am Arm – das hätte schlimmer ausgehen können. Beim Horn zur Hütte!" : "Steine prasseln um dich herum – du warst zu nah dran.";
      if (STAND.rucksack.length && Math.random() < t) { const s = STAND.rucksack[Math.floor(Math.random() * STAND.rucksack.length)]; if (s.q > 1) { s.q--; text += ` Im Rucksack ist an deinem ${MINERALE[s.m].name} eine Spitze abgebrochen.`; } }
      speichere(); meldung(text, 6);
    }
  }
}
/// Nach dem Schuss: neue Blöcke vor der Wand (zerklopfte Blöcke dieses Bruchs werden wiederverwendet)
function frischesHaufwerk(q, punkt) {
  const frei = BLOECKE.filter(b => b.q === q && b.weg), alle = BLOECKE.filter(b => b.q === q && !b.weg).sort((a, b) => Math.hypot(b.x - punkt.x, b.z - punkt.z) - Math.hypot(a.x - punkt.x, a.z - punkt.z));
  const neu = frei.concat(alle).slice(0, 7), m = new THREE.Matrix4(), dreh = new THREE.Quaternion(), ach = new THREE.Vector3(0, 1, 0);
  neu.forEach((b, i) => {
    const w = Math.random() * Math.PI * 2, a = 3 + Math.random() * 7;
    let x = punkt.x + Math.cos(w) * a, z = punkt.z + Math.sin(w) * a;
    if (bruchInnen(q, x, z) < wandVor(q, 40) + 1) { x = punkt.x - q.ux * (4 + i); z = punkt.z - q.uz * (4 + i); }
    if (b.kasten) b.kasten.weg = true; if (b.glitzer) { scene.remove(b.glitzer); b.glitzer = null; }
    Object.assign(b, {x, z, y: q.sohle + b.gr * 0.3, weg: false, schlaege: b.voll});
    b.kasten = b.gr > 0.4 ? kasten(x - b.gr * 0.75, x + b.gr * 0.75, z - b.gr * 0.75, z + b.gr * 0.75) : null;
    m.compose(new THREE.Vector3(x, b.y, z), dreh.setFromAxisAngle(ach, b.dreh), new THREE.Vector3(b.sx, b.sy, b.sz)); b.netz.setMatrixAt(b.index, m); b.netz.instanceMatrix.needsUpdate = true;

    // Frisch aufgerissene Klüfte: öfter etwas drin, und es glitzert
    const minerale = alleMinerale(q.b).filter(mm => !MINERALE[mm].fossil);
    b.fund = minerale.length && Math.random() < 0.5 ? {m: minerale[Math.floor(Math.random() * minerale.length)], q: zufallsQualitaet(Math.random, 0.05)} : null;
    if (b.fund && Math.random() < 0.6) { const s = new THREE.Sprite(GLITZER_MAT.clone()); s.position.set(x, b.y + b.sy * 1.05 + 0.08, z); s.userData = {phase: Math.random() * 6, block: b}; scene.add(s); GLITZER.push(s); b.glitzer = s; }
  });
}

// ----- Kraft und Bemme -----
function verbraucheKraft(sanft) {
  STAND.kraft = Math.max(0, STAND.kraft - (sanft ? 0.35 : 0.7));
  if (STAND.kraft < 20 && Math.random() < 0.15) meldung(`Die Arme werden schwer. Zeit für eine Bemme (B) – du hast noch ${STAND.bemmen}.`, 3);
  return STAND.kraft > 0;
}
function esseBemme() {
  if (STAND.bemmen <= 0) { meldung(HEUTE ? "Die Brotbüchse ist leer, keine Bemme mehr. Zu Hause gibt es Nachschub." : "Keine Bemme mehr im Rucksack. Zu Hause gibt es jeden Morgen drei neue.", 3); return; }
  STAND.bemmen--; STAND.kraft = Math.min(100, STAND.kraft + 45); ZEIT.minuten += 10; speichere(); zeigeHudRucksack();
  meldung(`${HEUTE ? "Eine Käsebemme aus der Brotbüchse" : "Eine Bemme mit Leberwurst"} – gleich geht es besser. Noch ${STAND.bemmen} übrig.`, 3);
}
addEventListener("keydown", (e) => { if (e.code === "KeyB" && $("start").hidden && !pausiert && !BLICK.an) esseBemme(); });

// ----- Je Bild -----
let hudTakt = 0;
function bruchSchritt(dt) {
  const h = uhrStunden(), schicht = istSchicht(), tag = tagNummer();

  // Morgens zu Hause frische Bemmen; Kraft kommt langsam wieder (schneller zu Hause)
  if (zuHause() && h > 5 && STAND.bemmenTag !== tag) { STAND.bemmenTag = tag; STAND.bemmen = 3; }
  STAND.kraft = Math.max(0, Math.min(100, STAND.kraft + dt * (zuHause() ? 2 : 0.08)));

  for (const q of BRUCH_ORTE) {
    if (!q.b.aktiv || HEUTE) continue;
    const nah = !DRINNEN.an && Math.hypot(q.x - zschau.x, q.z - zschau.z) < 260;
    if (!nah && !BELEGSCHAFTEN.has(q)) continue;
    const b = belegschaft(q);
    b.gruppe.visible = nah && (schicht || (h > SCHICHT.von - 0.3 && h < SCHICHT.bis + 0.3 && jetzt().getDay() !== 0));
    if (!b.gruppe.visible) { b.sprengung = null; continue; }

    // Schusszeiten: einmal je Termin, nur in der Schicht
    // Jeder Bruch schießt zu seiner eigenen Minute (versetzt um bis zu 20 Minuten), damit es nicht überall zugleich kracht
    const versatz = (BRUCH_ORTE.indexOf(q) * 4 % 20) / 60;
    for (const s0 of SCHICHT.schuesse) { const s = s0 + versatz; if (schicht && h >= s && h < s + 0.25 && b.letzterSchuss !== tag * 10 + SCHICHT.schuesse.indexOf(s0) && !b.sprengung) { b.letzterSchuss = tag * 10 + SCHICHT.schuesse.indexOf(s0); starteSprengung(b); } }
    const sp = b.sprengung;
    if (sp) {
      sp.zeit += dt;
      if (sp.zeit > 6 && sp.zeit - dt <= 6) horn();
      if (sp.zeit > 11 && sp.zeit - dt <= 11) { horn(); meldung("„Achtung – Feuer!“", 2); }
      if (sp.zeit > 14 && !sp.knall) { sp.knall = true; zuendung(b); }
      if (sp.zeit > 24) { b.sprengung = null; meldung("Bruchmeister: „Entwarnung! Weiter geht's.“ – Vor der Wand liegt frisches Haufwerk.", 4); }
    }

    // Arbeiter
    const anfang = h < SCHICHT.von, ende = h >= SCHICHT.bis || !schicht, mittag = istMittag();
    b.leute.forEach((p, i) => {
      const f = p.f; let art = "stehen";
      if (sp && !sp.knall || (sp && sp.zeit < 18)) { if (!geheZu(p, {x: b.deckung.x + (i % 3 - 1) * 1.2, z: b.deckung.z + Math.floor(i / 3) * 1.2}, dt, 2.6)) art = "gehen"; else art = "stehen"; p.amSeil = false; }
      else if (anfang || ende) { art = geheZu(p, b.ausfahrt, dt) ? "stehen" : "gehen"; p.amSeil = false; }
      else if (mittag) { art = geheZu(p, {x: b.deckung.x + (i % 3) * 1.1 - 1, z: b.deckung.z + 1.5}, dt) ? "sitzen" : "gehen"; p.amSeil = false; }
      else if (p.rolle === "seil") {
        // Zum Seilfuß, dann an der Wand auf und ab (abklopfen, Bohrlöcher setzen)
        const pk = p.seil.punkte, unten = pk[pk.length - 1];
        if (!p.amSeil) { if (geheZu(p, {x: unten.x + p.seil.nx * 0.5, z: unten.z + p.seil.nz * 0.5}, dt)) p.amSeil = true; art = "gehen"; }
        else {
          p.seilT = (p.seilT + dt * 0.012 * Math.sin(laufzeit * 0.05 + p.phase)) % 1; const t = 0.15 + Math.abs(Math.sin(laufzeit * 0.02 + p.phase)) * 0.7;
          const idx = Math.min(pk.length - 1, Math.floor(t * (pk.length - 1))), a = pk[idx];
          p.x = a.x + p.seil.nx * 0.35; p.z = a.z + p.seil.nz * 0.35; f.boden = a.y - 1.1; f.g.rotation.y = Math.atan2(-p.seil.nx, -p.seil.nz); art = "seil";
        }
      } else if (p.rolle === "traeger") { const ziel = Math.floor((laufzeit + p.phase * 20) / 25) % 2 ? p.stapel : p.platz; art = geheZu(p, ziel, dt) ? "klopfen" : (ziel === p.stapel ? "tragen" : "gehen"); }
      else { art = geheZu(p, p.platz, dt) ? "klopfen" : "gehen"; if (art === "klopfen") f.g.rotation.y = Math.atan2(q.ux, q.uz); }
      if (art !== "seil") f.boden = bodenAn(q, p.x, p.z);
      f.g.position.set(p.x, f.boden, p.z); pose(f, art, laufzeit + p.phase);
    });

    // Bruchmeister: an der Hütte; ohne Schein kommt er auf Zschau zu, warnt und schickt ihn hinaus
    const m = b.meister, mf = m.f, drin = bruchBereich(zschau.x, zschau.z) === q && bruchInnen(q, zschau.x, zschau.z) > 2;
    let mart = "stehen";
    if (sp && sp.zeit < 18) { mart = "rufen"; geheZu(m, b.deckung, dt, 2); }
    else if (drin && brauchtSchein(q) && !DRINNEN.an) {
      // Er stellt sich Zschau in den Weg und schaut ihn an
      const nahZ = geheZu(m, {x: zschau.x - Math.sin(zschau.gier) * 1.8, z: zschau.z - Math.cos(zschau.gier) * 1.8}, dt, 2.2);
      mart = nahZ ? "rufen" : "gehen";
      if (nahZ) mf.g.rotation.y = Math.atan2(zschau.x - m.x, zschau.z - m.z);
      if (Math.hypot(m.x - zschau.x, m.z - zschau.z) < 4) {
        if (!m.gewarnt) { m.gewarnt = 1; m.rauswurf = 0; meldung(`Bruchmeister: „Halt, Herr! Während der Schicht nur mit Schein ${betreiberVon(q).wer} – ${Math.round(betreiberVon(q).preis * 100)} Pfennige bei mir (E). Sonst muss ich Sie hinausbitten.“`, 6); }
        m.rauswurf += dt;
        if (m.rauswurf > 14) {
          m.gewarnt = 0; m.rauswurf = 0;
          zschau.x = b.ausfahrt.x - q.ux * 8; zschau.z = b.ausfahrt.z - q.uz * 8; zschau.y = bodenHoehe(zschau.x, zschau.z); zschau.gier = Math.atan2(q.ux, q.uz) + Math.PI;
          meldung(`Der Bruchmeister bringt dich zur Ausfahrt: „Nach Feierabend gern, ${anrede()} – oder mit Schein.“`, 5);
        }
      }
    } else { mart = geheZu(m, m.platz, dt) ? "stehen" : "gehen"; if (!drin) m.gewarnt = 0; }
    mf.boden = bodenAn(q, m.x, m.z); mf.g.position.set(m.x, mf.boden, m.z); pose(mf, mart, laufzeit);
  }

  // Bekannte Brüche: an Werktagen legen die Arbeiter manchmal eine Stufe aufs Strohdach
  if (STAND.dachTag !== tag && h > SCHICHT.bis) {
    STAND.dachTag = tag;
    for (const id of Object.keys(STAND.bekannt)) {
      const q = BRUCH_ORTE.find(o => o.b.id === id); if (!q || jetzt().getDay() === 0 || Math.random() > 0.2) continue;
      const minerale = alleMinerale(q.b).filter(mm => !MINERALE[mm].fossil); if (!minerale.length) continue;
      const s = Object.assign({id: STAND.naechsteId++, m: minerale[Math.floor(Math.random() * minerale.length)], q: zufallsQualitaet(Math.random), bruch: id, art: "kluft", schmutzig: true, herkunft: "von den Arbeitern", datum: datumKurz()}, {});
      (STAND.dach[id] = STAND.dach[id] || []).push(s); if (typeof STAND.dachGeprueft[id] !== "number") STAND.dachGeprueft[id] = tag;
    }
    speichere(); aktualisiereAnzeigen3D();
  }

  // Staub, Schütteln, roter Rand, Ohnmacht
  for (let i = STAUB.length - 1; i >= 0; i--) { const s = STAUB[i], u = s.userData; u.alter += dt; s.position.addScaledVector(u.v, dt); u.v.multiplyScalar(1 - dt * 0.8); s.scale.setScalar(2 + u.alter * 3); s.material.opacity = Math.max(0, 0.85 - u.alter / 7); if (u.alter > 7) { scene.remove(s); STAUB.splice(i, 1); } }
  if (schuetteln > 0) { camera.position.x += (Math.random() - 0.5) * schuetteln; camera.position.y += (Math.random() - 0.5) * schuetteln; schuetteln = Math.max(0, schuetteln - dt * 0.5); }
  rot = Math.max(0, rot - dt * 0.12); $("rot").style.opacity = rot.toFixed(3);
  if (ohnmacht > 0) {
    ohnmacht += dt; $("ohnmacht").style.opacity = Math.min(1, ohnmacht / 1.2).toFixed(2);
    if (ohnmacht > 2.5 && ohnmacht - dt <= 2.5) {
      // Aufwachen zu Hause: zwei Stunden später, verbunden, mit wenig Kraft; im Rucksack ist etwas zu Bruch gegangen
      ZEIT.minuten += 120; STAND.kraft = 25; let text = "Du wachst zu Hause auf, der Kopf verbunden. Die Arbeiter haben dich heimgebracht. Beim Horn sofort zur Hütte!";
      if (STAND.rucksack.length) { const s = STAND.rucksack.splice(Math.floor(Math.random() * STAND.rucksack.length), 1)[0]; text += ` Dein ${MINERALE[s.m].name} ist dabei zerbrochen.`; }
      speichere(); tritEin(); meldung(text, 8);
    }
    if (ohnmacht > 4) { ohnmacht = 0; $("ohnmacht").style.opacity = 0; }
  }
  if ((hudTakt += dt) > 1) { hudTakt = 0; zeigeHudRucksack(); }
}
