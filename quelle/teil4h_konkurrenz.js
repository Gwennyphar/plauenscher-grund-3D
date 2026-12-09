
// ===================== Etappe 3: Betreiber, andere Sammler, Steinschlag nach Regen =====================
// Betreiber nach den Bruchdaten (plauenschergrund.de, Fischer 1934): Ein Schein gilt in allen Brüchen eines Betreibers –
// bei Otto Beger also in D1, D2, D5, D6 und J2. Der Obere Forsthausbruch war bis 1892 Andrichs Bruch, dann kaufte ihn der Rat.
// Andere Sammler ziehen nach Feierabend und sonntags durch die Brüche, schlagen glitzernde Blöcke auf und nehmen liegen
// gelassene Stufen mit. Nach Regen löst sich Gestein: an der Wand kommt es zu Steinschlag, unten liegen angewitterte Lesefunde.

const BETREIBER = [
  {id: "beger", name: "Otto Beger", wer: "von Otto Beger", brueche: ["D1", "D2", "D5", "D6", "J2"], preis: 0.3, selbst: "Der alte Beger steht heute selbst an der Bude."},
  {id: "rat", name: "Rat zu Dresden", wer: "des Rats zu Dresden", brueche: ["R"], preis: 0.2},
  {id: "andrich", name: "Andrich", wer: "von Herrn Andrich", brueche: ["F"], preis: 0.2, bis: 1891},
  {id: "israel", name: "Hermann Israel", wer: "von Herrn Israel", brueche: ["J1"], preis: 0.2},
  {id: "hurban", name: "Max Hurban (Pächter)", wer: "von Herrn Hurban", brueche: ["H"], preis: 0.2},
  {id: "guenther", name: "Günther", wer: "von Herrn Günther", brueche: ["G"], preis: 0.2},
  {id: "koerner", name: "Paul Körner", wer: "von Herrn Körner", brueche: ["C"], preis: 0.2, selbst: "Herr Körner schaut heute selbst nach seinem Bruch."},
  {id: "lorenz", name: "Fa. A. Lorenz", wer: "der Firma Lorenz", brueche: ["L"], preis: 0.2}
];
/// Wem gehört der Bruch im laufenden Jahr? (F: bis 1891 Andrich, ab 1892 der Rat)
function betreiberVon(q) {
  const jahr = jetzt().getFullYear(), id = q.b.id;
  if (id === "F") return jahr <= 1891 ? BETREIBER.find(b => b.id === "andrich") : BETREIBER.find(b => b.id === "rat");
  return BETREIBER.find(b => b.brueche.includes(id)) || {id: "bruch:" + id, name: "", wer: "dieses Bruchs", brueche: [id], preis: 0.2};
}
const scheinBrueche = (bt) => bt.id === "rat" && jetzt().getFullYear() >= 1892 ? ["R", "F"] : bt.brueche;

