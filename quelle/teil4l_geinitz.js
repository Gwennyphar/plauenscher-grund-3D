
// ===================== Hanns Bruno Geinitz (1814–1900): Versteinerungen aus dem Pläner =====================
// Zschau und Bindrich sammeln nur Minerale. Die Versteinerungen, die in R und F mit dem Pläner herunterkommen, kauft
// Professor Geinitz: bis 1894 als Direktor im Museum, bis 1899 am Isis-Abend (Ehrenpräsident der Isis, gestorben Januar 1900); danach nimmt der
// Kustos sie für die Sammlung Geinitz an. Heute liegt diese Sammlung im Senckenbergmuseum, Juliane sammelt alles.

const GEINITZ_BIS = 1899, GEINITZ_MUSEUM_BIS = 1894;   // geb. 16.10.1814, Ruhestand 1894, gest. 28.1.1900
STAND.geinitz = STAND.geinitz || [];
const geinitzImMuseum = () => !HEUTE && !GEINITZ && jetzt().getFullYear() <= GEINITZ_MUSEUM_BIS;
const geinitzBeiIsis = () => !HEUTE && !GEINITZ && jetzt().getFullYear() <= GEINITZ_BIS;
const fossilPreis = (s) => Math.max(1, Math.round(MINERALE[s.m].wert * Q_FAKTOR[s.q] * 0.9 * (s.schmutzig ? 0.8 : 1)));

/// Alle Versteinerungen aus Rucksack und Kiste verkaufen (außer denen, die ein offener Museumsauftrag sucht)
function verkaufeFossilien(wer, still = false) {
  const gesucht = (s) => (STAND.auftraege || []).some(a => a.m === s.m && a.bruch === s.bruch && s.q >= a.minQ);
  const fossilien = STAND.rucksack.concat(STAND.kiste).filter(s => MINERALE[s.m].fossil && !gesucht(s));
  if (!fossilien.length) {
    if (!still) meldung(`${wer}: „Haben Sie Versteinerungen aus dem Pläner, ${anrede()}? Oben im Ratssteinbruch und im Forsthausbruch liegt er auf dem Syenit – Haizähne, Muscheln, Seeigelstacheln, alles aus dem Kreidemeer.“`, 7);
    return false;
  }

  // Bezahlen und für die Sammlung Geinitz verbuchen (die taucht heute im Museum wieder auf)
  let summe = 0;
  const fehlten = BELEG_ARTEN.filter(m => !belegStuecke()[m]), neu = [];
  for (const s of fossilien) { const luecke = fehlten.includes(s.m) && !neu.includes(s.m); if (luecke) neu.push(s.m); summe += fossilPreis(s) * (luecke ? 2 : 1); STAND.geinitz.push(archivStufe(s, {id: "geinitz-" + STAND.naechsteId++, finder: sammlerVon(s), geinitz: true})); }
  STAND.rucksack = STAND.rucksack.filter(s => !fossilien.includes(s)); STAND.kiste = STAND.kiste.filter(s => !fossilien.includes(s));
  STAND.geld = Math.round((STAND.geld + summe) * 100) / 100;
  speichere(); zeigeHudRucksack(); aktualisiereAnzeigen3D();
  meldung(`${wer} nimmt ${fossilien.length === 1 ? "die Versteinerung" : fossilien.length + " Versteinerungen"} (${fossilien.map(s => MINERALE[s.m].name).join(", ")}) für ${komma(summe, 2)} ${WAEHRUNG_KURZ}${wer.startsWith("Professor") ? ": „Vortrefflich! Das kommt in meine Sammlung.“" : " – „für die Sammlung Geinitz“."}${neu.length ? ` ${neu.map(m => MINERALE[m].name).join(", ")} fehlte noch in der Belegsammlung – dafür gibt es das Doppelte!` : ""}`, 9);
  return true;
}

