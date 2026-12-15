
// ===================== Steine zerklopfen, Funde, Rucksack, Vitrine, Kiste, Droop =====================
// Zschau trägt Fäustel und Meißel. Liegt ein loser Block in Reichweite, wird aus der Hand im Bildmittelpunkt ein Hammer.
// Linksklick oder Enter: Fäustel (schnell, beim Herauslösen kann eine Kristallspitze abbrechen).
// Rechtsklick oder Umschalt+Enter: sanft meißeln (doppelt so viele Schläge, die Kristalle bleiben heil).
// Wo es glitzert, steckt sicher eine Kluft im Block; auch andere Blöcke haben manchmal etwas.
// Funde sind verdreckt: an der Weißeritz oder zu Hause waschen, zu Hause in die Vitrine (je Bruch und Mineral ein Fach)
// oder in die Sammelkiste (Dubletten), bei Droop verkaufen. Der Stand bleibt im Browser gespeichert.

// ----- Spielstand -----
const SPEICHER = HEUTE ? "plauenscher-grund-3d-heute" : GEINITZ ? "plauenscher-grund-3d-geinitz" : "plauenscher-grund-3d";
const STAND = (() => {
  const leer = {rucksack: [], vitrine: {}, kiste: [], geld: 12, naechsteId: 1, abgelegt: [], dach: {}, dachGeprueft: {}, minuten: 0};
  try { return Object.assign(leer, JSON.parse(localStorage.getItem(SPEICHER) || "{}")); } catch (e) { return leer; }
})();
// Die Spielzeit läuft über Sitzungen weiter (alle 10 Sekunden gemerkt)
if (STAND.minuten) ZEIT.minuten = STAND.minuten;
setInterval(() => { STAND.minuten = ZEIT.minuten; speichere(); }, 10000);
/// Zerklopfte Blöcke (von ihrem ursprünglichen Platz) bleiben in allen späteren Jahren weg, auch in der Gegenwart
function merkeZerklopft(b) { if (b.versetzt || !b.id) return; STAND.zerklopft = STAND.zerklopft || []; if (!STAND.zerklopft.includes(b.id)) STAND.zerklopft.push(b.id); }
function speichere() {
  if (window.__keinSpeichern) return;
  try {
    localStorage.setItem(SPEICHER, JSON.stringify(STAND));

    // Zu Zschaus Zeit zugleich das Archiv für die Gegenwart (Museum, Händler) fortschreiben
    if (GEINITZ) localStorage.setItem(ARCHIV.geinitzEigen, JSON.stringify(Object.values(STAND.vitrine).map(s => archivStufe(s, {finder: "H. B. Geinitz"}))));
    else if (!HEUTE) sichereArchiv();
  } catch (e) { /* privat-Modus: ohne Speichern */ }
}
// ----- Archiv für die Gegenwart (wie im 2D-Spiel) -----
// Zschaus Vitrine kommt später ins Museum; was Zschau und Bindrich an Droop verkauft haben, taucht heute mit Fundort, Datum
// und Finder wieder im Handel auf; Gekauftes (von den Brucharbeitern) und Droops unverkaufter Lagerbestand ohne Finder.
const ARCHIV = {geinitzEigen: "plauenscher-grund-3d-geinitz-eigen", geinitz: "plauenscher-grund-3d-geinitz-sammlung", sammlung: "plauenscher-grund-3d-zschau-sammlung", droop: "plauenscher-grund-3d-droop-archiv", jahr: "plauenscher-grund-3d-zschau-jahr"};
const archivStufe = (s, mehr) => Object.assign({m: s.m, q: s.q, bruch: s.bruch, art: s.art, variante: s.variante, begleiter: s.begleiter, baryt: !!s.baryt, falsch: !!s.falsch, datum: s.datum || "", herkunft: s.herkunft || ""}, mehr);
function sichereArchiv() {
  localStorage.setItem(ARCHIV.sammlung, JSON.stringify(Object.values(STAND.vitrine).map(s => archivStufe(s, {finder: sammlerVon(s)}))));
  localStorage.setItem(ARCHIV.droop, JSON.stringify((STAND.droopVerkaeufe || []).concat(STAND.droopLager || [])));
  localStorage.setItem(ARCHIV.jahr, String(jetzt().getFullYear()));
  localStorage.setItem(ARCHIV.geinitz, JSON.stringify(STAND.geinitz || []));
}
function leseArchiv(schluessel, ersatz) { try { return JSON.parse(localStorage.getItem(schluessel) || "null") ?? ersatz; } catch (e) { return ersatz; } }
/// Wer hat das Stück gesammelt? Eigene Funde: Zschau bis 1908, danach Bindrich; heute Juliane
function sammlerVon(s) {
  if (s.finder !== undefined) return s.finder;
  if (s.herkunft !== "selbst") return "";
  if (HEUTE) return "J. Ramm";
  if (GEINITZ) return "H. B. Geinitz";
  const j = +(/(d{4})s*$/.exec(s.datum || "") || [0, jetzt().getFullYear()])[1];
  return j >= BINDRICH_AB ? "J. Bindrich" : "E. F. Zschau";
}
/// Verkauf an Droop merken: eigene Funde mit Finder, gekaufte ohne
function merkeDroopVerkauf(s) {
  if (HEUTE) return;
  STAND.droopVerkaeufe = STAND.droopVerkaeufe || [];
  STAND.droopVerkaeufe.push(archivStufe(s, {id: "droop-" + STAND.naechsteId++, finder: sammlerVon(s), verkauft: datumKurz()}));
}

