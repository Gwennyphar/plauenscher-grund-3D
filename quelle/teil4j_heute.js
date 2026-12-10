
// ===================== Etappe 5: Heute – Juliane Ramm =====================
// Wie im 2D-Spiel: Die Brüche liegen seit Jahrzehnten still – zugewachsen, verfüllt, Betriebsgelände oder Klettergarten.
// Privatgrund ist mit Maschendrahtzaun und Stahltor abgesperrt; in D1 (Schreinerei, mit Hund) und J2 (Förster) kann man
// fragen, in H (Betriebsgelände) und L (Sprengschule) geht es nur heimlich nach Feierabend. Juliane verkauft kaum, sie
// dokumentiert: Bruchfotos (F) und Fundfotos, eingetragen zu Hause am Laptop auf plauenschergrund.de – das bringt Ansehen,
// und mit Ansehen lassen einen die Eigentümer eher aufs Grundstück.

// Zugang heute (frei / sicht / weg) steht in HEUTE_BRUECHE (teil2_daten.js)
const EIGENTUEMER_HEUTE = {
  D1: {wer: "Der Schreiner", kleidung: {hemd: 0x8a6a3a, weste: 0x5a4a2a, hose: 0x3a4a5a, muetze: 0x6a5a3a}, hund: true, chance: 0.55, ja: "„Na gut, aber nichts kaputt machen – und lass den Hund in Ruhe!“ Heute darfst du suchen.", nein: "„Heute nicht, bitte.“ Der Hund bellt dir hinterher. Nur ansehen."},
  H: {wer: "Der Betriebsleiter", kleidung: {hemd: 0xe0b020, weste: 0xe8c020, hose: 0x2a3040, muetze: 0xf0f0e8}, chance: 0.35, heimlich: true, werktags: [7, 16], ja: "„Na gut – aber nur hinten an der alten Wand, und weg von den Maschinen!“ Heute darfst du suchen.", nein: "„Hier wird gearbeitet, das ist zu gefährlich. Bitte nicht.“", erwischt: "„Was machen Sie da? Das ist Betriebsgelände – bitte gehen Sie!“ Der Betriebsleiter hat dich gesehen."},
  L: {wer: "Ein Ausbilder", kleidung: {hemd: 0xd8702a, weste: 0xe07a30, hose: 0x2a2e36, muetze: 0xf0f0e8}, chance: 0, heimlich: true, werktags: [8, 16], nein: "„Sprengschul-Gelände, kein Zutritt.“", erwischt: "„Hey! Das ist Sprengschul-Gelände – raus hier, sofort!“ Ein Ausbilder hat dich erwischt."},
  J2: {wer: "Der Förster", kleidung: {hemd: 0x4a5a3a, weste: 0x3a5a2a, hose: 0x3a3a2a, muetze: 0x2e4a24}, chance: 0.12, streng: true, unregelmaessig: true, ja: "„Na schön. Aber nur heute, und keine Löcher in meine Wand.“ Heute darfst du suchen.", nein: "„Runter von meinem Grundstück! Hier wird nicht gesammelt.“"}
};
STAND.bruchfotos = STAND.bruchfotos || {}; STAND.eingetragen = STAND.eingetragen || {}; STAND.erlaubnisHeute = STAND.erlaubnisHeute || {}; STAND.gefragt = STAND.gefragt || {}; STAND.elena = STAND.elena ?? -1;
const zugangHeute = (q) => (HEUTE_BRUECHE[q.b.id] || ["sicht", "Einsehbar, aber Privatgrund."])[0];
const textHeute = (q) => (HEUTE_BRUECHE[q.b.id] || ["sicht", "Einsehbar, aber Privatgrund."])[1];

/// Ist gerade jemand auf dem Grundstück? Betriebe werktags in der Arbeitszeit, der Schreiner 8–20 Uhr, der Förster unregelmäßig
function eigentuemerDa(id) {
  const wer = EIGENTUEMER_HEUTE[id], d = jetzt(), h = uhrStunden();
  if (!wer) return false;
  if (wer.werktags) return d.getDay() >= 1 && d.getDay() <= 5 && h >= wer.werktags[0] && h < wer.werktags[1];
  if (h < 8 || h >= 20) return false;
  if (!wer.unregelmaessig) return true;
  const r = zufallAus(saatAus("foerster" + tagNummer())), kommt = r() < 0.55, ab = 8 + Math.floor(r() * 8), dauer = 1.5 + r() * 2.5;
  return kommt && h >= ab && h < ab + dauer;
}
const erlaubtHeute = (id) => STAND.erlaubnisHeute[id] === tagNummer();
/// Darf Juliane ohne zu fragen hinein? Wo niemand ist oder niemand fragt; heimlich (H, L) nur, solange keiner da ist
function geduldetHeute(id) {
  const wer = EIGENTUEMER_HEUTE[id];
  if (!wer) return true;
  return !eigentuemerDa(id) && (wer.heimlich || wer.unregelmaessig);
}
const torOffen = (q) => zugangHeute(q) === "frei" || erlaubtHeute(q.b.id) || geduldetHeute(q.b.id);

