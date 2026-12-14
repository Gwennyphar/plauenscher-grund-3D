
// ===================== Etappe 4: Droops Laden, Isis-Abend im Felsenkeller, Museum im Zwinger, Kristallkeller =====================
// Alles wie im 2D-Spiel: Droop (werktags 8–18) hat jeden Tag sechs Stufen aus dem Grund, manchmal Amethyst aus dem
// Ratssteinbruch, ab 1914 auch „schwarze Amethyste“ – nicht alle echt (die Baryt-Anwachsfläche zeigt die Lupe).
// Am Isis-Abend (18–23 Uhr) wird gefachsimpelt und getauscht. Das Museum vergibt Aufträge mit Frist bis Saisonende.
// Im Ratssteinbruch öffnet sich 1911–1913 Bindrichs Quarzkluft und 1921 der Kristallkeller – danach wird er abgebaut.

STAND.laden = STAND.laden || {}; STAND.auftraege = STAND.auftraege || []; STAND.ansehen = STAND.ansehen || 0; STAND.keller = STAND.keller || {}; STAND.tausch = STAND.tausch || {};

// ----- Räume: weit draußen gebaut, die Tür führt hinein und wieder hinaus -----
const RAEUME = {};
function baueRaum({id, x, z, b, t, h = 3.6, wand = "#d8ccb0", muster = "rgba(120,90,60,.3)", boden = 0x8a6a48, ort, tuerAussen, offen = () => true, zu = ""}) {
  const tex = leinwand(256, 256, (g, w, hh) => { g.fillStyle = wand; g.fillRect(0, 0, w, hh); g.strokeStyle = muster; g.lineWidth = 3; for (let i = 0; i < w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, hh); g.stroke(); } });
  tex.repeat.set(b / 3, 1);
  const gruppe = new THREE.Group(); gruppe.position.set(x, 0, z); scene.add(gruppe);
  const flaeche = (bb, hh, mat, px, py, pz, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(bb, hh), mat); m.position.set(px, py, pz); m.rotation.set(rx || 0, ry || 0, 0); gruppe.add(m); };
  const wandMat = new THREE.MeshLambertMaterial({map: tex});
  flaeche(b, t, new THREE.MeshLambertMaterial({color: boden}), 0, 0, 0, -Math.PI / 2);
  flaeche(b, t, new THREE.MeshLambertMaterial({color: 0xe8e0cc}), 0, h, 0, Math.PI / 2);
  flaeche(b, h, wandMat, 0, h / 2, -t / 2); flaeche(b, h, wandMat, 0, h / 2, t / 2, 0, Math.PI);
  flaeche(t, h, wandMat, -b / 2, h / 2, 0, 0, Math.PI / 2); flaeche(t, h, wandMat, b / 2, h / 2, 0, 0, -Math.PI / 2);
  const tuer = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 0.08), figurMat(0x4a3220)); tuer.position.set(0, 1.15, t / 2 - 0.05); gruppe.add(tuer);
  const licht = new THREE.PointLight(0xffd8a0, 2.4, Math.max(b, t) * 1.6, 1.3); licht.position.set(0, h - 0.4, 0); gruppe.add(licht);
  const r = {id, x, z, b, t, gruppe, ort, tuerAussen, offen, zu, innenTuer: {x, y: 1.3, z: z + t / 2 - 0.1}};
  r.erlaubt = (px, pz) => Math.abs(px - x) < b / 2 - 0.35 && Math.abs(pz - z) < t / 2 - 0.35;
  RAEUME[id] = r; RAUM_ORT[id] = ort;
  INTERAKTIONEN.push({x: tuerAussen.x, y: tuerAussen.y, z: tuerAussen.z, r: 3.2, winkel: 0.6, text: "Eintreten: " + ort.name, wann: () => !DRINNEN.an, aktion: () => { if (!offen()) { meldung(zu, 4); return; } betreteRaum(r); }});
  INTERAKTIONEN.push({...r.innenTuer, r: 2.6, winkel: 0.6, text: "Hinausgehen", wann: () => DRINNEN.raum === id, aktion: () => verlasseRaum(r)});
  return r;
}
function betreteRaum(r) {
  DRINNEN.an = true; DRINNEN.raum = r.id; DRINNEN.y = 0; DRINNEN.erlaubt = r.erlaubt;
  zschau.x = r.x; zschau.z = r.z + r.t / 2 - 1.3; zschau.y = 0; zschau.gier = 0; zschau.nick = 0;
  if (r.beimBetreten) r.beimBetreten();
}
function verlasseRaum(r) {
  const t = r.tuerAussen; DRINNEN.an = false; DRINNEN.raum = null;
  zschau.x = t.x + t.nx * 2.2; zschau.z = t.z + t.nz * 2.2; zschau.y = bodenHoehe(zschau.x, zschau.z); zschau.gier = Math.atan2(-t.nx, -t.nz);
}
const tuerVon = (name) => GEBAEUDE.find(g => g.name === name).tuer;

