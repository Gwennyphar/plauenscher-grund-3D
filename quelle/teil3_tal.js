
// ===================== Grundlagen: Renderer, Licht, Zufall =====================

let saat = 1891;
function zufall() { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; }

// ===================== Baujahr: für welches Jahr wird die Welt gebaut? =====================
// Die Brüche fressen sich Jahr für Jahr in den Hang, Straße, Bahn und Tunnel kommen und gehen. Gebaut wird die Welt für das
// Jahr des Spielstands; beim Saisonwechsel lädt das Spiel neu (siehe saisonSchritt). Test: ?jahr=1860
const BAUJAHR = (() => {
  if (HEUTE) return 2026;
  if (GEINITZ) {
    try { const s = JSON.parse(localStorage.getItem("plauenscher-grund-3d-geinitz") || "{}"), tag = Math.floor(((s.minuten || 0) + 390) / 1440); return Math.min(1875, 1871 + Math.floor(tag / 7)); } catch (e) { return 1871; }
  }
  if (param.has("jahr")) return +param.get("jahr");
  try {
    const s = JSON.parse(localStorage.getItem("plauenscher-grund-3d") || "{}"), tag = Math.floor(((s.minuten || 0) + 390) / 1440);
    return Math.min(1921, 1891 + Math.floor(tag / 7));
  } catch (e) { return 1891; }
})();
const STRASSE_AB = 1809;

// Zerklopfte Blöcke bleiben weg – über alle Jahre bis in die Gegenwart (was Zschau und Bindrich liegen ließen, liegt heute noch da)
const ZERKLOPFT = new Set();
for (const schluessel of HEUTE ? ["plauenscher-grund-3d-geinitz", "plauenscher-grund-3d", "plauenscher-grund-3d-heute"] : GEINITZ ? ["plauenscher-grund-3d-geinitz"] : ["plauenscher-grund-3d-geinitz", "plauenscher-grund-3d"]) {
  try { for (const id of JSON.parse(localStorage.getItem(schluessel) || "{}").zerklopft || []) ZERKLOPFT.add(id); } catch (e) { /* ohne Stand */ }
}
// Eigener, fester Zufall je Bruch: so liegen die Blöcke in jedem Jahr an derselben Stelle
function festerZufall(text) { let x = 2166136261; for (const z of text) x = Math.imul(x ^ z.charCodeAt(0), 16777619); x >>>= 0; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; }

const canvas = $("c");
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa8bccb);
scene.fog = new THREE.Fog(0xa8bccb, 120, 900);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 3000);
scene.add(camera);
addEventListener("resize", () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
const himmelLicht = new THREE.HemisphereLight(0xdfe8f0, 0x5a5040, 1.3); scene.add(himmelLicht);
const sonne = new THREE.DirectionalLight(0xfff2dc, 1.6); scene.add(sonne); scene.add(sonne.target);

function leinwand(w, h, mal) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  mal(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ===================== Karte → Welt =====================
// Das Tal verdichtet auf die Hälfte (echt rund 2,5 km von Potschappel bis Plauen, hier gut 1,2 km).
// Norden ist -z, Osten +x. Jeder Bruch und jeder Ort liegt an seiner echten relativen Stelle.
const MASS = 0.5, MITTE = {lat: 51.0232, lng: 13.689};
const welt = (lat, lng) => ({x: (lng - MITTE.lng) * 111320 * Math.cos(MITTE.lat * Math.PI / 180) * MASS, z: -(lat - MITTE.lat) * 111320 * MASS});
const FLUSS = WEISSERITZ.map(([lng, lat]) => welt(lat, lng));

// Abstand zur Weißeritz, mit nächstem Punkt und Richtung des Flusses dort
function amFluss(x, z) {
  let best = {d: Infinity};
  for (let i = 0; i + 1 < FLUSS.length; i++) {
    const a = FLUSS[i], b = FLUSS[i + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)), px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best.d) { const l = Math.sqrt(l2); best = {d, x: px, z: pz, tx: dx / l, tz: dz / l, seite: Math.sign((x - a.x) * dz - (z - a.z) * dx) || 1}; }
  }
  return best;
}

// ===================== Gelände =====================
// Querschnitt durchs Tal: Flussbett, flache Aue mit Straße und Bahn, steile Syenithänge, oben die Hochfläche
const TAL = {bett: 8, aue: 40, hang: 115, hoch: 48};
// Mühlen an der Weißeritz: das Mühlhaus steht am Hangfuß des Ufers gegenüber dem Kartenpunkt (so standen sie im Spiel immer).
// Die Garnisonmühle (ehem. Militärmühle) steht am rechten Ufer, gegenüber den Begerbrüchen: bei ihr gilt die Seite des Kartenpunkts.
const MUEHLEN = [["Bienertmühle", 51.0278, 13.7003, true], ["Königsmühle", 51.0236, 13.6990, false], ["Neumühle", 51.0228, 13.6944, false], ["Garnisonmühle", 51.0210, 13.6870, true, true]];
function muehlLage(lat, lng, gross, amPunkt = false) {
  const p = welt(lat, lng), f = amFluss(p.x, p.z), seite = amPunkt ? 1 : -1, nx = seite * (p.x - f.x) / (f.d || 1), nz = seite * (p.z - f.z) / (f.d || 1), tief = gross ? 6 : 4.5;
  return {f, nx, nz, tief, x: f.x + nx * (TAL.aue - tief - 2), z: f.z + nz * (TAL.aue - tief - 2)};
}

// Am linken Ufer (in Flussrichtung, Seite des Ratssteinbruchs) gab es zu Zschaus Zeit weder Straße noch Bahn: dort reichen
// die Brüche vorn bis an die Weißeritz. Die Straße kam erst später, als der Abbau tiefer in den Hang ging (heute).
// Bis 1890 reicht der Fels am linken Ufer bis ans Wasser und die Brüche stehen ganz vorn an der Weißeritz. Ab 1891 weichen
// Hangfuß und Brüche (Öffnung und Rückwand) Jahr für Jahr (je Saison) in den Hang zurück, bis 1921 auf den alten Rand der Aue. Um die Mühlen bleibt
// die Aue wie sie war; steht vor einem Bruch eine Mühle, endet er wie bisher hinter ihr.
const LINKS_BIS_ANS_WASSER = !HEUTE, UFER_RAND = TAL.bett + 3, UFER_RUECKZUG = [1890, 1921];
function uferOeffnung() {
  const [von, bis] = UFER_RUECKZUG, t = Math.max(0, Math.min(1, (BAUJAHR - von) / (bis - von)));
  return UFER_RAND + (TAL.aue - 4 - UFER_RAND) * t;
}
const MUEHL_HAEUSER = MUEHLEN.map(([, ...m]) => muehlLage(...m));
// Breite der Aue an dieser Stelle: am linken Ufer bis 1890 nur ein Uferstreifen, um die Mühlen herum die volle Aue
function aueBreite(x, z, f) {
  if (!LINKS_BIS_ANS_WASSER || f.seite <= 0) return TAL.aue;
  let breite = uferOeffnung() + 4;
  for (const m of MUEHL_HAEUSER) {
    const t = Math.max(0, Math.min(1, (Math.hypot(x - m.x, z - m.z) - 30) / 25));
    breite = Math.max(breite, TAL.aue + (breite - TAL.aue) * t);
  }
  return breite;
}
// Bauplätze: um Wohnung, Droop und Museum ist der Hang eingeebnet, damit die Haustür auf dem Boden steht
const BAUPLAETZE = [];
function hoeheTal(x, z) {
  let h = hoeheTalRoh(x, z);
  for (const p of BAUPLAETZE) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > p.r + 14) continue;

    // Innen ganz eben, nach außen weich in den Hang übergehend
    const t = d < p.r ? 1 : 1 - (d - p.r) / 14, s = t * t * (3 - 2 * t);
    h += (p.h - h) * s;
  }
  return h;
}
function hoeheTalRoh(x, z) {
  const f = amFluss(x, z), d = f.d, aue = aueBreite(x, z, f);
  const rau = Math.sin(x * 0.031 + z * 0.017) * 2.2 + Math.sin(x * 0.083 - z * 0.061) * 0.9;
  if (d < TAL.bett) return -1.8 + (d / TAL.bett) * 1.3;
  if (d < aue) return Math.max(0, (d - TAL.bett) / (aue - TAL.bett)) * 0.6;
  if (d < TAL.hang) { const t = (d - aue) / (TAL.hang - aue), s = t * t * (3 - 2 * t); return 0.6 + s * TAL.hoch + rau * s; }
  return 0.6 + TAL.hoch + rau + Math.sin(x * 0.009) * 3;
}
// Plauen liegt oben auf der Hochfläche über dem Hang: Orte, die auf der Karte am Hang landen, rücken über die Talkante
function aufHochflaeche(p, abstand = 18) {
  const f = amFluss(p.x, p.z);
  if (f.d >= TAL.hang + abstand) return p;
  const ux = (p.x - f.x) / (f.d || 1), uz = (p.z - f.z) / (f.d || 1);
  return {x: f.x + ux * (TAL.hang + abstand), z: f.z + uz * (TAL.hang + abstand)};
}
const STADT_ORTE = {};
for (const [id, r] of [["zuhause", 11], ["dresden", 11], ["zwinger", 20]]) {
  const o = ORTE.find(q => q.id === id);
  if (!o) continue;

  // Heute wohnt Juliane nahe Dölzschen
  const p = aufHochflaeche(HEUTE && o.latHeute ? welt(o.latHeute, o.lngHeute) : welt(o.lat, o.lng)), h = hoeheTalRoh(p.x, p.z);
  STADT_ORTE[id] = p;

  BAUPLAETZE.push({x: p.x, z: p.z, r, h: Math.max(0.6, h)});
}

// Die Brüche: Gruben in den Hang, die Öffnung zur Aue, hinten und seitlich die Bruchwand.
// Der Ratssteinbruch ist der größte, der Forsthausbruch groß; stillgelegte sind kleiner und verwachsen.
const WAND = 8, ECKE = 5, STUFE = 12, STUFE_VOR = 1.6;
// Vortrieb: Anfangs stand die Felswand fast vorn an der Aue (bis ans Gras), dann fraß sich der Bruch in den Hang.
// [Beginn des großen Abbaus, Ende, Endtiefe in m]; die Tiefe wächst gleichmäßig von 22 m bis zur Endtiefe. Der Beginn liegt
// so, dass man den Vortrieb in der Spielzeit sieht: der Ratssteinbruch ist 1871 gut 40 m tief, 1891 knapp 60 m, 1921 an die 80 m.
// Die Begerbrüche (D) reichen am Ende bis an die Talkante – hohe Wände mit der Begerburg obendrauf.
const ABBAU = {R: [1840, 1938, 92], F: [1840, 1930, 74], D1: [1850, 1930, 80], D2: [1850, 1925, 82], D3: [1850, 1930, 80], D4: [1850, 1930, 78], D5: [1850, 1930, 76], D6: [1850, 1932, 74],
  G: [1855, 1932, 52], H: [1860, 1960, 54], L: [1860, 1960, 52], J1: [1850, 1930, 50], J2: [1850, 1932, 54], N: [1850, 1930, 46], C: [1860, 1932, 46], B: [1780, 1870, 34], K: [1760, 1860, 26], X: [1790, 1880, 34]};