// ----- Was steckt in den Blöcken? Beim Bau ausgewürfelt, damit das Glitzern stimmt -----
const GLITZER = [];
let GLITZER_MAT = null;
{
  const stern = leinwand(64, 64, (g, w, h) => {
    const v = g.createRadialGradient(32, 32, 0, 32, 32, 30); v.addColorStop(0, "rgba(255,255,255,1)"); v.addColorStop(0.25, "rgba(255,250,230,0.8)"); v.addColorStop(1, "rgba(255,240,200,0)");
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke();
  });
  const glitzerMat = GLITZER_MAT = new THREE.SpriteMaterial({map: stern, transparent: true, depthWrite: false});
  BLOECKE.forEach((b, i) => {
    b.voll = b.schlaege;
    const r = zufallAus(saatAus(b.q.b.id) + b.nr * 7919), minerale = sammelMinerale(b.q.b), kluft = GEINITZ ? [] : (b.q.b.kluft || []).filter(m => MINERALE[m]);
    if (!minerale.length || r() > (b.gr > 0.7 ? 0.38 : 0.16)) return;

    // Meist ein Kluftmineral, sonst irgendeins aus dem Bruch; Qualität wie im 2D-Spiel
    // In R und F liegen auch Plänerbrocken mit Versteinerungen (oben auf dem Syenit)
    const fossil = (b.q.b.fossil || []).filter(m => MINERALE[m]);
    if (GEINITZ && !fossil.length) return;
    const liste = GEINITZ ? minerale : fossil.length && r() < 0.4 ? fossil : kluft.length && r() < 0.75 ? kluft : minerale;
    b.fund = {m: liste[Math.floor(r() * liste.length)], q: zufallsQualitaet(r, b.gr > 1.2 ? 0.08 : 0)};

    // Jeder zweite Fund liegt offen: dann glitzert es oben am Block
    if (r() < 0.5) {
      const s = new THREE.Sprite(glitzerMat.clone()); s.scale.setScalar(0.45); s.position.set(b.x + (r() - 0.5) * b.sx * 0.4, b.y + b.sy * 1.05 + 0.08, b.z + (r() - 0.5) * b.sz * 0.4);
      s.userData = {phase: r() * 6.3, block: b}; scene.add(s); GLITZER.push(s); b.glitzer = s;
    }
  });
}