// ----- Geinitz im Museum (bis 1894) und am Stammtisch der Isis (bis 1900) -----
const geinitzFigur = () => figur({weste: 0x1e1e24, hose: 0x22222a, muetze: 0x1a1a1e, bart: 0xe8e4dc, meister: true});
const GEINITZ_FIGUR = {};
if (!HEUTE) {
  // Museum: am Fenster links, bei den Pläner-Versteinerungen
  const m = geinitzFigur(); m.boden = 0; m.g.position.set(museum.x - 5.2, 0, museum.z + 1.2); m.g.rotation.y = Math.PI / 2; scene.add(m.g); pose(m, "stehen", 0);
  GEINITZ_FIGUR.museum = m;
  INTERAKTIONEN.push({x: museum.x - 5.2, y: 1.5, z: museum.z + 1.2, r: 3.2, winkel: 0.5, text: "Professor Geinitz: Versteinerungen anbieten", wann: () => DRINNEN.raum === "museum" && geinitzImMuseum(), aktion: () => verkaufeFossilien("Professor Geinitz")});

  // Felsenkeller: am Kopfende des Stammtischs, als Ehrenpräsident der Isis
  const f = geinitzFigur(), fx = felsenkeller.x + 2.6, fz = felsenkeller.z - 1.2; f.boden = 0.05; f.g.position.set(fx, 0, fz); f.g.rotation.y = -Math.PI / 2; scene.add(f.g); pose(f, "sitzen", 0);
  GEINITZ_FIGUR.isis = f;
  INTERAKTIONEN.push({x: fx, y: 1.2, z: fz, r: 2.8, winkel: 0.45, text: "Professor Geinitz (Ehrenpräsident der Isis): Versteinerungen anbieten", wann: () => DRINNEN.raum === "felsenkeller" && isisDa() && geinitzBeiIsis(), aktion: () => verkaufeFossilien("Professor Geinitz")});
}
function geinitzSchritt() {
  geinitzSaisonSchritt(); geinitzHinweisSchritt();
  if (HEUTE) return;
  GEINITZ_FIGUR.museum.g.visible = geinitzImMuseum();
  GEINITZ_FIGUR.isis.g.visible = geinitzBeiIsis() && isisDa();
}

// ===================== Prolog 1871: Geinitz sammelt selbst =====================
// Fünf Saisons (1871–1875): Versteinerungen aus den Plänerbrocken in R und F (siehe sammelMinerale) und aus der Mergeltasche am Hohen Stein,
// einer ausgekolkten Höhlung der alten Brandungsklippe, mit Mergel gefüllt. Die Funde kommen ins Museum (die Museumsvitrinen
// sind 1871 seine Vitrine). Danach geht es weiter zu Zschau 1891; dort und heute liegt die Sammlung Geinitz im Museum.