// ----- Maschendrahtzaun mit Stahltor -----
const MASCHE = leinwand(64, 64, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(150,158,150,1)"; g.lineWidth = 2.2;
  for (let i = -w; i < w * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
});
MASCHE.wrapS = MASCHE.wrapT = THREE.RepeatWrapping;
const ZAUN_MAT = new THREE.MeshLambertMaterial({map: MASCHE, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide});
const PFOSTEN_MAT = new THREE.MeshLambertMaterial({color: 0x4a5a4a}), ROST = new THREE.MeshLambertMaterial({color: 0x6a5a48});
const SCHILD_MAT = (text, grund = "#f0ece0", schrift = "#b02a1a") => new THREE.MeshLambertMaterial({map: leinwand(256, 128, (g, w, h) => {
  g.fillStyle = grund; g.fillRect(0, 0, w, h); g.strokeStyle = schrift; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = schrift; g.font = "bold 26px Arial"; g.textAlign = "center";
  text.split("\n").forEach((z, i, a) => g.fillText(z, w / 2, h / 2 + 10 + (i - (a.length - 1) / 2) * 32));
})});
const ZAEUNE = [];
/// Zaun zwischen zwei Punkten am Boden, Pfosten alle 2,5 m; mit Kollision in kurzen Stücken
function zaunStueck(a, b, hoehe0 = 1.9) {
  const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / 2.5));
  for (let i = 0; i < n; i++) {
    const p = {x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n}, q = {x: a.x + (b.x - a.x) * (i + 1) / n, z: a.z + (b.z - a.z) * (i + 1) / n};
    const yp = bodenHoehe(p.x, p.z), yq = bodenHoehe(q.x, q.z), lang = Math.hypot(q.x - p.x, q.z - p.z);
    const pf = new THREE.CylinderGeometry(0.035, 0.035, hoehe0 + 0.1, 6); pf.translate(p.x, yp + hoehe0 / 2, p.z); sammle(pf, PFOSTEN_MAT);
    const netz = new THREE.PlaneGeometry(lang, hoehe0 - 0.1); const uv = netz.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * lang * 2.2, uv.getY(k) * (hoehe0 - 0.1) * 2.2);
    netz.rotateY(Math.atan2(q.z - p.z, -(q.x - p.x)) + Math.PI); netz.translate((p.x + q.x) / 2, (yp + yq) / 2 + hoehe0 / 2, (p.z + q.z) / 2); sammle(netz, ZAUN_MAT);
    const draht = new THREE.CylinderGeometry(0.012, 0.012, lang, 4); draht.rotateZ(Math.PI / 2); draht.rotateY(Math.atan2(q.z - p.z, -(q.x - p.x)) + Math.PI); draht.translate((p.x + q.x) / 2, (yp + yq) / 2 + hoehe0, (p.z + q.z) / 2); sammle(draht, PFOSTEN_MAT);
    for (let k = 0; k < Math.ceil(lang / 0.6); k++) { const t0 = k / Math.ceil(lang / 0.6), t1 = (k + 1) / Math.ceil(lang / 0.6), x0 = p.x + (q.x - p.x) * t0, x1 = p.x + (q.x - p.x) * t1, z0 = p.z + (q.z - p.z) * t0, z1 = p.z + (q.z - p.z) * t1; kasten(Math.min(x0, x1) - 0.08, Math.max(x0, x1) + 0.08, Math.min(z0, z1) - 0.08, Math.max(z0, z1) + 0.08); }
  }
  const ende = new THREE.CylinderGeometry(0.035, 0.035, hoehe0 + 0.1, 6); ende.translate(b.x, bodenHoehe(b.x, b.z) + hoehe0 / 2, b.z); sammle(ende, PFOSTEN_MAT);
}
/// Zweiflügeliges Stahltor (Rohrrahmen mit Maschendraht), die Flügel drehen sich auf
function stahltor(m, qx, qz, breite) {
  const tor = {fluegel: [], kaesten: [], m, offen: false, auf: 0};
  for (const seite of [-1, 1]) {
    const angel = new THREE.Group(); angel.position.set(m.x + qx * seite * breite / 2, bodenHoehe(m.x, m.z), m.z + qz * seite * breite / 2); angel.rotation.y = Math.atan2(-qz * seite, qx * seite) ; scene.add(angel);
    const fl = new THREE.Group(); angel.add(fl);
    const b = breite / 2 - 0.05, h = 1.9;
    for (const [w, l, x, y, rz] of [[0.04, b, -b / 2, 0.08, Math.PI / 2], [0.04, b, -b / 2, h, Math.PI / 2], [0.04, h, -0.02, h / 2, 0], [0.04, h, -b + 0.02, h / 2, 0], [0.025, Math.hypot(b, h), -b / 2, h / 2, Math.atan2(b, h)]]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(w, w, l, 6), PFOSTEN_MAT); r.position.set(x, y, 0); r.rotation.z = rz; fl.add(r);
    }
    const netz = new THREE.Mesh(new THREE.PlaneGeometry(b, h - 0.1), ZAUN_MAT.clone()); netz.material.map = MASCHE.clone(); netz.material.map.repeat.set(b * 2.2, h * 2.2); netz.material.map.needsUpdate = true; netz.position.set(-b / 2, h / 2 + 0.04, 0); fl.add(netz);
    const saeule = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 8), PFOSTEN_MAT); saeule.position.y = 1.05; angel.add(saeule);
    tor.fluegel.push({angel, seite, ruhe: angel.rotation.y});
  }
  for (let k = 0; k < Math.ceil(breite / 0.6); k++) { const t0 = -breite / 2 + k * breite / Math.ceil(breite / 0.6), t1 = t0 + breite / Math.ceil(breite / 0.6), x0 = m.x + qx * t0, x1 = m.x + qx * t1, z0 = m.z + qz * t0, z1 = m.z + qz * t1; tor.kaesten.push(kasten(Math.min(x0, x1) - 0.1, Math.max(x0, x1) + 0.1, Math.min(z0, z1) - 0.1, Math.max(z0, z1) + 0.1)); }
  return tor;
}