// ----- Werkzeug im Bild: Fäustel rechts, Meißel links (nur beim Meißeln zu sehen) -----
const faeustel = new THREE.Group(), meissel = new THREE.Group();
{
  const holz = new THREE.MeshLambertMaterial({color: 0x7a5634}), eisen = new THREE.MeshLambertMaterial({color: 0x45464a});
  const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.36, 8), holz), kopf = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.055, 0.055), eisen);
  stiel.position.y = -0.1; kopf.position.y = 0.09;
  faeustel.add(stiel, kopf); faeustel.position.set(0.36, -0.34, -0.62); faeustel.scale.setScalar(0.8); faeustel.rotation.set(0.2, -0.3, -0.35);
  const schaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 6), eisen), schneide = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.04, 0.006), eisen);
  schneide.position.y = 0.13; meissel.add(schaft, schneide); meissel.position.set(-0.2, -0.3, -0.55); meissel.rotation.set(-0.9, 0.2, 0.5); meissel.visible = false;
  camera.add(faeustel, meissel);
}
let schwungBis = 0, schwungDauer = 280;   // Echtzeit (ms), damit ein Schlag unabhängig von der Bildrate gleich lang dauert
const SPLITTER = [];

/// Welcher lose Block liegt vor Zschau in Reichweite?
function zielBlock() {
  const vorn = new THREE.Vector3(); camera.updateMatrixWorld(); camera.getWorldDirection(vorn);
  let bester = null, bestWert = Infinity;
  for (const b of BLOECKE) {
    if (b.weg) continue;
    const dx = b.x - camera.position.x, dy = b.y - camera.position.y, dz = b.z - camera.position.z, d = Math.hypot(dx, dy, dz);
    if (d > 2.4 + b.gr) continue;

    // Nur was ungefähr im Blick liegt (je größer der Block, desto mehr Spielraum)
    const winkel = (dx * vorn.x + dy * vorn.y + dz * vorn.z) / d;
    if (winkel < Math.cos(0.32 + b.gr * 0.12)) continue;
    if (d < bestWert) { bestWert = d; bester = b; }
  }
  return bester;
}

/// Klacken von Stahl auf Stein; beim Meißeln heller und leiser
let klang = null;
function klack(stark, fein) {
  try {
    klang = klang || new AudioContext();
    const n = klang.createBuffer(1, klang.sampleRate * 0.12, klang.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (klang.sampleRate * (fein ? 0.008 : 0.015)));
    const quelle = klang.createBufferSource(), filter = klang.createBiquadFilter(), laut = klang.createGain();
    quelle.buffer = n; filter.type = "bandpass"; filter.frequency.value = fein ? 3800 : stark ? 900 : 2400; laut.gain.value = fein ? 0.35 : stark ? 0.9 : 0.5;
    quelle.connect(filter).connect(laut).connect(klang.destination); quelle.start();
  } catch (e) { /* ohne Ton weiter */ }
}