function abbauTiefe(id) {
  const [von, bis, ende] = ABBAU[id] || [1850, 1930, 44], t = Math.max(0, Math.min(1, (BAUJAHR - von) / (bis - von)));
  return Math.min(ende, 22 + (ende - 22) * t);
}
const BRUCH_ORTE = BRUECHE.map(b => {
  const p = welt(b.lat, b.lng), f = amFluss(p.x, p.z), ux = (p.x - f.x) / (f.d || 1), uz = (p.z - f.z) / (f.d || 1);
  const breite = b.id === "R" ? 95 : b.id === "F" ? 70 : b.aktiv ? 48 : 34, abbau = abbauTiefe(b.id), endTiefe = (ABBAU[b.id] || [0, 0, 44])[2];
  const vorn = TAL.aue - 4, links = f.seite > 0;

  // Mühle davor? Dann liegt ihr Haus quer zum Bruch innerhalb seiner Breite und vor seiner alten Öffnung
  const muehleDavor = MUEHL_HAEUSER.some(m => { const dx = m.x - f.x, dz = m.z - f.z, a = dx * ux + dz * uz, s = -dx * uz + dz * ux; return a > 0 && a < vorn + 4 && Math.abs(s) < breite / 2 + 14; });
  const offen = LINKS_BIS_ANS_WASSER && links && !muehleDavor ? uferOeffnung() : vorn, tiefe = abbau;
  const mx = f.x + ux * (offen + tiefe / 2), mz = f.z + uz * (offen + tiefe / 2);

  // Fester Bezugspunkt vorn in der Mitte (wandert nicht mit dem Vortrieb): daran hängen die Blöcke
  return {b, x: mx, z: mz, ux, uz, breite, tiefe, abbau, links, endTiefe, grundBreite: breite, ox: f.x + ux * vorn, oz: f.z + uz * vorn, sohle: 1.0, fx: f.x, fz: f.z, offen, eingang: {x: f.x + ux * (offen + 2), z: f.z + uz * (offen + 2)}};
});
// Der Bruch an der Königsmühle liegt nicht unten in der Aue, sondern am Forsthausbruch oben über dem Westausgang
// des Felssporns, durch den heute der Straßentunnel führt. Seine Sohle liegt deshalb oben auf dem Sporn.
{
  const k = BRUCH_ORTE.find(q => q.b.id === "K"), vorn = 30;
  k.breite = 30; k.tiefe = k.abbau = 26; k.sohle = 12.5;
  const fuss = amFluss(k.eingang.x, k.eingang.z);
  k.x = fuss.x + k.ux * (vorn + k.tiefe / 2); k.z = fuss.z + k.uz * (vorn + k.tiefe / 2);
  k.eingang = {x: fuss.x + k.ux * (vorn + 2), z: fuss.z + k.uz * (vorn + 2)};
  k.ox = fuss.x + k.ux * vorn; k.oz = fuss.z + k.uz * vorn; k.endTiefe = k.tiefe; k.offen = vorn;
}

// Liegen gleich große Brüche Wand an Wand (die Dölzschener D1–D6), sind sie längst zusammengewachsen: die Gruben werden so
// verbreitert, dass sie sich überlappen; wo eine Wand in der Nachbargrube stünde, entfällt sie (siehe felswand).
// Nur bei gleicher Art, ähnlicher Größe und gleicher Sohle – der Ratssteinbruch und der kleine Bruch daneben bleiben getrennt.
for (const q of BRUCH_ORTE) for (const o of BRUCH_ORTE) {
  if (o === q || o.b.aktiv !== q.b.aktiv || o.sohle !== q.sohle) continue;
  const flaeche = (q.breite * q.abbau) / (o.breite * o.abbau);
  if (flaeche > 2 || flaeche < 0.5) continue;

  const {a, s} = bruchLokal(q, o.x, o.z), luecke = Math.abs(s) - (q.breite + o.breite) / 2;
  if (Math.abs(a) < 25 && luecke < 24) q.breite = Math.max(q.breite, Math.abs(s) + 2 * WAND + 14);
}
// Nach dem Zusammenwachsen sind manche Gruben breiter: liegt jetzt ein Mühlhaus darin, bleibt der Bruch hinter der Aue
for (const q of BRUCH_ORTE) {
  const vorn = TAL.aue - 4;
  if (q.offen >= vorn || !MUEHL_HAEUSER.some(m => { const {a, s} = bruchLokal(q, m.x, m.z); return Math.abs(a) < q.tiefe / 2 + 10 && Math.abs(s) < q.breite / 2 + 10; })) continue;

  q.offen = vorn; q.x = q.fx + q.ux * (vorn + q.tiefe / 2); q.z = q.fz + q.uz * (vorn + q.tiefe / 2);
  q.eingang = {x: q.fx + q.ux * (vorn + 2), z: q.fz + q.uz * (vorn + 2)};
}
// Heute hat der Ratssteinbruch auch die Südwand weit zurückgebaut: Wo die Kristallkeller waren, ist nur noch Luft
if (HEUTE) {
  const R = BRUCH_ORTE.find(q => q.b.id === "R"), sued = R.ux > 0 ? 1 : -1, X = 11;
  R.x += -R.uz * sued * X; R.z += R.ux * sued * X; R.breite += 2 * X;
}
// Die Begerburg steht oben an der Talkante, genau über der Rückwand der Begerbrüche (Bauplatz eingeebnet)
const BEGERBURG = (() => {
  const d2 = BRUCH_ORTE.find(q => q.b.id === "D2"), ab = d2.endTiefe - WAND + 10, x = d2.ox + d2.ux * ab, z = d2.oz + d2.uz * ab;
  BAUPLAETZE.push({x, z, r: 8, h: hoeheTalRoh(x, z)});
  return {x, z, ux: d2.ux, uz: d2.uz};
})();
// Heute liegt an den alten Wänden meterhoch Hangschutt und Geröll, zur Bruchmitte flach auslaufend.
// Wo heute gearbeitet oder geklettert wird, ist der Fuß weitgehend geräumt; der Pläner-Bruch ist verfüllt.
const SCHUTT_ANTEIL = {D2: 0.05, D3: 0.05, H: 0.15, L: 0.2, D1: 0.25, J2: 0.3, X: 1.6};
function schuttHoehe(q, x, z, innen) {
  if (!HEUTE) return 0;
  const anteil = SCHUTT_ANTEIL[q.b.id] ?? 1, wand = Math.max(0, hoeheTal(x, z) - q.sohle);
  const kopf = Math.min(15, wand * 0.34) * anteil, flach = Math.max(0, innen - 1.5) * 0.6;
  const s = kopf - flach;
  if (s <= 0) return 0;

  // Unruhiger Schuttkegel: Rinnen und Buckel
  return s * (0.88 + 0.12 * Math.sin(x * 0.37 + z * 0.23) * Math.sin(x * 0.11 - z * 0.29));
}
// Boden im Bruch: Sohle, heute plus Hangschutt
const bruchBoden = (q, x, z) => q.sohle + schuttHoehe(q, x, z, bruchInnen(q, x, z));
const bruchBereich = (x, z) => imBruch(x, z);

// Liegt (x, z) in einem Bruch? Liegen zwei Gruben dicht beieinander, gilt die, in der man tiefer drin steht
function imBruch(x, z) {
  let bester = null, tiefste = -Infinity;
  for (const q of BRUCH_ORTE) {
    const dx = x - q.x, dz = z - q.z, a = dx * q.ux + dz * q.uz, s = -dx * q.uz + dz * q.ux;
    if (Math.abs(a) >= q.tiefe / 2 || Math.abs(s) >= q.breite / 2) continue;

    const innen = bruchInnen(q, x, z);
    if (innen > tiefste) { tiefste = innen; bester = q; }
  }
  return bester;
}
// Die Bruchwand selbst ist ein eigenes Felsnetz (siehe "Felswände"). Ihr Fuß verläuft WAND Meter innerhalb des Bruchrands,
// die Ecken hinten sind gerundet. bruchInnen sagt, wie weit (x, z) vor diesem Wandfuß liegt (negativ: im Fels oder dahinter).
// Zur Aue hin ist der Bruch offen, also zählen nur Rückwand und Seiten.
function bruchLokal(q, x, z) { const dx = x - q.x, dz = z - q.z; return {a: dx * q.ux + dz * q.uz, s: -dx * q.uz + dz * q.ux}; }
function bruchInnen(q, x, z) {
  const {a, s} = bruchLokal(q, x, z), A = q.tiefe / 2 - WAND, S = q.breite / 2 - WAND, sa = Math.abs(s);
  if (a > A - ECKE && sa > S - ECKE) return ECKE - Math.hypot(a - (A - ECKE), sa - (S - ECKE));
  return Math.min(A - a, S - sa);
}
// Wie weit ragt die Wand am Fuß vor? In Betrieb: je 12 m Wandhöhe eine Abbausohle, die untere steht 1,6 m weiter vor
const sohlenZahl = (q, h) => q.b.aktiv ? Math.max(1, Math.ceil((h - q.sohle) / STUFE)) : 1;
const wandVor = (q, h) => 1.8 + (sohlenZahl(q, h) - 1) * STUFE_VOR;

// Höhe für das Geländenetz: hinter dem Felsnetz bleibt der Hang stehen, davor die Sohle
function hoeheGelaende(x, z) {
  const h = hoeheTal(x, z), q = imBruch(x, z);
  if (!q) return h;

  const innen = bruchInnen(q, x, z);
  return innen < -4 ? h : Math.min(h, q.sohle + schuttHoehe(q, x, z, innen) + Math.sin(x * 0.4) * 0.15);
}
// Höhe zum Gehen und Bauen: wo die Felswand steht, ist kein Durchkommen
function hoehe(x, z) {
  const h = hoeheTal(x, z), q = imBruch(x, z);
  if (!q) return h;

  const innen = bruchInnen(q, x, z);
  if (innen < wandVor(q, h) + 1 && WANDRASTER.has(wandSchluessel(x, z))) return Math.max(h, q.sohle + 2.5);
  if (innen < -1.5) return h;
  return Math.min(h, q.sohle + schuttHoehe(q, x, z, innen) + Math.sin(x * 0.4) * 0.15);
}

const GELAENDE = {x0: -720, x1: 720, z0: -470, z1: 470, schritt: 4};
{
  const G = GELAENDE, nx = (G.x1 - G.x0) / G.schritt, nz = (G.z1 - G.z0) / G.schritt;
  const geo = new THREE.PlaneGeometry(G.x1 - G.x0, G.z1 - G.z0, nx, nz); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, farben = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = hoeheGelaende(x, z); p.setY(i, h);

    // Farbe: Flussbett, Wiese in der Aue, Syenitfels wo es steil ist, Wald am Hang, Felder oben, grauer Schutt in den Brüchen
    const steil = Math.abs(hoeheGelaende(x + 2, z) - hoeheGelaende(x - 2, z)) + Math.abs(hoeheGelaende(x, z + 2) - hoeheGelaende(x, z - 2)), q = imBruch(x, z), d = amFluss(x, z).d;
    const schutt = q ? schuttHoehe(q, x, z, bruchInnen(q, x, z)) : 0;
    if (d < TAL.bett) c.setRGB(0.32, 0.3, 0.26);
    else if (schutt > 0.8 && h < q.sohle + schutt + 0.6) {
      // Hangschutt: graubraunes Geröll, stellenweise bemoost und mit Gras überzogen
      const f = 0.85 + zufall() * 0.25, gruen = Math.sin(x * 0.21 + z * 0.17) + Math.sin(x * 0.07 - z * 0.13) + (zufall() - 0.5) * 0.8 > 0.3;
      if (gruen) c.setRGB(0.27 * f, 0.34 * f, 0.18 * f); else c.setRGB(0.4 * f, 0.37 * f, 0.34 * f);
    }
    else if (q && h < q.sohle + 1.5) { const f = 0.92 + zufall() * 0.14, ak = q.b.aktiv && !HEUTE; c.setRGB((ak ? 0.58 : 0.36) * f, (ak ? 0.5 : 0.44) * f, (ak ? 0.45 : 0.3) * f); }
    else if (steil > 3.2 || (q && q.b.aktiv && !HEUTE)) {
      // Syenit: rötlich-grau, unruhig, mit waagrechten Bändern (Abbausohlen, Klüfte); in stillgelegten Brüchen und am Naturhang grauer
      const band = 0.88 + 0.12 * Math.sin(h * 1.7) + (Math.sin(h * 5.3 + x * 0.2) > 0.85 ? -0.12 : 0), fleck = 0.9 + zufall() * 0.2;
      const nahBruch = BRUCH_ORTE.some(o => o.b.aktiv && !HEUTE && Math.hypot(o.x - x, o.z - z) < o.breite);
      c.setRGB((nahBruch ? 0.56 : 0.46) * band * fleck, (nahBruch ? 0.42 : 0.4) * band * fleck, (nahBruch ? 0.38 : 0.37) * band * fleck);
    }
    else if (d < aueBreite(x, z, amFluss(x, z))) c.setRGB(0.38, 0.5, 0.26);
    else if (d < TAL.hang) c.setRGB(0.28, 0.4, 0.2);
    else c.setRGB(0.5 + zufall() * 0.06, 0.52, 0.3);
    farben.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));
  geo.computeVertexNormals();
  const korn = leinwand(512, 512, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); for (let i = 0; i < 52000; i++) { const v = 175 + Math.floor(zufall() * 80), s = zufall() < 0.85 ? 1 : 2; g.fillStyle = `rgb(${v},${v - 4},${v - 8})`; g.fillRect(zufall() * w, zufall() * h, s, s); } });
  korn.repeat.set(360, 235);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({vertexColors: true, map: korn})); scene.add(m);
}