// ----- Pro Bruch: Zaun, Tor, Schild, und was heute dort steht -----
const HEUTE_ORTE = [];
if (HEUTE) {
  for (const q of BRUCH_ORTE) {
    const zg = zugangHeute(q), ort = {q, zugang: zg, tor: null, leute: []};
    HEUTE_ORTE.push(ort);
    if (zg === "frei") continue;

    // Zaunlinie quer vor der Grube, nur soweit sie zu diesem Bruch gehört (zusammengewachsene Gruben teilen sich die Front)
    const a = -q.tiefe / 2 + 3, punkte = [];
    for (let s = -q.breite / 2; s <= q.breite / 2; s += 1) { const p = lokal(q, a, s); if (imBruch(p.x, p.z) === q || (bruchInnen(q, p.x, p.z) > -2 && !imBruch(p.x, p.z))) punkte.push({s, ...p}); }
    if (punkte.length < 4) continue;
    const s0 = punkte[0].s, s1 = punkte[punkte.length - 1].s, qx = -q.uz, qz = q.ux;
    const mitte = Math.max(s0 + 3, Math.min(s1 - 3, 0)), torBreite = 4;
    const p0 = lokal(q, a, s0 - 2), p1 = lokal(q, a, s1 + 2), ta = lokal(q, a, mitte - torBreite / 2), tb = lokal(q, a, mitte + torBreite / 2);
    zaunStueck(p0, ta); zaunStueck(tb, p1);

    // Wo die Grube mit einem Nachbarn zusammengewachsen ist: Zaun auch an der Grenze, von vorn bis an die Rückwand
    for (const seite of [-1, 1]) {
      const linie = [];
      for (let aa = a; aa <= q.tiefe / 2 - WAND; aa += 2) {
        let grenze = null;
        for (let s = 0; Math.abs(s) <= q.breite / 2; s += seite * 0.5) { const p = lokal(q, aa, s), o = imBruch(p.x, p.z); if (o && o !== q) { grenze = lokal(q, aa, s - seite * 0.3); break; } }
        if (grenze) linie.push(grenze);
      }
      for (let i = 0; i + 1 < linie.length; i++) zaunStueck(linie[i], linie[i + 1]);
      if (linie.length) zaunStueck(seite < 0 ? p0 : p1, linie[0]);
    }

    // Schild am Zaun
    const schildPos = lokal(q, a - 0.1, mitte + torBreite / 2 + 1.6), schild = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), SCHILD_MAT(zg === "weg" ? "Privatgelände\nBetreten verboten" : q.b.id === "L" ? "Sprengschule\nKein Zutritt" : q.b.id === "H" ? "Betriebsgelände\nZutritt verboten" : "Privatgrundstück"));
    schild.position.set(schildPos.x, bodenHoehe(schildPos.x, schildPos.z) + 1.4, schildPos.z); schild.rotation.y = Math.atan2(-q.ux, -q.uz); scene.add(schild);

    // Verschwundene Brüche: Tor bleibt zu, dahinter dichtes Gestrüpp; sonst ein Stahltor
    const tm = lokal(q, a, mitte);
    if (zg === "weg") { zaunStueck(ta, tb); gestruepp(q); continue; }
    ort.tor = stahltor(tm, qx, qz, torBreite); ort.torMitte = tm;
    INTERAKTIONEN.push({x: tm.x, y: bodenHoehe(tm.x, tm.z) + 1.4, z: tm.z, r: 4.2, winkel: 0.7, get text() { return torText(ort); }, wann: () => !DRINNEN.an && !torOffen(q) && !!torText(ort), aktion: () => amTor(ort)});
  }
  baueHeutigeOrte();
  verschmelze();
}
/// Dichtes Gestrüpp in einem verschwundenen Bruch: Brombeeren, Holunder, junge Birken
function gestruepp(q) {
  const n = Math.round(q.breite * q.tiefe / 18), geo = new THREE.IcosahedronGeometry(1, 1), busch = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({color: 0xffffff, flatShading: true}), n);
  const m = new THREE.Matrix4(), farbe = new THREE.Color(), r = zufallAus(saatAus("busch" + q.b.id));
  for (let i = 0; i < n; i++) {
    const p = lokal(q, (r() - 0.45) * (q.tiefe - 6), (r() - 0.5) * (q.breite - 6)), gr = 1.2 + r() * 2;

    // Nur im eigenen Teil der Grube (zusammengewachsene Nachbarn bleiben frei)
    if (imBruch(p.x, p.z) !== q || bruchInnen(q, p.x, p.z) < wandVor(q, q.sohle) + 1) { m.makeScale(0, 0, 0); busch.setMatrixAt(i, m); continue; }
    m.compose(new THREE.Vector3(p.x, bodenHoehe(p.x, p.z) + gr * 0.6, p.z), new THREE.Quaternion(), new THREE.Vector3(gr * 1.2, gr, gr * 1.2)); busch.setMatrixAt(i, m);
    busch.setColorAt(i, farbe.setRGB(0.22 + r() * 0.12, 0.34 + r() * 0.14, 0.16 + r() * 0.08));
  }
  scene.add(busch);
}