/// Zuschlagen: sanft = mit dem Meißel
function schlage(sanft) {
  if (BLICK.an) { if (sanft) blickRechts(); else blickLinks(); return; }
  const jetztMs = performance.now();
  if (pausiert || jetztMs < schwungBis) return;

  schwungDauer = sanft ? 420 : 280; schwungBis = jetztMs + schwungDauer;
  meissel.visible = !!sanft;
  const b = zielBlock();
  if (!b) { klack(false, sanft); return; }
  if (brauchtSchein(b.q)) { schwungBis = 0; meldung("Während der Schicht nur mit Erlaubnisschein – der Bruchmeister steht an der Arbeiterhütte (E).", 4); return; }
  if (!verbraucheKraft(sanft)) { schwungBis = 0; meldung(`Du kannst den Fäustel kaum noch heben. Iss eine ${BROT} (B) oder ruh dich zu Hause aus.`, 4); return; }

  b.schlaege -= sanft ? 0.5 : 1;
  b.letzterSanft = !!sanft;
  klack(b.schlaege <= 0, sanft);
  if (b.schlaege > 0) { meldung(sanft ? "Der Meißel setzt eine feine Kerbe …" : b.gr > 1.2 ? "Der Block gibt nicht nach – noch ein paar Schläge." : "Ein Riss läuft durch den Stein …", 2); return; }

  // Block zerfällt: Instanz verschwinden lassen, Kollision lösen, Splitter fliegen; gemerkt, damit er auch später fehlt
  merkeZerklopft(b);
  b.weg = true; if (b.kasten) b.kasten.weg = true; if (b.glitzer) { scene.remove(b.glitzer); b.glitzer = null; }
  const m = new THREE.Matrix4(); m.makeScale(0, 0, 0); b.netz.setMatrixAt(b.index, m); b.netz.instanceMatrix.needsUpdate = true;
  const zahl = Math.min(8, 3 + Math.round(b.gr * 3));
  for (let i = 0; i < zahl; i++) {
    const g = b.gr * (0.22 + Math.random() * 0.22), s = new THREE.Mesh(BLOCK_FORMEN[i % 6], BLOCK_MAT.clone());
    s.material.color.setRGB(...b.farbe); s.scale.set(g * 1.2, g * 0.8, g); s.position.set(b.x, b.y + 0.2, b.z); s.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    const w = Math.random() * Math.PI * 2, v = (sanft ? 0.6 : 1.2) + Math.random() * (sanft ? 1 : 2.2);
    s.userData = {vx: Math.cos(w) * v, vy: 2 + Math.random() * 2.5, vz: Math.sin(w) * v, boden: b.q.sohle + g * 0.35, ruhe: false};
    scene.add(s); SPLITTER.push(s);
  }
  while (SPLITTER.length > 160) scene.remove(SPLITTER.shift());

  if (!b.fund) { meldung("Nur Syenit, nichts drin.", 2); return; }

  // Fund herauslösen: mit dem Fäustel bricht oft eine Spitze ab, mit dem Meißel nicht
  const beschaedigt = !sanft && b.fund.q > 1 && Math.random() < 0.45;
  // Die Stufe fällt aus dem Block und liegt am Boden – aufheben mit der Hand
  const stufe = Object.assign({id: STAND.naechsteId++, m: b.fund.m, q: b.fund.q - (beschaedigt ? 1 : 0), bruch: b.q.b.id, art: MINERALE[b.fund.m].fossil ? "fossil" : "kluft", schmutzig: true, herkunft: "selbst", datum: datumKurz()}, fundZusatz(b.fund.m, b.q.b));
  const hinweis = beschaedigt ? "Mit dem Fäustel herausgeschlagen – dabei ist eine Kristallspitze abgebrochen. Mit dem Meißel (Rechtsklick) wäre das nicht passiert." : sanft ? "Mit dem Meißel sauber herausgelöst." : "Mit dem Fäustel herausgeschlagen – zum Glück ist alles heil geblieben.";
  STAND.abgelegt.push({s: stufe, x: b.x, z: b.z, y: b.q.sohle + 0.02, bruch: b.q.b.id, aktiv: b.q.b.aktiv, tag: tagNummer(), geprueft: tagNummer(), hinweis});
  speichere(); aktualisiereAbgelegt3D();
  meldung(beschaedigt ? "Im Block steckte eine Kluft – da liegt eine Stufe, aber eine Spitze ist abgebrochen." : "Im Block steckte eine Kluft – da liegt eine Stufe!", 4);
}
const datumKurz = () => { const d = jetzt(); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`; };

// ----- Orte: zu Hause, bei Droop, am Wasser -----
const gebaeudeNah = (name, r) => GEBAEUDE.some(g => g.name === name && Math.hypot(g.x - zschau.x, g.z - zschau.z) < r);
const zuHause = () => DRINNEN.raum === "zuhause" || (GEINITZ && DRINNEN.raum === "museum") || (!DRINNEN.an && gebaeudeNah("Zuhause", 32));
const beiDroop = () => DRINNEN.raum === "laden" || (!DRINNEN.an && gebaeudeNah("Carl Droop", 30));
function droopOffen() { const d = jetzt(), h = d.getHours() + d.getMinutes() / 60; return d.getDay() !== 0 && h >= 8 && h < 18; }
const amWasser = () => zuHause() || amFluss(zschau.x, zschau.z).d < TAL.bett + 4.5;

// ----- Gewicht und Preise wie im 2D-Spiel -----
const RUCKSACK_MAX = 15;
function gewichtVon(s) { const basis = {kluft: 1.2, peg: 2.2, erz: 1.8, syenit: 2.6, halde: 0.9, fossil: 0.8}[s.art || (MINERALE[s.m].fossil ? "fossil" : "kluft")] || 1.2; return Math.round(basis * (0.7 + 0.15 * s.q) * 10) / 10; }
const rucksackGewicht = () => STAND.rucksack.reduce((summe, s) => summe + gewichtVon(s), 0);
function passtInRucksack(s) { if (rucksackGewicht() + gewichtVon(s) <= RUCKSACK_MAX) return true; meldung(`Das passt nicht mehr in deinen Rucksack (${komma(rucksackGewicht())} von ${RUCKSACK_MAX} kg).`); return false; }
function ankaufPreis(s) { return Math.max(1, Math.round(MINERALE[s.m].wert * Q_FAKTOR[s.q] * 0.6 * (s.begleiter ? 1.4 : 1) * (s.schmutzig ? 0.7 : 1))); }
const komma = (v, n = 1) => v.toFixed(n).replace(".", ",");
const fachSchluessel = (s) => s.begleiter ? "P:" + s.bruch + ":" + s.m + "+" + s.begleiter : s.bruch + ":" + s.m;

// ----- Rucksack, Vitrine und Sammelkiste -----
function zeigeRucksackPanel(fokus) {
  const ziel = $("rucksackInhalt"); ziel.innerHTML = "";
  const daheim = zuHause(), droop = beiDroop() && droopOffen(), wasser = amWasser(), gewicht = rucksackGewicht();
  const ort = daheim ? "Du bist zu Hause: Vitrine und Sammelkiste stehen bereit, waschen geht in der Waschschüssel." : droop ? "Du bist bei Carl Droop – er kauft Stufen an." : beiDroop() ? "Droops Laden hat zu (werktags 8–18 Uhr)." : wasser ? "Du stehst an der Weißeritz – hier kannst du waschen." : "Waschen an der Weißeritz, Vitrine und Kiste zu Hause, verkaufen bei Droop.";
  ziel.insertAdjacentHTML("beforeend", `<p class="klein">Gewicht ${komma(gewicht)} von ${RUCKSACK_MAX} kg · Geld ${komma(STAND.geld, 2)} ${WAEHRUNG} · ${ort}</p><div class="fortschritt"><i style="width:${Math.min(100, Math.round(gewicht / RUCKSACK_MAX * 100))}%;${gewicht > RUCKSACK_MAX * 0.85 ? "background:#b0401e" : ""}"></i></div>`);

  const zeile = (s, knoepfe, ziel) => {
    const z = document.createElement("div"); z.className = "zeile"; z.append(stufenFoto(s, 52));
    const t = document.createElement("div"); t.className = "text";
    t.innerHTML = `${maskiere(stufenTitel(s))}${s.schmutzig ? ' <span class="klein">(verdreckt)</span>' : ""} · ${maskiere(s.bruch)}<br><span class="sterne">${sterne(s.q)}</span> <span class="klein">${komma(gewichtVon(s))} kg · ${maskiere(s.datum || "")}</span>`;
    const kn = document.createElement("div"); kn.className = "knoepfe";
    for (const [text, aktion, an = true, leise = true] of knoepfe) { const b = document.createElement("button"); b.className = "klein" + (leise ? " leise" : ""); b.textContent = text; b.disabled = !an; b.onclick = aktion; kn.append(b); }
    z.append(t, kn); ziel.append(z);
  };

  // Rucksack
  if (!STAND.rucksack.length) ziel.insertAdjacentHTML("beforeend", '<p class="klein">Noch leer. Klopf lose Blöcke in den Brüchen auf – wo es glitzert, steckt eine Kluft darin.</p>');
  STAND.rucksack.forEach(s => zeile(s, [
    ["Ansehen", () => betrachte(s, {zurueck: () => zeigeRucksackPanel()})],
    ...(s.schmutzig ? [["Waschen", () => wasche(s), wasser]] : []),
    ["In die Vitrine", () => inVitrine(s), daheim, false],
    ["In die Kiste", () => inKiste(s), daheim],
    ...(droop ? [[`Verkaufen (${ankaufPreis(s)} ${WAEHRUNG_KURZ})`, () => verkaufe(s, STAND.rucksack), true, false]] : []),
    ...(imBruchJetzt() ? [["Hier ablegen", () => legeAb(s)]] : []),
    ...(beiDerBude() ? [["Aufs Dach", () => aufsDach(s)]] : []),
    ["Wegwerfen", (e) => { if (e.target.dataset.sicher) { STAND.rucksack = STAND.rucksack.filter(x => x !== s); speichere(); zeigeRucksackPanel(); zeigeHudRucksack(); } else { e.target.dataset.sicher = 1; e.target.textContent = "Wirklich?"; } }]
  ], ziel));

  // An der Arbeiterhütte: was oben auf dem Strohdach liegt
  const bude = beiDerBude();
  if (bude) {
    const d = document.createElement("div"); d.className = "abschnitt"; const liste = STAND.dach[bude.q.b.id] || [];
    d.innerHTML = `<h3>Auf dem Strohdach der Arbeiterhütte</h3><p class="klein">${liste.length ? liste.length + " Stufen – dort sucht kein Sammler, nur sonntags kommen manchmal Ausflügler vorbei." : "Nichts. Die Arbeiter legen dir Stufen hinauf, die du später abholst."}</p>`;
    liste.forEach(s => zeile(s, [["Ansehen", () => betrachte(s, {zurueck: () => zeigeRucksackPanel()})], ["Vom Dach holen", () => vomDach(s)]], d));
    ziel.append(d);
  }

  // Zu Hause: Vitrine (je Bruch und Mineral ein Fach) und Sammelkiste (Dubletten zum Tauschen und Verkaufen)
  if (daheim || droop) {
    const vitrine = Object.values(STAND.vitrine);
    const v = document.createElement("div"); v.className = "abschnitt";
    v.innerHTML = `<h3>Vitrine</h3><p class="klein">${vitrine.length} Fächer belegt – je Bruch und Mineral das beste Stück, mit Etikett.</p>`;
    if (daheim) vitrine.sort((a, b) => a.bruch.localeCompare(b.bruch)).forEach(s => zeile(s, [["Ansehen", () => betrachte(s, {zurueck: () => zeigeRucksackPanel()})], ["Herausnehmen", () => ausVitrine(s)]], v));
    else v.insertAdjacentHTML("beforeend", '<p class="klein">Die Vitrine steht zu Hause.</p>');
    ziel.append(v);

    const k = document.createElement("div"); k.className = "abschnitt";
    k.innerHTML = `<h3>Sammelkiste</h3><p class="klein">${STAND.kiste.length ? STAND.kiste.length + " Dubletten" : "Leer – zu Hause legst du Stücke aus dem Rucksack hinein."}${droop ? " Droop kauft auch aus der Kiste (er holt sie ab)." : ""}</p>`;
    STAND.kiste.forEach(s => zeile(s, [["Ansehen", () => betrachte(s, {zurueck: () => zeigeRucksackPanel()})], ...(daheim ? [["In den Rucksack", () => ausKiste(s)]] : []), ...(droop ? [[`Verkaufen (${ankaufPreis(s)} ${WAEHRUNG_KURZ})`, () => verkaufe(s, STAND.kiste), true, false]] : [])], k));
    ziel.append(k);
  }
  oeffne("rucksackPanel");
  if (fokus) { const h = [...ziel.querySelectorAll("h3")].find(x => x.textContent.startsWith(fokus)); if (h) h.scrollIntoView({block: "start"}); }
}
function nachAenderung(text) { speichere(); zeigeHudRucksack(); aktualisiereAnzeigen3D(); zeigeRucksackPanel(); if (text) meldung(text, 4); }