// ===================== Kollision: Kästen in einem Raster =====================
const KAESTEN = [], RASTER = 10, raster = new Map();
const schluessel = (ix, iz) => ix * 100003 + iz;
function kasten(x0, x1, z0, z1) {
  const k = {x0, x1, z0, z1}; KAESTEN.push(k);
  for (let ix = Math.floor(x0 / RASTER); ix <= Math.floor(x1 / RASTER); ix++) for (let iz = Math.floor(z0 / RASTER); iz <= Math.floor(z1 / RASTER); iz++) { const s = schluessel(ix, iz); if (!raster.has(s)) raster.set(s, []); raster.get(s).push(k); }
  return k;
}
const kaestenBei = (x, z) => raster.get(schluessel(Math.floor(x / RASTER), Math.floor(z / RASTER))) || [];
function schiebeKreis(p, r) {
  for (const k of kaestenBei(p.x, p.z)) {
    if (k.weg) continue;
    const nx = Math.max(k.x0, Math.min(p.x, k.x1)), nz = Math.max(k.z0, Math.min(p.z, k.z1)), dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d < 1e-4) { const l = p.x - k.x0, rr = k.x1 - p.x, v = p.z - k.z0, h = k.z1 - p.z, m = Math.min(l, rr, v, h); if (m === l) p.x = k.x0 - r; else if (m === rr) p.x = k.x1 + r; else if (m === v) p.z = k.z0 - r; else p.z = k.z1 + r; continue; }
    p.x = nx + dx / d * r; p.z = nz + dz / d * r;
  }
}

// Statische Teile je Material zusammenfassen (wenige Zeichenaufrufe)
const STATISCH = new Map();
// Alles ohne Index, damit Kästen, Zylinder und Dachformen (Extrude) zusammenpassen
const sammle = (geo, mat) => { if (!STATISCH.has(mat)) STATISCH.set(mat, []); STATISCH.get(mat).push(geo.index ? geo.toNonIndexed() : geo); };
function verschmelze() { for (const [mat, liste] of STATISCH) scene.add(new THREE.Mesh(mergeGeometries(liste), mat)); STATISCH.clear(); }

// ===================== Felswände der Brüche =====================
// Jede Wand ist ein eigenes, feines Netz längs des Bruchrands: senkrecht gespaltene Platten (Klüfte), waagrechte Lagerfugen,
// in Betrieb Abbausohlen; die Kanten bleiben hart (flatShading). Davor Schutthalden, lose Blöcke und gestapelte Werksteine.
const FELS_KORN = leinwand(512, 512, (g, w, h) => {
  g.fillStyle = "rgb(214,204,198)"; g.fillRect(0, 0, w, h);

  // Syenitkörner: rosa Feldspat, grauer Feldspat, dunkle Hornblende, selten heller Quarz
  for (let i = 0; i < 26000; i++) {
    const r = zufall(), f = r < 0.45 ? [236, 204, 192] : r < 0.75 ? [188, 176, 172] : r < 0.93 ? [136, 126, 122] : [248, 244, 240], v = 0.9 + zufall() * 0.2, s = 1 + zufall() * 2;
    g.fillStyle = `rgb(${f[0] * v | 0},${f[1] * v | 0},${f[2] * v | 0})`; g.fillRect(zufall() * w, zufall() * h, s, s * (0.6 + zufall() * 0.8));
  }

  // Haarrisse
  g.strokeStyle = "rgba(70,60,58,0.5)";
  for (let i = 0; i < 14; i++) {
    g.lineWidth = 0.6 + zufall() * 1.2; g.beginPath(); let x = zufall() * w, y = zufall() * h; g.moveTo(x, y);
    for (let j = 0; j < 6; j++) { x += (zufall() - 0.5) * 60; y += (zufall() - 0.3) * 60; g.lineTo(x, y); }
    g.stroke();
  }
});
const FELS = new THREE.MeshLambertMaterial({vertexColors: true, map: FELS_KORN, flatShading: true});
const SEIL = new THREE.MeshLambertMaterial({color: 0x6a5236});
const streu = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
function faerbe(geo, r, g, b) {
  const n = geo.attributes.position.count, f = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = 0.92 + streu(i * 7.1 + r * 100) * 0.16; f[i * 3] = r * v; f[i * 3 + 1] = g * v; f[i * 3 + 2] = b * v; }
  geo.setAttribute("color", new THREE.BufferAttribute(f, 3)); return geo;
}
// Unregelmäßiger Felsbrocken: Ikosaeder, Ecken je nach Lage verschoben (gleiche Ecke, gleiche Verschiebung, keine Risse)
function brocken(gx, gy, gz) {
  const geo = new THREE.IcosahedronGeometry(1, 0), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.75 + streu(x * 3.1 + y * 5.7 + z * 9.3 + gx) * 0.5; p.setXYZ(i, x * k * gx, y * k * gy, z * k * gz); }
  // Korn in echter Größe: Textur nach Lage auf den Brocken legen statt über die ganze Kugel zu dehnen
  const uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i) * 0.6) / 7, (p.getY(i) + p.getZ(i) * 0.4) / 7);
  geo.computeVertexNormals(); return geo;
}
// Uv eines beliebigen Körpers auf echte Meter setzen (7 m je Kachel wie an der Wand)
function meterUv(geo) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i) * 0.7) / 7, (p.getY(i) + p.getZ(i) * 0.3) / 7);
  return geo;
}

function wandPfad(q) {
  const A = q.tiefe / 2 - WAND, S = q.breite / 2 - WAND, vorn = -q.tiefe / 2, pkt = [];
  const linie = (a0, s0, a1, s1) => { const n = Math.max(1, Math.round(Math.hypot(a1 - a0, s1 - s0) / 0.9)); for (let i = 0; i < n; i++) pkt.push({a: a0 + (a1 - a0) * i / n, s: s0 + (s1 - s0) * i / n}); };
  const bogen = (ca, cs, w0) => { for (let i = 0; i < 9; i++) { const w = w0 + Math.PI / 2 * i / 9; pkt.push({a: ca + Math.cos(w) * ECKE, s: cs + Math.sin(w) * ECKE}); } };
  linie(vorn, -S, A - ECKE, -S); bogen(A - ECKE, -(S - ECKE), -Math.PI / 2);
  linie(A, -(S - ECKE), A, S - ECKE); bogen(A - ECKE, S - ECKE, 0);
  linie(A - ECKE, S, vorn, S); pkt.push({a: vorn, s: S});

  // Weltlage, Normale (in den Bruch hinein) und Lauflänge
  let L = 0;
  return pkt.map((p, i) => {
    const v = pkt[Math.max(0, i - 1)], n = pkt[Math.min(pkt.length - 1, i + 1)], ta = n.a - v.a, ts = n.s - v.s, tl = Math.hypot(ta, ts) || 1;
    const na = -ts / tl, ns = ta / tl;
    if (i > 0) L += Math.hypot(p.a - pkt[i - 1].a, p.s - pkt[i - 1].s);
    return {x: q.x + p.a * q.ux - p.s * q.uz, z: q.z + p.a * q.uz + p.s * q.ux, nx: na * q.ux - ns * q.uz, nz: na * q.uz + ns * q.ux, L};
  });
}

