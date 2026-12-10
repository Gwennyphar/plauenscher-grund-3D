
// ===================== Fundortetiketten, Zeitreise mit dem Fundzettel, Zschaus Sammlung heute =====================
// Wie im 2D-Spiel: Jede Stufe in der Vitrine hat ein Fundortetikett. Hat Zschau 20 Fächer belegt, liegt auf seinem Schreibtisch
// ein seltsamer, gedruckter Fundzettel aus der Zukunft – damit reist man in die Gegenwart; Juliane kommt mit Zschaus altem,
// vergilbtem Zettel zurück. Zschaus Vitrine steht heute im Museum, was er und Bindrich an Droop verkauft haben, liegt bei
// den Händlern (mit Originaletikett), Droops Lagerbestand und Gekauftes ohne Finder. Stücke nimmt man einzeln aus der Vitrine.

const ZEITREISE_AB = 20;

// ----- Fundortetikett -----
/// Was auf dem Etikett steht
function etikettDaten(s) {
  const b = s.bruch === "HS" ? {name: "Hoher Stein, Mergeltasche"} : BRUECHE.find(x => x.id === s.bruch), finder = sammlerVon(s);
  const legText = finder ? (HEUTE && finder === "J. Ramm" ? finder : "Samml. " + finder) : s.lager ? "Lager C. Droop" : s.herkunft && s.herkunft !== "selbst" ? "erw. " + s.herkunft.replace(/^Steinbrecher .*/, "v. Steinbrecher") : "";
  return {mineral: stufenTitel(s), fundort: "Plauenscher Grund", bruch: b ? b.name : s.bruch, datum: s.datum || "", leg: s.geinitz ? "Samml. Geinitz" + (finder ? ", leg. " + finder : "") : legText, modern: HEUTE && finder === "J. Ramm", alt: HEUTE && finder !== "J. Ramm"};
}
function etikettText(s) {
  const e = etikettDaten(s);
  return `Etikett: ${e.mineral} · ${e.fundort}, ${e.bruch}${e.datum ? " · " + e.datum : ""}${e.leg ? " · " + e.leg : ""}`;
}
/// Etikett als Bild: früher handgeschrieben mit Tinte auf Karton (heute vergilbt), heute gedruckt mit QR-Code
const ETIKETT_BILDER = new Map();
function etikettTextur(s) {
  const e = etikettDaten(s), schluessel = JSON.stringify(e);
  if (ETIKETT_BILDER.has(schluessel)) return ETIKETT_BILDER.get(schluessel);
  const t = leinwand(512, 288, (g, w, h) => {
    if (e.modern) {

      // Gedruckt: weißes Papier, graue Feldnamen, Werte in Schreibschrift (Bleistift), QR-Code rechts unten
      g.fillStyle = "#fbfbf8"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#9aa0aa"; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
      const feld = (name, wert, x, y, breite) => {
        g.fillStyle = "#8a8a94"; g.font = "bold 20px Arial, sans-serif"; g.fillText(name, x, y - 30);
        g.strokeStyle = "#c4c8d4"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + breite, y + 8); g.stroke();
        g.fillStyle = "#3a3a44"; g.font = 'italic 30px "Segoe Print", "Comic Sans MS", cursive'; g.fillText(wert, x + 2, y, breite - 4);
      };
      feld("MINERAL", e.mineral, 24, 72, 464);
      feld("FUNDORT", e.fundort + ", " + e.bruch, 24, 150, 464);
      feld("FUNDDATUM", e.datum, 24, 240, 200);
      feld("LEG.", e.leg, 244, 240, 150);
      const r = festerZufall(schluessel); g.fillStyle = "#1a1a1a";
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if ((i < 2 && j < 2) || (i > 4 && j < 2) || (i < 2 && j > 4) || r() < 0.45) g.fillRect(420 + i * 10, 186 + j * 10, 10, 10);
      return;
    }

    // Handgeschrieben: Karton mit Doppelrand, Tinte; heute vergilbt und etwas fleckig
    g.fillStyle = e.alt ? "#e6d4a2" : "#f6f0dc"; g.fillRect(0, 0, w, h);
    if (e.alt) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(140,100,40,${Math.random() * 0.12})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 18, 0, 7); g.fill(); }
    g.strokeStyle = "#7a6a4a"; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16); g.lineWidth = 1; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = e.alt ? "#4a3a28" : "#1e2a4a"; g.textAlign = "center";
    g.font = "italic bold 44px Georgia, serif"; g.fillText(e.mineral, w / 2, 76, w - 60);
    g.font = "italic 30px Georgia, serif"; g.fillText(e.fundort, w / 2, 126, w - 60); g.fillText(e.bruch, w / 2, 166, w - 60);
    g.font = "italic 28px Georgia, serif"; g.textAlign = "left"; g.fillText(e.datum, 36, 240, 200);
    g.textAlign = "right"; g.fillText(e.leg, w - 36, 240, 270);
  });
  ETIKETT_BILDER.set(schluessel, t);
  return t;
}
/// Etikett schräg vor eine Stufe legen (Vitrine, Regal, Museum)
function etikettVor(s, x, y, z, breite = 0.14, dreh = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breite, breite * 0.5625), new THREE.MeshLambertMaterial({map: etikettTextur(s)}));
  m.rotation.set(-1.05, dreh, 0, "YXZ"); m.position.set(x, y + breite * 0.12, z); scene.add(m);
  return m;
}