// ===================== Carl Droop, Mineralienhandlung =====================
const laden = baueRaum({id: "laden", x: 0, z: 1700, b: 8, t: 6, wand: "#cfc0a0", boden: 0x6a4e34, ort: {name: "Carl Droop", zusatz: "Mineralienhandlung in Dresden-Plauen · Ankauf und Verkauf, werktags 8–18 Uhr"}, tuerAussen: tuerVon("Carl Droop"), offen: () => droopOffen(), zu: "Die Mineralienhandlung Carl Droop hat geschlossen (werktags 8–18 Uhr)."});
const LADEN_PLAETZE = [];
{
  const g = laden.gruppe, holz = figurMat(0x5a3e26);
  const theke = new THREE.Mesh(new THREE.BoxGeometry(4, 1.0, 0.7), holz); theke.position.set(0, 0.5, -0.6); g.add(theke);
  const platte = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.05, 0.8), figurMat(0x7a5a3a)); platte.position.set(0, 1.02, -0.6); g.add(platte);
  kasten(laden.x - 2, laden.x + 2, laden.z - 1, laden.z - 0.2);
  // Regal an der Rückwand mit drei Böden, darauf die Stufen
  for (let i = 0; i < 3; i++) { const bord = new THREE.Mesh(new THREE.BoxGeometry(5, 0.05, 0.4), holz); bord.position.set(0, 0.9 + i * 0.55, -2.8); g.add(bord); }
  for (let i = 0; i < 6; i++) LADEN_PLAETZE.push({x: laden.x - 1.8 + (i % 3) * 1.8 + (i >= 3 ? 0.4 : 0), y: 1.45 + Math.floor(i / 3) * 0.55, z: laden.z - 2.8});
  // Droop hinter der Theke, mit Schürze
  const droop = figur({weste: 0x2a2a30, hose: 0x26262c, muetze: 0x2a2a2e, bart: 0x8a8478, meister: true}); droop.boden = 0; droop.g.position.set(laden.x, 0, laden.z - 1.4); g.parent.add(droop.g); pose(droop, "stehen", 0);
  const schuerze = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.02), figurMat(0xe8e4d8)); schuerze.position.set(0, 0.95, 0.2); droop.koerper.add(schuerze);
  laden.droop = droop;
  INTERAKTIONEN.push({x: laden.x, y: 1.5, z: laden.z - 1.3, r: 3.2, winkel: 0.5, text: "Carl Droop: Stufen verkaufen", wann: () => DRINNEN.raum === "laden", aktion: () => { meldung(`Droop: „Was haben Sie mir mitgebracht, ${anrede()}? Gewaschen zahle ich mehr.“`, 4); zeigeRucksackPanel(); }});
}
/// Droops Angebot für heute (wie ladenBestand im 2D-Spiel)
function ladenBestand() {
  const tag = tagNummer();
  if (STAND.laden.tag === tag) return STAND.laden.bestand;
  const r = zufallAus(saatAus("laden" + tag)), sammelbar = BRUECHE.filter(b => b.kluft.length), bestand = [], jahr = jetzt().getFullYear();
  for (let k = 0; k < 5; k++) {
    const b = sammelbar[Math.floor(r() * sammelbar.length)], liste = b.kluft.concat(b.peg, b.erz).filter(m => MINERALE[m]), m = liste[Math.floor(r() * liste.length)], q = zufallsQualitaet(r, 0.1);
    bestand.push(Object.assign({id: 70000 + tag * 10 + k, m, bruch: b.id, q, art: "kluft", schmutzig: false, preis: Math.max(1, Math.round(MINERALE[m].wert * Q_FAKTOR[q] * 1.5))}, {variante: VARIANTEN[m] ? Math.floor(r() * (VARIANTEN_ALLGEMEIN[m] || VARIANTEN[m].length)) : undefined}));
  }
  if (r() < 0.4) { const q = 2 + Math.floor(r() * 3); bestand.push({id: 70000 + tag * 10 + 6, m: "amethyst", bruch: "R", q, art: "kluft", schmutzig: false, preis: Math.max(1, Math.round(MINERALE.amethyst.wert * Q_FAKTOR[q] * 1.5))}); }
  if (jahr >= 1914 && r() < 0.6) { const echt = r() < 0.35, q = 3 + Math.floor(r() * 3); bestand.push({id: 70000 + tag * 10 + 7, m: "schwarzamethyst", bruch: "R", q, art: "hoehle", schmutzig: false, baryt: echt, falsch: !echt, preis: Math.round(MINERALE.schwarzamethyst.wert * Q_FAKTOR[q] * 1.3)}); }
  STAND.laden = {tag, bestand: bestand.slice(0, 6)}; speichere();
  return STAND.laden.bestand;
}
let ladenModelle = [];
function zeigeLadenRegal() {
  for (const m of ladenModelle) scene.remove(m);
  for (let i = INTERAKTIONEN.length - 1; i >= 0; i--) if (INTERAKTIONEN[i].ladenStufe) INTERAKTIONEN.splice(i, 1);
  ladenModelle = [];
  ladenBestand().forEach((s, i) => {
    const p = LADEN_PLAETZE[i], m = stufe3D(s); m.scale.setScalar(2.2); m.position.set(p.x, p.y - 0.5, p.z); m.rotation.y = i; scene.add(m); ladenModelle.push(m);
    INTERAKTIONEN.push({ladenStufe: s, x: p.x, y: p.y - 0.4, z: p.z, r: 3.4, winkel: 0.25, text: `Ansehen: ${stufenTitel(s)} – ${s.preis} ${WAEHRUNG_KURZ}`, wann: () => DRINNEN.raum === "laden", aktion: () => {
      betrachte(s, {neu: true, preis: s.preis, zusatz: s.m === "schwarzamethyst" ? "„Ein schwarzer Amethyst vom Plauenschen Grund“, sagt Droop. Schau ihn dir unter der Lupe genau an!" : `Droop: „${imBruchText(s.bruch)[0].toUpperCase() + imBruchText(s.bruch).slice(1)}, ${anrede()}. Ein schönes Stück.“`});
      BLICK.nachKauf = () => { STAND.laden.bestand = STAND.laden.bestand.filter(x => x !== s); s.herkunft = "Carl Droop"; delete s.preis; speichere(); setTimeout(zeigeLadenRegal, 50); };
    }});
  });
}
laden.beimBetreten = () => { zeigeLadenRegal(); meldung(`Droop: „Guten Tag, ${anrede()}! Heute habe ich ${ladenBestand().length} Stücke aus dem Grund im Regal.“`, 4); };

