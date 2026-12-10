
// ===================== Etappe 4: Droops Laden, Isis-Abend im Felsenkeller, Museum im Zwinger, Kristallkeller =====================
// Alles wie im 2D-Spiel: Droop (werktags 8–18) hat jeden Tag sechs Stufen aus dem Grund, manchmal Amethyst aus dem
// Ratssteinbruch, ab 1914 auch „schwarze Amethyste“ – nicht alle echt (die Baryt-Anwachsfläche zeigt die Lupe).
// Am Isis-Abend (18–23 Uhr) wird gefachsimpelt und getauscht. Das Museum vergibt Aufträge mit Frist bis Saisonende.
// Im Ratssteinbruch öffnet sich 1911–1913 Bindrichs Quarzkluft und 1921 der Kristallkeller – danach wird er abgebaut.

STAND.laden = STAND.laden || {}; STAND.auftraege = STAND.auftraege || []; STAND.ansehen = STAND.ansehen || 0; STAND.keller = STAND.keller || {}; STAND.tausch = STAND.tausch || {};

// ----- Räume: weit draußen gebaut, die Tür führt hinein und wieder hinaus -----
const RAEUME = {};
function baueRaum({id, x, z, b, t, h = 3.6, wand = "#d8ccb0", muster = "rgba(120,90,60,.3)", boden = 0x8a6a48, ort, tuerAussen, offen = () => true, zu = ""}) {
  // Heute tragen die Räume ihre heutigen Namen (Börse, Senckenberg)
  if (HEUTE && HEUTE_NAMEN[ort.name]) ort = {name: HEUTE_NAMEN[ort.name][0], zusatz: HEUTE_NAMEN[ort.name][1]};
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
  INTERAKTIONEN.push({x: tuerAussen.x, y: tuerAussen.y, z: tuerAussen.z, r: 3.4, winkel: 0.9, text: "Eintreten: " + ort.name, wann: () => !DRINNEN.an, aktion: () => { if (!r.offen()) { meldung(r.zu, 4); return; } betreteRaum(r); }});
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
  const droop = figur(HEUTE ? {hemd: 0x6a8a5a, weste: 0x3a4a3a, hose: 0x2a3a5a, muetze: 0x8a8478, haut: 0xe0b090, bart: null, modern: true} : {weste: 0x2a2a30, hose: 0x26262c, muetze: 0x2a2a2e, bart: 0x8a8478, meister: true}); droop.boden = 0; droop.g.position.set(laden.x, 0, laden.z - 1.4); g.parent.add(droop.g); pose(droop, "stehen", 0);
  const schuerze = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.02), figurMat(0xe8e4d8)); schuerze.position.set(0, 0.95, 0.2); droop.koerper.add(schuerze);
  laden.droop = droop;
  INTERAKTIONEN.push({x: laden.x, y: 1.5, z: laden.z - 1.3, r: 3.2, winkel: 0.5, text: HEUTE ? "Händler: Stufen verkaufen" : "Carl Droop: Stufen verkaufen", wann: () => DRINNEN.raum === "laden", aktion: () => { meldung(`${HEUTE ? "Händler" : "Droop"}: „Was haben Sie mir mitgebracht, ${anrede()}? Gewaschen zahle ich mehr.“`, 4); zeigeRucksackPanel(); }});
}
/// Droops Angebot für heute (wie ladenBestand im 2D-Spiel)
function ladenBestand() {
  const tag = tagNummer();
  if (STAND.laden.tag === tag) return STAND.laden.bestand;

  // Was gestern liegen blieb, kommt in Droops Lager (das taucht heute ohne Finder wieder auf)
  if (!HEUTE && STAND.laden.bestand) {
    STAND.droopLager = (STAND.droopLager || []).concat(STAND.laden.bestand.map(s => archivStufe(s, {id: "lager-" + s.id, finder: "", lager: true}))).slice(-30);
  }
  const r = zufallAus(saatAus("laden" + tag)), sammelbar = BRUECHE.filter(b => b.kluft.length), bestand = [], jahr = jetzt().getFullYear();
  for (let k = 0; k < 5; k++) {
    const b = sammelbar[Math.floor(r() * sammelbar.length)], liste = b.kluft.concat(b.peg, b.erz).filter(m => MINERALE[m]), m = liste[Math.floor(r() * liste.length)], q = zufallsQualitaet(r, 0.1);
    bestand.push(Object.assign({id: 70000 + tag * 10 + k, m, bruch: b.id, q, art: "kluft", schmutzig: false, preis: Math.max(1, Math.round(MINERALE[m].wert * Q_FAKTOR[q] * 1.5))}, {variante: VARIANTEN[m] ? Math.floor(r() * (VARIANTEN_ALLGEMEIN[m] || VARIANTEN[m].length)) : undefined}));
  }
  if (r() < 0.4) { const q = 2 + Math.floor(r() * 3); bestand.push({id: 70000 + tag * 10 + 6, m: "amethyst", bruch: "R", q, art: "kluft", schmutzig: false, preis: Math.max(1, Math.round(MINERALE.amethyst.wert * Q_FAKTOR[q] * 1.5))}); }
  if (jahr >= 1914 && r() < 0.6) { const echt = r() < 0.35, q = 3 + Math.floor(r() * 3); bestand.push({id: 70000 + tag * 10 + 7, m: "schwarzamethyst", bruch: "R", q, art: "hoehle", schmutzig: false, baryt: echt, falsch: !echt, preis: Math.round(MINERALE.schwarzamethyst.wert * Q_FAKTOR[q] * 1.3)}); }
  const regal = bestand.slice(0, HEUTE ? 4 : 6);

  // Heute: Stufen aus alten Sammlungen – was Zschau und Bindrich an Droop verkauft haben, mit Originaletikett
  if (HEUTE) {
    const erworben = new Set(STAND.droopErworben || []), archiv = leseArchiv(ARCHIV.droop, []).filter(s => MINERALE[s.m] && !erworben.has(s.id));
    for (let n = 0; n < Math.min(2, archiv.length); n++) {
      const a = archiv[(tag * 3 + n) % archiv.length];
      if (regal.some(x => x.archivId === a.id)) continue;
      regal.push(Object.assign({}, a, {id: 80000 + tag * 10 + n, archivId: a.id, schmutzig: false, alt: true, preis: Math.max(2, Math.round(MINERALE[a.m].wert * Q_FAKTOR[a.q] * 1.6))}));
    }
  }
  STAND.laden = {tag, bestand: regal}; speichere();
  return STAND.laden.bestand;
}
let ladenModelle = [];
function zeigeLadenRegal() {
  for (const m of ladenModelle) scene.remove(m);
  for (let i = INTERAKTIONEN.length - 1; i >= 0; i--) if (INTERAKTIONEN[i].ladenStufe) INTERAKTIONEN.splice(i, 1);
  ladenModelle = [];
  ladenBestand().forEach((s, i) => {
    const p = LADEN_PLAETZE[i], m = stufe3D(s); m.scale.setScalar(2.2); m.position.set(p.x, p.y - 0.5, p.z); m.rotation.y = i; scene.add(m); ladenModelle.push(m);
    if (s.alt) ladenModelle.push(etikettVor(s, p.x + 0.12, p.y - 0.5, p.z + 0.14, 0.2));
    INTERAKTIONEN.push({ladenStufe: s, x: p.x, y: p.y - 0.4, z: p.z, r: 3.4, winkel: 0.25, text: `Ansehen: ${stufenTitel(s)} – ${s.preis} ${WAEHRUNG_KURZ}`, wann: () => DRINNEN.raum === "laden", aktion: () => {
      betrachte(s, {neu: true, preis: s.preis, zusatz: s.alt ? `Händler: „Aus einer alten Sammlung, mit Originaletikett.“ ${etikettText(s)}` : s.m === "schwarzamethyst" ? `„Ein schwarzer Amethyst vom Plauenschen Grund“, sagt ${HEUTE ? "der Händler" : "Droop"}. Schau ihn dir unter der Lupe genau an!` : `${HEUTE ? "Der Händler" : "Droop"}: „${imBruchText(s.bruch)[0].toUpperCase() + imBruchText(s.bruch).slice(1)}, ${anrede()}. Ein schönes Stück.“`});
      BLICK.nachKauf = () => {
        STAND.laden.bestand = STAND.laden.bestand.filter(x => x !== s); delete s.preis;

        // Altes Stück: Finder und Funddatum bleiben auf dem Etikett, der Händler merkt sich, dass es weg ist
        if (s.archivId) { STAND.droopErworben = (STAND.droopErworben || []).concat(s.archivId); s.herkunft = s.finder ? "Samml. " + s.finder : "alter Bestand Droop"; s.finder = s.finder || ""; }
        else { s.herkunft = HEUTE ? "Mineralienbörse" : "Carl Droop"; s.finder = ""; }
        speichere(); setTimeout(zeigeLadenRegal, 50);
      };
    }});
  });
}
laden.beimBetreten = () => { zeigeLadenRegal(); meldung(HEUTE ? `Am Stand „Stufen aus Altsammlungen“: „Guten Tag, ${anrede()}! ${ladenBestand().length} Stücke aus dem Plauenschen Grund – manche noch mit Originaletikett.“` : `Droop: „Guten Tag, ${anrede()}! Heute habe ich ${ladenBestand().length} Stücke aus dem Grund im Regal.“`, 5); };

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
  if (HEUTE) return ["Uwe vom Geologieverein", "Frau Dr. Heinze", "Thomas aus dem Klettergarten", "Steffen aus Freital", "ein Student der TU Dresden"];
  const jahr = jetzt().getFullYear(), namen = ["Gymnasiast Lehmann", "Apotheker Seidel"];
  if (GEINITZ) namen.push("Oberlehrer Zschau");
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
  if (HEUTE) {
    const t = ["Frag ruhig an den Toren. Wer für saubere Einträge auf plauenschergrund.de bekannt ist, darf öfter aufs Grundstück.", "Der Schreiner in D1 ist eigentlich nett – nur sein Hund nicht.", "In J2 ist der Förster nur ab und zu da. Wenn er weg ist, guckt keiner.", "An der Sprengschule kommt man nach Feierabend über das Tor. Werktags lieber nicht!", "Im Klettergarten am Fuß von „Elena“ wittert immer wieder Laumontit heraus.", "Der Ratssteinbruch ist der einzige, den man noch richtig sieht. Die Kristallkeller sind aber längst abgebaut.", "Fotografier die Stücke gewaschen – auf plauenschergrund.de will keiner Dreck sehen.", "Von D4 und D5 ist nichts mehr zu sehen, alles zugewachsen."];
    return t[Math.floor(Math.random() * t.length)];
  }
  const jahr = jetzt().getFullYear(), tag = tagNummer(), tipps = [];
  tipps.push(wetterAm(tag + 1) === "regen" ? "Morgen soll es regnen. Danach lohnt es sich, am Wandfuß nach ausgebrochenen Brocken zu schauen!" : "Nach einem Regentag liegt oft etwas Loses unten an der Wand – meist angewittert, aber aufheben darf man es.");
  tipps.push("Wer unterhöhlt, dem kommt die Wand entgegen. Lieber mit dem Meißel arbeiten.");
  if (!HEUTE && !GEINITZ && jahr <= GEINITZ_BIS) tipps.push("Professor Geinitz sucht Versteinerungen aus dem Pläner – oben im Ratssteinbruch und im Forsthausbruch liegt der Pläner auf dem Syenit.", "Geinitz sagt, am Hohen Stein brandete einst das Kreidemeer gegen die Syenitklippen.");
  tipps.push("In den Begerbrüchen steht der alte Beger oft selbst an der Bude. Ein Schein von ihm gilt für alle seine Brüche.");
  tipps.push("Droop zahlt für gewaschene Stücke deutlich mehr. Den Dreck vom Grund will keiner kaufen.");
  tipps.push("Auf der Heidenschanze schaut der Körner manchmal vormittags nach seinem Bruch.");
  if (GEINITZ) tipps.push("Herr Professor, im Unteren Forsthausbruch liegt oben der Pläner auf dem Syenit – die Arbeiter werfen ihn mit dem Abraum hinunter.", "Am Hohen Stein, in der Mergeltasche der alten Brandungsklippe, steckt der Mergel voller Versteinerungen.", "Im Oberen Forsthausbruch bei Andrich kommt auch Pläner herunter – fragen Sie den Bruchmeister.", "Der Oberlehrer Zschau sammelt nur Minerale. Versteinerungen gibt er Ihnen gern.");
  else if (!istBindrich()) {
    tipps.push(`${anrede()}, Ihre Kalkspäte aus dem Grund sind ja inzwischen berühmt!`, "Ihr Orthit damals, 1852 – den hatte vorher keiner im Grund gefunden.");
    if (jahr <= 1893) tipps.push("Wann schreiben Sie endlich für die Isis über die Zeolithe im Grund, Herr Professor?");
    if (jahr >= 1894 && jahr <= 1897) tipps.push("Der Doss aus Riga war wieder im Grund – im Hurbanschen Bruch sucht er Titanit, der zu Anatas geworden ist.");
    if (jahr >= 1900) tipps.push("Der junge Bindrich ist ganz verrückt nach den Quarzen aus dem Ratssteinbruch.");
  } else {
    tipps.push("Die Sammlung vom alten Professor Zschau haben Sie übernommen? Da sind herrliche Kalkspäte drin – und sein Orthit!");
    if (jahr >= 1911 && jahr <= 1913 && !STAND.kellerFrei.kluft) tipps.push("Im Ratssteinbruch schießen sie die Südwand vor. Die Arbeiter sagen, hinter dem Fels klingt es hohl – beim nächsten Schuss sollte man dabei sein!");
    else if (jahr >= 1911 && jahr <= 1913) tipps.push("Im Ratssteinbruch haben sie eine Kluft mit schwarzen Quarzen angeschossen! Schnell hin, Bindrich, lange bleibt so etwas nicht offen – an der Südwand.");
    else if (jahr === 1914) tipps.push("Die Kluft mit den schwarzen Quarzen ist schon wieder verschüttet. Gut, dass Sie darüber für die Isis geschrieben haben, Bindrich!");
    else if (jahr < 1921) tipps.push("Im Ratssteinbruch munkeln die Arbeiter von Hohlräumen hinter der Südwand … Genaues weiß keiner.");
    else if (!STAND.kellerFrei.keller) tipps.push("Im Ratssteinbruch klingt die Südwand hohl, sagen die Arbeiter. Wenn dort geschossen wird, kommt vielleicht etwas zum Vorschein!");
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
const museum = baueRaum({id: "museum", x: 0, z: 1900, b: 14, t: 9, h: 5, wand: "#e4dcc8", muster: "rgba(150,130,100,.25)", boden: 0x9a8a72, ort: {name: "Museum im Zwinger", zusatz: "Mineralogisches Museum · sucht Stücke aus dem Plauenschen Grund · werktags 9–17 Uhr"}, tuerAussen: tuerVon("Museum im Zwinger"), offen: () => { const d = jetzt(), h = d.getHours(); return GEINITZ || (d.getDay() !== 0 && h >= 9 && h < 17); }, zu: "Das Museum im Zwinger hat geschlossen (werktags 9–17 Uhr)."});
{
  const g = museum.gruppe, glas = new THREE.MeshPhongMaterial({color: 0xe8f4ff, transparent: true, opacity: 0.15, shininess: 90});
  for (let i = 0; i < 4; i++) {
    const x = -4.5 + i * 3, sockel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.9), figurMat(0x5a4632)); sockel.position.set(x, 0.45, -2); g.add(sockel);
    const haube = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 0.9), glas); haube.position.set(x, 1.25, -2); g.add(haube);
    kasten(museum.x + x - 0.8, museum.x + x + 0.8, museum.z - 2.5, museum.z - 1.5);
    // Heute zeigen die Vitrinen Zschaus Sammlung (siehe teil4k_zeitreise.js), sonst den alten Museumsbestand
    if (!(HEUTE && leseArchiv(ARCHIV.sammlung, []).length)) for (let k = 0; k < 2; k++) { const m = ["kalkspat", "titanit", "orthit", "laumontit", "amethyst", "natrolith", "molybdaenglanz", "schwerspat"][i * 2 + k]; if (!MINERALE[m]) continue; const s = stufe3D({id: 90000 + i * 2 + k, m, q: 4, bruch: "F"}); s.scale.setScalar(1.6); s.position.set(museum.x + x - 0.4 + k * 0.8, 0.92, museum.z - 2); scene.add(s); }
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
  if (!HEUTE && jetzt().getFullYear() <= GEINITZ_BIS && r() < 0.35) {
    const fb = BRUECHE.find(x => x.id === (r() < 0.7 ? "R" : "F")), fl = (fb.fossil || []).filter(m => MINERALE[m]), fm = fl[Math.floor(r() * fl.length)];
    STAND.auftraege.push({id: "g" + tag, m: fm, bruch: fb.id, minQ: 3, frist: saisonEnde(tag) - tag < 3 ? saisonEnde(tag) + SAISON_TAGE : saisonEnde(tag), lohn: Math.round(MINERALE[fm].wert * Q_FAKTOR[3] * 2.5 + 6), geinitz: true});
    return;
  }
  const liste = b.kluft.concat(b.peg, b.erz).filter(m => MINERALE[m] && MINERALE[m].wert >= 3);
  if (!liste.length) return;
  const m = liste[Math.floor(r() * liste.length)], minQ = 3 + (r() < 0.4 ? 1 : 0);
  STAND.auftraege.push({id: "a" + tag, m, bruch: b.id, minQ, frist: saisonEnde(tag) - tag < 3 ? saisonEnde(tag) + SAISON_TAGE : saisonEnde(tag), lohn: Math.round(MINERALE[m].wert * Q_FAKTOR[minQ] * 2.5 + 6)});
}
function redeMitKustos() {
  // 1871 ist Geinitz selbst der Direktor: der Kustos legt seine Funde in die Vitrinen
  if (GEINITZ) { meldung(`Kustos: „Herr Direktor! Was Sie aus dem Pläner mitbringen, kommt gleich mit Etikett in die Vitrinen.“ ${belegFehltText()}`, 9); zeigeRucksackPanel("Vitrine"); return; }
  pruefeAuftraege(); speichere();

  // Nach Geinitz' Ruhestand nimmt der Kustos die Versteinerungen für dessen Sammlung an
  if (!HEUTE && !geinitzImMuseum() && verkaufeFossilien("Der Kustos", true)) return;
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
// Beides liegt im Fels verborgen, bis eine Sprengung an der Südwand den Hohlraum anschießt.
// Grundriss nach dem Kataster des Höhlenvereins: ein hoher, schmaler Spalt; hinter einer Felsrippe Kammer 2 (Kristallfundpunkt,
// Loch im Boden unter einer Syenitplatte), Kriechgang, Kammer 3, die flache Kammer 4; seitlich die kleine Kuppel (Kammer 1).
// Die Wände ganz mit kurzem Quarzrasen ausgekleidet, Bruchstücke liegen lose in den Senklöchern am Boden.
const kellerOffen = () => { const j = jetzt().getFullYear(); return !HEUTE && ((j >= 1911 && j <= 1913) || j === 1921); };
const kellerArt = () => jetzt().getFullYear() === 1921 ? "keller" : "kluft";
STAND.kellerFrei = STAND.kellerFrei || {};
const KELLER = {x: 0, z: 2000};
const KELLER_DRUSEN = [];

// Bestandteile im Grundriss (lokal: x quer, -z in den Berg), h = Firsthöhe in der Mitte; kluft = gibt es schon 1911–1913
const KELLER_TEILE = [
  {art: "kapsel", a: [0, 7.5], b: [0.2, 2.4], r: 0.85, h: 5.2, kluft: true},
  {art: "kapsel", a: [0.2, 2.4], b: [0.5, 0.9], r: 0.62, h: 1.1},
  {art: "oval", m: [0.5, -0.9], rx: 2.2, rz: 1.8, h: 2.4},
  {art: "kapsel", a: [0.9, -2.4], b: [1.6, -4.6], r: 0.65, h: 1.05},
  {art: "oval", m: [1.8, -6.1], rx: 2.0, rz: 1.6, h: 2.1},
  {art: "kapsel", a: [1.9, -7.4], b: [1.3, -8.4], r: 0.62, h: 1.0},
  {art: "oval", m: [1.0, -9.3], rx: 2.8, rz: 1.4, h: 1.05},
  {art: "kapsel", a: [0.1, 4.3], b: [-1.8, 4.1], r: 0.58, h: 1.05},
  {art: "oval", m: [-2.9, 4.0], rx: 1.3, rz: 1.25, h: 2.0}
];
// Senklöcher im Boden: darin liegen lose Bruchstücke; das am Fundpunkt in Kammer 2 ist mit einer Syenitplatte abgedeckt
const KELLER_LOECHER = [
  {x: 0.15, z: 3.6, r: 0.42, t: 0.45, kluft: true},
  {x: 0.3, z: -0.7, r: 0.55, t: 0.7, platte: true},
  {x: 1.9, z: -5.8, r: 0.5, t: 0.55},
  {x: 0.2, z: -9.2, r: 0.45, t: 0.4},
  {x: -2.9, z: 4.1, r: 0.4, t: 0.35}
];
const kellerRauh = (x, z) => 0.5 + 0.25 * Math.sin(x * 2.3 + Math.sin(z * 1.7) * 2) * Math.cos(z * 2.9 - x * 0.7) + 0.25 * Math.sin(x * 5.1 - z * 4.3);
/// Firsthöhe über dem Boden an einer Stelle (0 = Fels)
function kellerFirst(x, z, nurKluft) {
  let h = 0;
  for (const t of KELLER_TEILE) {
    if (nurKluft && !t.kluft) continue;
    let tief;
    if (t.art === "oval") tief = 1 - Math.hypot((x - t.m[0]) / t.rx, (z - t.m[1]) / t.rz);
    else { const [ax, az] = t.a, vx = t.b[0] - ax, vz = t.b[1] - az, u = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); tief = 1 - Math.hypot(x - ax - vx * u, z - az - vz * u) / t.r; }
    if (tief > 0) h = Math.max(h, t.h * Math.sqrt(tief));
  }
  return h;
}
const kellerLoch = (x, z, nurKluft) => KELLER_LOECHER.find(l => (!nurKluft || l.kluft) && Math.hypot(x - l.x, z - l.z) < l.r);
/// Bodenhöhe: leicht wellig, in den Senklöchern tiefer
function kellerBoden(x, z) {
  let y = (kellerRauh(x * 1.3, z * 1.3) - 0.5) * 0.08;
  for (const l of KELLER_LOECHER) { const d = Math.hypot(x - l.x, z - l.z) / l.r; if (d < 1) y -= l.t * (1 - d * d); }
  return y;
}