function felswand(q) {
  const pfad = wandPfad(q), aktiv = q.b.aktiv && !HEUTE, fuss = q.sohle - 0.8;

  // Platten längs der Wand: jede mit eigenem Vorsprung, eigener Neigung, eigenem Ton und Lagerfugen-Abstand
  const platten = []; for (let pos = 0; pos < pfad[pfad.length - 1].L + 6;) { const w = 2 + zufall() * 4.5; platten.push({von: pos, bis: pos + w, vor: zufall() * 1.4, neig: (zufall() - 0.5) * 0.03, ton: 0.84 + zufall() * 0.26, rost: zufall() < 0.18, nass: zufall() < 0.2, fuge: 3.5 + zufall() * 4, saat: zufall() * 1000, moos: zufall()}); pos += w; }
  let pi = 0;

  // Wo die Wand in einen Nachbarbruch hineinragt, ist sie dort längst abgebaut: dann bleibt nur ein flacher Rest
  const kopf = pfad.map(p => imBruch(p.x, p.z) !== q && imBruch(p.x, p.z) ? fuss + 0.3 : Math.max(hoeheTal(p.x, p.z), hoeheTal(p.x - p.nx * 4, p.z - p.nz * 4)) + 0.25);
  const nr = Math.max(3, Math.ceil((Math.max(...kopf) - fuss) / 1.1)), reihen = nr + 3;

  // Wo die Wand wirklich steht, ist kein Durchkommen (Raster je Meter; abgebaute Reste zwischen zusammengewachsenen Brüchen bleiben frei)
  pfad.forEach((p, i) => { if (kopf[i] < fuss + 2) return; for (let t = -1; t <= wandVor(q, kopf[i]) + 0.7; t += 0.5) WANDRASTER.add(wandSchluessel(p.x + p.nx * t, p.z + p.nz * t)); });
  const pos = [], uv = [], farben = [], index = [];

  for (let i = 0; i < pfad.length; i++) {
    const p = pfad[i], ht = kopf[i], nb = sohlenZahl(q, ht);
    while (pi < platten.length - 1 && platten[pi].bis < p.L) pi++;
    const pl = platten[pi], amRand = Math.min(p.L - pl.von, pl.bis - p.L) < 0.6;

    for (let k = 0; k <= nr; k++) {
      const y = fuss + (ht - fuss) * k / nr, sohle = Math.min(nb - 1, Math.max(0, Math.floor((y - q.sohle) / STUFE)));
      const block = Math.floor((y + pl.saat) / pl.fuge), inFuge = ((y + pl.saat) / pl.fuge) % 1 < 0.12;

      // Vorsprung: Platte, Neigung, Lagerblock, Abbausohle, etwas Unruhe; oben läuft die Wand in die Kante aus
      let vor = 0.3 + pl.vor + pl.neig * (y - fuss) + streu(block * 3.7 + pl.saat) * 0.55 + (nb - 1 - sohle) * STUFE_VOR + (zufall() - 0.5) * 0.3;
      if (k === nr) vor *= 0.5;
      pos.push(p.x + p.nx * vor, y, p.z + p.nz * vor); uv.push(p.L / 7, y / 7);

      // Farbe: rötlicher Syenit, Klüfte und Fugen dunkel, Rost- und Wasserstreifen, frische Bruchflächen unten heller, stillgelegt grauer mit Moos
      let r = (aktiv ? 0.64 : 0.52) * pl.ton, g = (aktiv ? 0.48 : 0.46) * pl.ton, b = (aktiv ? 0.42 : 0.42) * pl.ton;
      if (aktiv && sohle === 0) { r *= 1.07; g *= 1.03; }
      if (pl.rost) { r *= 1.1; g *= 0.94; b *= 0.82; }
      if (pl.nass) { const t = 1 - (y - fuss) / (ht - fuss + 0.01); r *= 1 - t * 0.3; g *= 1 - t * 0.28; b *= 1 - t * 0.24; }
      if (amRand) { r *= 0.6; g *= 0.6; b *= 0.62; }
      if (inFuge) { r *= 0.76; g *= 0.76; b *= 0.78; }
      const naechsteSohle = Math.min(nb - 1, Math.max(0, Math.floor((fuss + (ht - fuss) * (k + 1) / nr - q.sohle) / STUFE)));
      if (aktiv && naechsteSohle > sohle) { r = 0.6; g = 0.56; b = 0.52; }
      if (!aktiv && streu(block * 1.3 + pl.saat * 0.7) < 0.25 + pl.moos * 0.35) { r = r * 0.45 + 0.13; g = g * 0.45 + 0.22; b = b * 0.45 + 0.09; }
      if (k >= nr - 1) { r *= 0.82; g *= 0.85; b *= 0.8; }
      farben.push(r, g, b);
    }

    // Oberkante: zwei Reihen zurück auf den Hang, damit hinter der Wand kein Spalt bleibt
    for (const [zurueck, auf] of [[4, 0.35], [12, 0.3]]) {
      const x = p.x - p.nx * zurueck, z = p.z - p.nz * zurueck, y = ht < fuss + 2 ? ht - 0.5 : hoeheTal(x, z) + auf;
      pos.push(x, y, z); uv.push(p.L / 7, (y + zurueck) / 7); farben.push(0.3, 0.38, 0.2);
    }
  }

  for (let i = 0; i < pfad.length - 1; i++) for (let k = 0; k < reihen - 1; k++) {
    const a = i * reihen + k, b = (i + 1) * reihen + k;
    index.push(a, b, b + 1, a, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));
  geo.setIndex(index); geo.computeVertexNormals(); sammle(geo, FELS);

  // Ratssteinbruch: Seile an der Rückwand, oben an Pfählen festgemacht. An ihnen hangeln sich die Arbeiter hinauf und lassen
  // sich ab, um lose Schalen abzuklopfen und Bohrlöcher zu setzen (alte Fotos zeigen diese Seilfahrten)
  if (q.b.id === "R") for (const anteil of [0.4, 0.47, 0.6]) {
    const i = Math.round(pfad.length * anteil), p = pfad[i], punkt = (k, vor) => { const o = (i * reihen + k) * 3; return new THREE.Vector3(pos[o] + p.nx * vor, pos[o + 1], pos[o + 2] + p.nz * vor); };
    const pfahl = punkt(nr + 1, 0), seil = [pfahl.clone().setY(pfahl.y + 1.2)];
    for (let k = nr; k >= 0; k--) { const pk = punkt(k, 0.14); if (pk.y < q.sohle + 0.4) break; seil.push(pk); }
    sammle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seil, false, "centripetal"), seil.length * 3, 0.05, 5), SEIL);
    (q.seile = q.seile || []).push({punkte: seil, nx: p.nx, nz: p.nz});
    const pf = new THREE.CylinderGeometry(0.12, 0.15, 1.7, 7); pf.translate(pfahl.x, pfahl.y + 0.6, pfahl.z); sammle(pf, SEIL);

    // Am mittleren Seil hängt ein Sitzbrett auf halber Höhe
    if (anteil === 0.47) { const s = seil[Math.floor(seil.length / 2)], brett = new THREE.BoxGeometry(0.6, 0.05, 0.25); brett.rotateY(Math.atan2(p.nx, p.nz)); brett.translate(s.x + p.nx * 0.2, s.y, s.z + p.nz * 0.2); sammle(brett, SEIL); }
  }

  // Schutthalden am Wandfuß
  for (let i = 3; i < pfad.length - 3; i += 8 + Math.floor(zufall() * 9)) {
    const p = pfad[i], r = (aktiv ? 3 : 2.2) + zufall() * (aktiv ? 4.5 : 2.5), hh = r * (0.45 + zufall() * 0.25), vor = wandVor(q, kopf[i]) - 0.5 + r * 0.35;
    if (kopf[i] - q.sohle < 4) continue;
    // Halde: flacher, nach außen ausgelaufener Kegel mit unruhiger Oberfläche (eingesackt, mit Brocken darin)
    const kegel = new THREE.ConeGeometry(r, hh, 18, 6), kp = kegel.attributes.position;
    for (let j = 0; j < kp.count; j++) {
      const x = kp.getX(j), y = kp.getY(j), z = kp.getZ(j), t = (y + hh / 2) / hh;
      if (t < 0.01) continue;
      const k = 0.8 + streu(x * 4.1 + y * 2.3 + z * 6.7 + i) * 0.4, u = Math.max(0, 1 - t), sack = Math.pow(u, 0.6) / (u + 0.001);
      kp.setXYZ(j, x * k * Math.min(sack, 1.25), y + (streu(x * 9.7 + z * 3.3 + i) - 0.5) * 0.35 * (1 - t), z * k * Math.min(sack, 1.25));
    }
    kegel.computeVertexNormals(); kegel.translate(p.x + p.nx * vor, q.sohle - 0.35 + hh / 2, p.z + p.nz * vor); meterUv(kegel);
    for (let j = 0; j < 4 + zufall() * 5; j++) {
      const w = zufall() * 6.3, rr = r * (0.3 + zufall() * 0.65), gr = 0.25 + zufall() * 0.7, bg = brocken(gr, gr * 0.7, gr * (0.8 + zufall() * 0.4));
      bg.translate(p.x + p.nx * vor + Math.cos(w) * rr, q.sohle - 0.35 + hh * (1 - rr / r) * 0.95 + gr * 0.2, p.z + p.nz * vor + Math.sin(w) * rr);
      sammle(faerbe(bg, aktiv ? 0.64 : 0.48, aktiv ? 0.5 : 0.46, aktiv ? 0.45 : 0.39), FELS);
    }
    sammle(faerbe(kegel, aktiv ? 0.62 : 0.46, aktiv ? 0.53 : 0.48, aktiv ? 0.49 : 0.38), FELS);
    { const hx = p.x + p.nx * vor, hz = p.z + p.nz * vor, hr = r * 0.55; kasten(hx - hr, hx + hr, hz - hr, hz + hr); }
  }

  // Lose Blöcke: je Bruch ein fester Satz über die ganze spätere Grube (gleicher Zufall in jedem Jahr). Es liegt nur, was schon
  // freigesprengt ist, nicht im Hangschutt steckt und nicht zerklopft wurde – so liegen Zschaus übrige Blöcke heute noch da.
  const S = q.breite / 2 - WAND, rz = festerZufall("bloecke-" + q.b.id), sBreit = q.grundBreite / 2 + 26, laenge = q.endTiefe - WAND;
  const zahl = Math.round(laenge * sBreit * 2 / (q.b.aktiv ? 150 : 260));
  for (let n = 0; n < zahl; n++) {
    const ab = 3 + rz() * (laenge - 3), s = (rz() * 2 - 1) * sBreit, gr = 0.35 + rz() ** 2 * 2.1, t = 0.88 + rz() * 0.2;
    const form = {sx: gr * (0.8 + rz() * 0.6), sy: gr * (0.55 + rz() * 0.4), sz: gr * (0.8 + rz() * 0.5), dreh: rz() * 6.3, art: Math.floor(rz() * 6)};
    const x = q.ox + ab * q.ux - s * q.uz, z = q.oz + ab * q.uz + s * q.ux, id = q.b.id + ":" + n;
    if (imBruch(x, z) !== q || ZERKLOPFT.has(id)) continue;
    const innen = bruchInnen(q, x, z), vor = wandVor(q, hoeheTal(x, z)), schutt = schuttHoehe(q, x, z, innen);
    if (innen < vor + 1 || schutt > gr * 0.7) continue;

    // Jeder Block ist einzeln zerklopfbar (siehe BLOECKE); ab knapp einem halben Meter kommt man nicht hindurch
    const block = {q, id, nr: n, x, z, y: q.sohle + schutt + gr * (schutt > 0 ? 0.15 : 0.3), gr, ...form, farbe: [(aktiv ? 0.66 : 0.5) * t, (aktiv ? 0.5 : 0.47) * t, (aktiv ? 0.45 : 0.4) * t]};
    block.schlaege = Math.max(1, Math.round(gr * 3)); block.kasten = gr > 0.4 ? kasten(x - gr * 0.75, x + gr * 0.75, z - gr * 0.75, z + gr * 0.75) : null;
    BLOECKE.push(block);
  }

  // Heute: Geröll auf dem Hangschutt (nur Zierde, nicht zerklopfbar)
  if (HEUTE) for (let i = 0; i < pfad.length; i += 3) {
    const p = pfad[i];
    if (kopf[i] < fuss + 4) continue;
    for (let j = 0; j < 2; j++) {
      const t = 2 + zufall() * 12, x = p.x + p.nx * t, z = p.z + p.nz * t;
      if (imBruch(x, z) !== q) continue;
      const sch = schuttHoehe(q, x, z, bruchInnen(q, x, z));
      if (sch < 0.6) continue;
      const gr = 0.25 + zufall() ** 2 * 1.1, bg = brocken(gr, gr * 0.65, gr * (0.8 + zufall() * 0.4));
      bg.translate(x, q.sohle + sch + gr * 0.15, z); sammle(faerbe(bg, 0.5, 0.47, 0.43), FELS);
    }
  }

  // In Betrieb: gestapelte Werksteine (Quader) nahe der Ausfahrt
  if (aktiv) for (let st = 0; st < (q.b.id === "R" ? 3 : 1); st++) {
    const a = -q.tiefe / 2 + 8 + zufall() * 10, s = (zufall() - 0.5) * (S - 6), cx = q.x + a * q.ux - s * q.uz, cz = q.z + a * q.uz + s * q.ux, dreh = Math.atan2(q.ux, q.uz);
    for (let lage = 0; lage < 2; lage++) for (let j = 0; j < 3 - lage; j++) {
      // Lange Seite zeigt zur Ausfahrt, die Quader liegen quer nebeneinander
      const quader = new THREE.BoxGeometry(1.5, 0.75, 0.8); quader.rotateY(dreh + Math.PI / 2 + (zufall() - 0.5) * 0.08);
      const o = (j - (2 - lage) / 2) * 0.85; quader.translate(cx - q.uz * o, q.sohle + 0.38 + lage * 0.76, cz + q.ux * o);
      sammle(faerbe(meterUv(quader), 0.76, 0.62, 0.56), FELS);
    }
    kasten(cx - 1.8, cx + 1.8, cz - 1.8, cz + 1.8);
  }
}
// Wandraster und Blockliste: vor felswand() anlegen
const WANDRASTER = new Set(), wandSchluessel = (x, z) => Math.round(x) * 100003 + Math.round(z), BLOECKE = [];
for (const q of BRUCH_ORTE) felswand(q);

// Lose Blöcke als Instanzen (sechs Grundformen), damit jeder einzeln verschwinden kann, wenn er zerklopft ist
const BLOCK_MAT = new THREE.MeshLambertMaterial({map: FELS_KORN, flatShading: true});
const BLOCK_FORMEN = [0, 1, 2, 3, 4, 5].map(v => meterUv(brocken(1 + v * 0.013, 1, 1)));
const BLOCK_NETZE = BLOCK_FORMEN.map((geo, v) => {
  const liste = BLOECKE.filter(b => b.art === v), netz = new THREE.InstancedMesh(geo, BLOCK_MAT, Math.max(1, liste.length));
  const m = new THREE.Matrix4(), dreh = new THREE.Quaternion(), farbe = new THREE.Color();
  liste.forEach((b, i) => {
    b.index = i; b.netz = netz;
    m.compose(new THREE.Vector3(b.x, b.y, b.z), dreh.setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.dreh), new THREE.Vector3(b.sx, b.sy, b.sz)); netz.setMatrixAt(i, m);
    netz.setColorAt(i, farbe.setRGB(...b.farbe));
  });
  netz.count = liste.length; scene.add(netz); return netz;
});

