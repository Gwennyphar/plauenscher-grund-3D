
// ===================== Stufen als echte 3D-Modelle =====================
// Eine Stufe ist ein Brocken Muttergestein (Syenit rötlich, Pläner hell) mit aufgewachsenen Kristallen in der Tracht
// des Minerals (Form und Farbe aus den Daten des 2D-Spiels, Varianten eingeschlossen). Verdreckte Stufen sind lehmbraun
// und matt. Gebraucht für: Fund am Boden, Betrachten in der Hand (mit „Lupe“), Vitrine, Strohdach, Rucksack-Bildchen.

// ===================== Kristallkörper aus Flächen (wie die Kristallzeichnungen auf plauenschergrund.de) =====================
// Gleiches Verfahren wie Kristallzeichnungen/kristalle.js: Flächen aus Miller-Indizes und Gitterkonstanten, mit der
// Symmetrie vervielfacht, als Halbräume geschnitten. So hat Orthoklas seine schiefen Endflächen statt einer Spitze und
// Laumontit seine schräg abgeschnittenen Leisten. laenge streckt die Säulenzone (Endflächen wandern auseinander,
// die Winkel bleiben richtig).
const KRISTALL_KOERPER = (() => {
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => mul(a, 1 / Math.hypot(...a));

  // Reziproke Basis: Flächennormale (hkl) = h a* + k b* + l c*
  const gitter = (a, b, c, alpha, beta, gamma) => {
    const rad = Math.PI / 180, ca = Math.cos(alpha * rad), cb = Math.cos(beta * rad), cg = Math.cos(gamma * rad), sg = Math.sin(gamma * rad);
    const va = [a, 0, 0], vb = [b * cg, b * sg, 0], cx = c * cb, cy = c * (ca - cb * cg) / sg, vc = [cx, cy, Math.sqrt(c * c - cx * cx - cy * cy)];
    const vol = dot(va, kreuz(vb, vc)), ra = mul(kreuz(vb, vc), 1 / vol), rb = mul(kreuz(vc, va), 1 / vol), rc = mul(kreuz(va, vb), 1 / vol);
    return {normale: (h, k, l) => norm(add(add(mul(ra, h), mul(rb, k)), mul(rc, l))), a: norm(va), b: norm(vb), c: norm(vc)};
  };
  const eindeutig = (liste) => { const gesehen = new Set(); return liste.filter(v => { const s = v.join(","); if (gesehen.has(s)) return false; gesehen.add(s); return true; }); };

  // Symmetrie: alle gleichwertigen Flächen einer Form
  const trigonal = (h, k, l) => {
    const e = []; let [p, q] = [h, k];
    for (let n = 0; n < 3; n++) { const i = -(p + q); e.push([p, q, l]); e.push([q, p, -l]); [p, q] = [q, i]; }
    return eindeutig(e.concat(e.map(([a, b, c]) => [-a, -b, -c])));
  };
  const hexagonal = (h, k, l) => eindeutig(trigonal(h, k, l).concat(trigonal(h, k, -l)));
  const vorzeichen = (liste) => { const e = []; for (const [a, b, c] of liste) for (const s1 of [1, -1]) for (const s2 of [1, -1]) for (const s3 of [1, -1]) e.push([a * s1, b * s2, c * s3]); return eindeutig(e); };
  const kubisch = (h, k, l) => vorzeichen([[h, k, l], [h, l, k], [k, h, l], [k, l, h], [l, h, k], [l, k, h]]);
  const tetragonal = (h, k, l) => vorzeichen([[h, k, l], [k, h, l]]);
  const rhombisch = (h, k, l) => vorzeichen([[h, k, l]]);
  const monoklin = (h, k, l) => eindeutig([[h, k, l], [h, -k, l], [-h, -k, -l], [-h, k, -l]]);

  // Gitter wie in kristalle.js (morphologische Achsenverhältnisse)
  const kalk = gitter(1, 1, 0.8543, 90, 90, 120), kub = gitter(1, 1, 1, 90, 90, 90), ortho = gitter(8.56, 12.96, 7.21, 90, 116.0, 90);
  const zirkon = gitter(1, 1, 0.6404, 90, 90, 90), scheel = gitter(1, 1, 1.5355, 90, 90, 90), orthit = gitter(8.93, 5.75, 10.15, 90, 114.9, 90);
  const titan = gitter(0.7547, 1, 0.8543, 90, 119.72, 90), apat = gitter(1, 1, 0.734, 90, 90, 120), turm = gitter(1, 1, 0.4477, 90, 90, 120);
  const anat = gitter(1, 1, 2.514, 90, 90, 90), heul = gitter(0.4035, 1, 0.8585, 90, 91.4, 90), laum = gitter(14.75, 13.10, 7.55, 90, 112, 90);
  const quar = gitter(1, 1, 1.1, 90, 90, 120), bary = gitter(0.8152, 1, 1.3136, 90, 90, 90), natr = gitter(0.9785, 1, 0.3536, 90, 90, 90);
  const phil = gitter(1, 1, 1, 90, 90, 90), amph = gitter(9.84, 18.05, 5.29, 90, 104.8, 90);

  // Die Körper: Gitter, Längsachse (zeigt im Modell nach oben) und Formen [Symmetrie, hkl, Zentralabstand]
  const F = {
    quarz: {g: quar, hoch: "c", f: [[hexagonal, [1, 0, 0], 1], [hexagonal, [1, 0, 1], 1.55]]},
    skaleno: {g: kalk, hoch: "c", f: [[trigonal, [2, 1, 1], 1]]},
    rhomboeder: {g: kalk, hoch: "c", f: [[trigonal, [1, 0, 1], 1]]},
    flachRhomb: {g: kalk, hoch: "c", f: [[trigonal, [0, 1, 2], 1]]},
    kalkPrisma: {g: kalk, hoch: "c", f: [[hexagonal, [1, 0, 0], 1], [trigonal, [0, 1, 2], 1.32]]},
    kalkTafel: {g: kalk, hoch: "c", f: [[hexagonal, [1, 0, 0], 1], [hexagonal, [0, 0, 1], 0.32]]},
    // Orthoklas: P (001), M (010), T (110), x (-101), y (-201), o (-111) – Säule mit schiefen Endflächen, keine Spitze
    orthoklas: {g: ortho, hoch: "c", f: [[monoklin, [0, 0, 1], 0.95], [monoklin, [0, 1, 0], 0.62], [monoklin, [1, 1, 0], 1.0], [monoklin, [-1, 0, 1], 1.0], [monoklin, [-2, 0, 1], 1.12], [monoklin, [-1, 1, 1], 1.08]]},
    adular: {g: ortho, hoch: "c", f: [[monoklin, [1, 1, 0], 1], [monoklin, [-1, 0, 1], 1], [monoklin, [0, 0, 1], 1.15]]},
    oligoklas: {g: ortho, hoch: "c", f: [[monoklin, [0, 1, 0], 0.35], [monoklin, [0, 0, 1], 1.0], [monoklin, [1, 1, 0], 1.05], [monoklin, [-1, 0, 1], 1.1]]},
    // Laumontit: Prisma m (110) mit schiefer Endfläche e (-201)
    laumontit: {g: laum, hoch: "c", f: [[monoklin, [1, 1, 0], 1], [monoklin, [-2, 0, 1], 2.2]]},
    natrolith: {g: natr, hoch: "c", f: [[rhombisch, [1, 1, 0], 1], [rhombisch, [1, 1, 1], 5.2]]},
    hornblende: {g: amph, hoch: "c", f: [[monoklin, [1, 1, 0], 1], [monoklin, [0, 1, 0], 1.1], [monoklin, [0, 1, 1], 1.6]]},
    analcim: {g: kub, hoch: "c", f: [[kubisch, [1, 1, 2], 1]]},
    phillipsit: {g: phil, hoch: "c", f: [[tetragonal, [1, 0, 0], 1], [tetragonal, [1, 1, 1], 1.9]]},
    heulandit: {g: heul, hoch: "c", f: [[monoklin, [0, 1, 0], 0.45], [monoklin, [0, 0, 1], 1.0], [monoklin, [-1, 0, 1], 0.9], [monoklin, [1, 0, 1], 0.9], [monoklin, [1, 1, 0], 1.05]]},
    desmin: {g: heul, hoch: "c", f: [[monoklin, [0, 1, 0], 0.22], [monoklin, [0, 0, 1], 0.6], [monoklin, [1, 1, 0], 0.9], [monoklin, [-1, 0, 1], 0.8], [monoklin, [1, 0, 1], 0.8]]},
    titanit: {g: titan, hoch: "c", f: [[monoklin, [1, 1, 1], 1], [monoklin, [1, 0, 0], 1.2], [monoklin, [0, 0, 1], 1.2], [monoklin, [1, 0, 2], 1.6]]},
    orthit: {g: orthit, hoch: "b", f: [[monoklin, [0, 0, 1], 0.55], [monoklin, [1, 0, 0], 0.62], [monoklin, [-1, 0, 1], 0.62], [monoklin, [-1, 1, 1], 1.5], [monoklin, [1, 1, 0], 1.55]]},
    malakon: {g: zirkon, hoch: "c", f: [[tetragonal, [1, 0, 0], 1], [tetragonal, [1, 1, 1], 2.2]]},
    scheelit: {g: scheel, hoch: "c", f: [[tetragonal, [1, 0, 1], 1]]},
    anatas: {g: anat, hoch: "c", f: [[tetragonal, [1, 0, 1], 1], [tetragonal, [0, 0, 1], 0.85]]},
    apatit: {g: apat, hoch: "c", f: [[hexagonal, [1, 0, 0], 1], [hexagonal, [0, 0, 1], 3.2]]},
    blatt: {g: apat, hoch: "c", f: [[hexagonal, [1, 0, 0], 1], [hexagonal, [0, 0, 1], 0.12]]},
    eisenglanz: {g: kalk, hoch: "c", f: [[hexagonal, [0, 0, 1], 0.22], [trigonal, [1, 0, 1], 1]]},
    oktaeder: {g: kub, hoch: "c", f: [[kubisch, [1, 1, 1], 1]]},
    wuerfel: {g: kub, hoch: "c", f: [[kubisch, [1, 0, 0], 1]]},
    // Schwerspat: dünne rechteckige Tafeln nach c (001), Längsachse a, damit sie auf der Kante stehen
    schwerspat: {g: bary, hoch: "a", f: [[rhombisch, [0, 0, 1], 0.25], [rhombisch, [1, 1, 0], 1], [rhombisch, [1, 0, 2], 0.62], [rhombisch, [0, 1, 0], 0.85]]},
    // Schörl: trigonales Prisma, Kanten durch das zweite Prisma zugeschärft, oben flaches Rhomboeder
    schoerl: {g: turm, hoch: "c", ebenen: [...[[1, 0, 0], [-1, 1, 0], [0, -1, 0]].map(m => [m, 1]), ...[[1, 1, 0], [-1, 2, 0], [-2, 1, 0], [-1, -1, 0], [1, -2, 0], [2, -1, 0]].map(m => [m, 1.32]), ...[[1, 0, 1], [-1, 1, 1], [0, -1, 1], [0, 0, -1]].map(m => [m, 2.6])]}
  };
  F.epidot = F.orthit; F.beryll = F.apatit;

  // Halbräume schneiden: Ecken aus je drei Ebenen, Flächen als Vielecke
  const polyeder = (ebenen) => {
    const ecken = [];
    for (let i = 0; i < ebenen.length; i++) for (let j = i + 1; j < ebenen.length; j++) for (let k = j + 1; k < ebenen.length; k++) {
      const [a, b, c] = [ebenen[i], ebenen[j], ebenen[k]], det = dot(a.n, kreuz(b.n, c.n));
      if (Math.abs(det) < 1e-9) continue;

      const p = mul(add(add(mul(kreuz(b.n, c.n), a.d), mul(kreuz(c.n, a.n), b.d)), mul(kreuz(a.n, b.n), c.d)), 1 / det);
      if (ebenen.every(e => dot(e.n, p) <= e.d + 1e-7) && !ecken.some(q => Math.hypot(...sub(p, q)) < 1e-6)) ecken.push(p);
    }
    const flaechen = [];
    for (const e of ebenen) {
      const auf = ecken.filter(p => Math.abs(dot(e.n, p) - e.d) < 1e-6);
      if (auf.length < 3) continue;

      // Ecken im Kreis um die Flächenmitte sortieren
      const mitte = mul(auf.reduce(add, [0, 0, 0]), 1 / auf.length), u = norm(sub(auf[0], mitte)), v = kreuz(e.n, u);
      auf.sort((p, q) => Math.atan2(dot(sub(p, mitte), v), dot(sub(p, mitte), u)) - Math.atan2(dot(sub(q, mitte), v), dot(sub(q, mitte), u)));
      flaechen.push({n: e.n, punkte: auf});
    }
    return flaechen;
  };

  // Als Dreiecksnetz mit Längsachse nach oben, Fuß bei y = 0, größte Ausdehnung 1
  const cache = new Map();
  return (name, laenge = 0, platt = 1) => {
    const schluessel = name + ":" + (Math.round(laenge * 4) / 4) + ":" + platt;
    if (cache.has(schluessel)) return cache.get(schluessel);
    const k = F[name] || F.quarz, h = k.g[k.hoch], L = Math.round(laenge * 4) / 4;
    const ebenen = k.ebenen ? k.ebenen.map(([m, d]) => ({n: k.g.normale(...m), d})) : k.f.flatMap(([sym, hkl, d]) => sym(...hkl).map(m => ({n: k.g.normale(...m), d})));

    // Säulenzone strecken: Flächen mit Anteil längs der Achse rücken um L/2 nach außen
    for (const e of ebenen) e.d += L / 2 * Math.abs(dot(e.n, h));

    // Bildsystem: X quer, Y = Längsachse, Z = X × Y
    const x = norm(Math.abs(h[0]) < 0.9 ? kreuz([1, 0, 0], h) : kreuz([0, 1, 0], h)), z = kreuz(x, h), bild = p => [dot(p, x), dot(p, h), dot(p, z) * platt];
    const pos = [], nor = [];
    for (const f of polyeder(ebenen)) {
      const pk = f.punkte.map(bild), n = norm(bild(f.n).map((w, i) => i === 2 ? w / platt : w));
      for (let i = 1; i < pk.length - 1; i++) {
        let a = pk[0], b = pk[i], c = pk[i + 1];
        if (dot(kreuz(sub(b, a), sub(c, a)), n) < 0) [b, c] = [c, b];
        pos.push(...a, ...b, ...c); nor.push(...n, ...n, ...n);
      }
    }

    // Normieren: mittig, Fuß auf null, größte Ausdehnung 1
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.computeBoundingBox();
    const bb = geo.boundingBox, groesse = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z);
    geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); geo.scale(1 / groesse, 1 / groesse, 1 / groesse);
    geo.computeBoundingBox();
    cache.set(schluessel, geo);
    return geo;
  };
})();