{
  // ----- Außen: Lage an der Südwand, nach dem Schuss ein frisch aufgerissener Spalt mit Haufwerk davor -----
  const R = BRUCH_ORTE.find(o => o.b.id === "R"), S = R.breite / 2 - WAND, sudSeite = R.ux > 0 ? 1 : -1, sw = lokal(R, 0, sudSeite * (S - wandVor(R, 40) - 0.4));
  const nx = R.uz * sudSeite, nz = -R.ux * sudSeite, qx = -nz, qz = nx;
  const mund = new THREE.Group(); scene.add(mund);
  KELLER.mund = mund; KELLER.eingang = {x: sw.x, y: R.sohle + 1, z: sw.z, nx, nz};

  // Der Spalt: unten gut einen Meter breit, nach oben schmal auslaufend, gezackte Ränder
  const rand = [];
  for (let i = 0; i <= 10; i++) { const y = i / 10 * 5.2, b = 0.62 * Math.pow(1 - i / 10, 0.7) + 0.08; rand.push([b + (streu(i * 3.3) - 0.5) * 0.16, y]); }
  const form = new THREE.Shape(); form.moveTo(-rand[0][0], 0);
  for (const [b, y] of rand) form.lineTo(b, y);
  for (let i = rand.length - 1; i >= 0; i--) form.lineTo(-rand[i][0] * (0.85 + streu(i * 7.7) * 0.3), rand[i][1]);
  const loch = new THREE.Mesh(new THREE.ShapeGeometry(form), new THREE.MeshBasicMaterial({color: 0x050407}));
  loch.position.set(sw.x + nx * 0.25, R.sohle, sw.z + nz * 0.25); loch.rotation.y = Math.atan2(nx, nz); mund.add(loch);

  // Aufgesprengter Fels um den Spalt: Brocken als Rahmen, schwarze Kristalle am inneren Rand
  const fels = new THREE.MeshLambertMaterial({color: 0x8a6c64, map: FELS_KORN, flatShading: true});
  for (let i = 0; i < 13; i++) {
    const seite = streu(i * 4.4) < 0.5 ? 1 : -1, y = streu(i * 3.7) * 5, b = 0.62 * Math.pow(1 - y / 5.2, 0.7) + 0.25 + streu(i * 2.1) * 0.6;
    const st = new THREE.Mesh(brocken(0.2 + streu(i) * 0.45, 0.15 + streu(i * 5) * 0.35, 0.2 + streu(i * 8) * 0.2), fels);
    st.position.set(sw.x + qx * seite * b + nx * (0.05 + streu(i * 6.6) * 0.3), R.sohle + y + 0.2, sw.z + qz * seite * b + nz * (0.05 + streu(i * 6.6) * 0.3)); st.rotation.set(streu(i * 9), streu(i * 4) * 6, 0); mund.add(st);
  }
  const rasenMat = new THREE.MeshPhongMaterial({color: 0x1e1424, specular: 0xb090d8, shininess: 140, flatShading: true});
  for (let i = 0; i < 40; i++) {
    const seite = i % 2 ? 1 : -1, y = streu(i * 1.7) * 4.2 + 0.2, b = (0.62 * Math.pow(1 - y / 5.2, 0.7) + 0.08) * (0.9 + streu(i * 3) * 0.2);
    const k = new THREE.Mesh(KRISTALL_FORMEN.rasen, rasenMat); k.scale.setScalar(0.07 + streu(i * 6) * 0.06);
    k.position.set(sw.x + qx * seite * b + nx * 0.28, R.sohle + y, sw.z + qz * seite * b + nz * 0.28);
    k.lookAt(k.position.x - qx * seite + nx * 0.5, k.position.y, k.position.z - qz * seite + nz * 0.5); k.rotateX(Math.PI / 2); mund.add(k);
  }
  // Frisches Haufwerk vor dem Spalt
  for (let i = 0; i < 9; i++) {
    const a = 1.2 + streu(i * 3.9) * 3.2, s = (streu(i * 8.1) - 0.5) * 4, gr = 0.25 + streu(i * 2.6) * 0.45;
    const st = new THREE.Mesh(brocken(gr, gr * 0.7, gr), fels); st.position.set(sw.x + nx * a + qx * s, R.sohle + gr * 0.35, sw.z + nz * a + qz * s); st.rotation.y = i; mund.add(st);
  }

  INTERAKTIONEN.push({x: sw.x, y: R.sohle + 1.2, z: sw.z, r: 3.6, winkel: 0.5, get text() { return kellerArt() === "keller" ? "Kristallkeller betreten" : "In die Quarzkluft kriechen"; }, wann: () => !DRINNEN.an && kellerOffen() && STAND.kellerFrei[kellerArt()], aktion: () => {
    if (!zschau.lampe) { meldung("Ohne Licht siehst du da drin nichts. Mach die Lampe an (L).", 4); return; }
    const nurKluft = kellerArt() === "kluft";
    DRINNEN.an = true; DRINNEN.raum = "keller"; DRINNEN.y = 0;
    DRINNEN.erlaubt = (x, z) => { const lx = x - KELLER.x, lz = z - KELLER.z; return lz < 5.8 && kellerFirst(lx, lz, nurKluft) > 0.85 && !kellerLochNah(lx, lz, nurKluft); };
    DRINNEN.auge = (x, z) => Math.max(0.5, Math.min(1.65, kellerFirst(x - KELLER.x, z - KELLER.z, nurKluft) - 0.3));
    zschau.x = KELLER.x + 0.1; zschau.z = KELLER.z + 5.3; zschau.y = 0; zschau.gier = 0; zschau.nick = 0;
    zeigeKeller(nurKluft);
    meldung(nurKluft ? "Ein hoher, schmaler Spalt, die Wände dicht besetzt mit kleinen schwarzen Quarzen. Unten im Senkloch liegen lose Bruchstücke – E hebt sie auf." : "Hinter dem Spalt geht es weiter: Kammer um Kammer, durch Kriechgänge verbunden, alles ausgekleidet mit schwarzem Quarzrasen. In den Senklöchern am Boden liegen lose Stücke.", 7);
  }});
  RAUM_ORT.keller = {name: "Kristallkeller", zusatz: "Blasenhöhlen hinter der Südwand des Ratssteinbruchs · schwarze Quarze auf Schwerspat"};
}
const kellerLochNah = (x, z, nurKluft) => KELLER_LOECHER.some(l => (!nurKluft || l.kluft) && Math.hypot(x - l.x, z - l.z) < l.r + 0.2);