// ----- Andere Sammler -----
const KONKURRENTEN = [];
const SAMMLER_NAMEN = () => {
  if (HEUTE) return ["Steffen aus Freital", "ein Student der Bergakademie Freiberg", "ein Geocacher", "Uwe vom Geologieverein", "eine Familie mit Kindern"];
  const jahr = jetzt().getFullYear(), liste = ["ein Student der Bergakademie", "ein Sammler aus Freiberg", "Herr Kunze aus Löbtau"];
  if (jahr >= 1894 && jahr <= 1897) liste.push("Professor Doss aus Riga");
  if (jahr >= 1900) liste.push("der junge Bindrich");
  if (jetzt().getDay() === 0) liste.push("ein Lehrer mit seinen Schülern");
  return liste;
};
/// Wer ist heute wo unterwegs? Je Tag zwei Sammler in zwei Brüchen, zu ihrer Zeit (Feierabend, sonntags tagsüber)
function heutigeSammler() {
  const tag = tagNummer(), r = zufallAus(saatAus("sammler" + tag)), namen = SAMMLER_NAMEN(), sonntag = jetzt().getDay() === 0;
  return [0, 1].map(i => ({name: namen[Math.floor(r() * namen.length)], bruch: BRUCH_ORTE[Math.floor(r() * BRUCH_ORTE.length)], von: sonntag ? 9 + r() * 3 : 16.2 + r() * 0.8, bis: sonntag ? 14 + r() * 3 : 18.5 + r(), tag}));
}
let sammlerTag = -1, sammlerHeute = [];
function zerbrecheBlockStill(b) {
  b.weg = true; if (b.kasten) b.kasten.weg = true; if (b.glitzer) { scene.remove(b.glitzer); const i = GLITZER.indexOf(b.glitzer); if (i >= 0) GLITZER.splice(i, 1); b.glitzer = null; }
  const m = new THREE.Matrix4(); m.makeScale(0, 0, 0); b.netz.setMatrixAt(b.index, m); b.netz.instanceMatrix.needsUpdate = true;
}
function konkurrenzSchritt(dt) {
  const tag = tagNummer(), h = uhrStunden();
  if (sammlerTag !== tag) { sammlerTag = tag; sammlerHeute = heutigeSammler(); for (const k of KONKURRENTEN) scene.remove(k.f.g); KONKURRENTEN.length = 0; }

  for (const s of sammlerHeute) {
    const q = s.bruch, nah = !DRINNEN.an && Math.hypot(q.x - zschau.x, q.z - zschau.z) < 200, unterwegs = h >= s.von && h < s.bis;
    let k = KONKURRENTEN.find(x => x.s === s);

    // Außer Sicht: was er findet, ist einfach weg (abgelegte Stufen und glitzernde Blöcke in seinem Bruch, einmal je Tag)
    if (!nah) {
      if (unterwegs && !s.erledigt) {
        s.erledigt = true;
        STAND.abgelegt = STAND.abgelegt.filter(a => a.bruch !== q.b.id || Math.random() > 0.5);
        BLOECKE.filter(b => b.q === q && b.glitzer && !b.weg && Math.random() < 0.4).forEach(zerbrecheBlockStill);
        speichere(); aktualisiereAbgelegt3D();
      }
      if (k) k.f.g.visible = false;
      continue;
    }
    if (!unterwegs) { if (k) k.f.g.visible = false; continue; }

    // In Sicht: als Figur mit Gehrock und Hut, geht zu glitzernden Blöcken und abgelegten Stufen
    if (!k) {
      const f = figur({hemd: 0xe8e0d0, weste: [0x5a4632, 0x3a4048, 0x4a3a2a][KONKURRENTEN.length % 3], hose: 0x3a3630, muetze: 0x2a2420, bart: 0x5a4a3a, meister: true}); scene.add(f.g);
      const start = lokal(q, -q.tiefe / 2 + 1, 0);
      k = {s, f, x: start.x, z: start.z, ziel: null, arbeit: 0, gesehen: false}; KONKURRENTEN.push(k);
      INTERAKTIONEN.push({get x() { return k.x; }, get y() { return k.f.boden + 1.4; }, get z() { return k.z; }, r: 3, winkel: 0.45, text: "Mit dem Sammler reden", wann: () => k.f.g.visible && !BLICK.an, aktion: () => meldung(`${s.name[0].toUpperCase() + s.name.slice(1)}: „${[`Guten Tag, ${anrede()}! Schon was gefunden?`, "Im Haufwerk von heute Mittag soll Laumontit gelegen haben – ich war wohl zu spät.", "Sie sind mir zuvorgekommen, was? Na, der Grund ist groß.", "Droop zahlt dieses Jahr schlecht für Kalkspat."][Math.floor(Math.random() * 4)]}“`, 5)});
    }
    k.f.g.visible = true;
    if (!k.gesehen && Math.hypot(k.x - zschau.x, k.z - zschau.z) < 60) { k.gesehen = true; meldung(`${imBruchText(q.b.id, "in")[0].toUpperCase() + imBruchText(q.b.id, "in").slice(1)} ist noch jemand unterwegs: ${s.name}. Wer zuerst am Glitzern ist, hat die Stufe.`, 5); }

    let art = "stehen";
    if (!k.ziel) {
      const ablage = STAND.abgelegt.find(a => a.bruch === q.b.id), block = BLOECKE.filter(b => b.q === q && b.glitzer && !b.weg).sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z))[0];
      k.ziel = ablage ? {art: "ablage", a: ablage, x: ablage.x, z: ablage.z} : block ? {art: "block", b: block, x: block.x - q.ux * (block.gr + 0.8), z: block.z - q.uz * (block.gr + 0.8)} : {art: "suchen", ...lokal(q, (Math.random() - 0.5) * q.tiefe * 0.4, (Math.random() - 0.5) * q.breite * 0.3)};
      // Nur Ziele auf der Sohle (nicht in der Wand oder im Nachbarbruch)
      if (bruchBereich(k.ziel.x, k.ziel.z) !== q || bruchInnen(q, k.ziel.x, k.ziel.z) < wandVor(q, 40) + 1.5) k.ziel = {art: "suchen", ...lokal(q, -q.tiefe / 4, 0)};
    }
    const z = k.ziel;
    if ((z.art === "block" && z.b.weg) || (z.art === "ablage" && !STAND.abgelegt.includes(z.a))) k.ziel = null;
    else if (geheZu(k, z, dt, 1.1)) {
      k.arbeit += dt; art = z.art === "suchen" ? "stehen" : "klopfen";
      if (z.art === "block") k.f.g.rotation.y = Math.atan2(z.b.x - k.x, z.b.z - k.z);
      if (k.arbeit > (z.art === "block" ? 7 : 2)) {
        const sieht = Math.hypot(k.x - zschau.x, k.z - zschau.z) < 45;
        if (z.art === "block") { zerbrecheBlockStill(z.b); if (sieht) meldung(`${s.name[0].toUpperCase() + s.name.slice(1)} hat den glitzernden Block aufgeschlagen und steckt zufrieden etwas ein.`, 4); }
        if (z.art === "ablage") { STAND.abgelegt = STAND.abgelegt.filter(a => a !== z.a); speichere(); aktualisiereAbgelegt3D(); if (sieht) meldung(`${s.name[0].toUpperCase() + s.name.slice(1)} hebt deine abgelegte Stufe auf und steckt sie ein!`, 4); }
        k.ziel = null; k.arbeit = 0;
      }
    } else art = "gehen";
    k.f.boden = bodenAn(q, k.x, k.z); k.f.g.position.set(k.x, k.f.boden, k.z); pose(k.f, art, laufzeit + 3);
  }
}

