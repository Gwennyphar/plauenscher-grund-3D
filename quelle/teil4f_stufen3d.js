
// ===================== Stufen als echte 3D-Modelle =====================
// Eine Stufe ist ein Brocken Muttergestein (Syenit rötlich, Pläner hell) mit aufgewachsenen Kristallen in der Tracht
// des Minerals (Form und Farbe aus den Daten des 2D-Spiels, Varianten eingeschlossen). Verdreckte Stufen sind lehmbraun
// und matt. Gebraucht für: Fund am Boden, Betrachten in der Hand (mit „Lupe“), Vitrine, Strohdach, Rucksack-Bildchen.

const KRISTALL_FORMEN = {};
{
  const merge = (teile) => mergeGeometries(teile.map(g => g.index ? g.toNonIndexed() : g));
  const prisma = (b, h, spitze) => { const s = new THREE.CylinderGeometry(b, b, h, 6); s.translate(0, h / 2, 0); const p = new THREE.ConeGeometry(b, spitze, 6); p.translate(0, h + spitze / 2, 0); return merge([s, p]); };
  KRISTALL_FORMEN.prisma = prisma(0.28, 1, 0.42);
  KRISTALL_FORMEN.keil = prisma(0.42, 0.45, 0.5);
  // Quarzrasen: kurz und gedrungen, kaum Prisma unter der Spitze (Kristallkeller, schwarze Amethyste)
  KRISTALL_FORMEN.rasen = prisma(0.3, 0.22, 0.38);
  { const oben = new THREE.ConeGeometry(0.32, 1.1, 6); oben.translate(0, 0.25 + 0.55, 0); const unten = new THREE.ConeGeometry(0.32, 0.25, 6); unten.rotateX(Math.PI); unten.translate(0, 0.125, 0); KRISTALL_FORMEN.skaleno = merge([unten, oben]); }
  { const r = new THREE.BoxGeometry(0.6, 0.6, 0.6); r.applyMatrix4(new THREE.Matrix4().makeShear(0.35, 0, 0.35, 0, 0, 0)); r.translate(0, 0.32, 0); KRISTALL_FORMEN.rhomboeder = r; }
  { const w = new THREE.BoxGeometry(0.6, 0.6, 0.6); w.translate(0, 0.3, 0); KRISTALL_FORMEN.wuerfel = w; }
  { const t = []; for (let i = 0; i < 3; i++) { const p = new THREE.CylinderGeometry(0.62 - i * 0.12, 0.64 - i * 0.12, 0.1, 6); p.translate(i * 0.03, 0.05 + i * 0.1, 0); t.push(p); } KRISTALL_FORMEN.tafel = merge(t); }
  { const o = new THREE.OctahedronGeometry(0.5); o.scale(1, 1.25, 1); o.translate(0, 0.55, 0); KRISTALL_FORMEN.oktaeder = o; }
  { const k = []; for (const [x, y, z, r] of [[-0.25, 0.2, 0, 0.3], [0.22, 0.22, 0.1, 0.32], [0, 0.42, -0.1, 0.28], [0.05, 0.18, 0.25, 0.22]]) { const s = new THREE.IcosahedronGeometry(r, 2); s.translate(x, y, z); k.push(s); } KRISTALL_FORMEN.kugel = merge(k); }
  for (const [name, spreiz] of [["nadeln", 0.12], ["garbe", 0.35]]) { const n = []; for (let i = 0; i < 11; i++) { const c = new THREE.CylinderGeometry(0.018, 0.03, 1.25, 4); c.translate(0, 0.62, 0); c.rotateZ((i / 10 - 0.5) * spreiz * 2.4); c.rotateY(i * 2.4); n.push(c); } KRISTALL_FORMEN[name] = merge(n); }
  { const r = []; for (let i = 0; i < 7; i++) { const b = new THREE.BoxGeometry(0.62, 0.05, 0.26); b.translate(0.3, 0, 0); b.rotateZ(0.5); b.rotateY(i * Math.PI * 2 / 7); b.translate(0, 0.2, 0); r.push(b); } KRISTALL_FORMEN.rosette = merge(r); }
  { const d = new THREE.IcosahedronGeometry(0.45, 1), p = d.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.8 + streu(p.getX(i) * 7 + p.getY(i) * 3 + p.getZ(i) * 5) * 0.4; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.7, p.getZ(i) * k); } d.translate(0, 0.25, 0); KRISTALL_FORMEN.derb = d; }
}
// Fossilien: einfache Körper in der Farbe aus den Daten (Schale, Ammonit, Zahn, Belemnit, Seeigel …)
function fossilForm(form) {
  switch (form) {
    case "ammonit": { const t = new THREE.TorusGeometry(0.32, 0.14, 10, 24); t.rotateX(Math.PI / 2); t.scale(1, 0.6, 1); t.translate(0, 0.08, 0); return t; }
    case "haizahn": { const c = new THREE.ConeGeometry(0.28, 0.8, 3); c.scale(1, 1, 0.35); c.rotateZ(Math.PI / 2.4); c.translate(0, 0.12, 0); return c; }
    case "belemnit": { const c = new THREE.CylinderGeometry(0.07, 0.02, 1.1, 10); c.rotateZ(Math.PI / 2); c.translate(0, 0.08, 0); return c; }
    case "stachel": { const c = new THREE.CylinderGeometry(0.04, 0.04, 1, 8); c.rotateZ(Math.PI / 2.2); c.translate(0, 0.06, 0); return c; }
    case "turmschnecke": case "schnecke": { const c = new THREE.ConeGeometry(0.22, form === "turmschnecke" ? 0.9 : 0.5, 10); c.rotateZ(Math.PI / 2.2); c.translate(0, 0.14, 0); return c; }
    case "koralle": { const k = new THREE.CylinderGeometry(0.3, 0.34, 0.25, 12); k.translate(0, 0.12, 0); return k; }
    default: { const s = new THREE.SphereGeometry(0.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2); s.scale(1, 0.35, 0.85); return s; }  // Muschel, Brachiopode, Auster, Seeigel
  }
}