const KRISTALL_FORMEN = {};
{
  const merge = (teile) => mergeGeometries(teile.map(g => g.index ? g.toNonIndexed() : g));
  const prisma = (b, h, spitze) => { const s = new THREE.CylinderGeometry(b, b, h, 6); s.translate(0, h / 2, 0); const p = new THREE.ConeGeometry(b, spitze, 6); p.translate(0, h + spitze / 2, 0); return merge([s, p]); };
  KRISTALL_FORMEN.prisma = prisma(0.28, 1, 0.42);
  KRISTALL_FORMEN.keil = prisma(0.42, 0.45, 0.5);
  // Quarzrasen: kurz und gedrungen, kaum Prisma unter der Spitze (Kristallkeller, schwarze Amethyste)
  { const q = KRISTALL_KOERPER("quarz", 0.3).clone(); q.scale(0.6, 0.6, 0.6); KRISTALL_FORMEN.rasen = q; }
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

  const v = VARIANTEN[s.m] && s.variante !== undefined ? VARIANTEN[s.m][s.variante] : null;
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
  // Kristalle in der Tracht des Minerals (siehe TRACHT), der Begleiter kleiner und spärlicher daneben
  setzeKristalle(g, r, s, s.m, (v && v.farbe) || min.farbe, 1, 0);
  if (s.begleiter && MINERALE[s.begleiter]) setzeKristalle(g, r, s, s.begleiter, MINERALE[s.begleiter].farbe, 0.7, 0.045, 0.5);
  return g;
}