// ----- Am Tor fragen oder heimlich hinüber -----
function torText(ort) {
  const q = ort.q, id = q.b.id, wer = EIGENTUEMER_HEUTE[id], da = eigentuemerDa(id), gefragt = STAND.gefragt[id] === tagNummer();
  if (wer && da && !gefragt && wer.chance > 0) return `${wer.wer} ist da – fragen, ob du im Bruch suchen darfst`;
  if (wer && wer.heimlich) return "Heimlich über das Tor klettern";
  if (wer && da && gefragt) return `${wer.wer} hat nein gesagt`;
  return "Tor verschlossen";
}
function amTor(ort) {
  const q = ort.q, id = q.b.id, wer = EIGENTUEMER_HEUTE[id], da = eigentuemerDa(id), gefragt = STAND.gefragt[id] === tagNummer();
  if (wer && da && !gefragt && wer.chance > 0) {
    STAND.gefragt[id] = tagNummer();
    const ja = zufallAus(saatAus("eigentuemer" + id + tagNummer()))() < wer.chance + Math.min(0.3, (STAND.ansehen || 0) * 0.02);
    if (ja) STAND.erlaubnisHeute[id] = tagNummer();
    speichere();
    meldung(`${wer.wer}: ${ja ? wer.ja : wer.nein}${!ja && wer.heimlich ? " Heimlich kommst du vielleicht trotzdem hinein – lass dich nicht erwischen." : ""}`, 7);
    return;
  }
  if (wer && wer.heimlich) {
    const innen = lokal(q, -q.tiefe / 2 + 6, ort.q === q ? 0 : 0), m = ort.torMitte, ux = q.ux, uz = q.uz;
    zschau.x = m.x + ux * 2.2; zschau.z = m.z + uz * 2.2; zschau.y = bodenHoehe(zschau.x, zschau.z);
    meldung(da ? `Du kletterst über das Tor. ${wer.wer} ist noch auf dem Gelände – pass auf!` : "Du kletterst über das Tor. Feierabend, niemand mehr da.", 5);
    return;
  }
  meldung(da ? `${wer.wer} hat heute nein gesagt. ${textHeute(q)}` : `Das Tor ist abgeschlossen. ${textHeute(q)}`, 6);
}
/// Erwischt oder hinausgewiesen: zurück vor das Tor
function hinausVorsTor(ort, text) {
  const m = ort.torMitte;
  zschau.x = m.x - ort.q.ux * 3; zschau.z = m.z - ort.q.uz * 3; zschau.y = bodenHoehe(zschau.x, zschau.z); zschau.gier = Math.atan2(-ort.q.ux, -ort.q.uz) + Math.PI;
  meldung(text, 7);
}