const DRECK = new THREE.Color(0x6e5236);
function kristallMaterial(farbe, schmutzig, metall) {
  const c = new THREE.Color(farbe); if (schmutzig) c.lerp(DRECK, 0.55);
  return new THREE.MeshPhongMaterial({color: c, flatShading: true, shininess: schmutzig ? 6 : metall ? 120 : 90, specular: schmutzig ? 0x222222 : metall ? 0xdddddd : 0xffffff, transparent: !schmutzig && !metall, opacity: 0.9});
}

/// Das Modell einer Stufe (Größe: gut 20 cm Handstück)
function stufe3D(s) {
  const g = new THREE.Group(), r = zufallAus((s.id || 1) * 97 + saatAus(s.m)), min = MINERALE[s.m];
  const plaener = s.bruch === "X" || min.fossil;

  // Muttergestein: flacher, unregelmäßiger Brocken
  const matrix = new THREE.Mesh(brocken(0.13, 0.055, 0.1), new THREE.MeshLambertMaterial({color: s.schmutzig ? 0x5a4636 : plaener ? 0xd0c8b0 : 0x7a5e58, map: FELS_KORN, flatShading: true}));
  matrix.position.y = 0.03; g.add(matrix);

  if (min.fossil) {
    const f = new THREE.Mesh(fossilForm(min.form), kristallMaterial(min.farbe, s.schmutzig)); f.scale.setScalar(0.12 + s.q * 0.01); f.position.y = 0.065; f.rotation.y = r() * 6.3; g.add(f);
    return g;
  }

  // Kristalle wie im 2D-Spiel: 1 + min(4, q) Stück, größere hinten; Variante bestimmt Tracht und Farbe
  const v = VARIANTEN[s.m] && s.variante !== undefined ? VARIANTEN[s.m][s.variante] : null;
  const setze = (m, form, farbe, anzahl, groesse, versatz) => {
    const geo = KRISTALL_FORMEN[form] || KRISTALL_FORMEN.derb, mat = kristallMaterial(farbe, s.schmutzig, form === "derb");
    for (let k = 0; k < anzahl; k++) {
      const k1 = new THREE.Mesh(geo, mat), w = r() * 6.3, a = r() * 0.07;
      k1.position.set(Math.cos(w) * a + versatz, 0.06, Math.sin(w) * a * 0.7);
      k1.rotation.set((r() - 0.5) * 0.9, r() * 6.3, (r() - 0.5) * 0.9);
      k1.scale.setScalar(groesse * (0.6 + r() * 0.6));
      g.add(k1);
    }
  };
  // Schwarzer Amethyst: dichter Rasen kurzer, fast schwarzer Kristalle mit öliger Hämatithaut; echte Stücke unten mit Baryt-Anwachsfläche
  if (s.m === "schwarzamethyst") {
    if (s.baryt) { const b = new THREE.Mesh(KRISTALL_FORMEN.tafel, kristallMaterial(0xf0ebe2, s.schmutzig)); b.scale.set(0.17, 0.22, 0.14); b.position.y = -0.005; g.add(b); }
    const c = new THREE.Color(0x1e1424); if (s.schmutzig) c.lerp(DRECK, 0.4);
    const mat = new THREE.MeshPhongMaterial({color: c, flatShading: true, shininess: s.schmutzig ? 10 : 140, specular: s.schmutzig ? 0x222222 : 0xb090d8});
    const n = 10 + s.q * 4;
    for (let k = 0; k < n; k++) {
      const k1 = new THREE.Mesh(KRISTALL_FORMEN.rasen, mat), w = r() * 6.3, a = Math.sqrt(r()) * 0.085;
      k1.position.set(Math.cos(w) * a, 0.065 - a * 0.25, Math.sin(w) * a * 0.75);
      k1.rotation.set((r() - 0.5) * 0.7 + Math.sin(w) * a * 5, r() * 6.3, (r() - 0.5) * 0.7 - Math.cos(w) * a * 5);
      k1.scale.setScalar(0.022 + r() * 0.012 + s.q * 0.003);
      g.add(k1);
    }
    return g;
  }
  if (s.begleiter && MINERALE[s.begleiter]) setze(s.begleiter, MINERALE[s.begleiter].form, MINERALE[s.begleiter].farbe, 3, 0.035, 0.04);
  setze(s.m, (v && v.form) || min.form, (v && v.farbe) || min.farbe, 1 + Math.min(4, s.q), 0.05 * (0.75 + s.q * 0.08), 0);
  return g;
}