// ----- Die Belegsammlung Pläner: ein Schrank an der linken Museumswand, ein Fach je Art -----
// 1871–1875 füllt Geinitz sie selbst (bessere Stücke ersetzen schlechtere, wie bei den Mineralien), ab 1891 bleibt sie als
// Bestand stehen und Zschau oder Bindrich können die Lücken füllen, indem sie Geinitz fehlende Arten verkaufen; heute im Senckenberg.
const BELEG_ARTEN = [...new Set(["R", "F"].flatMap(id => BRUECHE.find(b => b.id === id).fossil || []))].filter(m => MINERALE[m]);
const NUR_F = BELEG_ARTEN.filter(m => !FOSSILIEN_R.includes(m));
/// Je Art das beste Stück der Sammlung Geinitz
function belegStuecke() {
  const liste = GEINITZ ? Object.values(STAND.vitrine) : leseArchiv(ARCHIV.geinitzEigen, []).concat(HEUTE ? leseArchiv(ARCHIV.geinitz, []) : STAND.geinitz || []);
  const beste = {};
  for (const s of liste) if (MINERALE[s.m] && BELEG_ARTEN.includes(s.m) && (!beste[s.m] || s.q > beste[s.m].q)) beste[s.m] = s;
  return beste;
}
const belegArten = () => Object.keys(belegStuecke());
/// Was fehlt noch, und wo kommt es vor?
function belegFehltText() {
  const da = belegStuecke(), fehlt = BELEG_ARTEN.filter(m => !da[m]);
  if (!fehlt.length) return `Die Belegsammlung ist vollständig – alle ${BELEG_ARTEN.length} Arten!`;
  const name = (m) => MINERALE[m].name, r = fehlt.filter(m => !NUR_F.includes(m)), f = fehlt.filter(m => NUR_F.includes(m));
  const teile = [];
  if (r.length) teile.push(`aus dem Unteren Forsthausbruch und vom Hohen Stein ${r.slice(0, 6).map(name).join(", ")}${r.length > 6 ? ` und ${r.length - 6} weitere` : ""}`);
  if (f.length) teile.push(`nur im Oberen Forsthausbruch ${f.map(name).join(", ")}`);
  return `Für die Belegsammlung fehlen noch ${fehlt.length} von ${BELEG_ARTEN.length} Arten: ${teile.join("; ")}.`;
}
const LUECKE_BILDER = {};
function lueckenTextur(m) {
  return LUECKE_BILDER[m] || (LUECKE_BILDER[m] = leinwand(256, 144, (g, w, h) => { g.fillStyle = "#e8e2d4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a89a80"; g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#8a8070"; g.textAlign = "center"; g.font = "italic 24px Georgia, serif"; g.fillText(MINERALE[m].name, w / 2, 64, w - 24); g.font = "20px Georgia, serif"; g.fillText("– fehlt –", w / 2, 104); }));
}
// Schrank und Tafel
const BELEG_SCHRANK = {x: museum.x - 6.7, z0: museum.z - 3.6, schritt: 0.8};
{
  const holz = figurMat(0x4a3826), glas = new THREE.MeshPhongMaterial({color: 0xe8f4ff, transparent: true, opacity: 0.14, shininess: 90});
  const sockel = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 8.2), holz); sockel.position.set(BELEG_SCHRANK.x, 0.15, museum.z); scene.add(sockel);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 8.1), glas); b.position.set(BELEG_SCHRANK.x, 0.32 + i * 0.36, museum.z); scene.add(b); }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.0), glas); front.rotation.y = Math.PI / 2; front.position.set(BELEG_SCHRANK.x + 0.28, 0.8, museum.z); scene.add(front);
  const deckel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 8.24), holz); deckel.position.set(BELEG_SCHRANK.x, 1.32, museum.z); scene.add(deckel);
  kasten(museum.x - 7, museum.x - 6.35, museum.z - 4.15, museum.z + 4.15);
  BELEG_SCHRANK.tafelBild = leinwand(1024, 160, () => {});
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.66), new THREE.MeshBasicMaterial({map: BELEG_SCHRANK.tafelBild}));
  tafel.rotation.y = Math.PI / 2; tafel.position.set(museum.x - 6.97, 3.05, museum.z); scene.add(tafel);
}
let museumBilder = [], belegVollGemeldet = false;
function aktualisiereMuseum3D() {
  for (const m of museumBilder) scene.remove(m);
  museumBilder = [];
  for (let i = INTERAKTIONEN.length - 1; i >= 0; i--) if (INTERAKTIONEN[i].museumStufe) INTERAKTIONEN.splice(i, 1);
  const da = belegStuecke();

  // Ein Fach je Art; leere Fächer zeigen die Lücke
  BELEG_ARTEN.forEach((m, i) => {
    const x = BELEG_SCHRANK.x, y = 0.33 + Math.floor(i / 10) * 0.36, z = BELEG_SCHRANK.z0 + (i % 10) * BELEG_SCHRANK.schritt, s = da[m];
    if (!s) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1125), new THREE.MeshLambertMaterial({map: lueckenTextur(m)})); l.rotation.set(-1.05, Math.PI / 2, 0, "YXZ"); l.position.set(x + 0.08, y + 0.03, z); scene.add(l); museumBilder.push(l); return; }
    const stueck = Object.assign({id: 97000 + i}, s), st = stufe3D(stueck);
    st.scale.setScalar(1.15); st.position.set(x - 0.04, y + 0.01, z); st.rotation.y = Math.PI / 2; scene.add(st); museumBilder.push(st);
    museumBilder.push(etikettVor(s, x + 0.16, y + 0.01, z, 0.15, Math.PI / 2));
    INTERAKTIONEN.push({museumStufe: s, x, y: y + 0.1, z, r: 2.2, winkel: 0.16, text: `Belegsammlung Pläner: ${stufenTitel(s)}`, wann: () => DRINNEN.raum === "museum" && !BLICK.an, aktion: () => {
      st.visible = false;
      betrachte(stueck, {zusatz: etikettText(s), zurueck: () => { st.visible = true; }});
    }});
  });

  // Tafel: Stand der Belegsammlung
  const zahl = Object.keys(da).length, c = BELEG_SCHRANK.tafelBild.image.getContext("2d");
  c.fillStyle = "#2a3a4a"; c.fillRect(0, 0, 1024, 160); c.fillStyle = "#f0ece0"; c.textAlign = "center";
  c.font = "bold 56px Georgia, serif"; c.fillText(HEUTE ? "Sammlung H. B. Geinitz: Pläner" : "Belegsammlung Pläner · H. B. Geinitz", 512, 70, 990);
  c.font = "40px Georgia, serif"; c.fillText(`${zahl} von ${BELEG_ARTEN.length} Arten aus dem Plauenschen Grund`, 512, 130, 990);
  BELEG_SCHRANK.tafelBild.needsUpdate = true;

  // Vollständig: Glückwunsch und Angebot, den Prolog abzuschließen
  if (GEINITZ && zahl === BELEG_ARTEN.length && !STAND.belegVoll && !belegVollGemeldet) { belegVollGemeldet = true; STAND.belegVoll = true; speichere(); setTimeout(zeigeBelegVoll, 600); }
}
function zeigeBelegVoll() {
  zeigeSaisonPanel();
  $("saisonPanel").querySelector("h2").textContent = "Die Belegsammlung ist vollständig!";
  $("saisonText").textContent = `Alle ${BELEG_ARTEN.length} Arten aus dem Pläner des Plauenschen Grundes liegen mit Etikett im Museum. Du kannst den Prolog jetzt abschließen und zu Zschau 1891 weitergehen – oder bleiben und bessere Stücke suchen.`;
  const k = $("saisonKnoepfe"); k.innerHTML = "";
  const b1 = document.createElement("button"); b1.textContent = "Prolog abschließen – weiter zu Zschau"; b1.onclick = () => springeZuJahr(HIST_ENDE + 1);
  const b2 = document.createElement("button"); b2.className = "leise"; b2.textContent = "Bleiben und bessere Stücke suchen"; b2.onclick = schliesse;
  k.append(b1, " ", b2);
}
aktualisiereMuseum3D();