// ----- Was heute in den Brüchen steht -----
function baueHeutigeOrte() {
  const sand = new THREE.MeshLambertMaterial({color: 0xcdb48a, flatShading: true}), gelb = new THREE.MeshLambertMaterial({color: 0xe8b820}), dunkel = new THREE.MeshLambertMaterial({color: 0x2a2a2a}), blech = new THREE.MeshLambertMaterial({color: 0x6a7a8a}), holz = new THREE.MeshLambertMaterial({color: 0x8a6a42});
  const amBoden = (q, a, s) => { const p = lokal(q, a, s); return {x: p.x, z: p.z, y: bodenHoehe(p.x, p.z)}; };
  const kiste = (p, b, h, t, dreh, mat) => { const g = new THREE.BoxGeometry(b, h, t); g.rotateY(dreh); g.translate(p.x, p.y + h / 2, p.z); sammle(g, mat); const r = Math.max(b, t) / 2; kasten(p.x - r, p.x + r, p.z - r, p.z + r); };
  for (const ort of HEUTE_ORTE) {
    const q = ort.q, id = q.b.id, dreh = Math.atan2(q.ux, q.uz);

    // H: Betriebsgelände mit Sandhaufen, Container, Radlader
    if (id === "H") {
      for (let i = 0; i < 4; i++) { const p = amBoden(q, -6 + i * 3.5, -10 + (i % 2) * 14); if (imBruch(p.x, p.z) !== q || bruchInnen(q, p.x, p.z) < wandVor(q, q.sohle) + 5) continue; const k = new THREE.ConeGeometry(4 + i % 2 * 2, 3.5 + i % 3, 9); k.translate(p.x, p.y + 1.6, p.z); sammle(k, sand); }
      kiste(amBoden(q, -q.tiefe / 2 + 8, 12), 6, 2.6, 2.4, dreh, blech);
      const lader = amBoden(q, 0, 4); kiste(lader, 2.4, 1.6, 4.2, dreh, gelb);
      for (const [da, ds] of [[-1.4, -1.1], [-1.4, 1.1], [1.4, -1.1], [1.4, 1.1]]) { const r = new THREE.CylinderGeometry(0.7, 0.7, 0.5, 12); r.rotateZ(Math.PI / 2); r.rotateY(dreh); const p = lokal(q, da, 4 + ds); r.translate(p.x, lader.y + 0.7, p.z); sammle(r, dunkel); }
    }
    // L: Sprengschule mit Containern und Schild
    if (id === "L") { kiste(amBoden(q, -q.tiefe / 2 + 9, -8), 6, 2.6, 2.4, dreh, new THREE.MeshLambertMaterial({color: 0xd87a30})); kiste(amBoden(q, -q.tiefe / 2 + 9, -1), 6, 2.6, 2.4, dreh, blech); }
    // D1: Schreinerei mit Holzstapeln
    if (id === "D1") {
      const p = amBoden(q, -q.tiefe / 2 + 12, 0); haus(p.x, p.z, 12, 8, 4.5, 3, dreh, PUTZ[1]);
      for (let i = 0; i < 3; i++) { const s = amBoden(q, -q.tiefe / 2 + 7, 8 + i * 2.2); kiste(s, 1.2, 0.9, 3.2, dreh, holz); }
    }
    // J2: Forstbetrieb mit Holzpoltern
    if (id === "J2") for (let i = 0; i < 3; i++) {
      const p = amBoden(q, -2 + i * 6, -8);
      for (let k = 0; k < 9; k++) { const st = new THREE.CylinderGeometry(0.28, 0.3, 6, 8); st.rotateZ(Math.PI / 2); st.rotateY(dreh + Math.PI / 2); st.translate(p.x + q.ux * ((k % 4) - 1.5) * 0.6, p.y + 0.3 + Math.floor(k / 4) * 0.5, p.z + q.uz * ((k % 4) - 1.5) * 0.6); sammle(st, holz); }
      kasten(p.x - 3, p.x + 3, p.z - 3, p.z + 3);
    }
    // D2/D3: Klettergarten – Bohrhaken und Seile an der Rückwand, Klettersteig C „Elena“ mit Stahlseil
    if (id === "D2" || id === "D3") klettergarten(ort);

    // Eigentümer als Figur hinter dem Tor, der Schreiner mit Hund
    const wer = EIGENTUEMER_HEUTE[id];
    if (wer && ort.torMitte) {
      const f = figur({...wer.kleidung, haut: 0xe0b090, bart: null, modern: true}), p = lokal(q, -q.tiefe / 2 + 6, 3);
      f.boden = bodenHoehe(p.x, p.z); f.g.position.set(p.x, f.boden, p.z); f.g.rotation.y = Math.atan2(-q.ux, -q.uz); scene.add(f.g); pose(f, "stehen", 0); ort.eigentuemer = f;
      if (wer.hund) { ort.hund = hund(); const hp = lokal(q, -q.tiefe / 2 + 5, 1); ort.hund.position.set(hp.x, bodenHoehe(hp.x, hp.z), hp.z); ort.hund.rotation.y = f.g.rotation.y; scene.add(ort.hund); }
    }
  }
}
function hund() {
  const g = new THREE.Group(), fell = new THREE.MeshLambertMaterial({color: 0x6a4a2a});
  const rumpf = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.45, 3, 8), fell); rumpf.rotation.x = Math.PI / 2; rumpf.position.y = 0.48; g.add(rumpf);
  const kopf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.26), fell); kopf.position.set(0, 0.66, 0.38); g.add(kopf);
  for (const sx of [-1, 1]) { const ohr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.06), fell); ohr.position.set(sx * 0.07, 0.79, 0.33); g.add(ohr); }
  for (const [x, z] of [[-0.09, 0.22], [0.09, 0.22], [-0.09, -0.22], [0.09, -0.22]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.36, 6), fell); b.position.set(x, 0.2, z); g.add(b); }
  const schwanz = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.3, 5), fell); schwanz.position.set(0, 0.6, -0.4); schwanz.rotation.x = -0.8; g.add(schwanz); g.userData.schwanz = schwanz;
  return g;
}
/// Klettergarten: Linien von Bohrhaken die Rückwand hinauf, Umlenker oben, ein paar Seile; am Wochenende klettern Leute
function klettergarten(ort) {
  const q = ort.q, A = q.tiefe / 2 - WAND, haken = new THREE.MeshLambertMaterial({color: 0xb8b8b0}), seilFarben = [0xd83a2a, 0x2a6ad8, 0x3aa84a];
  ort.routen = [];
  for (let r = 0; r < 5; r++) {
    const s = -q.breite / 4 + r * q.breite / 10, punkte = [];
    for (let dy = 2; dy < 22; dy += 1.6) { const y = q.sohle + dy, p = lokal(q, A - wandVor(q, y) - 0.25, s); punkte.push({x: p.x, y, z: p.z}); const h = new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6); h.rotateX(Math.PI / 2); h.translate(p.x, y, p.z); sammle(h, haken); }
    ort.routen.push(punkte);
    if (r % 2 === 0) { const oben = punkte[punkte.length - 1], unten = lokal(q, A - wandVor(q, q.sohle + 1) - 0.6, s); const l = Math.hypot(oben.x - unten.x, oben.y - q.sohle, oben.z - unten.z), seil = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, l, 4), new THREE.MeshLambertMaterial({color: seilFarben[r / 2]})); seil.position.set((oben.x + unten.x) / 2, (oben.y + q.sohle) / 2, (oben.z + unten.z) / 2); seil.lookAt(oben.x, oben.y, oben.z); seil.rotateX(Math.PI / 2); scene.add(seil); }
  }
  // Schild am Zugang
  const sp = lokal(q, -q.tiefe / 2 + 4, q.breite / 4), schild = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), SCHILD_MAT("Klettergarten\nauf eigene Gefahr", "#2a5a3a", "#f0ece0"));
  schild.position.set(sp.x, bodenHoehe(sp.x, sp.z) + 1.5, sp.z); schild.rotation.y = Math.atan2(-q.ux, -q.uz); scene.add(schild);
  const pfahl = new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6); pfahl.translate(sp.x, bodenHoehe(sp.x, sp.z) + 0.8, sp.z); sammle(pfahl, PFOSTEN_MAT);

  // Kletterer: einer in der Wand am Seil, einer sichert unten (am Wochenende und abends)
  const kl = figur({hemd: 0xd84a2a, weste: 0xd84a2a, hose: 0x2a3a5a, muetze: 0xe8e0d0, haut: 0xe0b090, bart: null, modern: true}), si = figur({hemd: 0x3a7ad8, weste: 0x3a7ad8, hose: 0x3a3a3a, muetze: 0x2a2a2a, haut: 0xd8a888, bart: null, modern: true});
  const p = ort.routen[0][4], u = lokal(q, A - wandVor(q, q.sohle + 1) - 2.4, -q.breite / 4);
  kl.boden = p.y - 1; kl.g.position.set(p.x, p.y - 1, p.z); kl.g.rotation.y = Math.atan2(q.ux, q.uz); scene.add(kl.g);
  si.boden = bodenHoehe(u.x, u.z); si.g.position.set(u.x, si.boden, u.z); si.g.rotation.y = Math.atan2(q.ux, q.uz); scene.add(si.g);
  ort.kletterer = [kl, si];

  // Klettersteig C „Elena“ (D3): Stahlseil schräg die Wand hinauf; an seinem Fuß die Kluft mit Laumontit auf Calcit
  if (q.b.id === "D3") {
    const fuss = lokal(q, A - wandVor(q, q.sohle + 1) - 0.4, q.breite / 5), stahl = new THREE.MeshLambertMaterial({color: 0x8a8a8a});
    let vor = {x: fuss.x, y: q.sohle + 1.2, z: fuss.z};
    for (let i = 1; i <= 8; i++) {
      const y = q.sohle + 1.2 + i * 2.2, p2 = lokal(q, A - wandVor(q, y) - 0.3, q.breite / 5 - i * 1.4), nach = {x: p2.x, y, z: p2.z}, l = Math.hypot(nach.x - vor.x, nach.y - vor.y, nach.z - vor.z);
      const seil = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, l, 4), stahl); seil.position.set((vor.x + nach.x) / 2, (vor.y + nach.y) / 2, (vor.z + nach.z) / 2); seil.lookAt(nach.x, nach.y, nach.z); seil.rotateX(Math.PI / 2); scene.add(seil);
      vor = nach;
    }
    const kp = {x: fuss.x - q.ux * 0.2, y: q.sohle + 0.5, z: fuss.z - q.uz * 0.2};
    const glanz = new THREE.Sprite(GLITZER_MAT.clone()); glanz.position.set(kp.x, kp.y + 0.2, kp.z); glanz.scale.setScalar(0.5); scene.add(glanz); ort.glanz = glanz;
    INTERAKTIONEN.push({...kp, r: 3, winkel: 0.5, text: "Kluft am Fuß des Klettersteigs „Elena“ – vorsichtig meißeln", wann: () => HEUTE && !DRINNEN.an && STAND.elena !== tagNummer(), aktion: () => {
      STAND.elena = tagNummer(); speichere(); klack(true);
      const m = MINERALE.laumontit ? "laumontit" : "kalkspat", s = {id: STAND.naechsteId++, m, q: zufallsQualitaet(Math.random, 0.1), bruch: "D3", art: "kluft", schmutzig: true, herkunft: "selbst", datum: datumKurz(), begleiter: MINERALE.kalkspat ? "kalkspat" : undefined};
      betrachte(s, {neu: true, zusatz: "Aus der Kluft am Fuß des Klettersteigs C „Elena“: weiße Laumontitnadeln auf Calcit. Morgen ist vielleicht wieder ein Stück freigewittert."});
    }});
  }
}