// ----- Vitrine (und heute das offene Regal): Stufen mit Etikett, einzeln herausnehmen und ansehen -----
let vitrinenEtiketten = [];
const REGAL_FACH = [];
/// Stufen in Fächer stellen; jede lässt sich mit E herausnehmen, in der Hand drehen und wieder hineinstellen
function stelleAuf(liste, faecher, merker, art, text) {
  liste.slice(0, faecher.length).forEach((s, i) => {
    const f = faecher[i], m = stufe3D(s); m.scale.setScalar(1.25); m.rotation.y = 0.3 + (i % 3) * 0.4; m.position.set(f.x, f.y + 0.01, f.z); scene.add(m); vitrinenBilder.push(m);
    const e = etikettVor(s, f.ex ?? f.x + 0.02, f.y + 0.012, f.ez ?? f.vorn, 0.13, f.dreh || 0); vitrinenEtiketten.push(e);
    INTERAKTIONEN.push({[merker]: s, x: f.x, y: f.y + 0.1, z: f.z, r: 2.4, winkel: 0.14, text: `${text}: ${stufenTitel(s)}`, wann: () => DRINNEN.raum === "zuhause" && !BLICK.an, aktion: () => {
      m.visible = false; e.visible = false;
      betrachte(s, {zusatz: etikettText(s) + ` (E: zurück ${art})`, zurueck: () => { m.visible = true; e.visible = true; }});
    }});
  });
}
aktualisiereVitrine3D = function () {
  for (const m of vitrinenBilder.concat(vitrinenEtiketten)) scene.remove(m);
  vitrinenBilder = []; vitrinenEtiketten = [];
  for (let i = INTERAKTIONEN.length - 1; i >= 0; i--) if (INTERAKTIONEN[i].vitrinenStufe || INTERAKTIONEN[i].regalStufe) INTERAKTIONEN.splice(i, 1);
  aktualisiereMuseum3D();
  if (!GEINITZ) stelleAuf(Object.values(STAND.vitrine).sort((a, b) => a.bruch.localeCompare(b.bruch) || a.m.localeCompare(b.m)), VITRINE_FACH, "vitrinenStufe", "in die Vitrine", "Aus der Vitrine nehmen");
  if (HEUTE) stelleAuf(STAND.kiste, REGAL_FACH, "regalStufe", "ins Regal", "Aus dem Regal nehmen");
};