// ===================== Weißeritz, Straße, Bahn, Brücken =====================
// Brücken (echte Lagen ungefähr): beim Felsenkeller, an der Neumühle, an der Garnisonmühle, vor Potschappel
const BRUECKEN = [{...welt(51.0233, 13.7011), breite: 6, stein: true}, {...welt(51.0225, 13.6946), breite: 4}, {...welt(51.0212, 13.6862), breite: 5, stein: true}, {...welt(51.0186, 13.6772), breite: 4}];
{
  // Wasserband entlang des Flusslaufs
  const wasser = new THREE.MeshPhongMaterial({color: 0x4a6470, specular: 0x8aa0aa, shininess: 50, transparent: true, opacity: 0.88});
  for (let i = 0; i + 1 < FLUSS.length; i++) {
    const a = FLUSS[i], b = FLUSS[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), g = new THREE.PlaneGeometry(TAL.bett * 1.9, l + 8);
    g.rotateX(-Math.PI / 2); g.rotateY(Math.atan2(b.x - a.x, b.z - a.z)); g.translate((a.x + b.x) / 2, -0.55, (a.z + b.z) / 2); sammle(g, wasser);
  }

  // Straße (Tharandter Straße) und heute die Bahn folgen dem Fluss in der Aue
  const strasse = new THREE.MeshLambertMaterial({color: 0x9a8c72}), schotter = new THREE.MeshLambertMaterial({color: 0x6a645c}), schiene = new THREE.MeshLambertMaterial({color: 0x3a3836}), schwelle = new THREE.MeshLambertMaterial({color: 0x4a3828});
  const band = (abstand, breite, y, mat) => {
    for (let i = 0; i + 1 < FLUSS.length; i++) {
      const a = FLUSS[i], b = FLUSS[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
      const g = new THREE.PlaneGeometry(breite, l + breite); g.rotateX(-Math.PI / 2); g.rotateY(Math.atan2(b.x - a.x, b.z - a.z));
      g.translate((a.x + b.x) / 2 + nx * abstand, y, (a.z + b.z) / 2 + nz * abstand); sammle(g, mat);
    }
  };
  // Die Straße durch den Grund gibt es erst ab 1809, am rechten Ufer. Das linke Ufer gehört zu Zschaus Zeit den Brüchen (bis
  // ans Wasser); eine Bahn gibt es im Spiel nur heute. Heute führt die Straße links durch den Tunnel am Forsthaus, die Bahn rechts.
  const seiteStrasse = HEUTE ? -22 : 18, seiteBahn = 18;
  if (BAUJAHR >= STRASSE_AB) band(seiteStrasse, HEUTE ? 7 : 6, 0.62, HEUTE ? new THREE.MeshLambertMaterial({color: 0x56565a}) : strasse);
  if (HEUTE) {
    band(seiteBahn, 4.2, 0.63, schotter);
    for (const s of [-0.72, 0.72]) band(seiteBahn + s, 0.12, 0.72, schiene);
    for (let i = 0; i + 1 < FLUSS.length; i++) {
      const a = FLUSS[i], b = FLUSS[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
      for (let t = 0; t < l; t += 1.2) { const g = new THREE.BoxGeometry(2.4, 0.1, 0.25); g.rotateY(Math.atan2(b.x - a.x, b.z - a.z)); g.translate(a.x + (b.x - a.x) * t / l + nx * seiteBahn, 0.66, a.z + (b.z - a.z) * t / l + nz * seiteBahn); sammle(g, schwelle); }
    }
  }

  // Brücken über die Weißeritz: dort kommt man ans andere Ufer
  // Steinerne Rundbogenbrücken: ein Bogen über das Flussbett, der Weg steigt zur Mitte an, Brüstungen zu beiden Seiten
  const brueckenStein = new THREE.MeshLambertMaterial({color: 0xd8ccb8, map: FELS_KORN, side: THREE.DoubleSide});
  BRUECKEN.forEach(br => {
    const f = amFluss(br.x, br.z), nx = -f.tz, nz = f.tx, L = TAL.bett * 3.1, w = br.breite, scheitel = 2.4, bogen = 7.2;
    br.x = f.x; br.z = f.z; br.nx = nx; br.nz = nz; br.lang = L; br.deck = (a) => 0.25 + scheitel * Math.max(0, 1 - (2 * a / L) ** 2);

    // Ansicht von der Seite: oben der Weg, unten der Bogen
    const form = new THREE.Shape(); form.moveTo(-L / 2, -1);
    for (let a = -L / 2; a <= L / 2 + 0.01; a += 0.8) form.lineTo(a, br.deck(a));
    form.lineTo(L / 2, -1); form.lineTo(bogen, -1); form.absellipse(0, -1, bogen, 2.9, 0, Math.PI, false); form.lineTo(-L / 2, -1);
    const bruestung = new THREE.Shape(); bruestung.moveTo(-L / 2, br.deck(-L / 2));
    for (let a = -L / 2; a <= L / 2 + 0.01; a += 0.8) bruestung.lineTo(a, br.deck(a) + 0.9);
    for (let a = L / 2; a >= -L / 2 - 0.01; a -= 0.8) bruestung.lineTo(a, br.deck(a));

    // In die Welt legen: Formebene steht längs der Brücke, ausgezogen wird quer
    const lege = (geo, quer) => {
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(nx, 0, nz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nz, 0, -nx));
      m.setPosition(f.x + nz * quer, 0, f.z - nx * quer); geo.applyMatrix4(m); return meterUv(geo);
    };
    sammle(lege(new THREE.ExtrudeGeometry(form, {depth: w, bevelEnabled: false, curveSegments: 14}), -w / 2), brueckenStein);
    for (const s of [-1, 1]) sammle(lege(new THREE.ExtrudeGeometry(bruestung, {depth: 0.4, bevelEnabled: false}), s > 0 ? w / 2 - 0.4 : -w / 2), brueckenStein);
  });
}
// ===================== Der Felssporn am Forsthaus (heute Straßentunnel) =====================
// Ein Syenitsporn reicht bis an die Weißeritz; oben auf ihm liegt der Bruch an der Königsmühle. Heute führt die Straße
// in einem Tunnel (hier verdichtet gut 30 m) hindurch, zu Zschaus Zeit ist er ungebohrt.
const TUNNEL = (() => {
  const k = BRUCH_ORTE.find(q => q.b.id === "K"), f = amFluss(k.eingang.x, k.eingang.z);
  let tx = f.tx, tz = f.tz; if (tx < 0) { tx = -tx; tz = -tz; }
  let nx = -tz, nz = tx; if (nx * k.ux + nz * k.uz < 0) { nx = -nx; nz = -nz; }
  // Zu Zschaus Zeit ein ungebohrter Sporn (keine Bahn am linken Ufer), heute ein Straßentunnel durch den Sporn
  const art = HEUTE ? "strasse" : "keiner";
  const r = art === "strasse" ? 4.3 : 2.9;
  return {x: f.x, z: f.z, tx, tz, nx, nz, von: -14, lang: 32, gleis: 22, bis: 58, art, r, halb: r - 0.5, offen: art === "strasse"};
})();
// Querschnitt des Sporns (Abstand vom Fluss → Höhe): steil an der Weißeritz, oben fast eben, hinten in den Hang
// Am Fluss bleibt ein schmaler Uferpfad frei (bis 12 m vom Fluss), dort kommt man zu Fuß am Sporn vorbei
const SPORN = [[12.5, -0.5], [14, 6], [15.8, 11.5], [30, 12.5], [45, 13], [TUNNEL.bis, 6]];
function tunnelLage(x, z) { const dx = x - TUNNEL.x, dz = z - TUNNEL.z; return {l: dx * TUNNEL.tx + dz * TUNNEL.tz, d: dx * TUNNEL.nx + dz * TUNNEL.nz}; }
function spornHoehe(d) { for (let i = 1; i < SPORN.length; i++) if (d <= SPORN[i][0]) { const [d0, h0] = SPORN[i - 1], [d1, h1] = SPORN[i]; return h0 + (h1 - h0) * (d - d0) / (d1 - d0); } return SPORN[SPORN.length - 1][1]; }
// Steht (x, z) auf dem Sporn? Dann dessen Höhe (oder die Gleissohle im Tunnel), sonst null
function spornBoden(x, z) {
  const {l, d} = tunnelLage(x, z);
  if (l < TUNNEL.von || l > TUNNEL.von + TUNNEL.lang || d < SPORN[0][0] || d > TUNNEL.bis) return null;
  if (TUNNEL.offen && Math.abs(d - TUNNEL.gleis) < TUNNEL.halb) return 0.62;
  return Math.max(spornHoehe(d), hoeheTal(x, z));
}
const imTunnel = (x, z) => { const {l, d} = tunnelLage(x, z); return TUNNEL.offen && l >= TUNNEL.von && l <= TUNNEL.von + TUNNEL.lang && Math.abs(d - TUNNEL.gleis) < TUNNEL.halb + 0.1; };
{
  const T = TUNNEL, form = new THREE.Shape(), loch = new THREE.Path();
  form.moveTo(SPORN[0][0], SPORN[0][1]); for (const [d, h] of SPORN.slice(1)) form.lineTo(d, h); form.lineTo(T.bis, -0.5); form.closePath();
  const bogen = (p, r, rand) => { p.moveTo(T.gleis - r, 0.4); p.lineTo(T.gleis - r, 4.4); p.absarc(T.gleis, 4.4, r, Math.PI, 0, true); p.lineTo(T.gleis + r, 0.4); p.closePath(); };
  if (T.offen) { bogen(loch, T.r); form.holes.push(loch); }

  // Querschnitt (d, Höhe) entlang des Gleises ausziehen und in die Welt drehen
  const lege = (geo, von) => {
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(T.nx, 0, T.nz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(T.tx, 0, T.tz));
    m.setPosition(T.x + T.tx * von, 0, T.z + T.tz * von); geo.applyMatrix4(m);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 7, uv.getY(i) / 7);
    return geo;
  };
  const felsMat = new THREE.MeshLambertMaterial({color: 0x9a7a70, map: FELS_KORN, flatShading: true, side: THREE.DoubleSide});
  scene.add(new THREE.Mesh(lege(new THREE.ExtrudeGeometry(form, {depth: T.lang, bevelEnabled: false, curveSegments: 10}), T.von), felsMat));

  // Felshaut über den Sporn: feines Netz längs des Querschnitts, in Platten und Blöcke gebrochen; steil Syenit, oben Moos und Gras
  {
    const umriss = [];
    for (let i = 1; i < SPORN.length; i++) { const [d0, h0] = SPORN[i - 1], [d1, h1] = SPORN[i], l = Math.hypot(d1 - d0, h1 - h0), n = Math.max(1, Math.round(l / 0.7)); for (let k = 0; k < n; k++) umriss.push([d0 + (d1 - d0) * k / n, h0 + (h1 - h0) * k / n]); }
    umriss.push(SPORN[SPORN.length - 1]);
    let bogen = 0; const lauf = umriss.map((p, i) => (bogen += i ? Math.hypot(p[0] - umriss[i - 1][0], p[1] - umriss[i - 1][1]) : 0));
    const pos = [], uv = [], farben = [], index = [], spalten = Math.round(T.lang / 0.9) + 1;
    for (let j = 0; j < spalten; j++) {
      const l = T.von + T.lang * j / (spalten - 1), rand = Math.min(1, Math.min(j, spalten - 1 - j) / 3);
      umriss.forEach(([d, y], i) => {
        const v = umriss[Math.max(0, i - 1)], n = umriss[Math.min(umriss.length - 1, i + 1)], dd = n[0] - v[0], dy = n[1] - v[1], nl = Math.hypot(dd, dy) || 1;
        const od = -dy / nl, oy = dd / nl, steil = Math.abs(od) > 0.55;
        const platte = streu(Math.floor(l / 2.6) * 7.3 + Math.floor(lauf[i] / 2.2) * 3.1), vor = (0.15 + platte * 0.55 + (zufall() - 0.5) * 0.18) * rand;
        const dw = d + od * vor, yw = y + oy * vor;
        pos.push(T.x + T.nx * dw + T.tx * l, yw, T.z + T.nz * dw + T.tz * l); uv.push(l / 7, lauf[i] / 7);
        const t = 0.85 + platte * 0.3;
        if (steil || zufall() < 0.18) farben.push(0.6 * t, 0.46 * t, 0.41 * t); else farben.push(0.3 + zufall() * 0.06, 0.38 + zufall() * 0.06, 0.2);
      });
    }
    const zeilen = umriss.length;
    for (let j = 0; j < spalten - 1; j++) for (let i = 0; i < zeilen - 1; i++) { const a = j * zeilen + i, b = (j + 1) * zeilen + i; index.push(a, a + 1, b + 1, a, b + 1, b); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));
    geo.setIndex(index); geo.computeVertexNormals();
    const hautMat = new THREE.MeshLambertMaterial({vertexColors: true, map: FELS_KORN, flatShading: true, side: THREE.DoubleSide});
    scene.add(new THREE.Mesh(geo, hautMat));

    // Stirnseiten: gebrochene Felswand rund um die Portale (dort, wo der Fels für den Einschnitt weggesprengt wurde)
    for (const [ende, richtung] of [[T.von, -1], [T.von + T.lang, 1]]) {
      const N = 20, spalten = Math.round((T.bis - SPORN[0][0]) / 0.8) + 1, p2 = [], u2 = [], f2 = [], i2 = [];
      for (let i = 0; i < spalten; i++) {
        const d = SPORN[0][0] + (T.bis - SPORN[0][0]) * i / (spalten - 1), oben = spornHoehe(d);
        for (let k = 0; k <= N; k++) {
          const y = -0.5 + (oben + 0.5) * k / N, platte = streu(Math.floor(d / 2.3) * 5.1 + Math.floor(y / 1.9) * 2.7 + richtung);
          const vor = (k === N || i === 0 || i === spalten - 1 ? 0.05 : 0.15 + platte * 0.6 + (zufall() - 0.5) * 0.15) * richtung;
          p2.push(T.x + T.nx * d + T.tx * (ende + vor), y, T.z + T.nz * d + T.tz * (ende + vor)); u2.push(d / 7, y / 7);
          const t = 0.85 + platte * 0.3; if (k >= N - 1) f2.push(0.3, 0.38, 0.2); else f2.push(0.6 * t, 0.46 * t, 0.41 * t);
        }
      }
      for (let i = 0; i < spalten - 1; i++) for (let k = 0; k < N; k++) {
        const a = i * (N + 1) + k, b = (i + 1) * (N + 1) + k, md = (p2[a * 3] - T.x) * T.nx + (p2[a * 3 + 2] - T.z) * T.nz, my = p2[a * 3 + 1];
        if (T.offen && Math.abs(md + 0.4 - T.gleis) < T.r + 1.9 && my < T.r + 5.5) continue;    // Platz fürs Portal
        i2.push(a, b, b + 1, a, b + 1, a + 1);
      }
      const g2 = new THREE.BufferGeometry();
      g2.setAttribute("position", new THREE.Float32BufferAttribute(p2, 3)); g2.setAttribute("uv", new THREE.Float32BufferAttribute(u2, 2)); g2.setAttribute("color", new THREE.Float32BufferAttribute(f2, 3));
      g2.setIndex(i2); g2.computeVertexNormals(); scene.add(new THREE.Mesh(g2, hautMat));
    }
  }

  // Röhre innen dunkel (berußt), Portale aus Sandstein mit Bogen; heute Beton
  if (T.offen) {
    const roehre = new THREE.Shape(); bogen(roehre, T.r - 0.02); const innen = new THREE.Path(); bogen(innen, T.r - 0.2); roehre.holes.push(innen);
    scene.add(new THREE.Mesh(lege(new THREE.ExtrudeGeometry(roehre, {depth: T.lang, bevelEnabled: false, curveSegments: 10}), T.von), new THREE.MeshLambertMaterial({color: HEUTE ? 0x8a8984 : 0x2a2624, side: THREE.DoubleSide})));
    const portal = new THREE.Shape(); const pb = T.r + 1.7, ph = T.r + 5.7; portal.moveTo(T.gleis - pb, 0); portal.lineTo(T.gleis - pb, ph); portal.lineTo(T.gleis + pb, ph); portal.lineTo(T.gleis + pb, 0); portal.closePath();
    const tor = new THREE.Path(); bogen(tor, T.r); portal.holes.push(tor);
    const sand = new THREE.MeshLambertMaterial({color: HEUTE ? 0xa8a6a0 : 0xc4ac86, side: THREE.DoubleSide});
    for (const von of [T.von - 0.7, T.von + T.lang - 0.1]) scene.add(new THREE.Mesh(lege(new THREE.ExtrudeGeometry(portal, {depth: 0.8, bevelEnabled: false, curveSegments: 10}), von), sand));
  }
}