// ----- Bruchfotos (F) und Fundfotos (F beim Ansehen) -----
const blitz = document.createElement("div"); blitz.style.cssText = "position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .35s"; document.body.appendChild(blitz);
function fotoBlitz() { blitz.style.transition = "none"; blitz.style.opacity = 0.85; requestAnimationFrame(() => { blitz.style.transition = "opacity .5s"; blitz.style.opacity = 0; }); }
function bruchFotoZiel() {
  const q = imBruch(zschau.x, zschau.z);
  if (q) return {q, innen: true};
  let bester = null, abst = 45;
  for (const o of BRUCH_ORTE) { const d = Math.hypot(o.eingang.x - zschau.x, o.eingang.z - zschau.z); if (d < abst) { abst = d; bester = o; } }
  return bester ? {q: bester, innen: false} : null;
}
function macheBruchFoto() {
  const z = bruchFotoZiel();
  if (!z) { meldung("Hier ist kein Bruch in der Nähe, den du fotografieren könntest.", 3); return; }
  const q = z.q, zg = zugangHeute(q), h = uhrStunden(), wetter = wetterHeute();
  let wert = 3 + (wetter === "heiter" ? 1 : wetter === "regen" ? -1 : 0) + (z.innen ? 1 : 0) - (zg === "sicht" && !z.innen ? 1 : 0);
  if (h < 6 || h > 21) wert = 1;
  wert = Math.max(1, Math.min(5, wert));
  fotoBlitz();
  const alt = STAND.bruchfotos[q.b.id];
  if (alt && alt.sterne >= wert) { meldung(`Noch ein Foto von ${q.b.id} · ${bruchName(q)} – aber dein altes (${sterne(alt.sterne)}) ist besser.`, 4); return; }
  STAND.bruchfotos[q.b.id] = {sterne: wert, datum: datumKurz(), eingetragen: false}; speichere();
  const grund = wetter === "regen" ? " Im Regen ist das Licht trüb." : wetter === "heiter" ? " Schönes Licht." : "";
  meldung(`${alt ? "Besseres Foto" : "Foto"} von ${q.b.id} · ${bruchName(q)} ${sterne(STAND.bruchfotos[q.b.id].sterne)}${zg === "sicht" && !z.innen ? " – vom Zaun aus" : zg === "weg" ? " – die Stelle, wo er lag" : ""}.${grund} Zu Hause trägst du es auf plauenschergrund.de ein.`, 6);
}
function macheFundFoto() {
  const s = BLICK.s;
  if (!s) return;
  const f = Math.max(1, Math.min(5, (s.schmutzig ? 2 : 4) + (s.q >= 4 ? 1 : 0)));
  fotoBlitz();
  if (s.foto && s.foto >= f) { meldung("Davon hast du schon ein mindestens so gutes Foto.", 3); return; }
  s.foto = f; speichere();
  meldung(s.schmutzig ? "Foto gemacht – aber das Stück ist noch verdreckt. Gewaschen wird das Foto besser." : `Foto gemacht ${sterne(f)}. Zu Hause trägst du es auf plauenschergrund.de ein.`, 5);
}
addEventListener("keydown", (e) => {
  if (!HEUTE || e.code !== "KeyF" || !$("start").hidden || pausiert) return;
  if (BLICK.an) macheFundFoto(); else if (!DRINNEN.an) macheBruchFoto();
});