// ===================== Felsenkeller: Isis-Abend =====================
const felsenkeller = baueRaum({id: "felsenkeller", x: 0, z: 1800, b: 11, t: 8, wand: "#c8b48c", muster: "rgba(90,60,30,.35)", boden: 0x5a4430, ort: {name: "Felsenkeller", zusatz: "Brauerei im Grund · abends von 18 bis 23 Uhr treffen sich hier die Mitglieder der Isis"}, tuerAussen: tuerVon("Felsenkeller")});
const ISIS = [];
{
  const g = felsenkeller.gruppe, holz = figurMat(0x6a4a2c);
  const tisch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 1.4), holz); tisch.position.set(0, 0.78, -1.2); g.add(tisch);
  for (const [dx, dz] of [[-2, -0.6], [2, -0.6], [-2, 0.6], [2, 0.6]]) { const bein = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), holz); bein.position.set(dx, 0.39, -1.2 + dz); g.add(bein); }
  kasten(felsenkeller.x - 2.6, felsenkeller.x + 2.6, felsenkeller.z - 2.4, felsenkeller.z);
  for (let i = 0; i < 5; i++) { const krug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 10), new THREE.MeshPhongMaterial({color: 0xe8d8a0, transparent: true, opacity: 0.8})); krug.position.set(-1.6 + i * 0.8, 0.91, -1.0 + (i % 2) * -0.4); g.add(krug); }
  const fass = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 14), holz); fass.rotation.z = Math.PI / 2; fass.position.set(4.6, 0.5, -3.2); g.add(fass);
  // Vier Plätze am Stammtisch
  for (let i = 0; i < 4; i++) {
    const f = figur({weste: [0x2a2a30, 0x3a3428, 0x2e3240, 0x4a3a2a][i], hose: 0x2a2a2e, muetze: 0x1e1e22, bart: [0x8a8478, 0x4a3a2a, 0x6a5a40, 0xb0a898][i], meister: true});
    const sx = felsenkeller.x - 1.5 + i * 1.0, sz = felsenkeller.z - 1.2 + (i % 2 ? -1.1 : 1.1);
    f.boden = 0.05; f.g.position.set(sx, 0, sz); f.g.rotation.y = i % 2 ? 0 : Math.PI; scene.add(f.g); pose(f, "sitzen", 0);
    const platz = {f, x: sx, z: sz}; ISIS.push(platz);
    INTERAKTIONEN.push({x: sx, y: 1.2, z: sz, r: 2.8, winkel: 0.45, get text() { return isisText(i); }, wann: () => DRINNEN.raum === "felsenkeller" && isisDa(), aktion: () => redeMitIsis(i)});
  }
}
const isisDa = () => { const h = uhrStunden(); return h >= 18 && h < 23; };
function isisNamen() {
  const jahr = jetzt().getFullYear(), namen = ["Gymnasiast Lehmann", "Apotheker Seidel"];
  if (jahr <= 1917) namen.push("Hofrat Engelhardt"); if (jahr >= 1894) namen.push("Professor Kalkowsky");
  if (jahr >= 1900 && jahr < BINDRICH_AB) namen.push("der junge Bindrich"); if (jahr >= 1894 && jahr <= 1918) namen.push("Professor Doss aus Riga");
  if (jahr >= BINDRICH_AB) namen.push("Dr. Johannes Süß"); if (jahr >= 1915) namen.push("der junge Walther Fischer");
  if (namen.length < 4) namen.push("Lehrer Kunze aus Plauen");
  return namen;
}
/// Zwei Tauschangebote je Tag (wie tauschAngebote im 2D-Spiel): er gibt eine Stufe, sucht ein bestimmtes Mineral aus einem Bruch
function tauschAngebote() {
  const tag = tagNummer();
  if (STAND.tausch.tag === tag) return STAND.tausch.angebote;
  const r = zufallAus(saatAus("tausch" + tag)), sammelbar = BRUECHE.filter(b => b.kluft.length), namen = isisNamen(), angebote = [];
  for (let k = 0; k < 2; k++) {
    const gb = sammelbar[Math.floor(r() * sammelbar.length)], sb = sammelbar[Math.floor(r() * sammelbar.length)];
    const gliste = gb.kluft.concat(gb.peg, gb.erz).filter(m => MINERALE[m]), sliste = sb.kluft.concat(sb.peg).filter(m => MINERALE[m]);
    angebote.push({platz: k * 2 + 1, wer: namen[(k * 2 + 1) % namen.length], gibt: {id: 80000 + tag * 10 + k, m: gliste[Math.floor(r() * gliste.length)], bruch: gb.id, q: 2 + Math.floor(r() * 3), art: "kluft", schmutzig: false}, sucht: {m: sliste[Math.floor(r() * sliste.length)], bruch: sb.id}, erledigt: false});
  }
  STAND.tausch = {tag, angebote}; return angebote;
}
function isisText(i) { const a = tauschAngebote().find(x => x.platz === i && !x.erledigt); return a ? `Tausch? ${isisNamen()[i % isisNamen().length]} sucht ${MINERALE[a.sucht.m].name} aus ${a.sucht.bruch}` : `Mit ${isisNamen()[i % isisNamen().length]} fachsimpeln`; }
function redeMitIsis(i) {
  const name = isisNamen()[i % isisNamen().length], gross = name[0].toUpperCase() + name.slice(1), a = tauschAngebote().find(x => x.platz === i && !x.erledigt);
  if (a) {
    const passend = STAND.rucksack.concat(STAND.kiste).find(s => s.m === a.sucht.m && s.bruch === a.sucht.bruch && !s.falsch);
    if (!passend) { meldung(`${gross}: „Ich gebe ${stufenTitel(a.gibt)} ${imBruchText(a.gibt.bruch)} – suche aber ${MINERALE[a.sucht.m].name} ${imBruchText(a.sucht.bruch)}. Haben Sie so etwas?“ (Du hast keins dabei, auch nicht in der Sammelkiste.)`, 7); return; }
    betrachte(a.gibt, {neu: true, zusatz: `${gross}: „Gegen Ihren ${MINERALE[passend.m].name} ${imBruchText(passend.bruch)}, ${anrede()}?“ – E nimmt den Tausch an, Q lehnt ab.`});
    BLICK.nachKauf = () => { STAND.rucksack = STAND.rucksack.filter(s => s !== passend); STAND.kiste = STAND.kiste.filter(s => s !== passend); a.gibt.herkunft = "getauscht mit " + name; a.erledigt = true; speichere(); };
    return;
  }
  meldung(`${gross}: „${isisTipp()}“`, 7);
}
/// Fachsimpeln: Tipps aus dem Spielgeschehen (Auszug aus stammtischTipp im 2D-Spiel)
function isisTipp() {
  const jahr = jetzt().getFullYear(), tag = tagNummer(), tipps = [];
  tipps.push(wetterAm(tag + 1) === "regen" ? "Morgen soll es regnen. Danach lohnt es sich, am Wandfuß nach ausgebrochenen Brocken zu schauen!" : "Nach einem Regentag liegt oft etwas Loses unten an der Wand – meist angewittert, aber aufheben darf man es.");
  tipps.push("Wer unterhöhlt, dem kommt die Wand entgegen. Lieber mit dem Meißel arbeiten.");
  tipps.push("In den Begerbrüchen steht der alte Beger oft selbst an der Bude. Ein Schein von ihm gilt für alle seine Brüche.");
  tipps.push("Droop zahlt für gewaschene Stücke deutlich mehr. Den Dreck vom Grund will keiner kaufen.");
  tipps.push("Auf der Heidenschanze schaut der Körner manchmal vormittags nach seinem Bruch.");
  if (!istBindrich()) {
    tipps.push(`${anrede()}, Ihre Kalkspäte aus dem Grund sind ja inzwischen berühmt!`, "Ihr Orthit damals, 1852 – den hatte vorher keiner im Grund gefunden.");
    if (jahr <= 1893) tipps.push("Wann schreiben Sie endlich für die Isis über die Zeolithe im Grund, Herr Professor?");
    if (jahr >= 1894 && jahr <= 1897) tipps.push("Der Doss aus Riga war wieder im Grund – im Hurbanschen Bruch sucht er Titanit, der zu Anatas geworden ist.");
    if (jahr >= 1900) tipps.push("Der junge Bindrich ist ganz verrückt nach den Quarzen aus dem Ratssteinbruch.");
  } else {
    tipps.push("Die Sammlung vom alten Professor Zschau haben Sie übernommen? Da sind herrliche Kalkspäte drin – und sein Orthit!");
    if (jahr >= 1911 && jahr <= 1913) tipps.push("Im Ratssteinbruch haben sie eine Kluft mit schwarzen Quarzen angeschossen! Schnell hin, Bindrich, lange bleibt so etwas nicht offen – an der Südwand.");
    else if (jahr === 1914) tipps.push("Die Kluft mit den schwarzen Quarzen ist schon wieder verschüttet. Gut, dass Sie darüber für die Isis geschrieben haben, Bindrich!");
    else if (jahr < 1921) tipps.push("Im Ratssteinbruch munkeln die Arbeiter von Hohlräumen hinter der Südwand … Genaues weiß keiner.");
    else tipps.push("Die Kristallkeller im Ratssteinbruch! Ganz ausgekleidet mit schwarzen Quarzen – so etwas hat man im Grund noch nicht gesehen. Der Ratssteinbruch baut die Südwand aber ab!");
    if (jahr >= 1914) tipps.push("Droop hat jetzt auch schwarze Amethyste im Laden – aber Vorsicht, nicht alle sind vom Grund. Achten Sie auf die Baryt-Anwachsfläche!");
    tipps.push("Doktor Süß sammelt Stoff für eine Geologie des Plauenschen Grundes.");
  }
  tipps.push("Bemme nicht vergessen! Mit leerem Magen schlägt man keinen Syenit.");
  return tipps[Math.floor(Math.random() * tipps.length)];
}
felsenkeller.beimBetreten = () => meldung(isisDa() ? "Am Stammtisch sitzen die Mitglieder der Isis, Sektion für Mineralogie und Geologie. Bei einem Glas Felsenkeller-Bier wird gefachsimpelt und getauscht." : "Die Gaststube ist fast leer. Die Isis trifft sich abends von 18 bis 23 Uhr.", 6);
function felsenkellerSchritt() { for (const p of ISIS) p.f.g.visible = isisDa(); }