/// Waschen: Lehm und Grus ab; Fossilien im weichen Pläner leiden manchmal
function wasche(s) {
  if (!amWasser()) { meldung("Zum Waschen brauchst du Wasser: geh ans Ufer der Weißeritz oder wasch zu Hause in der Waschschüssel."); return; }
  ZEIT.minuten += 10; s.schmutzig = false;
  if (MINERALE[s.m].fossil && s.q > 1 && Math.random() < 0.25) { s.q--; nachAenderung(`Beim Waschen ist am ${MINERALE[s.m].name} etwas vom weichen Pläner abgebröckelt – jetzt ${s.q} Sterne.`); }
  else nachAenderung(`${stufenTitel(s)} ist gewaschen – jetzt sieht man die Kristalle richtig. Das Stück ist mehr wert.`);
}
/// In die Vitrine: je Fach das bessere Stück; das schwächere kommt zurück in den Rucksack
function inVitrine(s) {
  if (!HEUTE && !GEINITZ && MINERALE[s.m].fossil) { meldung(`Versteinerungen sammelt ${SPIELER()} nicht – die kauft Professor Geinitz (Museum, Isis-Abend). Bis dahin kann das Stück in die Sammelkiste.`, 6); return; }
  const schluessel = fachSchluessel(s), alt = STAND.vitrine[schluessel];
  if (alt && alt.q >= s.q) { meldung(`In der Vitrine liegt schon ${stufenTitel(alt)} aus ${s.bruch} mit ${alt.q} Sternen – dieses ist nicht besser. Leg es in die Sammelkiste.`, 5); return; }
  STAND.rucksack = STAND.rucksack.filter(x => x !== s);
  if (alt) STAND.rucksack.push(alt);
  STAND.vitrine[schluessel] = s;
  nachAenderung(`${stufenTitel(s)} ${imBruchText(s.bruch)} steht jetzt mit Etikett in der Vitrine${s.schmutzig ? " – gewaschen sähe es schöner aus" : ""}.${alt ? " Das schwächere Stück ist zurück im Rucksack." : ""}`);
}
function ausVitrine(s) {
  if (!passtInRucksack(s)) return;
  const schluessel = Object.keys(STAND.vitrine).find(k => STAND.vitrine[k] === s);
  delete STAND.vitrine[schluessel]; STAND.rucksack.push(s);
  nachAenderung(`${stufenTitel(s)} aus der Vitrine genommen und in den Rucksack gesteckt.`);
}
function inKiste(s) { STAND.rucksack = STAND.rucksack.filter(x => x !== s); STAND.kiste.push(s); nachAenderung(`${stufenTitel(s)} liegt jetzt in der Sammelkiste – zum Tauschen und Verkaufen.`); }
function ausKiste(s) { if (!passtInRucksack(s)) return; STAND.kiste = STAND.kiste.filter(x => x !== s); STAND.rucksack.push(s); nachAenderung(""); }
function verkaufe(s, liste) {
  const preis = ankaufPreis(s); STAND.geld += preis; merkeDroopVerkauf(s);
  if (liste === STAND.rucksack) STAND.rucksack = STAND.rucksack.filter(x => x !== s); else STAND.kiste = STAND.kiste.filter(x => x !== s);
  nachAenderung(`Droop nimmt ${stufenTitel(s)} für ${preis} ${WAEHRUNG_KURZ}${s.schmutzig ? " – „Gewaschen hätte ich mehr gegeben.“" : "."}`);
}
function zeigeHudRucksack() {
  const r = $("rucksack"); r.hidden = false;
  const q = !DRINNEN.an && bruchBereich(zschau.x, zschau.z), schein = q && q.b.aktiv && typeof BETREIBER_BEREIT !== "undefined" ? (hatErlaubnis(q) ? " · ✓ Schein" : istSchicht() ? " · ✗ kein Schein" : "") : "";
  r.textContent = `🎒 ${STAND.rucksack.length} ${STAND.rucksack.length === 1 ? "Stufe" : "Stufen"} · ${komma(rucksackGewicht())} kg · ${komma(STAND.geld, 2)} ${WAEHRUNG_KURZ} · Kraft ${Math.max(0, Math.round(STAND.kraft ?? 100))} % · ${STAND.bemmen ?? 3} ${(STAND.bemmen ?? 3) === 1 ? BROT : BROTE}${schein}`;
}
zeigeHudRucksack();
PANELE.push("rucksackPanel");
$("rucksackZu").onclick = schliesse;
// Neues Spiel: zweimal klicken, dann ist der Spielstand gelöscht und es geht von vorn los (4. Mai 1891)
$("neuesSpiel").onclick = (e) => {
  if (!e.target.dataset.sicher) { e.target.dataset.sicher = 1; e.target.textContent = "Wirklich alles löschen?"; return; }
  window.__keinSpeichern = true; try { localStorage.removeItem(SPEICHER); } catch (f) { /* egal */ } location.reload();
};