// ----- Innen: Boden und Gewölbe als ein Gitter, Kammern und Gänge aus kellerFirst -----
// Quarzrasen als Oberfläche: dicht an dicht kleine, fast schwarze Kristallspitzen mit Glanzlichtern, dazwischen Rauchquarz
const RASEN_TEXTUR = leinwand(256, 256, (g, w, h) => {
  g.fillStyle = "#140f16"; g.fillRect(0, 0, w, h);
  const r = zufallAus(77);
  for (let i = 0; i < 1500; i++) {
    const x = r() * w, y = r() * h, s = 3 + r() * 6, rauch = r() < 0.25;
    for (let k = 0; k < 6; k++) {
      const a0 = k / 6 * Math.PI * 2, a1 = (k + 1) / 6 * Math.PI * 2, hell = 0.4 + 0.6 * Math.max(0, Math.cos(a0 - 2.2));
      const f = rauch ? [74, 52, 40] : [44, 32, 52];
      g.fillStyle = `rgb(${f[0] * hell | 0},${f[1] * hell | 0},${f[2] * hell | 0})`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a0) * s, y + Math.sin(a0) * s); g.lineTo(x + Math.cos(a1) * s, y + Math.sin(a1) * s); g.fill();
    }
    if (r() < 0.3) { g.fillStyle = "rgba(230,215,255,.85)"; g.fillRect(x - 1 - s * 0.3, y - 1 - s * 0.3, 2, 2); }
  }
});
RASEN_TEXTUR.wrapS = RASEN_TEXTUR.wrapT = THREE.RepeatWrapping;
function baueKellerNetz(nurKluft) {
  const S = 0.18, x0 = -4.6, x1 = 4.8, z0 = -11, z1 = 5.8, nx = Math.ceil((x1 - x0) / S), nz = Math.ceil((z1 - z0) / S);
  const boden = [], decke = [], wert = [];
  for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) {
    const x = x0 + i * S, z = Math.min(z1, z0 + k * S), h = kellerFirst(x, z, nurKluft), b = kellerBoden(x, z);
    boden.push(b); decke.push(b + (h > 0 ? h * (0.84 + 0.3 * kellerRauh(x * 1.6, z * 1.6)) : 0)); wert.push(h);
  }
  const teile = {unten: {pos: [], farbe: [], uv: []}, oben: {pos: [], farbe: [], uv: []}};
  const ecke = (i, k, oben) => {
    const n = i * (nz + 1) + k, x = x0 + i * S, z = Math.min(z1, z0 + k * S), y = oben ? decke[n] : boden[n], t = teile[oben ? "oben" : "unten"];
    t.pos.push(KELLER.x + x, y, KELLER.z + z);
    if (oben) t.uv.push((x + z * 0.8) / 0.7, (y - x * 0.5 + z * 0.4) / 0.7); else t.uv.push((x + z * 0.3) / 3, (z - x * 0.3) / 3);

    // Gewölbe: Quarzrasen, stellenweise weiße Schwerspatkrusten; der Boden dunkler Verwitterungsschutt
    const baryt = oben && kellerRauh(x * 3.1 + 7, z * 2.7) > 0.88, v = 0.8 + streu(n * 1.3) * 0.4;
    if (baryt) t.farbe.push(1.05, 1.0, 0.98); else if (oben) t.farbe.push(v, v * 0.95, v); else t.farbe.push(0.3 * v, 0.25 * v, 0.23 * v);
  };
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const n = (a, b) => (i + a) * (nz + 1) + (k + b);
    if (!(wert[n(0, 0)] > 0 || wert[n(1, 0)] > 0 || wert[n(0, 1)] > 0 || wert[n(1, 1)] > 0)) continue;
    for (const oben of [false, true]) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) ecke(i + a, k + b, oben);
  }
  const flaeche = (t, mat) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(t.pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(t.farbe, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(t.uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); scene.add(m); return m;
  };
  const netz = flaeche(teile.unten, new THREE.MeshLambertMaterial({vertexColors: true, map: FELS_KORN, flatShading: true, side: THREE.DoubleSide}));
  const gewoelbe = flaeche(teile.oben, new THREE.MeshPhongMaterial({vertexColors: true, map: RASEN_TEXTUR, shininess: 60, specular: 0x6a5878, flatShading: true, side: THREE.DoubleSide}));

  // Quarzrasen: Gewölbe und Wände dicht besetzt mit kurzen Kristallen, schwarz, rauchbraun, dazwischen Schwerspattafeln
  const anzahl = nurKluft ? 5000 : 16000, quarz = new THREE.InstancedMesh(KRISTALL_FORMEN.rasen, new THREE.MeshPhongMaterial({specular: 0xb090d8, shininess: 140, flatShading: true}), anzahl);
  const tafeln = new THREE.InstancedMesh(KRISTALL_FORMEN.tafel, new THREE.MeshPhongMaterial({color: 0xcfc8bc, shininess: 30, flatShading: true}), Math.round(anzahl / 40));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), oben = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3(), farbeK = new THREE.Color();
  const deckeBei = (x, z) => { const h = kellerFirst(x, z, nurKluft); return kellerBoden(x, z) + h * (0.84 + 0.3 * kellerRauh(x * 1.6, z * 1.6)); };
  let gesetzt = 0, gesetztT = 0, versuche = 0, r = zufallAus(nurKluft ? 1911 : 1921);
  while ((gesetzt < anzahl || gesetztT < tafeln.count) && versuche++ < 200000) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - 0.4 - z0), h = kellerFirst(x, z, nurKluft);
    if (h < 0.12) continue;

    // Nur Wand und Gewölbe (der Boden ist Schutt); Lage knapp unter der Decke, Richtung nach innen
    const e = 0.05, y = deckeBei(x, z) - 0.02;
    nrm.set(deckeBei(x + e, z) - deckeBei(x - e, z), -2 * e, deckeBei(x, z + e) - deckeBei(x, z - e)).normalize();
    q.setFromUnitVectors(oben, nrm);
    const kipp = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(r() - 0.5, 0, r() - 0.5).normalize(), (r() - 0.5) * 0.9); q.multiply(kipp);
    const w = r();
    if (w < 0.03 && gesetztT < tafeln.count) { m.compose(new THREE.Vector3(KELLER.x + x, y + nrm.y * 0.01, KELLER.z + z), q, new THREE.Vector3(0.03 + r() * 0.03, 0.02, 0.03 + r() * 0.03)); tafeln.setMatrixAt(gesetztT++, m); continue; }
    if (gesetzt >= anzahl) continue;
    m.compose(new THREE.Vector3(KELLER.x + x, y, KELLER.z + z), q, new THREE.Vector3().setScalar(0.022 + r() * 0.04));
    quarz.setMatrixAt(gesetzt, m);
    const f = r(); farbeK.set(f < 0.55 ? 0x1c1222 : f < 0.85 ? 0x4a3428 : 0xb8c4cc); quarz.setColorAt(gesetzt++, farbeK);
  }
  quarz.count = gesetzt; tafeln.count = gesetztT; scene.add(quarz, tafeln);

  // Am Eingang fällt Tageslicht herein
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5.6), new THREE.MeshBasicMaterial({color: 0xdfe6ea})); tag.position.set(KELLER.x + 0.1, 2.6, KELLER.z + z1 + 0.02); tag.rotation.y = Math.PI; scene.add(tag);
  return [netz, gewoelbe, quarz, tafeln, tag];
}
const KELLER_NETZE = {kluft: baueKellerNetz(true), keller: baueKellerNetz(false)};