// ===================== Museum im Zwinger: Aufträge =====================
const museum = baueRaum({id: "museum", x: 0, z: 1900, b: 14, t: 9, h: 5, wand: "#e4dcc8", muster: "rgba(150,130,100,.25)", boden: 0x9a8a72, ort: {name: "Museum im Zwinger", zusatz: "Mineralogisches Museum · sucht Stücke aus dem Plauenschen Grund · werktags 9–17 Uhr"}, tuerAussen: tuerVon("Museum im Zwinger"), offen: () => { const d = jetzt(), h = d.getHours(); return d.getDay() !== 0 && h >= 9 && h < 17; }, zu: "Das Museum im Zwinger hat geschlossen (werktags 9–17 Uhr)."});
{
  const g = museum.gruppe, glas = new THREE.MeshPhongMaterial({color: 0xe8f4ff, transparent: true, opacity: 0.15, shininess: 90});
  for (let i = 0; i < 4; i++) {
    const x = -4.5 + i * 3, sockel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.9), figurMat(0x5a4632)); sockel.position.set(x, 0.45, -2); g.add(sockel);
    const haube = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 0.9), glas); haube.position.set(x, 1.25, -2); g.add(haube);
    kasten(museum.x + x - 0.8, museum.x + x + 0.8, museum.z - 2.5, museum.z - 1.5);
    for (let k = 0; k < 2; k++) { const m = ["kalkspat", "titanit", "orthit", "laumontit", "amethyst", "natrolith", "molybdaenglanz", "schwerspat"][i * 2 + k]; if (!MINERALE[m]) continue; const s = stufe3D({id: 90000 + i * 2 + k, m, q: 4, bruch: "F"}); s.scale.setScalar(1.6); s.position.set(museum.x + x - 0.4 + k * 0.8, 0.92, museum.z - 2); scene.add(s); }
  }
  const kustos = figur({weste: 0x24262e, hose: 0x26262c, muetze: 0x18181c, bart: 0xa8a098, meister: true}); kustos.boden = 0; kustos.g.position.set(museum.x + 4.5, 0, museum.z + 1); kustos.g.rotation.y = -Math.PI / 2; scene.add(kustos.g); pose(kustos, "stehen", 0);
  INTERAKTIONEN.push({x: museum.x + 4.5, y: 1.5, z: museum.z + 1, r: 3.4, winkel: 0.5, text: "Kustos: Aufträge ansehen und Stücke abgeben", wann: () => DRINNEN.raum === "museum", aktion: redeMitKustos});
}
const saisonEnde = (tag) => (Math.floor(tag / SAISON_TAGE) + 1) * SAISON_TAGE - 1;
/// Neue Aufträge alle vier Tage (höchstens drei), abgelaufene verfallen (wie pruefeAuftraege im 2D-Spiel)
function pruefeAuftraege() {
  const tag = tagNummer();
  STAND.auftraege.filter(a => a.frist < tag).forEach(a => { STAND.ansehen = Math.max(0, STAND.ansehen - 1); meldung(`Der Auftrag des Museums (${MINERALE[a.m].name} ${imBruchText(a.bruch)}) ist verfallen. Das Museum ist enttäuscht.`, 6); });
  STAND.auftraege = STAND.auftraege.filter(a => a.frist >= tag);
  if (STAND.auftragTag >= 0 && tag - STAND.auftragTag < 4) return;
  STAND.auftragTag = tag;
  if (STAND.auftraege.length >= 3) return;
  if (!STAND.ersterAuftrag) { STAND.ersterAuftrag = true; STAND.auftraege.push({id: "a0", m: "molybdaenglanz", bruch: "J2", minQ: 4, frist: saisonEnde(tag) + SAISON_TAGE, lohn: 40}); return; }
  const r = zufallAus(saatAus("auftrag" + tag)), sammelbar = BRUECHE.filter(b => b.kluft.length), b = sammelbar[Math.floor(r() * sammelbar.length)];
  const liste = b.kluft.concat(b.peg, b.erz).filter(m => MINERALE[m] && MINERALE[m].wert >= 3);
  if (!liste.length) return;
  const m = liste[Math.floor(r() * liste.length)], minQ = 3 + (r() < 0.4 ? 1 : 0);
  STAND.auftraege.push({id: "a" + tag, m, bruch: b.id, minQ, frist: saisonEnde(tag) - tag < 3 ? saisonEnde(tag) + SAISON_TAGE : saisonEnde(tag), lohn: Math.round(MINERALE[m].wert * Q_FAKTOR[minQ] * 2.5 + 6)});
}
function redeMitKustos() {
  pruefeAuftraege(); speichere();
  if (!STAND.auftraege.length) { meldung(`Kustos: „Im Moment suchen wir nichts, ${anrede()}. Schauen Sie in ein paar Tagen wieder vorbei.“`, 5); return; }
  for (const a of STAND.auftraege) {
    const s = STAND.rucksack.find(x => x.m === a.m && x.bruch === a.bruch && x.q >= a.minQ && !x.falsch);
    if (!s) continue;
    STAND.rucksack = STAND.rucksack.filter(x => x !== s); STAND.auftraege = STAND.auftraege.filter(x => x !== a); STAND.geld += a.lohn; STAND.ansehen += 2;
    speichere(); zeigeHudRucksack();
    meldung(`Kustos: „${stufenTitel(s)} ${imBruchText(a.bruch)}, ${sterne(s.q)} – genau, was wir gesucht haben! Hier sind ${a.lohn} Mark.“ Dein Ansehen bei der Isis steigt.`, 7);
    return;
  }
  meldung(`Kustos: „Wir suchen ${STAND.auftraege.map(a => `${MINERALE[a.m].name} ${imBruchText(a.bruch)} (mindestens ${a.minQ} Sterne, bis Saisonende ${jahrVonTag(a.frist)}, ${a.lohn} Mark)`).join("; ")}.“`, 9);
}