// Auf einer Brücke? Dann die Höhe des Wegs dort (Bogen steigt zur Mitte), sonst null
function aufBruecke(x, z) {
  for (const br of BRUECKEN) { if (br.nx === undefined) continue; const dx = x - br.x, dz = z - br.z, a = dx * br.nx + dz * br.nz, s = -dx * br.nz + dz * br.nx; if (Math.abs(a) < br.lang / 2 && Math.abs(s) < br.breite / 2 - 0.45) return br.deck(a); }
  return null;
}

// ===================== Häuser, Mühlen, Brauerei, Begerburg, Felsen =====================
// Putzfassade mit Fenstern; nachts leuchten einige (emissive Karte, Stärke je nach Tageszeit)
const FENSTER_MAT = [];
function fassade(grund) {
  const t = leinwand(128, 128, (g, w, h) => {
    g.fillStyle = grund; g.fillRect(0, 0, w, h);
    // Putz mit leichter Unruhe und Sockel; die Fenster sind eigene Körper (siehe fenster())
    for (let i = 0; i < 900; i++) { const v = zufall() * 0.12 - 0.06; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(zufall() * w, zufall() * h, 2, 2); }
  });
  return new THREE.MeshLambertMaterial({map: t});
}
// Fenster: heller Rahmen, dunkles Glas (spiegelt etwas), Sohlbank; nachts brennt in manchen Licht
const RAHMEN = new THREE.MeshLambertMaterial({color: 0xe8e0d0}), SOHLBANK = new THREE.MeshLambertMaterial({color: 0xb8ac94});
const GLAS = new THREE.MeshPhongMaterial({color: 0x2a3038, shininess: 80, specular: 0x8899aa});
const GLAS_HELL = new THREE.MeshPhongMaterial({color: 0x2a3038, shininess: 80, specular: 0x8899aa, emissive: 0xffc878, emissiveIntensity: 0}); FENSTER_MAT.push(GLAS_HELL);
function fenster(matrix, b, h, innen = null, glasMat = null) {
  const r = new THREE.BoxGeometry(b + 0.16, h + 0.16, 0.08); r.translate(0, 0, 0.04); r.applyMatrix4(matrix); sammle(r, RAHMEN);
  const hellZufall = zufall() < 0.4, g = new THREE.PlaneGeometry(b, h); g.translate(0, 0, 0.085); g.applyMatrix4(matrix); sammle(g, glasMat || (innen ? innenMaterial(innen) : hellZufall ? GLAS_HELL : GLAS));
  const kreuz = new THREE.BoxGeometry(0.06, h, 0.03); kreuz.translate(0, 0, 0.1); kreuz.applyMatrix4(matrix); sammle(kreuz, RAHMEN);
  const quer = new THREE.BoxGeometry(b, 0.06, 0.03); quer.translate(0, h * 0.18, 0.1); quer.applyMatrix4(matrix); sammle(quer, RAHMEN);
  const s = new THREE.BoxGeometry(b + 0.3, 0.07, 0.2); s.translate(0, -h / 2 - 0.1, 0.1); s.applyMatrix4(matrix); sammle(s, SOHLBANK);
}
const PUTZ = [fassade("#d8ccb4"), fassade("#e2d6bc"), fassade("#cbb79a")], ZIEGEL = fassade("#8a4a34"), SANDSTEIN = fassade("#c8b088");
const DACH = new THREE.MeshLambertMaterial({color: 0x5a3a30}), SCHIEFER = new THREE.MeshLambertMaterial({color: 0x3a3c42}), SYENIT = new THREE.MeshLambertMaterial({color: 0x7a5c54});

// ----- Durchsichtige Fenster: hinter der Scheibe ein gemalter Raum mit Tiefe (Interior Mapping) -----
// Wohnung, Droop, Museum und Felsenkeller: Der Strahl vom Auge durch die Scheibe trifft Boden, Decke, Seitenwände oder die
// Rückwand eines gedachten Raums dahinter; die Rückwand ist ein Bild des Raums (Vitrine, Regal, Stammtisch …).
const INNEN_MATS = [], INNEN_STILE = {};
function maleInnen(stil, g, w, h) {
  const rechteck = (f, x, y, b, hh) => { g.fillStyle = f; g.fillRect(x, y, b, hh); };
  const stufen = (x, y, b, n) => { for (let i = 0; i < n; i++) { const sx = x + (i + 0.5) * b / n; g.fillStyle = "#6a5050"; g.beginPath(); g.ellipse(sx, y - 5, 11, 6, 0, 0, 7); g.fill(); g.fillStyle = ["#d8d0e8", "#b890e0", "#e8a070", "#f0ece0", "#c8a44a"][i % 5]; g.beginPath(); g.moveTo(sx - 5, y - 8); g.lineTo(sx, y - 20); g.lineTo(sx + 5, y - 8); g.fill(); } };
  const person = (x, y, s, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y - 52 * s, 11 * s, 0, 7); g.fill(); g.fillRect(x - 15 * s, y - 40 * s, 30 * s, 40 * s); };
  if (stil === "zuhause") {
    rechteck(HEUTE ? "#f2f0ea" : "#d8ccb0", 0, 0, w, h);
    if (!HEUTE) { g.fillStyle = "rgba(140,70,60,.35)"; for (let x = 10; x < w; x += 28) for (let y = 10; y < h; y += 40) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }
    rechteck(HEUTE ? "#eeeeea" : "#6a4a30", 150, 40, 200, 200); rechteck(HEUTE ? "#2a2e36" : "#3a2a22", 160, 50, 180, 150);
    for (let i = 0; i < 3; i++) { rechteck(HEUTE ? "#fff6e8" : "#8a9aa8", 160, 98 + i * 50, 180, 3); stufen(165, 98 + i * 50, 170, 5); }
    rechteck(HEUTE ? "#9a9a9c" : "#6a4a30", 380, 150, 110, 8); rechteck(HEUTE ? "#9a9a9c" : "#4a3220", 385, 158, 6, 70); rechteck(HEUTE ? "#9a9a9c" : "#4a3220", 478, 158, 6, 70);
    if (HEUTE) rechteck("#4a6a7a", 20, 175, 110, 55); else rechteck("#5a3a28", 30, 120, 70, 110);
  }
  if (stil === "laden") {
    rechteck("#cfc0a0", 0, 0, w, h);
    for (let i = 0; i < 3; i++) { rechteck("#5a3e26", 40, 70 + i * 50, 430, 6); stufen(50, 70 + i * 50, 410, 7); }
    if (!HEUTE) person(256, 205, 1.1, "#2a2a30");
    rechteck("#5a3e26", 60, 200, 390, 56); rechteck("#7a5a3a", 55, 196, 400, 6);
  }
  if (stil === "museum") {
    rechteck("#e4dcc8", 0, 0, w, h); rechteck("#2a3a4a", 180, 30, 150, 36);
    for (let i = 0; i < 4; i++) { const x = 20 + i * 124; rechteck("#5a4632", x, 170, 100, 80); rechteck("rgba(220,240,255,.35)", x, 120, 100, 50); stufen(x + 5, 170, 90, 2); }
  }
  if (stil === "felsenkeller") {
    rechteck("#c8b48c", 0, 0, w, h); rechteck("#8a6a4a", 0, 0, w, 20);
    for (let i = 0; i < 4; i++) person(130 + i * 80, 190, 1, ["#2a2a30", "#3a3428", "#2e3240", "#4a3a2a"][i]);
    rechteck("#6a4a2c", 90, 180, 330, 12); for (let i = 0; i < 5; i++) rechteck("#e8d8a0", 115 + i * 65, 162, 12, 18);
    g.fillStyle = "#6a4a2c"; g.beginPath(); g.ellipse(460, 210, 34, 40, 0, 0, 7); g.fill();
    rechteck("#ffe0a0", 230, 20, 50, 10);
  }
}
function innenMaterial(stil) {
  if (INNEN_STILE[stil]) return INNEN_STILE[stil];
  const bild = leinwand(512, 256, (g, w, h) => maleInnen(stil, g, w, h)); bild.colorSpace = THREE.NoColorSpace;
  const farben = {zuhause: HEUTE ? [0xf2f0ea, 0xc8a878, 0xf8f8f4] : [0xd8ccb0, 0x8a6240, 0xe8e0cc], laden: [0xcfc0a0, 0x6a4e34, 0xe8e0cc], museum: [0xe4dcc8, 0x9a8a72, 0xf0ece0], felsenkeller: [0xc8b48c, 0x5a4430, 0xe0d4b8]}[stil];
  const farbe = (hex) => new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);
  const mat = new THREE.ShaderMaterial({
    uniforms: {bild: {value: bild}, wand: {value: farbe(farben[0])}, boden: {value: farbe(farben[1])}, decke: {value: farbe(farben[2])}, hell: {value: 0.8}, warm: {value: 0}},
    vertexShader: `varying vec2 vUv; varying vec3 vWelt; varying vec3 vNormale;
      void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWelt = w.xyz; vNormale = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D bild; uniform vec3 wand, boden, decke; uniform float hell, warm; varying vec2 vUv; varying vec3 vWelt; varying vec3 vNormale;
      void main() {
        vec3 n = normalize(vNormale), oben = vec3(0.0, 1.0, 0.0), t = normalize(cross(oben, n));
        vec3 V = normalize(vWelt - cameraPosition), d = vec3(dot(V, t), dot(V, oben), max(-dot(V, n), 0.001));
        vec3 p = vec3(vUv.x, vUv.y * 1.45, 0.0), lo = vec3(-1.3, -1.2, 0.0), hi = vec3(2.3, 2.0, 3.6);
        vec3 tt = vec3(d.x > 0.0 ? (hi.x - p.x) / d.x : (lo.x - p.x) / d.x, d.y > 0.0 ? (hi.y - p.y) / d.y : (lo.y - p.y) / d.y, hi.z / d.z);
        float tm = min(tt.x, min(tt.y, tt.z)); vec3 h = p + d * tm; vec3 farbe;
        if (tm == tt.z) farbe = texture2D(bild, (h.xy - lo.xy) / (hi.xy - lo.xy)).rgb * 0.95;
        else if (tm == tt.y) farbe = d.y < 0.0 ? boden * (0.85 + 0.15 * step(0.5, fract(h.z * 1.5))) : decke * 0.78;
        else farbe = wand * 0.62;
        farbe *= hell * (1.0 - 0.3 * h.z / hi.z);
        farbe = mix(farbe, farbe * vec3(1.15, 0.95, 0.7), warm);
        float spiegel = pow(1.0 - abs(dot(V, n)), 3.0);
        gl_FragColor = vec4(mix(farbe, vec3(0.72, 0.8, 0.88), 0.06 + 0.35 * spiegel), 1.0);
      }`
  });
  INNEN_STILE[stil] = mat; INNEN_MATS.push(mat);
  return mat;
}