// ----- Julianes Wohnung heute: Sofa, Teppich, Pflanze, Stehlampe, Bilder und ein offenes Wandregal mit Spots -----
if (HEUTE) {
  const Z = ZIMMER, g = new THREE.Group(); g.position.set(Z.x, Z.y, Z.z); scene.add(g);
  const teil = (geo, farbe, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color: farbe})); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };

  // Sofa an der Vorderwand, Blick auf die Vitrine
  teil(new THREE.BoxGeometry(2.2, 0.42, 0.9), 0x4a6a7a, -1.5, 0.21, 2.95);
  teil(new THREE.BoxGeometry(2.2, 0.5, 0.2), 0x4a6a7a, -1.5, 0.66, 3.3);
  for (const dx of [-1.15, 1.15]) teil(new THREE.BoxGeometry(0.2, 0.62, 0.9), 0x42606e, -1.5 + dx, 0.31, 2.95);
  for (const dx of [-0.5, 0.5]) teil(new THREE.BoxGeometry(0.9, 0.14, 0.7), 0x5a7a8a, -1.5 + dx, 0.49, 2.9);
  kasten(Z.x - 2.75, Z.x - 0.25, Z.z + 2.45, Z.z + Z.t / 2);

  // Teppich, Couchtisch mit Bestimmungsbuch, Pflanze in der Ecke, Stehlampe
  const teppich = teil(new THREE.PlaneGeometry(2.6, 1.7), 0xb8a080, -1.4, 0.006, 1.3); teppich.rotation.x = -Math.PI / 2;
  teil(new THREE.BoxGeometry(1.0, 0.04, 0.55), 0xeeeeea, -1.5, 0.42, 1.6);
  for (const [dx, dz] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) teil(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), 0x9a9a9c, -1.5 + dx, 0.21, 1.6 + dz);
  teil(new THREE.BoxGeometry(0.22, 0.04, 0.3), 0x2a5a8a, -1.6, 0.46, 1.6, 0.3);
  kasten(Z.x - 2.05, Z.x - 0.95, Z.z + 1.3, Z.z + 1.9);
  teil(new THREE.CylinderGeometry(0.2, 0.16, 0.4, 12), 0xd8d4cc, -4.05, 0.2, -3.05);
  for (let i = 0; i < 9; i++) { const blatt = teil(new THREE.SphereGeometry(0.22, 7, 5), 0x3a7a3a, -4.05 + Math.sin(i * 2.1) * 0.18, 0.6 + i * 0.09, -3.05 + Math.cos(i * 2.1) * 0.18); blatt.scale.set(1, 0.5, 1); }
  kasten(Z.x - 4.4, Z.x - 3.7, Z.z - 3.5, Z.z - 2.7);
  teil(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 16), 0x3a3a3e, 0.2, 0.015, 3.05);
  teil(new THREE.CylinderGeometry(0.015, 0.015, 1.6, 6), 0x3a3a3e, 0.2, 0.8, 3.05);
  teil(new THREE.CylinderGeometry(0.14, 0.22, 0.24, 16, 1, true), 0xf4ead4, 0.2, 1.65, 3.05).material.side = THREE.DoubleSide;
  const steh = new THREE.PointLight(0xffe0b0, 0.8, 5, 1.6); steh.position.set(Z.x + 0.2, 1.55, Z.z + 3.05); scene.add(steh);

  // Zwei gerahmte Bilder: der Ratssteinbruch um 1900 und ein Kristall
  for (const [x, farbe] of [[-3.2, 0x8a7a6a], [1.0, 0x6a5a8a]]) {
    teil(new THREE.BoxGeometry(0.7, 0.5, 0.03), 0x2a2a2e, x, 1.9, -Z.t / 2 + 0.02);
    teil(new THREE.PlaneGeometry(0.62, 0.42), farbe, x, 1.9, -Z.t / 2 + 0.04);
  }

  // Offenes Wandregal rechts mit Spots: die Dubletten (Sammelkiste) stehen hier wie bei Droop im Regal
  const rx = Z.b / 2 - 0.2;
  for (let i = 0; i < 3; i++) {
    teil(new THREE.BoxGeometry(0.34, 0.03, 2.4), 0xf0f0ec, rx, 0.95 + i * 0.5, 1.6);
    for (let j = 0; j < 4; j++) REGAL_FACH.push({x: Z.x + rx - 0.02, y: Z.y + 0.965 + i * 0.5, z: Z.z + 0.65 + j * 0.62, vorn: Z.z + 0.65 + j * 0.62});
  }
  for (const dz of [0.4, 2.8]) teil(new THREE.BoxGeometry(0.34, 1.1, 0.03), 0xf0f0ec, rx, 1.45, dz);
  for (const dz of [1.0, 2.2]) { const spot = new THREE.PointLight(0xfff4e0, 0.6, 2.4, 1.6); spot.position.set(Z.x + rx - 0.1, Z.y + 2.25, Z.z + dz); scene.add(spot); teil(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10), 0x2a2a2e, rx - 0.1, 2.3, dz); }
  kasten(Z.x + rx - 0.2, Z.x + Z.b / 2, Z.z + 0.4, Z.z + 2.8);
}
// Die Etiketten im Regal liegen quer (Regal an der Seitenwand)
if (HEUTE) for (const f of REGAL_FACH) { f.ex = f.x - 0.13; f.ez = f.z + 0.14; f.dreh = -Math.PI / 2; }