// ----- Steinschlag nach Regen -----
function wetterAm(n) { const r = Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1; return r < 0.5 ? "heiter" : r < 0.8 ? "wolkig" : "regen"; }
const FALLSTEINE = [];
let steinschlagWarte = 20, regenTag = -1;
function steinschlagSchritt(dt) {
  const tag = tagNummer(), nass = wetterAm(tag) === "regen" || wetterAm(tag - 1) === "regen";

  // Am Morgen nach einem Regentag: unten an den Wänden liegen angewitterte Lesefunde
  if (regenTag !== tag) {
    regenTag = tag;
    if (wetterAm(tag - 1) === "regen" && STAND.regenGeprueft !== tag) {
      STAND.regenGeprueft = tag;
      for (const q of BRUCH_ORTE) {
        if (Math.random() > 0.45) continue;
        const minerale = alleMinerale(q.b).filter(m => !MINERALE[m].fossil); if (!minerale.length) continue;
        const A = q.tiefe / 2 - WAND, S = q.breite / 2 - WAND, p = lokal(q, A - wandVor(q, 40) - 1.2, (Math.random() * 2 - 1) * (S - 5));
        const m = minerale[Math.floor(Math.random() * minerale.length)];
        const s = Object.assign({id: STAND.naechsteId++, m, q: Math.max(1, zufallsQualitaet(Math.random) - 1), bruch: q.b.id, art: "halde", schmutzig: true, herkunft: "selbst", datum: datumKurz()}, fundZusatz(m, q.b));
        STAND.abgelegt.push({s, x: p.x, z: p.z, y: q.sohle + 0.02, bruch: q.b.id, aktiv: q.b.aktiv, tag, geprueft: tag, hinweis: "Nach dem Regen aus der Wand gebrochen – lag lose am Wandfuß, etwas angewittert."});
      }
      speichere(); aktualisiereAbgelegt3D();
    }
  }

  // Fallende Steine bewegen; wer getroffen wird, sieht rot
  for (let i = FALLSTEINE.length - 1; i >= 0; i--) {
    const s = FALLSTEINE[i], u = s.userData;
    u.vy -= 9.8 * dt; s.position.y += u.vy * dt; s.position.x += u.vx * dt; s.position.z += u.vz * dt; s.rotation.x += dt * 5;
    if (s.position.y <= u.boden) {
      if (!u.gelandet) {
        u.gelandet = true; klack(true);
        if (Math.hypot(s.position.x - zschau.x, s.position.z - zschau.z) < 1.6 && !DRINNEN.an) {
          rot = Math.min(1, rot + 0.6); STAND.kraft = Math.max(5, STAND.kraft - 15);
          let text = "Steinschlag! Ein Brocken trifft dich an der Schulter. Nach Regen lieber Abstand zur Wand halten.";
          if (STAND.rucksack.length && Math.random() < 0.5) { const st = STAND.rucksack[Math.floor(Math.random() * STAND.rucksack.length)]; if (st.q > 1) { st.q--; text += ` Im Rucksack ist an deinem ${MINERALE[st.m].name} eine Spitze abgebrochen.`; } }
          speichere(); meldung(text, 6);
        }
      }
      s.position.y = u.boden;
      if ((u.liegt = (u.liegt || 0) + dt) > 20) { scene.remove(s); FALLSTEINE.splice(i, 1); }
    }
  }

  // Neuer Steinschlag: nur bei Nässe, nur wenn Zschau nah an einer Wand steht
  const q = !DRINNEN.an && bruchBereich(zschau.x, zschau.z);
  if (!q || !nass) return;
  const innen = bruchInnen(q, zschau.x, zschau.z), vor = wandVor(q, hoeheTal(zschau.x, zschau.z));
  if (innen > vor + 7) return;
  if ((steinschlagWarte -= dt) > 0) return;
  steinschlagWarte = 15 + Math.random() * 30;

  // Erst rieselt es (Warnung), dann kommen zwei bis vier Brocken herunter, ungefähr dort, wo Zschau steht
  meldung("Es rieselt von der Wand … Vorsicht!", 2); klack(false, true);
  setTimeout(() => {
    for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) {
      const gr = 0.15 + Math.random() * 0.35, s = new THREE.Mesh(brocken(gr, gr * 0.8, gr), BLOCK_MAT.clone()); s.material.color.setRGB(0.6, 0.47, 0.42);
      const x = zschau.x + (Math.random() - 0.5) * 3, z = zschau.z + (Math.random() - 0.5) * 3;
      s.position.set(x, q.sohle + 16 + Math.random() * 8, z); s.userData = {vx: 0, vy: 0, vz: 0, boden: q.sohle + gr * 0.4};
      scene.add(s); FALLSTEINE.push(s);
    }
  }, 1500);
}

var BETREIBER_BEREIT = true;