// ----- Hinweis, wenn es sich kaum noch lohnt (Geinitz) -----
let hinweisZaehler = 0;
function geinitzHinweisSchritt() {
  if (!GEINITZ || DRINNEN.an || ++hinweisZaehler % 300) return;
  const tag = tagNummer();
  if (STAND.hinweisTag === tag || ((STAND.mergel || {})[tag] || 0) < 4) return;
  if (BLOECKE.some(b => (b.q.b.id === "R" || b.q.b.id === "F") && b.fund && !b.weg)) return;
  STAND.hinweisTag = tag; speichere();
  meldung("In R und F ist für diese Saison nicht mehr viel zu holen, und die Mergeltasche ist für heute ausgekratzt. Der Wandkalender zu Hause bringt dich ins nächste Jahr.", 8);
}

// ----- Die Mergeltasche am Hohen Stein -----
{
  const hs = GEBAEUDE.find(g => g.name === "Hoher Stein"), k = hs.kante, x = k.x - k.ux * 11, z = k.z - k.uz * 11, y = hoehe(x, z);
  const mergel = new THREE.MeshLambertMaterial({color: 0x8a8068, map: FELS_KORN});
  const tasche = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mergel);
  tasche.scale.set(1.3, 0.9, 0.8); tasche.position.set(x, y - 0.2, z); tasche.rotation.y = Math.atan2(k.ux, k.uz); scene.add(tasche);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(brocken(0.15 + streu(i) * 0.15, 0.1, 0.15), mergel); b.position.set(x - k.ux * (1.6 + streu(i * 3) * 1.2) + k.uz * (streu(i * 7) - 0.5) * 2.4, y + 0.02, z - k.uz * (1.6 + streu(i * 3) * 1.2) - k.ux * (streu(i * 7) - 0.5) * 2.4); scene.add(b); }
  STAND.mergel = STAND.mergel || {};
  INTERAKTIONEN.push({x, y: y + 0.6, z, r: 3.4, winkel: 0.6, text: "Mergeltasche: vorsichtig Versteinerungen herauskratzen", wann: () => GEINITZ && !DRINNEN.an && !BLICK.an, aktion: () => {
    const tag = tagNummer();
    if ((STAND.mergel[tag] || 0) >= 4) { meldung("Für heute ist die Mergeltasche ausgekratzt. Morgen bröckelt bestimmt wieder etwas nach.", 4); return; }
    if (!verbraucheKraft(true)) { meldung(`Du bist zu müde zum Kratzen. Iss eine ${BROT} (B).`, 4); return; }
    STAND.mergel[tag] = (STAND.mergel[tag] || 0) + 1; ZEIT.minuten += 20;
    const r = Math.random, liste = FOSSILIEN_R.filter(m => MINERALE[m]);
    if (r() < 0.25) { speichere(); meldung("Nur Mergel und Syenitgrus – nichts Bestimmbares.", 3); return; }
    const s = {id: STAND.naechsteId++, m: liste[Math.floor(r() * liste.length)], q: zufallsQualitaet(r, 0.05), bruch: "HS", art: "fossil", schmutzig: true, herkunft: "selbst", datum: datumKurz()};
    speichere(); betrachte(s, {neu: true, zusatz: "Aus der Mergeltasche am Hohen Stein: Hier brandete das Kreidemeer gegen die Syenitklippe, in der Auskolkung hat sich der Mergel mit den Schalen gesammelt."});
  }});
}