// ===================== Kristallkeller im Ratssteinbruch =====================
// 1911–1913 Bindrichs Quarzkluft (schwarze Quarze), 1921 die Blasenhöhlen (Kristallkeller, von Ruscher vermessen), danach abgebaut.
const kellerOffen = () => { const j = jetzt().getFullYear(); return (j >= 1911 && j <= 1913) || j === 1921; };
const KELLER = {x: 0, z: 2000};
const KELLER_DRUSEN = [];
{
  // Südwand: die Seitenwand, deren Außenseite nach Süden (+z) zeigt (die Seitenrichtung im Bruch ist (-uz, ux))
  const R = BRUCH_ORTE.find(o => o.b.id === "R"), S = R.breite / 2 - WAND, sudSeite = R.ux > 0 ? 1 : -1, sw = lokal(R, 0, sudSeite * (S - wandVor(R, 40) - 0.4));
  const mund = new THREE.Mesh(new THREE.CircleGeometry(1.3, 16, 0, Math.PI), new THREE.MeshBasicMaterial({color: 0x0a0806, side: THREE.DoubleSide}));
  mund.position.set(sw.x, R.sohle, sw.z); mund.rotation.y = Math.atan2(R.uz * sudSeite, -R.ux * sudSeite); mund.scale.y = 1.4; scene.add(mund);
  KELLER.mund = mund; KELLER.eingang = {x: sw.x, y: R.sohle + 1, z: sw.z, nx: R.uz * sudSeite, nz: -R.ux * sudSeite};
  INTERAKTIONEN.push({x: sw.x, y: R.sohle + 1.2, z: sw.z, r: 3.6, winkel: 0.5, get text() { return jetzt().getFullYear() === 1921 ? "Kristallkeller betreten" : "In die Quarzkluft kriechen"; }, wann: () => !DRINNEN.an && kellerOffen(), aktion: () => {
    if (!zschau.lampe) { meldung("Ohne Licht siehst du da drin nichts. Mach die Lampe an (L).", 4); return; }
    DRINNEN.an = true; DRINNEN.raum = "keller"; DRINNEN.y = 0; DRINNEN.erlaubt = (x, z) => Math.hypot(x - KELLER.x, z - KELLER.z) < 4.2;
    zschau.x = KELLER.x; zschau.z = KELLER.z + 3.2; zschau.y = 0; zschau.gier = 0;
    meldung(jetzt().getFullYear() === 1921 ? "Ein Hohlraum hinter dem anderen – Wände ganz ausgekleidet mit schwarzen Quarzen! Mit E löst du eine Druse heraus." : "Eine enge Kluft, ausgekleidet mit schwarzen Quarzkristallen. Mit E löst du eine Stufe heraus.", 6);
  }});
  RAUM_ORT.keller = {name: "Kristallkeller", zusatz: "Hohlraum hinter der Südwand des Ratssteinbruchs · schwarze Quarze auf Schwerspat"};

  // Die Höhle: unregelmäßige Kugel von innen, dunkler Fels; an den Wänden Kristallrasen
  const geo = new THREE.IcosahedronGeometry(5, 3), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.85 + streu(x * 1.7 + y * 2.3 + z * 3.1) * 0.3; p.setXYZ(i, x * k, Math.max(-0.2, y * k * 0.6), z * k); }
  geo.computeVertexNormals();
  const hoehle = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color: 0x3a2e2a, map: FELS_KORN, side: THREE.BackSide, flatShading: true})); hoehle.position.set(KELLER.x, 0.2, KELLER.z); scene.add(hoehle);
  const raus = {x: KELLER.x, y: 1.3, z: KELLER.z + 4};
  INTERAKTIONEN.push({...raus, r: 2.4, winkel: 0.7, text: "Hinauskriechen", wann: () => DRINNEN.raum === "keller", aktion: () => { DRINNEN.an = false; DRINNEN.raum = null; const e = KELLER.eingang; zschau.x = e.x + e.nx * 2; zschau.z = e.z + e.nz * 2; zschau.y = bodenHoehe(zschau.x, zschau.z); }});
  const formen = [["schwarzamethyst", 0x2e2034], ["rauchquarz", 0x5a4234], ["schwerspat", 0xece6dc], ["quarz", 0xdde8f0]];
  for (let i = 0; i < 8; i++) {
    const w = i / 8 * Math.PI * 2 + 0.3, hx = KELLER.x + Math.cos(w) * 3.6, hz = KELLER.z + Math.sin(w) * 3.6 * 0.9, hy = 0.6 + (i % 3) * 0.7;
    const gruppe = new THREE.Group(); gruppe.position.set(hx, hy, hz); gruppe.lookAt(KELLER.x, hy, KELLER.z); scene.add(gruppe);
    const [m, farbe] = formen[i % 4];
    for (let k = 0; k < 16; k++) { const kr = new THREE.Mesh(KRISTALL_FORMEN[m === "schwerspat" ? "tafel" : "prisma"], new THREE.MeshPhongMaterial({color: farbe, shininess: 120, specular: 0xffffff, flatShading: true})); kr.scale.setScalar(0.18 + Math.random() * 0.25); kr.position.set((Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.8, 0); kr.rotation.set(Math.PI / 2 + (Math.random() - 0.5) * 0.8, 0, (Math.random() - 0.5) * 0.8); gruppe.add(kr); }
    const druse = {i, m, gruppe, x: hx, y: hy, z: hz}; KELLER_DRUSEN.push(druse);
    INTERAKTIONEN.push({x: hx, y: hy, z: hz, r: 2.6, winkel: 0.4, text: "Druse herauslösen", wann: () => DRINNEN.raum === "keller" && gruppe.visible, aktion: () => {
      const j = jetzt().getFullYear(), schluessel = j + ":" + i;
      const s = {id: STAND.naechsteId++, m, q: zufallsQualitaet(Math.random, 0.25), bruch: "R", art: "hoehle", schmutzig: true, herkunft: "selbst", datum: datumKurz(), baryt: m === "schwarzamethyst"};
      STAND.keller[schluessel] = true; gruppe.visible = false; speichere(); klack(true);
      betrachte(s, {neu: true, zusatz: m === "schwarzamethyst" ? "Schwarzer Quarz mit öliger Hämatithaut, unten die Baryt-Anwachsfläche – ein echtes Stück aus dem Ratssteinbruch." : "Aus dem Hohlraum hinter der Südwand."});
    }});
  }
}
function kellerSchritt() {
  const offen = kellerOffen(), j = jetzt().getFullYear();
  KELLER.mund.visible = offen;
  if (DRINNEN.raum !== "keller") for (const d of KELLER_DRUSEN) d.gruppe.visible = !STAND.keller[j + ":" + d.i];
}