// ----- Der Fundzettel auf dem Schreibtisch -----
const ZETTEL = {x: ZIMMER.x + 1.05, y: ZIMMER.y + 0.815, z: ZIMMER.z - 0.2};
const zschauJahrArchiv = () => +(localStorage.getItem(ARCHIV.jahr) || 1891);
const zettelDa = () => !GEINITZ && (HEUTE || Object.keys(STAND.vitrine).length >= ZEITREISE_AB || param.has("zettel"));
{
  const bild = leinwand(512, 320, (g, w, h) => {
    if (HEUTE) {
      g.fillStyle = "#e6d4a2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a6a4a"; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = "#4a3a28"; g.textAlign = "center"; g.font = "italic bold 46px Georgia, serif"; g.fillText("Laumontit auf Kalkspat", w / 2, 90);
      g.font = "italic 34px Georgia, serif"; g.fillText("Plauenscher Grund, Bruch 3", w / 2, 160); g.fillText("Mai " + zschauJahrArchiv(), w / 2, 210);
      g.font = "italic 38px Georgia, serif"; g.fillText("Samml. E. F. Zschau", w / 2, 270);
    } else {
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9aa0aa"; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
      const feld = (name, wert, x, y, breite) => { g.fillStyle = "#8a8a94"; g.font = "bold 20px Arial"; g.fillText(name, x, y - 32); g.strokeStyle = "#c4c8d4"; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + breite, y + 8); g.stroke(); g.fillStyle = "#4a4a52"; g.font = 'italic 30px "Segoe Print", "Comic Sans MS", cursive'; g.fillText(wert, x + 2, y, breite - 4); };
      feld("MINERAL", "Laumontit auf Calcit", 24, 76, 464);
      feld("FUNDORT", "Pl. Grund, Bruch 3 (Kletterpark)", 24, 162, 464);
      feld("FUNDDATUM", "4.5.2026", 24, 262, 200); feld("LEG.", "J. Ramm", 250, 262, 230);
    }
  });
  const zettel = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.125), new THREE.MeshLambertMaterial({map: bild}));
  zettel.rotation.set(-Math.PI / 2, 0, 0.35); zettel.position.set(ZETTEL.x, ZETTEL.y + 0.003, ZETTEL.z); scene.add(zettel);
  const funkeln = new THREE.Sprite(GLITZER_MAT.clone()); funkeln.scale.setScalar(0.12); funkeln.position.set(ZETTEL.x + 0.06, ZETTEL.y + 0.05, ZETTEL.z - 0.03); scene.add(funkeln);
  ZETTEL.modell = zettel; ZETTEL.funkeln = funkeln; ZETTEL.bild = bild;
  INTERAKTIONEN.push({...ZETTEL, y: ZETTEL.y + 0.1, r: 2.4, winkel: 0.35, text: HEUTE ? "Zschaus alten Fundzettel ansehen" : "Ein seltsamer Fundzettel …", wann: () => DRINNEN.raum === "zuhause" && zettelDa() && !BLICK.an, aktion: zeigeZettel});
}
function zettelSchritt() {
  const da = zettelDa();
  ZETTEL.modell.visible = da; ZETTEL.funkeln.visible = da;
  if (da) ZETTEL.funkeln.material.opacity = 0.4 + 0.6 * Math.abs(Math.sin(performance.now() / 400));
}
/// Der Zettel groß, mit Knopf für die Reise
function zeigeZettel() {
  let p = $("zettelPanel");
  if (!p) {
    p = document.createElement("div"); p.className = "panel"; p.id = "zettelPanel"; p.hidden = true;
    p.innerHTML = '<div class="karte"><h2 id="zettelTitel"></h2><canvas id="zettelBild" width="512" height="320" style="width:100%;max-width:460px;display:block;margin:8px auto;transform:rotate(-2deg);box-shadow:0 4px 14px rgba(0,0,0,.5)"></canvas><p id="zettelText"></p><button id="zettelReise"></button> <button class="leise" id="zettelZu">Liegen lassen</button></div>';
    document.body.append(p); PANELE.push("zettelPanel");
    $("zettelZu").onclick = schliesse;
    $("zettelReise").onclick = () => { schliesse(); starteZeitreise(); };
  }
  $("zettelBild").getContext("2d").drawImage(ZETTEL.bild.image, 0, 0);
  $("zettelTitel").textContent = HEUTE ? "Zschaus alter Fundzettel" : "Ein seltsamer Fundzettel";
  $("zettelText").textContent = HEUTE
    ? `Ein vergilbter Zettel aus der Sammlung Ernst Fürchtegott Zschau, Mai ${zschauJahrArchiv()} – du hast ihn in einem Antiquariat gefunden. Wenn du ihn lange ansiehst, riecht es plötzlich nach Lampenöl und Steinstaub …`
    : `Zwischen deinen Etiketten liegt eines, das du nie geschrieben hast: glattes, blendend weißes Papier mit vorgedruckten Zeilen, sauber mit Bleistift ausgefüllt. Gesammelt hat das Stück „J. Ramm“ – wer soll das sein? Datiert ist es auf den 4.5.2026, und deinen Bruch 3 nennt es einen „Kletterpark“. Wer es lange ansieht, dem wird schwindlig …`;
  $("zettelReise").textContent = HEUTE ? `Zurück ins Jahr ${zschauJahrArchiv()}` : "In die Gegenwart reisen";
  oeffne("zettelPanel");
}