// ----- Tracht je Mineral: Körper, Wuchs auf der Stufe, Anzahl, Größe (größte Ausdehnung in m), Säulenlänge -----
// Nach den Fundfotos auf plauenschergrund.de: Laumontit dicht gedrängte, fast parallele Leisten; Schwerspat dünne,
// rechteckige Tafeln, gestapelt oder als Rosette; Kalkspat im R flache Rhomboeder; Epidot und Natrolith strahlig.
// wuchs: gruppe (wenige große, schräg), rasen (viele kleine), parallel (gleich ausgerichtet, gedrängt), faecher (aus einem
// Punkt, rundum), garbe (aus einem Punkt, in einer Ebene), rosette (Tafeln im Kreis), einzeln (eingewachsen im Gestein),
// kruste (nierig oder derb, alte Formen)
const TRACHT = {
  kalkspat: {k: "skaleno", wuchs: "gruppe", n: [2, 5], gr: 0.045},
  quarz: {k: "quarz", wuchs: "gruppe", n: [3, 7], gr: 0.045, L: [1, 3]},
  rauchquarz: {k: "quarz", wuchs: "gruppe", n: [2, 5], gr: 0.05, L: [1, 2.5]},
  amethyst: {k: "quarz", wuchs: "rasen", n: [9, 16], gr: 0.026, L: [0.2, 0.9]},
  laumontit: {k: "laumontit", wuchs: "parallel", n: [14, 24], gr: 0.036, L: [5, 9]},
  natrolith: {k: "natrolith", wuchs: "faecher", n: [11, 18], gr: 0.045, L: [10, 18]},
  analcim: {k: "analcim", wuchs: "gruppe", n: [3, 7], gr: 0.026},
  phillipsit: {k: "phillipsit", wuchs: "rasen", n: [8, 14], gr: 0.022, L: [0.4, 1.4]},
  heulandit: {k: "heulandit", wuchs: "gruppe", n: [3, 7], gr: 0.032},
  desmin: {k: "desmin", wuchs: "garbe", n: [9, 14], gr: 0.04, L: [2, 4]},
  titanit: {k: "titanit", wuchs: "einzeln", n: [1, 3], gr: 0.028},
  orthoklas: {k: "orthoklas", wuchs: "gruppe", n: [2, 4], gr: 0.05, L: [0, 1.2]},
  oligoklas: {k: "oligoklas", wuchs: "gruppe", n: [3, 6], gr: 0.035},
  hornblende: {k: "hornblende", wuchs: "einzeln", n: [2, 5], gr: 0.028, L: [2, 4]},
  biotit: {k: "blatt", wuchs: "einzeln", n: [2, 4], gr: 0.028},
  orthit: {k: "orthit", wuchs: "einzeln", n: [1, 2], gr: 0.04, L: [0.5, 1.5]},
  malakon: {k: "malakon", wuchs: "einzeln", n: [1, 3], gr: 0.024},
  scheelit: {k: "scheelit", wuchs: "einzeln", n: [1, 2], gr: 0.028},
  molybdaenglanz: {k: "blatt", wuchs: "einzeln", n: [2, 4], gr: 0.03},
  magnetit: {k: "oktaeder", wuchs: "einzeln", n: [2, 5], gr: 0.016},
  rotkupfererz: {k: "oktaeder", wuchs: "einzeln", n: [2, 5], gr: 0.01},
  schwefelkies: {k: "wuerfel", wuchs: "einzeln", n: [3, 7], gr: 0.012},
  schwerspat: {k: "schwerspat", wuchs: "rosette", n: [7, 11], gr: 0.04, L: [0.5, 1.5]},
  dolomit: {k: "rhomboeder", wuchs: "rasen", n: [5, 10], gr: 0.02},
  siderit: {k: "rhomboeder", wuchs: "rasen", n: [5, 10], gr: 0.02},
  eisenglanz: {k: "eisenglanz", wuchs: "rosette", n: [5, 9], gr: 0.03},
  aragonit: {k: "natrolith", wuchs: "faecher", n: [10, 16], gr: 0.045, L: [8, 14]},
  apatit: {k: "apatit", wuchs: "einzeln", n: [1, 3], gr: 0.032, L: [1, 3]},
  beryll: {k: "beryll", wuchs: "einzeln", n: [1, 2], gr: 0.055, L: [1, 2.5]},
  schoerl: {k: "schoerl", wuchs: "einzeln", n: [1, 3], gr: 0.042, L: [1, 3]},
  chlorit: {k: "blatt", wuchs: "rasen", n: [8, 14], gr: 0.01},
  epidot: {k: "epidot", wuchs: "faecher", n: [6, 12], gr: 0.042, L: [5, 9]},
  adular: {k: "adular", wuchs: "gruppe", n: [3, 6], gr: 0.03},
  anatas: {k: "anatas", wuchs: "einzeln", n: [1, 3], gr: 0.012}
};
// Varianten (Namen wie in VARIANTEN): eigene Tracht; was fehlt, nimmt die Grundtracht
const TRACHT_VARIANTE = {
  kalkspat: {"rhomboedrisch": {k: "flachRhomb", wuchs: "rasen", n: [10, 18], gr: 0.03}, "tafelig": {k: "kalkTafel", wuchs: "gruppe", n: [3, 6], gr: 0.045}, "prismatisch": {k: "kalkPrisma", wuchs: "gruppe", n: [3, 6], gr: 0.04, L: [1, 2.5]}, "grobspätig": {k: "rhomboeder", wuchs: "einzeln", n: [1, 2], gr: 0.055}},
  quarz: {"Quarztafeln": {platt: 0.45}, "klein, farblos auf Dolomit": {wuchs: "rasen", n: [10, 16], gr: 0.016, L: [0.3, 1]}},
  schwerspat: {"tafelig": {wuchs: "parallel", n: [5, 9], gr: 0.045, L: [0.8, 2]}},
  aragonit: {"langstrahlig": {wuchs: "garbe", L: [14, 22], gr: 0.055}},
  natrolith: {"rot": {n: [8, 12]}},
  epidot: {"büschelig": {wuchs: "garbe", n: [9, 14], L: [5, 8]}},
  orthoklas: {"aus Drusen": {wuchs: "gruppe", n: [4, 8], gr: 0.028, L: [0, 0.6]}},
  titanit: {"Titanitspiegel": {platt: 0.3, gr: 0.034}},
  roteisen: {"Eisenrahm": {k: "eisenglanz", wuchs: "rosette", n: [6, 10], gr: 0.022}}
};
// Alte Grundformen (für Minerale ohne eigene Tracht und für Varianten mit form)
const FORM_ZU_TRACHT = {prisma: {k: "quarz", wuchs: "gruppe", n: [3, 6], gr: 0.04, L: [1, 2]}, keil: {k: "titanit", wuchs: "einzeln", n: [1, 3], gr: 0.03}, skaleno: {k: "skaleno", wuchs: "gruppe", n: [2, 5], gr: 0.045},
  rhomboeder: {k: "rhomboeder", wuchs: "gruppe", n: [2, 5], gr: 0.035}, wuerfel: {k: "wuerfel", wuchs: "einzeln", n: [3, 6], gr: 0.014}, tafel: {k: "kalkTafel", wuchs: "gruppe", n: [3, 6], gr: 0.04},
  oktaeder: {k: "oktaeder", wuchs: "einzeln", n: [2, 5], gr: 0.016}, nadeln: {k: "natrolith", wuchs: "faecher", n: [10, 16], gr: 0.04, L: [8, 14]}, garbe: {k: "natrolith", wuchs: "garbe", n: [10, 15], gr: 0.045, L: [10, 16]},
  rosette: {k: "schwerspat", wuchs: "rosette", n: [7, 11], gr: 0.04, L: [0.5, 1.5]}, kugel: {wuchs: "kruste", form: "kugel"}, derb: {wuchs: "kruste", form: "derb"}};