// ----- Lose Bruchstücke in den Senklöchern; im Fundpunkt unter der Syenitplatte die besten schwarzen Amethyste -----
const KELLER_STUECKE = [];
{
  const raus = {x: KELLER.x + 0.1, y: 1.4, z: KELLER.z + 5.7};
  INTERAKTIONEN.push({...raus, r: 2.6, winkel: 0.8, text: "Hinauskriechen", wann: () => DRINNEN.raum === "keller", aktion: () => { DRINNEN.an = false; DRINNEN.raum = null; DRINNEN.auge = null; const e = KELLER.eingang; zschau.x = e.x + e.nx * 2; zschau.z = e.z + e.nz * 2; zschau.y = bodenHoehe(zschau.x, zschau.z); }});

  // Die Syenitplatte über dem Loch am Fundpunkt
  const pl = KELLER_LOECHER.find(l => l.platte);
  const platte = new THREE.Mesh(brocken(0.7, 0.09, 0.62), new THREE.MeshLambertMaterial({color: 0x8a6c64, map: FELS_KORN, flatShading: true}));
  platte.position.set(KELLER.x + pl.x, 0.04, KELLER.z + pl.z); scene.add(platte); KELLER.platte = platte;
  INTERAKTIONEN.push({x: KELLER.x + pl.x, y: 0.2, z: KELLER.z + pl.z, r: 2.4, winkel: 0.6, text: "Syenitplatte anheben", wann: () => DRINNEN.raum === "keller" && kellerArt() === "keller" && !STAND.keller["1921:platte"], aktion: () => {
    STAND.keller["1921:platte"] = true; speichere(); klack(true); kellerSchritt();
    meldung("Unter der Syenitplatte ein Loch – dicht an dicht schwarze Amethyste auf Schwerspat. Der Kristallfundpunkt!", 6);
  }});

  KELLER_LOECHER.forEach((l, li) => {
    const anzahl = l.platte ? 5 : 3;
    for (let k = 0; k < anzahl; k++) {
      const r = zufallAus(li * 31 + k * 7 + 5), w = r() * 6.3, a = r() * l.r * 0.55, x = l.x + Math.cos(w) * a, z = l.z + Math.sin(w) * a;
      const wahl = r(), m = l.platte ? (wahl < 0.8 ? "schwarzamethyst" : "rauchquarz") : wahl < 0.45 ? "schwarzamethyst" : wahl < 0.7 ? "rauchquarz" : wahl < 0.85 ? "schwerspat" : wahl < 0.93 ? "siderit" : "quarz";
      const stueck = {li, k, l, m: MINERALE[m] ? m : "quarz", platte: !!l.platte, modelle: {}};
      for (const jahrArt of ["kluft", "keller"]) {
        if (jahrArt === "kluft" && !l.kluft) continue;
        const s = {id: 95000 + li * 10 + k, m: stueck.m, q: l.platte ? 4 + (r() < 0.45 ? 1 : 0) : zufallsQualitaet(r, 0.15), bruch: "R", art: "hoehle", schmutzig: true, baryt: stueck.m === "schwarzamethyst"};
        const modell = stufe3D(s); modell.scale.setScalar(1.6); modell.position.set(KELLER.x + x, kellerBoden(x, z) + 0.02, KELLER.z + z); modell.rotation.set((r() - 0.5) * 0.8, r() * 6.3, (r() - 0.5) * 0.8); modell.visible = false; scene.add(modell);
        stueck.modelle[jahrArt] = {modell, s};
      }
      KELLER_STUECKE.push(stueck);
      INTERAKTIONEN.push({x: KELLER.x + x, y: kellerBoden(x, z) + 0.1, z: KELLER.z + z, r: 2.4, winkel: 0.35, text: "Bruchstück aufheben", wann: () => DRINNEN.raum === "keller" && stueck.modelle[kellerArt()] && stueck.modelle[kellerArt()].modell.visible, aktion: () => {
        const j = jetzt().getFullYear(), {modell, s} = stueck.modelle[kellerArt()];
        STAND.keller[j + ":" + li + ":" + k] = true; modell.visible = false; speichere();
        const fund = Object.assign({}, s, {id: STAND.naechsteId++, herkunft: "selbst", datum: datumKurz()});
        betrachte(fund, {neu: true, zusatz: fund.m === "schwarzamethyst" ? "Lose im Senkloch: schwarzer Quarz mit öliger Hämatithaut, unten die Baryt-Anwachsfläche – ein echtes Stück aus dem Ratssteinbruch." : "Lose im Senkloch, aus der Wand gebrochen und hinuntergefallen."});
      }});
    }
  });
}
function zeigeKeller(nurKluft) { for (const [art, teile] of Object.entries(KELLER_NETZE)) for (const t of teile) t.visible = (art === "kluft") === nurKluft; kellerSchritt(); }