// ----- Kleine Fotos der Modelle für Listen (eigener kleiner Renderer, Ergebnis wird zwischengespeichert) -----
const fotoRenderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
fotoRenderer.setSize(128, 128); fotoRenderer.setPixelRatio(1);
const fotoSzene = new THREE.Scene(), fotoKamera = new THREE.PerspectiveCamera(30, 1, 0.01, 5);
fotoSzene.add(new THREE.HemisphereLight(0xffffff, 0x705040, 1.6));
{ const l = new THREE.DirectionalLight(0xffffff, 2); l.position.set(0.5, 1, 0.8); fotoSzene.add(l); }
fotoKamera.position.set(0, 0.22, 0.42); fotoKamera.lookAt(0, 0.06, 0);
const FOTOS = new Map();
function stufenFoto(s, groesse) {
  const schluessel = `${s.id}:${s.q}:${s.schmutzig ? 1 : 0}`;
  if (!FOTOS.has(schluessel)) {
    const m = stufe3D(s); m.rotation.y = 0.6; fotoSzene.add(m);
    fotoRenderer.render(fotoSzene, fotoKamera); FOTOS.set(schluessel, fotoRenderer.domElement.toDataURL());
    fotoSzene.remove(m);
  }
  const bild = new Image(); bild.src = FOTOS.get(schluessel); bild.width = bild.height = groesse; bild.style.flex = "none";
  return bild;
}

