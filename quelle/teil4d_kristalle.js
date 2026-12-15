
// ===================== Kristalle und Funde zeichnen =====================
// Übernommen aus plauenscher_grund.html („Zeichnen: Kristalle und Funde“): Varianten, Paragenesen, Kristalle im
// Mineraltchi-Stil, Matrix, Fossilien, Fundansicht mit Händen und Lupe. Angepasst: Saat-Zufall heißt hier zufallAus
// (zufall() ist im 3D-Teil der fortlaufende Bauzufall), der Bruch wird als Parameter übergeben.

const Q_FAKTOR = [0, 0.5, 0.8, 1.2, 1.8, 2.6];
const WAEHRUNG = HEUTE ? "Euro" : "Mark", WAEHRUNG_KURZ = HEUTE ? "€" : "M";

/// Zufallsgenerator mit Saat
function zufallAus(saat) {
  let s = saat >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/// Saat aus einem Text
function saatAus(text) { let h = 2166136261; for (const z of text) h = Math.imul(h ^ z.charCodeAt(0), 16777619); return h >>> 0; }
function oval(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function maskiere(text) { return String(text).replace(/[&<>"]/g, z => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[z])); }
function toene(hex, anteil) {
  const n = parseInt(hex.slice(1), 16), kanal = v => Math.round(anteil >= 0 ? v + (255 - v) * anteil : v * (1 + anteil));
  return `rgb(${kanal(n >> 16)}, ${kanal((n >> 8) & 255)}, ${kanal(n & 255)})`;
}
function sterne(q) { return "★".repeat(q) + "☆".repeat(5 - q); }
function zufallsQualitaet(r, bonus) { const w = r() + (bonus || 0); return w > 0.96 ? 5 : w > 0.82 ? 4 : w > 0.55 ? 3 : w > 0.25 ? 2 : 1; }

/// Alle Minerale eines Bruchs (zu Zschaus Zeit ohne die Kristallkeller)
/// Was die Spielfigur in Blöcken findet: Geinitz nur Versteinerungen, sonst Minerale (Versteinerungen kommen in R und F extra dazu)
function sammelMinerale(b) { return alleMinerale(b).filter(m => GEINITZ ? MINERALE[m].fossil : !MINERALE[m].fossil); }
function alleMinerale(b) { return [...new Set(b.kluft.concat(b.peg, b.erz, b.syenit, b.fossil || []))].filter(m => MINERALE[m]); }
/// Bruchname im Dativ mit Präposition: „aus dem Oberen Forsthausbruch“, „aus Körners Bruch“, „im letzten Bruch vor Potschappel“
function imBruchText(id, praep = "aus") {
  if (id === "HS") return praep === "in" ? "am Hohen Stein" : praep === "aus" ? "vom Hohen Stein" : praep + " dem Hohen Stein";
  let name = bruchNameKurz(id);
  if (/^\S+s Bruch$/.test(name)) return praep === "in" ? "in " + name : praep + " " + name;
  name = name.replace(/^Oberer /, "Oberen ").replace(/^Unterer /, "Unteren ").replace(/^Letzter /, "letzten ").replace(/^Lorenzsche /, "Lorenzschen ");
  return (praep === "in" ? "im" : praep === "von" ? "vom" : praep + " dem") + " " + name;
}
function bruchNameKurz(id) { if (id === "HS") return "Hoher Stein"; return bruchNameKurzBruch(id); }
function bruchNameKurzBruch(id) { const q = BRUCH_ORTE.find(o => o.b.id === id); return q ? bruchName(q) : "unbekanntem Fundort"; }

/// Varianten der Minerale im Grund (nach den Beschreibungen auf plauenschergrund.de): Tracht und Farbe
const VARIANTEN = {
  kalkspat: [{name: "skalenoedrisch", form: "skaleno"}, {name: "rhomboedrisch", form: "rhomboeder"}, {name: "tafelig", form: "tafel"}, {name: "prismatisch", form: "prisma", farbe: "#f6f0e2"}, {name: "grobspätig", form: "rhomboeder", farbe: "#e6d8bc"}],
  quarz: [{name: "Bergkristall"}, {name: "Quarztafeln", form: "tafel"}, {name: "milchig", farbe: "#f2f0ea"}, {name: "säulig, mit gelbem Dolomit", farbe: "#eadcaa"}, {name: "klein, farblos auf Dolomit", farbe: "#f6fafd"}],
  laumontit: [{name: "ziegelrot"}, {name: "trüb weißlich", farbe: "#efe6dc"}, {name: "blassrötlich", farbe: "#ecc4b4"}, {name: "klar weiß", farbe: "#fbf8f2"}],
  phillipsit: [{name: "wasserklar", farbe: "#eef6fa"}, {name: "weingelb", farbe: "#f0d890"}, {name: "rötlich", farbe: "#ecbcae"}],
  aragonit: [{name: "weingelb", farbe: "#f0dc98"}, {name: "weiß", farbe: "#f8f6ee"}, {name: "langstrahlig", form: "garbe"}],
  natrolith: [{name: "Büschel"}, {name: "rot", farbe: "#d88a7a"}],
  analcim: [{name: "Ikositetraeder"}, {name: "rot, derb", farbe: "#c8705a", form: "derb"}],
  schwerspat: [{name: "Rosette", form: "rosette"}, {name: "tafelig", form: "tafel"}],
  dolomit: [{name: "sattelförmig"}, {name: "weiß", farbe: "#f8f4ee"}],
  amethyst: [{name: "violett"}, {name: "blassviolett", farbe: "#c8a8e8"}],
  rauchquarz: [{name: "rauchbraun"}, {name: "dunkelbraun, schwarz erscheinend", farbe: "#3e2e26"}, {name: "mit Goethit", farbe: "#4a3426"}],
  epidot: [{name: "pistaziengrün"}, {name: "büschelig", form: "garbe"}],
  orthoklas: [{name: "fleischrot"}, {name: "aus Drusen", farbe: "#f0c8b0"}],
  titanit: [{name: "Briefkuvert"}, {name: "Titanitspiegel", form: "tafel", farbe: "#a8843a"}],
  malachit: [{name: "Belag", form: "derb"}, {name: "nierig"}],
  schwefelkies: [{name: "Würfel"}, {name: "Anflug", form: "derb"}],
  roteisen: [{name: "derb"}, {name: "Eisenrahm", form: "tafel", farbe: "#7a2a24"}]
};
/// Varianten, die es nur in bestimmten Brüchen gibt (Zschau 1892, Isis Abh. X, S. 66)
const BRUCH_VARIANTEN = {J1: {quarz: [3, 3, 3, 4]}, F: {quarz: [4, 4, 4, 0]}};
const VARIANTEN_ALLGEMEIN = {quarz: 3};
/// Paragenesen im Grund: Hauptmineral, Begleiter, Verbindung (auf/mit/in)
const PARAGENESEN_GRUND = [
  {m: "laumontit", b: "kalkspat", wie: "auf"}, {m: "amethyst", b: "schwerspat", wie: "mit"}, {m: "schwarzamethyst", b: "schwerspat", wie: "auf"},
  {m: "rauchquarz", b: "schwerspat", wie: "auf"}, {m: "natrolith", b: "analcim", wie: "auf"}, {m: "phillipsit", b: "analcim", wie: "mit"},
  {m: "aragonit", b: "kalkspat", wie: "auf"}, {m: "dolomit", b: "kalkspat", wie: "auf"}, {m: "epidot", b: "quarz", wie: "mit"},
  {m: "schoerl", b: "epidot", wie: "in"}, {m: "quarz", b: "kalkspat", wie: "mit"}, {m: "schwerspat", b: "kalkspat", wie: "auf"},
  {m: "kupferkies", b: "schwefelkies", wie: "mit"}, {m: "malachit", b: "kupferglanz", wie: "auf"}, {m: "chlorit", b: "adular", wie: "auf"},
  {m: "heulandit", b: "desmin", wie: "mit"}
];
function paragenesenIn(b) { const da = alleMinerale(b); return PARAGENESEN_GRUND.filter(p => da.includes(p.m) && da.includes(p.b)); }

/// Variante und vielleicht ein Begleiter für einen neuen Fund
function fundZusatz(m, b) {
  const zusatz = {}, eigene = BRUCH_VARIANTEN[b.id] && BRUCH_VARIANTEN[b.id][m];
  if (eigene) zusatz.variante = eigene[Math.floor(Math.random() * eigene.length)];
  else if (VARIANTEN[m]) zusatz.variante = Math.floor(Math.random() * (VARIANTEN_ALLGEMEIN[m] || VARIANTEN[m].length));
  if (Math.random() < 0.3) { const moeglich = paragenesenIn(b).filter(p => p.m === m); if (moeglich.length) zusatz.begleiter = moeglich[0].b; }
  return zusatz;
}

/// Name einer Stufe mit Variante und Begleiter, z. B. „Laumontit (ziegelrot) auf Kalkspat“
function stufenTitel(s) {
  let name = MINERALE[s.m].name;
  const v = VARIANTEN[s.m] && s.variante !== undefined ? VARIANTEN[s.m][s.variante] : null;
  if (v) name += " (" + v.name + ")";
  if (s.begleiter) { const p = PARAGENESEN_GRUND.find(x => x.m === s.m && x.b === s.begleiter); name += " " + (p ? p.wie : "mit") + " " + MINERALE[s.begleiter].name; }
  return name;
}

/// Kristalle im Mineraltchi-Stil: weicher Verlauf, dunkler Umriss, Glanzlicht, bei guten Stücken Glitzer
function maleKristalle(c, m, q, cx, cy, g, s) {
  const min = MINERALE[m];
  if (min.fossil) { maleFossil(c, min, q, cx, cy, g); return; }
  const v = s && VARIANTEN[m] && s.variante !== undefined ? VARIANTEN[m][s.variante] : null;
  const form = (v && v.form) || min.form, f = (v && v.farbe) || min.farbe;

  // Begleiter zuerst, kleiner und daneben/darunter
  if (s && s.begleiter && MINERALE[s.begleiter]) {
    const p = PARAGENESEN_GRUND.find(x => x.m === m && x.b === s.begleiter);
    c.save(); c.globalAlpha = 0.95;
    if (p && p.wie === "in") maleKristallGruppe(c, s.begleiter, MINERALE[s.begleiter].form, MINERALE[s.begleiter].farbe, Math.max(2, q), cx, cy + g * 0.02, g * 1.05, 11);
    else maleKristallGruppe(c, s.begleiter, MINERALE[s.begleiter].form, MINERALE[s.begleiter].farbe, Math.max(2, q - 1), cx + g * 0.12, cy + g * 0.04, g * 0.75, 7);
    c.restore();
  }
  maleKristallGruppe(c, m, form, f, q, cx, cy, g, 0);

  // Verdreckt: Lehmflecken über den Kristallen, kein Glitzer
  if (s && s.schmutzig) {
    const r = zufallAus((s.id || 1) * 31 + 7);
    for (let k = 0; k < 14; k++) {
      c.fillStyle = k % 3 ? "rgba(122, 92, 60, 0.55)" : "rgba(90, 70, 50, 0.6)";
      c.beginPath(); c.ellipse(cx + (r() - 0.5) * g * 0.75, cy - g * (0.05 + r() * 0.5), g * (0.03 + r() * 0.06), g * (0.02 + r() * 0.04), r() * 3, 0, Math.PI * 2); c.fill();
    }
    return;
  }
  if (q >= 4) { const r = zufallAus(saatAus(m) + 99); for (let k = 0; k < q - 2; k++) glitzer(c, cx + (r() - 0.5) * g * 0.8, cy - g * (0.2 + r() * 0.45), g * 0.05); }
}
/// Vierzackiger Glitzerstern
function glitzer(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x, y, x + r * 2, y); c.quadraticCurveTo(x, y, x, y + r * 2); c.quadraticCurveTo(x, y, x - r * 2, y); c.quadraticCurveTo(x, y, x, y - r * 2);
  c.fillStyle = "#ffffff"; c.fill();
}
/// Eine Gruppe von Kristallen einer Tracht
function maleKristallGruppe(c, m, form, f, q, cx, cy, g, saatVersatz) {
  const anzahl = 1 + Math.min(4, q), r = zufallAus(saatAus(m) + q + saatVersatz);
  const hell = toene(f, 0.5), mittel = f, dunkel = toene(f, -0.22), rand = toene(f, -0.62);
  c.lineJoin = "round"; c.lineCap = "round";
  const flaeche = (punkte, farbe) => { c.beginPath(); punkte.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = farbe; c.fill(); c.strokeStyle = rand; c.lineWidth = Math.max(1.1, g / 34); c.stroke(); };
  const glanz = (x, y, b, h) => { c.fillStyle = "rgba(255, 255, 255, 0.55)"; c.beginPath(); c.ellipse(x, y, b, h, -0.25, 0, Math.PI * 2); c.fill(); };

  // Größte Kristalle hinten, kleinere vorn
  const kristalle = [];
  for (let k = 0; k < anzahl; k++) kristalle.push({x: cx + (r() - 0.5) * g * 0.75, y: cy + (r() - 0.35) * g * 0.22, s: g * (0.22 + r() * 0.22) * (0.75 + q * 0.07), w: (r() - 0.5) * 0.8});
  kristalle.sort((a, b) => b.s - a.s);

  kristalle.forEach(k => {
    const s = k.s;
    c.save(); c.translate(k.x, k.y); c.rotate(k.w);
    switch (form) {
      case "prisma": case "keil": {
        const b = s * (form === "keil" ? 0.5 : 0.3), hs = s * (form === "keil" ? 0.55 : 1);
        flaeche([[-b, 0], [-b, -hs], [0, -hs - b * 1.4], [0, 0]], mittel);
        flaeche([[0, 0], [0, -hs - b * 1.4], [b, -hs], [b, 0]], dunkel);
        flaeche([[-b, -hs], [0, -hs - b * 1.4], [-b * 0.2, -hs - b * 0.5]], hell);
        glanz(-b * 0.55, -hs * 0.55, b * 0.18, hs * 0.3);
        break;
      }
      case "skaleno": {
        const b = s * 0.26;
        flaeche([[0, 0], [-b, -s * 0.5], [0, -s * 1.25]], mittel);
        flaeche([[0, 0], [0, -s * 1.25], [b, -s * 0.5]], dunkel);
        glanz(-b * 0.45, -s * 0.55, b * 0.15, s * 0.22);
        break;
      }
      case "rhomboeder": case "wuerfel": {
        const b = s * 0.42;
        if (form === "wuerfel") {
          flaeche([[-b, -b * 0.6], [0, -b * 1.1], [b, -b * 0.6], [0, -b * 0.1]], hell);
          flaeche([[-b, -b * 0.6], [0, -b * 0.1], [0, b * 0.9], [-b, b * 0.4]], mittel);
          flaeche([[0, -b * 0.1], [b, -b * 0.6], [b, b * 0.4], [0, b * 0.9]], dunkel);
        } else {
          flaeche([[-b * 1.1, -b * 0.2], [-b * 0.1, -b * 1.2], [b * 1.1, -b * 0.8], [0, b * 0.15]], hell);
          flaeche([[-b * 1.1, -b * 0.2], [0, b * 0.15], [b * 0.1, b * 0.7], [-b, b * 0.3]], mittel);
          flaeche([[0, b * 0.15], [b * 1.1, -b * 0.8], [b * 1.1, -b * 0.25], [b * 0.1, b * 0.7]], dunkel);
        }
        glanz(-b * 0.3, -b * 0.55, b * 0.25, b * 0.12);
        break;
      }
      case "tafel": {
        const b = s * 0.55;
        for (let n = 0; n < 3; n++) { const y = -n * s * 0.16; flaeche([[-b, y], [-b * 0.6, y - s * 0.12], [b * 0.6, y - s * 0.12], [b, y], [b * 0.6, y + s * 0.08], [-b * 0.6, y + s * 0.08]], n === 2 ? hell : n === 1 ? mittel : dunkel); }
        glanz(-b * 0.3, -s * 0.38, b * 0.25, s * 0.04);
        break;
      }
      case "oktaeder": {
        const b = s * 0.45;
        flaeche([[0, -b * 2.1], [-b, -b], [0, 0]], mittel); flaeche([[0, -b * 2.1], [0, 0], [b, -b]], dunkel); flaeche([[-b, -b], [0, 0], [-b * 0.2, -b * 0.6]], hell);
        glanz(-b * 0.4, -b * 1.25, b * 0.12, b * 0.28);
        break;
      }
      case "kugel": {
        for (let n = 0; n < 3; n++) {
          const x = (n - 1) * s * 0.38, y = -s * 0.32 - (n % 2) * s * 0.16, rr = s * 0.32, vl = c.createRadialGradient(x - rr * 0.35, y - rr * 0.35, rr * 0.1, x, y, rr);
          vl.addColorStop(0, hell); vl.addColorStop(1, dunkel);
          oval(c, x, y, rr, rr); c.fillStyle = vl; c.fill(); c.strokeStyle = rand; c.lineWidth = Math.max(1.1, g / 34); c.stroke();
          glanz(x - rr * 0.35, y - rr * 0.4, rr * 0.2, rr * 0.13);
        }
        break;
      }
      case "nadeln": case "garbe": {
        const garbe = form === "garbe";
        for (let n = -3; n <= 3; n++) {
          const ex = n * s * (garbe ? 0.16 : 0.12), ey = -s * 1.15;
          c.strokeStyle = rand; c.lineWidth = Math.max(2.4, g / 16); c.beginPath(); c.moveTo(garbe ? -ex * 0.6 : 0, garbe ? s * 0.2 : 0); c.lineTo(ex, ey); c.stroke();
          c.strokeStyle = n % 2 ? mittel : hell; c.lineWidth = Math.max(1.4, g / 26); c.beginPath(); c.moveTo(garbe ? -ex * 0.6 : 0, garbe ? s * 0.2 : 0); c.lineTo(ex, ey); c.stroke();
        }
        break;
      }
      case "rosette": {
        for (let n = 0; n < 6; n++) { c.save(); c.rotate(n * Math.PI / 6 - Math.PI / 2); flaeche([[0, 0], [s * 0.18, -s * 0.15], [s * 0.6, -s * 0.12], [s * 0.6, s * 0.02], [s * 0.18, s * 0.06]], n % 2 ? mittel : hell); c.restore(); }
        break;
      }
      default: {
        // Derb (Erze): runder Klumpen mit metallischem Glanz
        flaeche([[-s * 0.5, 0], [-s * 0.45, -s * 0.45], [0, -s * 0.65], [s * 0.45, -s * 0.45], [s * 0.5, 0]], mittel);
        c.strokeStyle = "rgba(255, 255, 255, 0.55)"; c.lineWidth = Math.max(1, g / 40);
        c.beginPath(); c.moveTo(-s * 0.25, -s * 0.45); c.quadraticCurveTo(0, -s * 0.58, s * 0.25, -s * 0.45); c.stroke();
      }
    }
    c.restore();
  });
}
/// Matrix: runder Gesteinsbrocken mit Umriss und Körnern (Pläner hell, Syenit rötlich)
function maleMatrix(c, cx, cy, rx, ry, s) {
  const plaener = s && (s.bruch === "X" || MINERALE[s.m].fossil), grund = plaener ? "#e0d8c0" : "#9a7f78";
  const vl = c.createLinearGradient(0, cy - ry, 0, cy + ry); vl.addColorStop(0, toene(grund, 0.2)); vl.addColorStop(1, toene(grund, -0.2));
  c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = vl; c.fill();
  c.strokeStyle = toene(grund, -0.55); c.lineWidth = Math.max(1.2, rx / 22); c.stroke();
  if (!plaener) { const r = zufallAus(7); for (let k = 0; k < 10; k++) { c.fillStyle = k % 3 ? "rgba(220, 160, 140, 0.7)" : "rgba(40, 32, 30, 0.6)"; c.fillRect(cx + (r() - 0.5) * rx * 1.4, cy + (r() - 0.3) * ry * 0.9, rx * 0.07, rx * 0.05); } }
}
/// Ein Fossil im Plänerbrocken; je besser die Qualität, desto vollständiger
function maleFossil(c, f, q, cx, cy, g) {
  const s = g * 0.32, rand = toene(f.farbe, -0.45);
  c.save(); c.translate(cx, cy - s * 0.6);
  c.lineWidth = Math.max(1.3, g / 32); c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = rand; c.fillStyle = f.farbe;
  const rippen = (n, laenge, oeffnung) => { for (let k = 0; k < n; k++) { const w = -oeffnung / 2 + oeffnung * k / (n - 1) - Math.PI / 2; c.beginPath(); c.moveTo(0, s * 0.5); c.lineTo(Math.cos(w) * laenge, s * 0.5 + Math.sin(w) * laenge); c.stroke(); } };
  switch (f.form) {
    case "haizahn": c.beginPath(); c.moveTo(-s * 0.5, s * 0.5); c.quadraticCurveTo(-s * 0.1, -s * 0.2, 0, -s * 0.9); c.quadraticCurveTo(s * 0.1, -s * 0.2, s * 0.5, s * 0.5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#8a7058"; c.fillRect(-s * 0.5, s * 0.35, s, s * 0.2); break;
    case "brachiopode": case "bohne": oval(c, 0, 0, s * 0.55, s * 0.5); c.fill(); c.stroke(); if (f.form === "brachiopode") rippen(9, s * 0.95, 2.2); oval(c, 0, s * 0.42, s * 0.1, s * 0.08); c.fillStyle = rand; c.fill(); break;
    case "muschel": c.beginPath(); c.moveTo(0, s * 0.5); c.arc(0, s * 0.5, s * 0.9, Math.PI * 1.15, Math.PI * 1.85); c.closePath(); c.fill(); c.stroke(); rippen(11, s * 0.88, 2.1); break;
    case "auster": c.beginPath(); c.moveTo(-s * 0.4, s * 0.5); c.bezierCurveTo(-s * 0.8, -s * 0.2, -s * 0.1, -s * 0.9, s * 0.3, -s * 0.6); c.bezierCurveTo(s * 0.7, -s * 0.2, s * 0.5, s * 0.4, -s * 0.4, s * 0.5); c.fill(); c.stroke(); for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, 0, s * (0.15 + k * 0.12), 3.6, 5.6); c.stroke(); } break;
    case "turmschnecke": case "schnecke": {
      const schlank = f.form === "turmschnecke", n = schlank ? 7 : 4;
      for (let k = 0; k < n; k++) { const w = (schlank ? 0.32 : 0.55) * s * (1 - k / (n + 1)), y = s * 0.5 - k * (schlank ? 0.2 : 0.3) * s; oval(c, 0, y, w, s * (schlank ? 0.12 : 0.18)); c.fillStyle = k % 2 ? toene(f.farbe, -0.1) : f.farbe; c.fill(); c.stroke(); }
      break;
    }
    case "ammonit": oval(c, 0, 0, s * 0.85, s * 0.85); c.fill(); c.stroke(); for (let k = 0; k < 3; k++) { oval(c, 0, 0, s * (0.6 - k * 0.18), s * (0.6 - k * 0.18)); c.stroke(); } for (let k = 0; k < 14; k++) { const w = k / 14 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(w) * s * 0.72, Math.sin(w) * s * 0.72, s * 0.06, 0, Math.PI * 2); c.fillStyle = rand; c.fill(); } break;
    case "belemnit": c.beginPath(); c.moveTo(-s * 0.9, -s * 0.12); c.lineTo(s * 0.6, -s * 0.15); c.quadraticCurveTo(s * 1.0, 0, s * 0.6, s * 0.15); c.lineTo(-s * 0.9, s * 0.12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "rgba(255, 230, 180, 0.5)"; c.fillRect(-s * 0.8, -s * 0.06, s * 1.2, s * 0.05); break;
    case "stachel": c.save(); c.rotate(-0.5); c.fillRect(-s * 0.08, -s * 0.9, s * 0.16, s * 1.6); c.strokeRect(-s * 0.08, -s * 0.9, s * 0.16, s * 1.6); oval(c, 0, s * 0.75, s * 0.14, s * 0.1); c.fill(); c.stroke(); c.restore(); break;
    case "seeigel": oval(c, 0, 0, s * 0.7, s * 0.55); c.fill(); c.stroke(); for (let k = 0; k < 12; k++) { const w = k / 12 * Math.PI * 2; oval(c, Math.cos(w) * s * 0.4, Math.sin(w) * s * 0.3, s * 0.07, s * 0.07); c.fillStyle = rand; c.fill(); } break;
    case "koralle": for (let k = 0; k < 9; k++) { oval(c, ((k % 3) - 1) * s * 0.45, (Math.floor(k / 3) - 1) * s * 0.4, s * 0.22, s * 0.2); c.fillStyle = f.farbe; c.fill(); c.stroke(); oval(c, ((k % 3) - 1) * s * 0.45, (Math.floor(k / 3) - 1) * s * 0.4, s * 0.06, s * 0.06); c.fillStyle = rand; c.fill(); } break;
    default: c.beginPath(); c.arc(0, 0, s * 0.6, 0.3, Math.PI * 1.6); c.lineWidth = s * 0.18; c.strokeStyle = f.farbe; c.stroke();
  }
  c.fillStyle = "rgba(255, 255, 255, 0.45)"; c.beginPath(); c.ellipse(-s * 0.25, -s * 0.3, s * 0.18, s * 0.08, -0.4, 0, Math.PI * 2); c.fill();
  if (q >= 4) glitzer(c, s * 0.45, -s * 0.6, g * 0.045);
  if (q <= 2) { c.strokeStyle = "rgba(60, 40, 20, 0.6)"; c.lineWidth = Math.max(1, g / 60); c.beginPath(); c.moveTo(-s * 0.6, -s * 0.3); c.lineTo(s * 0.2, s * 0.1); c.lineTo(s * 0.6, -s * 0.1); c.stroke(); }
  c.restore();
}
/// Kleines Bild einer Stufe (für Rucksack, Vitrine und Kiste)
function stufenBild(s, groesse) {
  const bild = document.createElement("canvas"), dpr = window.devicePixelRatio || 1;
  bild.width = bild.height = Math.round(groesse * dpr); bild.style.width = bild.style.height = groesse + "px";
  const c = bild.getContext("2d"); c.scale(dpr, dpr);
  maleMatrix(c, groesse / 2, groesse * 0.74, groesse * 0.42, groesse * 0.17, s);
  maleKristalle(c, s.m, s.q, groesse / 2, groesse * 0.7, groesse * 0.8, s);
  return bild;
}
/// Was man unter der Lupe sieht, je nach Erhaltung
function lupenText(s) {
  if (s.schmutzig) return "Unter der Lupe: Lehm und Grus verdecken die Kristalle – erst waschen, dann sieht man, was man hat.";
  if (MINERALE[s.m].fossil) return s.q >= 4 ? "Unter der Lupe: feinste Rippen und Anwachsstreifen, die Schale ist vollständig erhalten." : s.q >= 3 ? "Unter der Lupe: die Skulptur ist gut zu erkennen, nur am Rand etwas abgerieben." : "Unter der Lupe: nur noch Umrisse, die Schale ist größtenteils abgerieben.";
  return s.q >= 4 ? "Unter der Lupe: scharfe Kanten, spiegelnde Flächen, keine Beschädigung." : s.q >= 3 ? "Unter der Lupe: gut ausgebildete Kristalle, einzelne Spitzen leicht bestoßen." : "Unter der Lupe: die Kristalle sind bestoßen, Kanten und Spitzen abgerieben.";
}

/// Nahansicht in den Händen; mit Lupe doppelt vergrößert
function maleFund(s, lupe) {
  const c = $("fundBild").getContext("2d"), b = 420, h = 300;
  c.clearRect(0, 0, b, h);
  const verlauf = c.createLinearGradient(0, 0, 0, h); verlauf.addColorStop(0, "#5a4a44"); verlauf.addColorStop(1, "#2a221e"); c.fillStyle = verlauf; c.fillRect(0, 0, b, h);

  // Hände von unten
  c.fillStyle = "#e0b490"; c.strokeStyle = "#8a5a3a"; c.lineWidth = 3;
  [[110, 1], [310, -1]].forEach(([x, s]) => {
    c.beginPath(); c.moveTo(x - 70 * s, h + 10); c.quadraticCurveTo(x - 50 * s, 210, x + 10 * s, 200); c.quadraticCurveTo(x + 50 * s, 196, x + 60 * s, 222); c.lineTo(x + 20 * s, 236); c.quadraticCurveTo(x - 20 * s, 250, x - 10 * s, h + 10); c.closePath(); c.fill(); c.stroke();
  });

  // Matrix und Kristalle
  oval(c, 210, 200, 120, 46); c.fillStyle = s.bruch === "X" || MINERALE[s.m].fossil ? "#d8d0b8" : "#8a706a"; c.fill(); c.strokeStyle = "#4a3a34"; c.stroke();
  for (let k = 0; k < 30; k++) { c.fillStyle = k % 3 ? "rgba(232, 184, 160, 0.6)" : "rgba(40, 40, 40, 0.5)"; c.fillRect(110 + (k * 37) % 200, 175 + (k * 13) % 45, 4, 3); }
  maleKristalle(c, s.m, s.q, 210, 195, 230, s);

  if (lupe) {
    c.save(); oval(c, 330, 90, 70, 70); c.fillStyle = "#4a3c36"; c.fill(); c.clip();
    c.translate(330, 90); c.scale(2.2, 2.2); c.translate(-210, -150); maleKristalle(c, s.m, s.q, 210, 195, 230, s);
    c.restore();
    c.fillStyle = "rgba(255, 255, 255, 0.12)"; c.beginPath(); c.ellipse(305, 65, 26, 14, -0.6, 0, Math.PI * 2); c.fill();
    oval(c, 330, 90, 70, 70); c.lineWidth = 8; c.strokeStyle = "#3a3a40"; c.stroke();
    c.beginPath(); c.moveTo(380, 140); c.lineTo(410, 180); c.lineWidth = 12; c.stroke();
  }
}