/// Je Bild: Werkzeugschwung, Splitter fallen lassen, Glitzern, Hand oder Hammer im Bildmittelpunkt
function klopfSchritt(dt) {
  const t = Math.max(0, schwungBis - performance.now()) / schwungDauer, bogen = Math.sin(t * Math.PI);
  faeustel.rotation.x = 0.2 - bogen * 1.3; faeustel.position.y = -0.34 + bogen * 0.08;
  if (meissel.visible) { meissel.position.z = -0.55 - bogen * 0.06; if (t <= 0) meissel.visible = false; }

  for (const s of SPLITTER) {
    const u = s.userData;
    if (u.ruhe) continue;
    u.vy -= 9.8 * dt; s.position.x += u.vx * dt; s.position.y += u.vy * dt; s.position.z += u.vz * dt; s.rotation.x += dt * 4; s.rotation.z += dt * 3;
    if (s.position.y < u.boden) { s.position.y = u.boden; u.vy *= -0.3; u.vx *= 0.5; u.vz *= 0.5; if (Math.abs(u.vy) < 0.6) u.ruhe = true; }
  }

  // Glitzern: kurz aufblitzen, nachts kaum (ohne Lampe)
  const hell = uhrStunden() > 5.5 && uhrStunden() < 20.5 ? 1 : zschau.lampe ? 0.6 : 0.1;
  for (const g of GLITZER) { const p = Math.max(0, Math.sin(laufzeit * 2.2 + g.userData.phase)) ** 4; g.material.opacity = hell * (0.2 + 0.8 * p); g.scale.setScalar(0.3 + 0.3 * p); }

  const handZiel = BLICK.an ? null : zielInteraktion(), ziel = handZiel || BLICK.an ? null : zielBlock(), fk = $("fadenkreuz"), zeichen = handZiel ? "👆" : ziel ? "🔨" : "✋";
  if (fk.textContent !== zeichen) fk.textContent = zeichen;
  // Fortschritt am Block: gefüllte Kästchen = schon geschafft
  const fortschritt = ziel ? "■".repeat(Math.round((ziel.voll - ziel.schlaege) * 2)) + "□".repeat(Math.max(0, Math.round(ziel.schlaege * 2))) : "";
  const hinweis = handZiel ? "E: " + handZiel.text : ziel ? `${ziel.glitzer ? "Da glitzert etwas! " : ""}${fortschritt}  ·  Linksklick klopfen · Rechtsklick sanft meißeln (Taste gedrückt halten)` : "";
  if (ziel && !pausiert && (MAUS.links || MAUS.rechts) && document.pointerLockElement === canvas) schlage(MAUS.rechts && !MAUS.links);
  if ($("hinweis").textContent !== hinweis) $("hinweis").textContent = hinweis;
}