// ----- Echte Durchblicke (wie in der Garnison): Wohnung, Droop, Museum und Felsenkeller -----
// Die Räume liegen weit draußen (teil4e/teil4i). Durch die Erdgeschossfenster sieht man trotzdem den echten Raum: Eine zweite
// Kamera steht, umgerechnet vom Haus in den Raum, an der passenden Stelle und malt das Bild in eine Textur, die das Fenster
// zeigt (Bildschirmkoordinaten, daher stimmt die Perspektive). Von innen umgekehrt: die Welt draußen. Siehe teil4m_fenster.js.
// Wo das eine Durchblick-Fenster sitzt: seite 0 = vorn (Tür), 3 = links; px längs der Wand (in der Wohnung wie das alte Fenster)
const PORTAL_FENSTER = {zuhause: {seite: 3, px: -0.5}, laden: {seite: 0, px: -2.2}, museum: {seite: 0, px: -3.6}, felsenkeller: {seite: 0, px: -3}};
const PORTALE = {}, PORTAL_BILD = new THREE.WebGLRenderTarget(16, 16, {type: THREE.HalfFloatType});
function portalMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {bild: {value: PORTAL_BILD.texture}, aufl: {value: new THREE.Vector2(1, 1)}, an: {value: 0}},
    vertexShader: `varying vec3 vWelt; varying vec3 vNormale;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vWelt = w.xyz; vNormale = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D bild; uniform vec2 aufl; uniform float an; varying vec3 vWelt; varying vec3 vNormale;
      void main() {
        vec3 farbe = an > 0.5 ? texture2D(bild, gl_FragCoord.xy / aufl).rgb : vec3(0.025, 0.03, 0.04);
        float spiegel = pow(1.0 - abs(dot(normalize(vWelt - cameraPosition), normalize(vNormale))), 3.0);
        gl_FragColor = vec4(mix(farbe, vec3(0.45, 0.55, 0.65), 0.04 + 0.3 * spiegel), 1.0);
        #include <colorspace_fragment>
      }`
  });
}

// Haus mit Satteldach, ausgerichtet nach dreh; Fenster in Weltgröße (eine Kachel = 4 m). innen: Stil des Raums hinter den Fenstern.
// portal: Name des echten Raums dahinter (Tür dann immer vorn, Erdgeschossfenster als Durchblick)
function haus(x, z, b, t, wand, first, dreh, mat, dach = DACH, innen = null, portal = null) {
  const h = Math.min(hoehe(x - b / 2, z), hoehe(x + b / 2, z), hoehe(x, z - t / 2), hoehe(x, z + t / 2)) - 0.5;
  const box = new THREE.BoxGeometry(b, wand + 0.5, t), uv = box.attributes.uv;
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k, br = f < 2 ? t : b; uv.setXY(i, uv.getX(i) * br / 8, uv.getY(i) * wand / 8); }
  box.translate(0, h + (wand + 0.5) / 2, 0); box.rotateY(dreh); box.translate(x, 0, z); sammle(box, mat);
  const form = new THREE.Shape([new THREE.Vector2(-t / 2 - 0.4, 0), new THREE.Vector2(t / 2 + 0.4, 0), new THREE.Vector2(0, first)]);
  const d = new THREE.ExtrudeGeometry(form, {depth: b + 0.6, bevelEnabled: false}); d.rotateY(Math.PI / 2); d.translate(-(b + 0.6) / 2, h + wand + 0.5, 0); d.rotateY(dreh); d.translate(x, 0, z); sammle(d, dach);
  hausKaesten(x, z, b, t, dreh);

  // Die Tür kommt an die Seite, vor der der Boden am tiefsten liegt (am Hang sonst oben im Giebel)
  const seiten = [[b, t / 2, 0], [b, t / 2, Math.PI], [t, b / 2, Math.PI / 2], [t, b / 2, -Math.PI / 2]];
  let tuerSeite = 0, tuerBoden = Infinity;
  const P = portal ? (PORTALE[portal] = {x, z, y: h + 0.5, dreh, fenster: [], mat: portalMaterial()}) : null;
  seiten.forEach(([breite, abstand, winkel], seite) => {
    const bx = x + Math.sin(dreh + winkel) * (abstand + 1.5), bz = z + Math.cos(dreh + winkel) * (abstand + 1.5), bh = hoehe(bx, bz) + (seite === 0 ? (portal ? -1000 : -0.3) : 0);
    if (bh < tuerBoden) { tuerBoden = bh; tuerSeite = seite; }
  });

  // Fenster an allen vier Seiten, je Geschoss eine Reihe; neben der Tür unten bleibt Platz
  if (portal) tuerBoden = hoehe(x + Math.sin(dreh) * (t / 2 + 1.5), z + Math.cos(dreh) * (t / 2 + 1.5));
  seiten.forEach(([breite, abstand, winkel], seite) => {
    const n = Math.max(1, Math.floor((breite - 1.2) / 2.6)), schritt = breite / n;
    for (let geschoss = 0; h + 0.5 + 1.0 + geschoss * 3 + 2.2 < h + wand + 0.3; geschoss++) for (let i = 0; i < n; i++) {
      const px = -breite / 2 + schritt * (i + 0.5);
      if (seite === tuerSeite && geschoss === 0 && Math.abs(px) < 1.3) continue;
      const m = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationY(dreh + winkel)).multiply(new THREE.Matrix4().makeTranslation(px, h + 0.5 + 1.9 + geschoss * 3, abstand));

      // Häuser mit echtem Raum dahinter haben unten nur das eine Durchblick-Fenster (siehe unten)
      if (P && geschoss === 0) continue;
      fenster(m, 1.0, 1.45, innen);
    }
  });

  // Das eine Erdgeschossfenster mit echtem Durchblick, an derselben Stelle wie im Raum (Wohnung: linke Wand wie früher,
  // sonst vorn links neben der Tür); Lage im Haus merken für das Gegenstück im Raum
  if (P) {
    const lage = PORTAL_FENSTER[portal] || {seite: 0, px: -b / 4}, [, abstand, winkel] = seiten[lage.seite];
    const m = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationY(dreh + winkel)).multiply(new THREE.Matrix4().makeTranslation(lage.px, h + 0.5 + 1.9, abstand));
    P.fenster.push({px: lage.px, abstand, winkel}); fenster(m, 1.0, 1.45, null, P.mat);
  }

  // Haustür mit Sandsteinstufe, ebenerdig; liegt der Boden davor tiefer, führen Stufen hinauf
  const [, abstand, winkel] = seiten[tuerSeite], tw = dreh + winkel, nx = Math.sin(tw), nz = Math.cos(tw);
  const schwelle = h + 0.5, boden = Math.min(tuerBoden, schwelle);
  const tuer = new THREE.BoxGeometry(1.3, 2.4, 0.14); tuer.translate(0, schwelle + 1.2, abstand + 0.05); tuer.rotateY(tw); tuer.translate(x, 0, z); sammle(tuer, TUER);
  const stufen = Math.max(1, Math.ceil((schwelle - boden) / 0.3));
  for (let i = 0; i < stufen; i++) { const s = new THREE.BoxGeometry(1.9, 0.3, 0.45); s.translate(0, schwelle - 0.15 - i * 0.3, abstand + 0.22 + i * 0.45); s.rotateY(tw); s.translate(x, 0, z); sammle(s, TUER_STEIN); }
  return {x, z, h, wand, tuer: {x: x + nx * (abstand + 0.1), z: z + nz * (abstand + 0.1), y: schwelle + 1.6, nx, nz}};
}