// ----- Zu Hause am Laptop: plauenschergrund.de -----
if (HEUTE) {
  const laptop = new THREE.Group(), grau = new THREE.MeshLambertMaterial({color: 0x3a3c42});
  const unten = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.25), grau); laptop.add(unten);
  const schirm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.015), grau); schirm.position.set(0, 0.12, -0.12); schirm.rotation.x = -0.25; laptop.add(schirm);
  const bild = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.21), new THREE.MeshBasicMaterial({color: 0xdfe8f0})); bild.position.set(0, 0.12, -0.11); bild.rotation.x = -0.25; laptop.add(bild);
  laptop.position.set(ZIMMER.x + 1.9, ZIMMER.y + 0.82, ZIMMER.z - 0.45); scene.add(laptop);
  INTERAKTIONEN.push({x: ZIMMER.x + 1.9, y: ZIMMER.y + 1.0, z: ZIMMER.z - 0.45, r: 2.8, winkel: 0.5, text: "Laptop: auf plauenschergrund.de eintragen", wann: () => DRINNEN.raum === "zuhause", aktion: eintragen});
}
function eintragen() {
  let plus = 0, texte = [];

  // Bruchfotos
  const neueBrueche = Object.entries(STAND.bruchfotos).filter(([, f]) => !f.eingetragen);
  neueBrueche.forEach(([, f]) => { f.eingetragen = true; plus += 1; });
  if (neueBrueche.length) texte.push(`${neueBrueche.length === 1 ? "ein Bruchfoto" : neueBrueche.length + " Bruchfotos"} (${neueBrueche.map(([id]) => id).join(", ")})`);

  // Eigenfunde mit Foto; der erste Nachweis eines Minerals aus einem Bruch zählt mehr
  const funde = STAND.rucksack.concat(Object.values(STAND.vitrine), STAND.kiste).filter(s => s && s.foto && s.herkunft === "selbst" && !s.eingetragen);
  let erst = 0;
  for (const s of funde) {
    const schluessel = s.m + ":" + s.bruch, neu = !STAND.eingetragen[schluessel];
    s.eingetragen = true; STAND.eingetragen[schluessel] = (STAND.eingetragen[schluessel] || 0) + 1;
    plus += 2 + (neu ? 3 : 0) + (s.foto >= 4 ? 1 : 0); if (neu) erst++;
  }
  if (funde.length) texte.push(`${funde.length === 1 ? "ein Eigenfund" : funde.length + " Eigenfunde"}${erst ? `, davon ${erst} Erstnachweis${erst > 1 ? "e" : ""}` : ""}`);
  if (!plus) { meldung("Nichts Neues zum Eintragen. Fotografiere Brüche (F) und deine Funde (F beim Ansehen, am besten gewaschen).", 5); return; }
  STAND.ansehen = (STAND.ansehen || 0) + plus; speichere(); zeigeHudRucksack();
  const anzahl = Object.keys(STAND.bruchfotos).length;
  meldung(`Auf plauenschergrund.de eingetragen: ${texte.join(" und ")}. +${plus} Ansehen (jetzt ${STAND.ansehen}). ${anzahl} von ${BRUCH_ORTE.length} Brüchen fotografiert.`, 8);
}