addEventListener("keydown", (e) => {
  if ((e.code === "Enter" || e.code === "NumpadEnter") && $("start").hidden && !pausiert) { schlage(e.shiftKey); e.preventDefault(); }
  // E: aufheben, Türen öffnen, Vitrine, Kiste, Hütte – beim Betrachten: einstecken bzw. zurück
  if (e.code === "KeyE" && $("start").hidden && !pausiert) { if (BLICK.an) blickLinks(); else { const ziel = zielInteraktion(); if (ziel) ziel.aktion(); } }
  if (e.code === "KeyQ" && BLICK.an) { const liegen = BLICK.neu, kauf = BLICK.preis; beendeBetrachten(!liegen); if (kauf) meldung("Steinbrecher: „Dann eben nicht. Der Droop zahlt auch.“", 3); else if (liegen) meldung("Liegen gelassen – die Stufe bleibt hier, bis ein anderer Sammler kommt.", 3); }
  if (e.code === "KeyR" && $("start").hidden) { if ($("rucksackPanel").hidden) zeigeRucksackPanel(); else schliesse(); }
  if (e.code === "Escape" && !$("rucksackPanel").hidden) schliesse();
});
// Maustaste halten = weiterklopfen bzw. weitermeißeln (wie „Dauerhauen“ im 2D-Spiel)
const MAUS = {links: false, rechts: false};
canvas.addEventListener("mousedown", (e) => { if (document.pointerLockElement === canvas && (e.button === 0 || e.button === 2)) { if (e.button === 0) MAUS.links = true; else MAUS.rechts = true; schlage(e.button === 2); } });
addEventListener("mouseup", (e) => { if (e.button === 0) MAUS.links = false; if (e.button === 2) MAUS.rechts = false; });
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