// ===================== Saisonwechsel, Zschau und Bindrich =====================
STAND.jahr = STAND.jahr || jetzt().getFullYear();
function saisonSchritt() {
  const j = jetzt().getFullYear();
  if (j === STAND.jahr) return;
  const alt = STAND.jahr; STAND.jahr = j;
  if (j < alt) return;   // Zeit zurückgesetzt (neuer Spielstand): still übernehmen STAND.auftraege.forEach(a => a.frist = Math.max(a.frist, tagNummer()));
  let text = `Die Sammelsaison ${alt} ist vorbei, über den Winter ruhen die Brüche. Weiter im Mai ${j}!`;
  if (alt === ZSCHAU_ENDE || (alt < BINDRICH_AB && j >= BINDRICH_AB)) text = `Ernst Fürchtegott Zschau ist im Winter gestorben (1828–1909). Johannes Bindrich übernimmt seine Sammlung – Vitrine, Kiste und Rucksack – und sammelt im Grund weiter. Saison ${j}.`;
  if (j === 1911) text += " In der Isis erzählt man von einer Kluft mit schwarzen Quarzen im Ratssteinbruch …";
  if (j === 1921) text += " Im Ratssteinbruch hat man hinter der Südwand Hohlräume angeschossen – den Kristallkeller!";
  if (j === HIST_ENDE && alt === HIST_ENDE) return;
  speichere(); meldung(text, 9);
  $("startTitel").textContent = "Plauenscher Grund · " + j;
}
function dresdenSchritt() { felsenkellerSchritt(); kellerSchritt(); saisonSchritt(); if (Math.random() < 0.01) pruefeAuftraege(); }