// ----- Die Reise: Jahre zählen hoch (oder herunter), dann lädt die andere Zeit mit ihrem eigenen Spielstand -----
function starteZeitreise() {
  const von = jetzt().getFullYear(), bis = HEUTE ? zschauJahrArchiv() : 2026, schritt = von < bis ? 1 : -1;
  if (!HEUTE) { STAND.minuten = ZEIT.minuten; speichere(); sichereArchiv(); } else { STAND.minuten = ZEIT.minuten; speichere(); }
  pausiert = true;
  const huelle = document.createElement("div");
  huelle.style.cssText = "position:fixed;inset:0;background:rgba(20,16,12,.95);color:#f4e4b8;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:99;font-family:Georgia,serif;text-align:center;padding:16px";
  huelle.innerHTML = '<div id="reiseJahr" style="font-size:80px;font-weight:bold"></div><div id="reiseText" style="font-size:19px;margin-top:14px;max-width:600px;min-height:3em"></div>';
  document.body.append(huelle);
  const textZu = (j) => !HEUTE
    ? (j < 1909 ? "Zschau wandert fast Tag für Tag in die Brüche des Grundes." : j < 1922 ? "Bindrich beschreibt die schwarzen Quarze, im Ratssteinbruch öffnen sich die Kristallkeller – und werden abgebaut." : j <= 1934 ? "Süß und Fischer beschreiben die Brüche des Grundes in der Isis." : j < 1990 ? "Ein Bruch nach dem anderen geht ein, Hangschutt rutscht von den Wänden, manche Brüche werden verfüllt." : j < 2026 ? "Birken, Gebüsch und Wald holen sich die Wände zurück." : "Juliane Ramm macht sich auf die Suche nach Zschaus Mineralien.")
    : (j > 1990 ? "Zschaus alter Fundzettel riecht nach Lampenöl und Steinstaub …" : j > 1934 ? "Der Schutt rutscht zurück, die Wände werden wieder kahl, die Brüche erwachen." : j > 1909 ? "Die Kristallkeller schließen sich wieder im Fels …" : "Ernst Fürchtegott Zschau, Mineraliensammler in Dresden-Plauen.");
  let j = von;
  const tick = setInterval(() => {
    $("reiseJahr").textContent = j; $("reiseText").textContent = textZu(j);
    if (j === bis) { clearInterval(tick); setTimeout(reiseAn, 1500); return; }
    j += schritt * Math.max(1, Math.round(Math.abs(bis - j) / 25));
    if ((schritt > 0 && j > bis) || (schritt < 0 && j < bis)) j = bis;
  }, 70);
}
function reiseAn() {
  // Am Ziel wartet eine Meldung (sie erscheint nach „Los“)
  const ziel = HEUTE ? "plauenscher-grund-3d" : "plauenscher-grund-3d-heute";
  try {
    const st = JSON.parse(localStorage.getItem(ziel) || "{}");
    st.naechsteMeldung = HEUTE ? `Lampenöl und Steinstaub … Du bist wieder im Mai ${zschauJahrArchiv()}, in Dresden-Plauen. Der seltsame weiße Zettel liegt auf dem Schreibtisch.` : "Mai 2026. Juliane Ramm, Sammlerin nahe Dölzschen, hält einen vergilbten Fundzettel aus Zschaus Sammlung in der Hand. Im Senckenbergmuseum liegt seine Sammlung, und auf der Börse tauchen Stufen mit seinen Etiketten auf …";
    localStorage.setItem(ziel, JSON.stringify(st));
    localStorage.setItem(ZEIT_WAHL, HEUTE ? "damals" : "heute");
  } catch (e) { /* ohne Speicher keine Reise */ }
  if (location.search) location.search = ""; else location.reload();
}