// ===================== Betrachten: die Stufe in der Hand =====================
// Linksklick/Enter: einstecken (bzw. zurück zum Rucksack) · Rechtsklick: näher ans Auge (Lupe) · Q: hinlegen/zurück
// Maus bewegen dreht die Stufe.
const BLICK_LICHT = new THREE.PointLight(0xfff4e0, 0, 2, 1.5); BLICK_LICHT.position.set(0.15, 0.2, 0.1); camera.add(BLICK_LICHT);
function betrachte(s, {neu = false, ablage = null, zurueck = null, zusatz = "", preis = 0} = {}) {
  beendeBetrachten(true);
  const modell = stufe3D(s); modell.position.set(0, -0.06, -0.42); modell.rotation.set(0.5, 0.6, 0); camera.add(modell);
  Object.assign(BLICK, {an: true, s, modell, neu, ablage, zurueck, lupe: false, zusatz, preis, nachKauf: null});
  faeustel.visible = false; BLICK_LICHT.intensity = 0.5; $("fadenkreuz").style.visibility = "hidden";
  zeigeBlickKarte();
  if (!TEST && document.pointerLockElement !== canvas) { schliesse(); }
}
function zeigeBlickKarte() {
  const s = BLICK.s, min = MINERALE[s.m], k = $("betrachten");
  k.hidden = false;
  k.innerHTML = `<b>${maskiere(stufenTitel(s))}</b><br><span class="sterne">${sterne(s.q)}</span> · ${maskiere(bruchNameKurz(s.bruch))}${s.schmutzig ? " · <i>verdreckt</i>" : ""}<p>${maskiere(min.info)}</p>${BLICK.lupe ? `<p>${maskiere(lupenText(s))}${s.m === "schwarzamethyst" ? (s.baryt ? " Unten die typische Baryt-Anwachsfläche – ein echtes Stück aus dem Ratssteinbruch." : " Unten ist keine Baryt-Anwachsfläche! Vorsicht mit der Herkunftsangabe.") : ""}</p>` : ""}${BLICK.zusatz ? `<p>${maskiere(BLICK.zusatz)}</p>` : ""}<p class="klein">${komma(gewichtVon(s))} kg · bei Droop etwa ${ankaufPreis(s)} ${WAEHRUNG_KURZ}</p><p class="klein">Maus dreht · <b>Rechtsklick</b> ${BLICK.lupe ? "wieder weiter weg" : "näher ans Auge (Lupe)"} · <b>E</b> oder <b>Linksklick</b> ${BLICK.preis ? `kaufen für ${komma(BLICK.preis, 2)} ${WAEHRUNG_KURZ}` : BLICK.neu ? "einstecken" : "zurück"}${BLICK.neu ? (BLICK.preis ? " · <b>Q</b> ablehnen" : " · <b>Q</b> liegen lassen") : ""}</p>`;
}
function beendeBetrachten(still) {
  if (!BLICK.an) return;
  camera.remove(BLICK.modell); BLICK.an = false; faeustel.visible = true; BLICK_LICHT.intensity = 0; $("betrachten").hidden = true; $("fadenkreuz").style.visibility = "";
  if (!still && BLICK.zurueck) BLICK.zurueck();
}
function blickLinks() {
  const s = BLICK.s, ablage = BLICK.ablage;
  if (BLICK.neu) {
    if (!passtInRucksack(s)) return;

    // Von einem Arbeiter angeboten: erst bezahlen
    if (BLICK.preis) {
      if (STAND.geld < BLICK.preis) { meldung(`Dafür reicht dein Geld nicht (${komma(STAND.geld, 2)} ${WAEHRUNG_KURZ}).`, 3); return; }
      STAND.geld = Math.round((STAND.geld - BLICK.preis) * 100) / 100; s.herkunft = "Steinbrecher " + imBruchText(s.bruch, "in");
    }
    if (BLICK.nachKauf) BLICK.nachKauf();
    if (ablage) STAND.abgelegt = STAND.abgelegt.filter(a => a !== ablage);
    STAND.rucksack.push(s); beendeBetrachten(true);
    speichere(); zeigeHudRucksack(); aktualisiereAnzeigen3D(); meldung(`${stufenTitel(s)} eingewickelt und in den Rucksack gesteckt.`, 3);
  } else beendeBetrachten(false);
}
function blickRechts() { BLICK.lupe = !BLICK.lupe; zeigeBlickKarte(); }
function blickSchritt(dt) {
  if (!BLICK.an) return;
  const m = BLICK.modell, ziel = BLICK.lupe ? -0.24 : -0.42;
  m.position.z += (ziel - m.position.z) * Math.min(1, dt * 8);
  m.position.y += ((BLICK.lupe ? -0.02 : -0.06) - m.position.y) * Math.min(1, dt * 8);
  if (!BLICK.gedreht) m.rotation.y += dt * 0.4;
}
BLICK.drehe = (dx, dy) => { if (!BLICK.an) return; BLICK.gedreht = true; BLICK.modell.rotation.y += dx * 0.01; BLICK.modell.rotation.x = Math.max(-1.2, Math.min(1.4, BLICK.modell.rotation.x + dy * 0.01)); };