// ----- Der Schuss an der Südwand legt den Hohlraum frei -----
function kellerAngeschossen(q) {
  if (q.b.id !== "R" || !kellerOffen() || STAND.kellerFrei[kellerArt()]) return;
  STAND.kellerFrei[kellerArt()] = true; speichere();
  if (bruchBereich(zschau.x, zschau.z) === q) meldung(kellerArt() === "keller" ? "Die Sprengung hat an der Südwand einen Hohlraum angeschossen: ein hoher, schmaler Spalt – dahinter glitzert es schwarz! Der erste Kristallkeller." : "Die Sprengung hat an der Südwand eine Kluft aufgerissen – innen funkelt es schwarz. Schwarze Quarze!", 8);
}
function kellerSchritt() {
  const offen = kellerOffen(), art = kellerArt(), j = jetzt().getFullYear();

  // Wer nicht in der Nähe ist, verpasst den Schuss: am Nachmittag ist der Spalt trotzdem offen
  if (offen && !STAND.kellerFrei[art] && uhrStunden() >= 16.5 && Math.hypot(zschau.x - KELLER.eingang.x, zschau.z - KELLER.eingang.z) > 260) { STAND.kellerFrei[art] = true; speichere(); }
  KELLER.mund.visible = offen && !!STAND.kellerFrei[art];
  KELLER.platte.visible = !(art === "keller" && STAND.keller["1921:platte"]);
  for (const st of KELLER_STUECKE) for (const [a, {modell}] of Object.entries(st.modelle)) modell.visible = a === art && !STAND.keller[j + ":" + st.li + ":" + st.k] && (!st.platte || !!STAND.keller["1921:platte"]);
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
  if (GEINITZ && j === 1872) text += " Der Rat zu Dresden hat den Unteren Forsthausbruch gekauft – von jetzt an heißt er Ratssteinbruch.";
  if (GEINITZ && j === 1875) text += " Das letzte Jahr für das „Elbthalgebirge“ – was der Belegsammlung noch fehlt, sagt dir der Kustos.";
  if (j === 1911) text += " Im Ratssteinbruch schießen sie die Südwand vor – wer weiß, was dahinter steckt …";
  if (j === 1921) text += " Die Arbeiter im Ratssteinbruch munkeln von Hohlräumen hinter der Südwand. Beim nächsten Schuss dort könnte es so weit sein …";
  if (j === HIST_ENDE && alt === HIST_ENDE) return;

  // Über den Winter sind die Brüche weiter in den Hang gewachsen: die Welt für das neue Jahr bauen (neu laden)
  if (!HEUTE && !TEST && j !== BAUJAHR) {
    STAND.minuten = ZEIT.minuten; STAND.naechsteMeldung = text; speichere();
    $("startUnter").textContent = text; oeffne("start"); location.reload(); return;
  }
  speichere(); meldung(text, 9);
  $("startTitel").textContent = "Plauenscher Grund · " + j;
}
function dresdenSchritt() { felsenkellerSchritt(); kellerSchritt(); saisonSchritt(); if (Math.random() < 0.01) pruefeAuftraege(); }