// ----- Saisonende 1871: zwanzig Jahre weiter, zu Zschau -----
let geinitzUebergang = false;
function geinitzSaisonSchritt() {
  if (!GEINITZ || geinitzUebergang || TEST || tagNummer() < (HIST_ENDE - ZEIT.start.getFullYear() + 1) * SAISON_TAGE) return;
  geinitzUebergang = true;
  geinitzWeiter();
}
function geinitzWeiter() {
  STAND.minuten = ZEIT.minuten; speichere();
  pausiert = true;
  const anzahl = belegArten().length, von = jetzt().getFullYear();
  const huelle = document.createElement("div");
  huelle.style.cssText = "position:fixed;inset:0;background:rgba(20,16,12,.95);color:#f4e4b8;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:99;font-family:Georgia,serif;text-align:center;padding:16px";
  huelle.innerHTML = '<div id="reiseJahr" style="font-size:80px;font-weight:bold"></div><div id="reiseText" style="font-size:19px;margin-top:14px;max-width:620px;min-height:3em"></div>';
  document.body.append(huelle);
  const text = (j) => j === von ? `Die Sammelzeit für das „Elbthalgebirge“ ist vorbei. Die Belegsammlung im Museum: ${anzahl} von ${BELEG_ARTEN.length} Arten.${anzahl < BELEG_ARTEN.length ? " Die Lücken bleiben – vielleicht bringt sie ja später jemand." : ""}` : j < 1876 ? "„Das Elbthalgebirge in Sachsen“ erscheint (1871–1875)." : j < 1890 ? "Die Brüche fressen sich tiefer in den Hang. Der Oberlehrer Zschau sammelt Minerale – fast Tag für Tag im Grund." : "Mai 1891: Ernst Fürchtegott Zschau macht sich auf in den Plauenschen Grund.";
  let j = von, warte = 22;
  const tick = setInterval(() => {
    if (j === von && warte-- > 0) { $("reiseJahr").textContent = j; $("reiseText").textContent = text(j); return; }
    $("reiseJahr").textContent = j; $("reiseText").textContent = text(j);
    if (j >= 1891) {
      clearInterval(tick);
      setTimeout(() => {
        try {
          const st = JSON.parse(localStorage.getItem("plauenscher-grund-3d") || "{}");
          st.naechsteMeldung = "Mai 1891. Du bist Ernst Fürchtegott Zschau, Mineraliensammler in Dresden-Plauen. Im Museum im Zwinger liegt die Sammlung von Professor Geinitz – Versteinerungen aus dem Pläner. Er kauft dir gern welche ab, wenn du in R oder F welche findest.";
          localStorage.setItem("plauenscher-grund-3d", JSON.stringify(st)); localStorage.setItem(ZEIT_WAHL, "damals");
        } catch (e) { /* ohne Speicher */ }
        if (location.search) location.search = ""; else location.reload();
      }, 1800);
      return;
    }
    j++;
  }, 160);
}