// ----- Je Bild: Tore, Eigentümer, Hund, Kletterer, erwischt werden -----
let heuteTakt = 0;
function heuteSchritt(dt) {
  if (!HEUTE) return;
  heuteTakt += dt;
  const h = uhrStunden(), wochenende = [0, 6].includes(jetzt().getDay()), t = performance.now() / 1000;
  for (const ort of HEUTE_ORTE) {
    const q = ort.q, id = q.b.id, wer = EIGENTUEMER_HEUTE[id], da = wer ? eigentuemerDa(id) : false;

    // Tor: offen, wenn man hinein darf; die Flügel schwingen auf
    if (ort.tor) {
      const auf = torOffen(q), ziel = auf ? 1 : 0;
      ort.tor.auf += (ziel - ort.tor.auf) * Math.min(1, dt * 2);
      for (const fl of ort.tor.fluegel) fl.angel.rotation.y = fl.ruhe + fl.seite * ort.tor.auf * 1.4;
      for (const k of ort.tor.kaesten) k.weg = auf;
    }
    if (ort.eigentuemer) ort.eigentuemer.g.visible = da;
    if (ort.hund) {
      ort.hund.visible = da; ort.hund.userData.schwanz.rotation.z = Math.sin(t * 9) * 0.6;
      if (da && !erlaubtHeute(id) && Math.hypot(ort.torMitte.x - zschau.x, ort.torMitte.z - zschau.z) < 9 && heuteTakt > 1 && Math.random() < 0.02) meldung("Wuff! Wuff! Der Hund der Schreinerei bellt dich durch den Maschendraht an.", 2);
    }
    if (ort.kletterer) { const da2 = (wochenende && h > 9 && h < 19) || (h > 16 && h < 20); for (const f of ort.kletterer) f.g.visible = da2; if (da2) { pose(ort.kletterer[0], "seil", t); pose(ort.kletterer[1], "stehen", t); } }
    if (ort.glanz) ort.glanz.visible = STAND.elena !== tagNummer();

    // Drinnen ohne Erlaubnis, während jemand da ist: heimlich (H, L) wird man manchmal erwischt; der Förster weist hinaus
    if (heuteTakt > 1 && wer && da && !erlaubtHeute(id) && ort.torMitte && imBruch(zschau.x, zschau.z) === q && !DRINNEN.an) {
      if (wer.streng || (!wer.heimlich && !wer.unregelmaessig)) hinausVorsTor(ort, `${wer.wer} kommt dazu: ${wer.nein} Du musst das Grundstück verlassen.`);
      else if (Math.random() < 0.06) hinausVorsTor(ort, `${wer.erwischt} Nach Feierabend oder am Wochenende ist dort niemand.`);
    }
  }
  if (heuteTakt > 1) heuteTakt = 0;
  julianeSchritt();
}

// ----- Ich-Sicht: Julianes geflochtener Zopf hängt über die rechte Schulter und kommt beim Blick nach unten ins Bild -----
const JULIANE = new THREE.Group();
if (HEUTE) {
  const haarMat = new THREE.MeshLambertMaterial({color: 0x6a4428});

  // Der Zopf hängt am Körper, nicht an der Kamera: beim Blick nach unten kommt er ins Bild
  const koerper = new THREE.Group(); scene.add(koerper); JULIANE.koerper = koerper;
  // Schulter und Brust der Jacke, darauf liegt der Zopf
  const jacke = new THREE.MeshLambertMaterial({color: 0x3a5a7a});
  const schulter = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.16, 4, 10), jacke); schulter.rotation.z = Math.PI / 2; schulter.position.set(0.2, -0.3, 0.02); koerper.add(schulter);
  const brust = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.12), jacke); brust.position.set(0.04, -0.5, -0.06); koerper.add(brust);
  const zopf = new THREE.Group(); zopf.position.set(0.15, -0.26, -0.08); zopf.rotation.set(0.62, 0, 0.12); koerper.add(zopf);
  for (let i = 0; i < 14; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.02 - i * 0.0007, 8, 6), haarMat); g.scale.set(1, 1.7, 0.75); g.position.set(i % 2 ? 0.007 : -0.007, -i * 0.026, 0); g.rotation.z = i % 2 ? 0.5 : -0.5; zopf.add(g); }
  const gummi = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.004, 6, 12), new THREE.MeshLambertMaterial({color: 0x2a6ad8})); gummi.rotation.x = Math.PI / 2; gummi.position.y = -0.37; zopf.add(gummi);
  const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.06, 6), haarMat); spitze.rotation.x = Math.PI; spitze.position.y = -0.41; zopf.add(spitze);
  JULIANE.zopf = zopf;
}
/// Der Zopf schwingt beim Gehen und kommt beim Blick nach unten ins Bild
function julianeSchritt() {
  if (!HEUTE) return;
  JULIANE.zopf.rotation.z = 0.12 + Math.sin(performance.now() / 260) * (tasten.KeyW || tasten.KeyS ? 0.05 : 0.01);
  JULIANE.koerper.position.set(zschau.x, zschau.y + (zschau.auge || 1.65), zschau.z); JULIANE.koerper.rotation.y = zschau.gier;
}