function trachtVon(m, variante) {
  const min = MINERALE[m], v = VARIANTEN[m] && variante !== undefined ? VARIANTEN[m][variante] : null;
  let t = TRACHT[m] || FORM_ZU_TRACHT[min.form] || FORM_ZU_TRACHT.derb;

  // Variante mit eigener Tracht, sonst mit alter Form, sonst die Grundtracht
  if (v && TRACHT_VARIANTE[m] && TRACHT_VARIANTE[m][v.name]) t = {...t, ...TRACHT_VARIANTE[m][v.name]};
  else if (v && v.form && v.form !== min.form) t = FORM_ZU_TRACHT[v.form] || t;
  if (min.form === "derb" || (v && v.form === "derb")) t = FORM_ZU_TRACHT.derb;
  if ((min.form === "kugel" && !TRACHT[m]) || (v && v.form === "kugel")) t = FORM_ZU_TRACHT.kugel;
  return t;
}

/// Kristalle einer Art auf die Stufe setzen; alle Kristalle eines Materials werden zu einem Netz verschmolzen
const STUFEN_STRAHL = new THREE.Raycaster();
function setzeKristalle(g, r, s, m, farbe, groessenFaktor, versatz, mengenFaktor = 1) {
  const t = trachtVon(m, m === s.m ? s.variante : undefined), mat = kristallMaterial(farbe, s.schmutzig, t.form === "derb");

  // Krusten (nierig, derb): die alten Formen, als einzelne Brocken
  if (t.wuchs === "kruste") {
    for (let k = 0; k < Math.max(1, Math.round((1 + Math.min(4, s.q)) * mengenFaktor)); k++) {
      const k1 = new THREE.Mesh(KRISTALL_FORMEN[t.form], mat), w = r() * 6.3, a = r() * 0.07;
      k1.position.set(Math.cos(w) * a + versatz, 0.06, Math.sin(w) * a * 0.7); k1.rotation.set((r() - 0.5) * 0.9, r() * 6.3, (r() - 0.5) * 0.9);
      k1.scale.setScalar(0.05 * groessenFaktor * (0.6 + r() * 0.6)); g.add(k1);
    }
    return;
  }

  // Anzahl und Größe: bessere Stufen tragen mehr und größere Kristalle
  const [n0, n1] = t.n, anzahl = Math.max(1, Math.round((n0 + (n1 - n0) * (s.q - 1) / 4 * (0.7 + r() * 0.3)) * mengenFaktor));
  const groesse = t.gr * groessenFaktor * (0.8 + s.q * 0.08), [L0, L1] = t.L || [0, 0];
  // Oberfläche des Muttergesteins: senkrecht von oben auf den Brocken peilen (Höhe und Flächennormale)
  const gestein = g.children[0], normale = new THREE.Vector3();
  gestein.updateMatrixWorld(true);
  const oberflaeche = (x, z) => {
    STUFEN_STRAHL.set(new THREE.Vector3(x, 1, z), new THREE.Vector3(0, -1, 0));
    const treffer = STUFEN_STRAHL.intersectObject(gestein, false)[0];
    if (!treffer) { normale.set(0, 1, 0); return 0.03; }
    normale.copy(treffer.face.normal).transformDirection(gestein.matrixWorld);
    return treffer.point.y;
  };
  const mitte = {x: versatz + (r() - 0.5) * 0.03, z: (r() - 0.5) * 0.025};
  const gemeinsam = {kipp: 0.12 + r() * 0.3, richtung: r() * 6.3, dreh: r() * 6.3};
  const teile = [], Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), dreh = new THREE.Quaternion(), M = new THREE.Matrix4(), V = new THREE.Vector3();
  for (let i = 0; i < anzahl; i++) {
    let x, z, kipp, richtung, eigenDreh = r() * 6.3, gr = groesse * (0.55 + r() * 0.5), einbett = 0.22;

    // Lage und Neigung je Wuchsform
    if (t.wuchs === "rasen") { const w = r() * 6.3, a = Math.sqrt(r()); x = mitte.x + Math.cos(w) * a * 0.07; z = mitte.z + Math.sin(w) * a * 0.05; kipp = r() * 0.35; richtung = w; gr *= 0.8 + r() * 0.4; }
    else if (t.wuchs === "parallel") { const w = r() * 6.3, a = Math.sqrt(r()); x = mitte.x + Math.cos(w) * a * 0.035; z = mitte.z + Math.sin(w) * a * 0.028; kipp = gemeinsam.kipp + (r() - 0.5) * 0.2; richtung = gemeinsam.richtung + (r() - 0.5) * 0.3; eigenDreh = gemeinsam.dreh + (r() - 0.5) * 0.4; }
    else if (t.wuchs === "faecher" || t.wuchs === "garbe") {
      const w = r() * 6.3, a = r() * 0.008; x = mitte.x + Math.cos(w) * a; z = mitte.z + Math.sin(w) * a;
      kipp = t.wuchs === "garbe" ? (i / Math.max(1, anzahl - 1) - 0.5) * 1.5 + (r() - 0.5) * 0.15 : Math.sqrt(r()) * 1.0;
      richtung = t.wuchs === "garbe" ? gemeinsam.richtung + (r() - 0.5) * 0.35 : r() * 6.3; einbett = 0.06;
    }
    else if (t.wuchs === "rosette") {
      const w = i / anzahl * 6.3 + (r() - 0.5) * 0.4; x = mitte.x + Math.cos(w) * 0.006; z = mitte.z + Math.sin(w) * 0.006;
      kipp = 0.55 + r() * 0.45; richtung = w; eigenDreh = -w + (r() - 0.5) * 0.3; einbett = 0.1;
    }
    else if (t.wuchs === "einzeln") { const w = r() * 6.3, a = Math.sqrt(r()); x = mitte.x + Math.cos(w) * a * 0.08; z = mitte.z + Math.sin(w) * a * 0.06; kipp = 0.4 + r() * 1.1; richtung = r() * 6.3; einbett = 0.4; }
    else { const w = r() * 6.3, a = Math.sqrt(r()); x = mitte.x + Math.cos(w) * a * 0.06; z = mitte.z + Math.sin(w) * a * 0.045; kipp = r() * 0.7; richtung = r() * 6.3; if (i === 0) gr = groesse * 1.1; }

    // Körper (Säulenlänge je Kristall etwas anders), um die eigene Achse drehen, kippen, auf die Oberfläche setzen
    const geo = KRISTALL_KOERPER(t.k, L0 + (L1 - L0) * r(), t.platt || 1).clone(), hoehe = geo.boundingBox.max.y, y = oberflaeche(x, z);
    dreh.setFromAxisAngle(Y, eigenDreh);
    V.set(Math.sin(kipp) * Math.cos(richtung), Math.cos(kipp), Math.sin(kipp) * Math.sin(richtung)).addScaledVector(normale, 0.6).addScaledVector(Y, -0.6).normalize();
    q.setFromUnitVectors(Y, V).multiply(dreh);
    M.compose(V.set(x, y - einbett * hoehe * gr, z), q, new THREE.Vector3(gr, gr, gr));
    geo.applyMatrix4(M); teile.push(geo);
  }
  const netz = new THREE.Mesh(mergeGeometries(teile), mat); g.add(netz);
  for (const t2 of teile) t2.dispose();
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