// ----- Heute im Museum: Zschaus (und Bindrichs) Sammlung in den Vitrinen, mit Originaletikett -----
if (HEUTE) {
  const zs = leseArchiv(ARCHIV.sammlung, []).filter(s => MINERALE[s.m]).sort((a, b) => b.q - a.q || MINERALE[b.m].wert - MINERALE[a.m].wert);
  const titel = zs.some(s => s.finder === "J. Bindrich") ? "Sammlung E. F. Zschau / J. Bindrich" : "Sammlung E. F. Zschau";
  zs.slice(0, 8).forEach((s, n) => {
    const i = Math.floor(n / 2), k = n % 2, x = museum.x - 4.5 + i * 3 - 0.4 + k * 0.8, z = museum.z - 2, st = stufe3D(Object.assign({id: 95000 + n}, s));
    st.scale.setScalar(1.6); st.position.set(x, 0.92, z); scene.add(st);
    etikettVor(s, x, 0.905, z + 0.33, 0.2);
    INTERAKTIONEN.push({x, y: 1.1, z, r: 2.6, winkel: 0.2, text: `${titel}: ${stufenTitel(s)}`, wann: () => DRINNEN.raum === "museum" && !BLICK.an, aktion: () => {
      st.visible = false;
      betrachte(Object.assign({id: 95000 + n}, s), {zusatz: `Die Kustodin legt dir das Stück vorsichtig in die Hand. ${etikettText(s)}`, zurueck: () => { st.visible = true; }});
    }});
  });

  // Tafel an der Rückwand
  if (zs.length) {
    const tafel = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.9), new THREE.MeshBasicMaterial({map: leinwand(512, 144, (g, w, h) => { g.fillStyle = "#2a3a4a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f0ece0"; g.textAlign = "center"; g.font = "bold 34px Georgia, serif"; g.fillText(titel, w / 2, 58); g.font = "24px Georgia, serif"; g.fillText(`${zs.length} Stufen aus dem Plauenschen Grund, gesammelt bis ${zschauJahrArchiv()}`, w / 2, 104, w - 30); })}));
    tafel.position.set(museum.x, 2.4, museum.z - museum.t / 2 + 0.03); scene.add(tafel);
  }
}