// ===================== Wandkalender zu Hause: Saison vorzeitig beenden =====================
// Eine Saison dauert gut 80 Minuten Spielzeit; wer weiter will (etwa von Bindrichs Quarzkluft 1911 zu den Kristallkellern 1921),
// beendet sie hier. Der Winter vergeht, dann geht es im Mai weiter (Saisonwechsel wie sonst, mit Neuladen der Welt).
{
  const Z = ZIMMER, bild = leinwand(256, 320, (g, w, h) => {
    g.fillStyle = "#f4efe2"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a2a20"; g.fillRect(0, 0, w, 70);
    g.fillStyle = "#fff"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.fillText("Mai", w / 2, 52);
    g.fillStyle = "#3a3a3a"; g.font = "22px Georgia, serif";
    for (let i = 0; i < 31; i++) g.fillText(String(i + 1), 30 + (i % 7) * 33, 110 + Math.floor(i / 7) * 42);
  });
  const kalender = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshLambertMaterial({map: bild}));
  kalender.position.set(Z.x + 1.2, Z.y + 1.6, Z.z + Z.t / 2 - 0.03); kalender.rotation.y = Math.PI; scene.add(kalender);
  INTERAKTIONEN.push({x: Z.x + 1.2, y: Z.y + 1.6, z: Z.z + Z.t / 2 - 0.1, r: 2.6, winkel: 0.4, text: "Wandkalender: Saison beenden", wann: () => DRINNEN.raum === "zuhause" && !BLICK.an, aktion: zeigeSaisonPanel});
}
function zeigeSaisonPanel() {
  let p = $("saisonPanel");
  if (!p) {
    p = document.createElement("div"); p.className = "panel"; p.id = "saisonPanel"; p.hidden = true;
    p.innerHTML = '<div class="karte"><h2>Saison beenden?</h2><p id="saisonText"></p><p id="saisonKnoepfe"></p></div>';
    document.body.append(p); PANELE.push("saisonPanel");
  }
  const j = jetzt().getFullYear(), knoepfe = $("saisonKnoepfe"); knoepfe.innerHTML = "";
  const knopf = (text, aktion, leise) => { const b = document.createElement("button"); b.textContent = text; if (leise) b.className = "leise"; b.onclick = aktion; knoepfe.append(b, " "); };
  if (!HEUTE && !GEINITZ && j >= HIST_ENDE) $("saisonText").textContent = `${j} ist die letzte Saison von Bindrichs Zeit – weiter geht es nur mit dem Fundzettel in die Gegenwart.`;
  else {
    $("saisonText").textContent = GEINITZ && j >= HIST_ENDE ? `Die Saison ${j} und damit den Prolog abschließen? Die Belegsammlung (${belegArten().length} von ${BELEG_ARTEN.length} Arten) bleibt im Museum, dann geht es weiter zu Zschau 1891.` : `Die Saison ${j} jetzt abschließen? Über den Winter wachsen die Brüche weiter in den Hang; weiter geht es am 4. Mai ${j + 1}.`;
    knopf(GEINITZ && j >= HIST_ENDE ? "Prolog abschließen – weiter zu Zschau" : `Weiter in den Mai ${j + 1}`, () => springeZuJahr(j + 1));
    if (GEINITZ && j < HIST_ENDE) knopf("Prolog gleich abschließen – weiter zu Zschau", () => springeZuJahr(HIST_ENDE + 1), true);
    if (!HEUTE && !GEINITZ && j >= 1911 && j < 1920) knopf("Gleich bis 1921 (Kristallkeller)", () => springeZuJahr(1921));
  }
  knopf("Abbrechen", schliesse, true);
  oeffne("saisonPanel");
}
/// Spielzeit auf den Saisonbeginn eines späteren Jahres setzen; Saisonwechsel und Übergang laufen wie gewohnt
function springeZuJahr(ziel) {
  schliesse();
  const start = ZEIT.start.getFullYear(), tag = Math.max(tagNummer() + 1, (Math.min(ziel, HIST_ENDE + (GEINITZ ? 1 : 0)) - start) * SAISON_TAGE);
  ZEIT.minuten = tag * 1440;
  if (GEINITZ && ziel > HIST_ENDE) { geinitzUebergang = true; geinitzWeiter(); return; }
  STAND.minuten = ZEIT.minuten; speichere();
}