// Kollision eines gedrehten Hauses: in Streifen zerlegt, damit vor der Tür kein unsichtbarer Kasten steht
function hausKaesten(x, z, b, t, dreh) {
  const c = Math.cos(dreh), s = Math.sin(dreh);
  const ecken = [[-b / 2, -t / 2], [b / 2, -t / 2], [b / 2, t / 2], [-b / 2, t / 2]].map(([lx, lz]) => [x + lx * c + lz * s, z - lx * s + lz * c]);
  const xs = ecken.map(e => e[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  if (Math.abs(s) < 0.02 || Math.abs(c) < 0.02) { const zs = ecken.map(e => e[1]); kasten(x0, x1, Math.min(...zs), Math.max(...zs)); return; }
  const n = Math.max(2, Math.ceil((x1 - x0) / 0.3));
  for (let i = 0; i < n; i++) {
    const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n;
    let za = Infinity, zb = -Infinity;
    for (let k = 0; k < 4; k++) {
      const p = ecken[k], q = ecken[(k + 1) % 4];

      // Ecken im Streifen
      if (p[0] >= xa && p[0] <= xb) { za = Math.min(za, p[1]); zb = Math.max(zb, p[1]); }

      // Kanten, die die Streifengrenzen schneiden
      for (const gx of [xa, xb]) if ((p[0] - gx) * (q[0] - gx) < 0) { const zz = p[1] + (q[1] - p[1]) * (gx - p[0]) / (q[0] - p[0]); za = Math.min(za, zz); zb = Math.max(zb, zz); }
    }
    if (za < zb) kasten(xa, xb, za, zb);
  }
}
const BRUCHSTEIN = new THREE.MeshLambertMaterial({color: 0x9a8070, map: FELS_KORN}), TUER = new THREE.MeshLambertMaterial({color: 0x4e3422}), TUER_STEIN = new THREE.MeshLambertMaterial({color: 0xb8a888});
const flussDreh = (x, z) => { const f = amFluss(x, z); return Math.atan2(f.tx, f.tz) + Math.PI / 2; };

// Mühlräder drehen sich in der Weißeritz
const MUEHLRAEDER = [], MUEHLGRABEN = new THREE.MeshPhongMaterial({color: 0x4a6470, specular: 0x8aa0aa, shininess: 50});
function muehle(name, lat, lng, gross, amPunkt) {
  const {f, nx, nz, x, z, tief} = muehlLage(lat, lng, gross, amPunkt), dreh = Math.atan2(f.tx, f.tz) + Math.PI / 2;
  // Das Mühlhaus steht am Hangfuß, davor der Mühlgraben mit dem Rad; oben und unten mündet er in die Weißeritz
  const graben = TAL.aue - tief * 2 - 4.5;
  {
    const lang = 44, gx = f.x + nx * graben, gz = f.z + nz * graben, wasser = MUEHLGRABEN;
    const g = new THREE.PlaneGeometry(lang, 2.6); g.rotateX(-Math.PI / 2); g.rotateY(dreh + Math.PI / 2); g.translate(gx, 0.25, gz); sammle(g, wasser);
    for (const ende of [-1, 1]) {
      const ex = gx + f.tx * ende * lang / 2, ez = gz + f.tz * ende * lang / 2, mx = f.x + f.tx * ende * (lang / 2 + 8), mz = f.z + f.tz * ende * (lang / 2 + 8), l = Math.hypot(ex - mx, ez - mz);
      const s = new THREE.PlaneGeometry(2.6, l + 2); s.rotateX(-Math.PI / 2); s.rotateY(Math.atan2(ex - mx, ez - mz)); s.translate((ex + mx) / 2, 0.22, (ez + mz) / 2); sammle(s, wasser);
    }
  }
  haus(x, z, gross ? 22 : 14, gross ? 12 : 9, gross ? 12 : 8, 5, dreh, gross ? ZIEGEL : PUTZ[1], gross ? SCHIEFER : DACH);
  if (gross) { const s = new THREE.CylinderGeometry(0.9, 1.2, 24, 10); s.translate(x + nx * -6, hoehe(x, z) + 12, z + nz * -6); sammle(s, ZIEGEL); }
  const rad = new THREE.Group(); rad.position.set(f.x + nx * graben, 1.6, f.z + nz * graben); rad.rotation.y = dreh + Math.PI / 2; scene.add(rad);
  const holz = new THREE.MeshLambertMaterial({color: 0x4a3a28});
  for (const s of [-0.9, 0.9]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.12, 6, 20), holz); ring.position.z = s; rad.add(ring); }
  for (let i = 0; i < 12; i++) { const sch = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.0, 1.9), holz); const a = i / 12 * Math.PI * 2; sch.position.set(Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0); sch.rotation.z = a; rad.add(sch); }
  MUEHLRAEDER.push(rad);
  return {name, x, z};
}
const GEBAEUDE = [], BAUMFREI = [];
{
  // Mühlen an der Weißeritz
  GEBAEUDE.push(...MUEHLEN.map(m => muehle(...m)));

  // Felsenkeller: Brauerei im Grund, Ziegelbau mit Schornstein
  const fk = ORTE.find(o => o.id === "felsenkeller"), pf = welt(fk.lat, fk.lng), dfk = flussDreh(pf.x, pf.z);
  const fkHaus = haus(pf.x, pf.z, 11.5, 8.5, 10, 4, dfk, ZIEGEL, SCHIEFER, "felsenkeller", "felsenkeller"); haus(pf.x + 16, pf.z + 6, 12, 10, 7, 4, dfk, PUTZ[0]);
  { const s = new THREE.CylinderGeometry(1, 1.4, 28, 10); s.translate(pf.x - 10, hoehe(pf.x, pf.z) + 14, pf.z - 6); sammle(s, ZIEGEL); }
  GEBAEUDE.push({name: "Felsenkeller", x: pf.x, z: pf.z, tuer: fkHaus.tuer});

  // Dresden-Plauen: Zschaus Wohnung, die Mineralienhandlung Droop, ein paar Häuser drumherum; das Museum im Zwinger
  for (const id of ["zuhause", "dresden"]) { const p = STADT_ORTE[id], hs = id === "zuhause" ? haus(p.x, p.z, 9.5, 7.5, 9, 4.5, 0.3, PUTZ[2], DACH, "zuhause", "zuhause") : haus(p.x, p.z, 8.5, 6.5, 9, 4, 0.3, PUTZ[0], DACH, "laden", "laden"); GEBAEUDE.push({name: id === "zuhause" ? "Zuhause" : "Carl Droop", x: p.x, z: p.z, tuer: hs.tuer}); }
  for (let i = 0; i < 22; i++) { const p = STADT_ORTE.zuhause, x = p.x - 60 + zufall() * 150, z = p.z - 50 + zufall() * 70; if (amFluss(x, z).d > TAL.hang + 6 && !GEBAEUDE.some(gb => Math.hypot(gb.x - x, gb.z - z) < 18)) haus(x, z, 10 + zufall() * 6, 9, 8 + zufall() * 4, 4, 0.3 + (zufall() - 0.5) * 0.3, PUTZ[i % 3]); }
  { const p = STADT_ORTE.zwinger, zw = haus(p.x, p.z, 14.5, 9.5, 9, 5, 0, SANDSTEIN, SCHIEFER, "museum", "museum"); const kuppel = new THREE.SphereGeometry(5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); kuppel.translate(p.x, hoehe(p.x, p.z) + 15, p.z); sammle(kuppel, SCHIEFER); GEBAEUDE.push({name: "Museum im Zwinger", x: p.x, z: p.z, tuer: zw.tuer}); }

  // Begerburg: Otto Begers Burgvilla oben über seinen Brüchen, mit Turm
  // Sie steht an der Talkante über der Rückwand der Begerbrüche; je weiter der Abbau voranschreitet, desto näher rückt die Wand heran
  { const {x, z, ux, uz} = BEGERBURG, h = hoehe(x, z), dreh = Math.atan2(ux, uz);
    haus(x, z, 16, 12, 9, 5, dreh, SANDSTEIN, SCHIEFER);

    // Runder Bergfried an der Talseite mit Zinnenkranz, daneben ein Treppenturm mit Spitzhelm
    const tx = x - ux * 7 - uz * 6, tz = z - uz * 7 + ux * 6, th = hoehe(tx, tz) - 1;
    const turm = new THREE.CylinderGeometry(3.2, 3.5, 21, 14); turm.translate(tx, th + 10.5, tz); sammle(meterUv(turm), SANDSTEIN);
    const kranz = new THREE.CylinderGeometry(3.7, 3.4, 1.0, 14); kranz.translate(tx, th + 21.2, tz); sammle(kranz, SANDSTEIN);
    for (let i = 0; i < 10; i++) { const w = i / 10 * Math.PI * 2, zinne = new THREE.BoxGeometry(1.0, 1.1, 0.6); zinne.rotateY(w); zinne.translate(tx + Math.sin(w) * 3.4, th + 22.2, tz + Math.cos(w) * 3.4); sammle(zinne, SANDSTEIN); }
    for (const hh of [8, 13, 17.5]) { const fe = new THREE.BoxGeometry(0.6, 1.2, 0.1); fe.translate(0, 0, 3.32); fe.rotateY(dreh + Math.PI); fe.translate(tx, th + hh, tz); sammle(fe, GLAS); }
    const sx = x + uz * 8.5, sz = z - ux * 8.5, sh = hoehe(sx, sz) - 1;
    const stiege = new THREE.CylinderGeometry(1.6, 1.7, 15, 10); stiege.translate(sx, sh + 7.5, sz); sammle(stiege, SANDSTEIN);
    const helm = new THREE.ConeGeometry(2.1, 4.5, 10); helm.translate(sx, sh + 17.2, sz); sammle(helm, SCHIEFER);
    kasten(tx - 3.4, tx + 3.4, tz - 3.4, tz + 3.4); kasten(sx - 1.7, sx + 1.7, sz - 1.7, sz + 1.7);
    GEBAEUDE.push({name: "Begerburg", x, z}); BAUMFREI.push({x, z, r: 22}); }

  // Dörfer oben auf der Hochfläche: Dölzschen über den Begerbrüchen, Coschütz auf der anderen Seite
  for (const [lat, lng] of [[51.0205, 13.6885], [51.0175, 13.6960]]) { const p = welt(lat, lng); for (let i = 0; i < 9; i++) { const x = p.x + (zufall() - 0.5) * 80, z = p.z + (zufall() - 0.5) * 50; if (amFluss(x, z).d > TAL.hang + 8 && !imBruch(x, z)) haus(x, z, 9 + zufall() * 5, 8, 6 + zufall() * 2, 4, zufall() * 3, PUTZ[i % 3]); } }

  // Felsen: Jungfernsprung und Hoher Stein, Syenitklippen am Talrand
  for (const id of ["jungfernsprung"]) {
    const o = ORTE.find(q => q.id === id), p = welt(o.lat, o.lng), f = amFluss(p.x, p.z), x = f.x + (p.x - f.x) / (f.d || 1) * (TAL.aue + 6), z = f.z + (p.z - f.z) / (f.d || 1) * (TAL.aue + 6);
    const g = new THREE.CylinderGeometry(3, 8, 26, 9, 4); const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) * (1 + Math.sin(i * 1.7) * 0.18), pos.getY(i), pos.getZ(i) * (1 + Math.cos(i * 2.3) * 0.18));
    g.computeVertexNormals(); g.translate(x, hoehe(x, z) + 12, z); sammle(g, SYENIT); kasten(x - 6, x + 6, z - 6, z + 6);
    GEBAEUDE.push({name: o.name, x, z});
  }

  // Hoher Stein: Syenitriffe an der oberen Talkante über dem Felsenkeller, eine alte Brandungsklippe des Kreidemeeres.
  // Darauf „Frohbergs Burg“ (1864, Schmiedemeister Frohberg): zwölf Meter hoher Bruchsteinturm mit Zinnen, Plattform auf 9,5 m
  {
    const o = ORTE.find(q => q.id === "hoherstein"), p = welt(o.lat, o.lng), f = amFluss(p.x, p.z), ux = (p.x - f.x) / (f.d || 1), uz = (p.z - f.z) / (f.d || 1);
    const kante = TAL.hang - 16, x = f.x + ux * kante, z = f.z + uz * kante, oben = hoehe(f.x + ux * (TAL.hang + 4), f.z + uz * (TAL.hang + 4));
    const fels = new THREE.MeshLambertMaterial({vertexColors: true, map: FELS_KORN, flatShading: true});

    // Die Klippe: gestaffelte Felsriffe, die aus dem Hang treten und oben über die Kante ragen
    for (let i = 0; i < 21; i++) {
      const reihe = Math.floor(i / 7), quer = (i % 7 - 3) * 5 + (streu(i * 3.1) - 0.5) * 3, vor = -10 + reihe * 8 + (streu(i * 5.3) - 0.5) * 5, gr = 4 + streu(i * 7.7) * 3;
      const bx = x + ux * vor - uz * quer, bz = z + uz * vor + ux * quer, hoch = Math.max(10, oben - hoehe(bx, bz) + 7 - Math.abs(i % 7 - 3) * 1.8 - reihe * 1.5);
      const g = faerbe(brocken(gr, hoch / 2, gr * 0.7), 0.62, 0.48, 0.45); g.rotateY(streu(i) * 6); g.translate(bx, hoehe(bx, bz) + hoch / 2 - 1, bz);
      sammle(g, fels); kasten(bx - gr * 0.7, bx + gr * 0.7, bz - gr * 0.7, bz + gr * 0.7);
    }

    // Der Turm oben auf dem Riff
    const tx = x + ux * 19, tz = z + uz * 19, tb = hoehe(tx, tz), seite = 4.2, dreh = Math.atan2(ux, uz);
    const turm = new THREE.BoxGeometry(seite, 12, seite); turm.translate(0, 6, 0); turm.rotateY(dreh); turm.translate(tx, tb, tz); meterUv(turm); sammle(turm, BRUCHSTEIN);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) {
      if (i % 2) continue;
      const zinne = new THREE.BoxGeometry(0.8, 0.9, 0.5), a = -seite / 2 + 0.4 + i * (seite - 0.8) / 3;
      zinne.translate(a, 12.45, seite / 2 - 0.25); zinne.rotateY(dreh + k * Math.PI / 2); zinne.translate(tx, tb, tz); sammle(zinne, BRUCHSTEIN);
    }
    const kranz = new THREE.BoxGeometry(seite + 0.5, 0.35, seite + 0.5); kranz.translate(0, 9.5, 0); kranz.rotateY(dreh); kranz.translate(tx, tb, tz); sammle(kranz, BRUCHSTEIN);
    const tuer = new THREE.BoxGeometry(1.0, 2.1, 0.1); tuer.translate(0, 1.05, seite / 2 + 0.03); tuer.rotateY(dreh + Math.PI); tuer.translate(tx, tb, tz); sammle(tuer, TUER);
    for (const hh of [4, 7.5]) { const fe = new THREE.BoxGeometry(0.5, 0.9, 0.1); fe.translate(0, hh, seite / 2 + 0.03); fe.rotateY(dreh); fe.translate(tx, tb, tz); sammle(fe, GLAS); }
    kasten(tx - 2.6, tx + 2.6, tz - 2.6, tz + 2.6);
    GEBAEUDE.push({name: o.name, x: tx, z: tz, kante: {x, z, ux, uz}});
    BAUMFREI.push({x, z, r: 34});
  }
  verschmelze();
}

// ===================== Bäume =====================
// Laubwald an den Hängen, Birken in den stillgelegten Brüchen, Obstbäume oben; nicht in Brüchen in Betrieb, nicht auf Wegen
{
  const n = 2600, stamm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 1, 5), new THREE.MeshLambertMaterial({color: 0x4a3a2a}), n);
  const krone = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({color: 0xffffff}), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), farbe = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const x = GELAENDE.x0 + zufall() * (GELAENDE.x1 - GELAENDE.x0), z = GELAENDE.z0 + zufall() * (GELAENDE.z1 - GELAENDE.z0), d = amFluss(x, z).d, br = imBruch(x, z);
    if (spornBoden(x, z) !== null) continue;
    if (br && bruchInnen(br, x, z) > -3 && bruchInnen(br, x, z) < wandVor(br, hoeheTal(x, z)) + 3) continue;
    if (d < aueBreite(x, z, amFluss(x, z)) + 2 || (br && br.b.aktiv && !HEUTE) || GEBAEUDE.some(gb => Math.hypot(gb.x - x, gb.z - z) < 16) || BAUMFREI.some(p => Math.hypot(p.x - x, p.z - z) < p.r)) continue;
    if (d > TAL.hang + 20 && zufall() < 0.85) continue;
    const birke = br && (!br.b.aktiv || HEUTE), hoch = birke ? 7 + zufall() * 4 : 6 + zufall() * 7, r = birke ? 1.6 : 2 + zufall() * 1.6, h = hoehe(x, z);
    q.identity(); v.set(x, h + hoch / 2, z); s.set(1, hoch, 1); stamm.setMatrixAt(k, m.compose(v, q, s));
    v.set(x, h + hoch + r * 0.5, z); s.set(r, r * 1.2, r); krone.setMatrixAt(k, m.compose(v, q, s));
    krone.setColorAt(k, farbe.setRGB(birke ? 0.45 : 0.22 + zufall() * 0.08, birke ? 0.58 : 0.36 + zufall() * 0.1, birke ? 0.3 : 0.16));
    k++;
  }
  stamm.count = krone.count = k; scene.add(stamm, krone);
}
