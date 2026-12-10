
// ===================== Zeit und Kalender =====================
// Wie im 2D-Spiel laufen 2 Spielminuten je Sekunde. Zschaus erste Saison beginnt Montag, den 4. Mai 1891, früh am Morgen.
const MINUTEN_JE_SEKUNDE = 2;
const ZEIT = {start: new Date(HEUTE ? 2026 : GEINITZ ? 1871 : 1891, 4, 4, 6, 30), minuten: 0};
const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Sonnabend"];
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
// Sammelsaison wie im 2D-Spiel: jedes Jahr sieben Spieltage ab Anfang Mai, dann ruhen die Brüche bis zum nächsten Mai.
// Zschau sammelt bis 1908, ab 1909 führt Johannes Bindrich die Sammlung weiter, bis zur Saison 1921.
const SAISON_TAGE = 7, ZSCHAU_ENDE = 1908, BINDRICH_AB = 1909, HIST_ENDE = HEUTE ? 9999 : GEINITZ ? 1875 : 1921;
const jahrVonTag = (n) => Math.min(HIST_ENDE, ZEIT.start.getFullYear() + Math.floor(n / SAISON_TAGE));
function datumVonTag(n) { return new Date(jahrVonTag(n), 4, 4 + (jahrVonTag(n) === HIST_ENDE ? n - (HIST_ENDE - ZEIT.start.getFullYear()) * SAISON_TAGE : n % SAISON_TAGE)); }
function jetzt() { const n = tagNummer(), d = datumVonTag(n); d.setMinutes(Math.round(ZEIT.minuten + 6.5 * 60 - n * 1440)); return d; }
const istBindrich = () => !HEUTE && jetzt().getFullYear() >= BINDRICH_AB;
const anrede = () => HEUTE ? "Frau Ramm" : istBindrich() ? "Herr Bindrich" : "Herr Professor";
// Wer gerade sammelt (für Meldungen), und wie das Pausenbrot heißt
const SPIELER = () => HEUTE ? "Juliane" : GEINITZ ? "Geinitz" : istBindrich() ? "Bindrich" : "Zschau";
const BROT = "Bemme", BROTE = "Bemmen";   // auch heute: in Dresden ist das Pausenbrot die Bemme
const uhrStunden = () => { const d = jetzt(); return d.getHours() + d.getMinutes() / 60; };
const tagNummer = () => Math.floor((ZEIT.minuten + 6.5 * 60) / 1440);
function zeitText() {
  const d = jetzt();
  return `${WOCHENTAGE[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]} ${d.getFullYear()} · ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")} Uhr · ${WETTER[wetterHeute()].name}`;
}

// ===================== Wetter =====================
// Jeder Tag hat sein Wetter, fest aus der Tagesnummer: heiter, bewölkt oder Regen
const WETTER = {heiter: {name: "heiter", sonne: 1, grau: 0, fern: 950}, wolkig: {name: "bewölkt", sonne: 0.55, grau: 0.35, fern: 650}, regen: {name: "Regen", sonne: 0.3, grau: 0.6, fern: 320}};
function wetterHeute() { const n = tagNummer(), r = Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1; return r < 0.5 ? "heiter" : r < 0.8 ? "wolkig" : "regen"; }
let regen = null;
{
  const n = 1800, geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3));
  regen = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color: 0xb8c4cc, transparent: true, opacity: 0.45})); regen.frustumCulled = false; scene.add(regen);
  regen.userData.tropfen = Array.from({length: n}, () => [(Math.random() - 0.5) * 50, Math.random() * 24, (Math.random() - 0.5) * 50]);
}
function bewegeRegen(dt) {
  regen.visible = wetterHeute() === "regen" && !DRINNEN.an;
  if (!regen.visible) return;
  const p = regen.geometry.attributes.position.array, c = camera.position;
  regen.userData.tropfen.forEach((t, i) => {
    t[1] -= dt * 14; if (t[1] < -2) t[1] += 26;
    const x = c.x + t[0], y = c.y + t[1] - 6, z = c.z + t[2];
    p.set([x, y, z, x + 0.05, y - 0.7, z], i * 6);
  });
  regen.geometry.attributes.position.needsUpdate = true;
}

// ===================== Licht über den Tag =====================
// Sonnenaufgang gegen 5:15, Untergang gegen 20:45 (Mai in Dresden); die Sonne zieht von Osten (+x) über Süden (+z) nach Westen
const TAG = new THREE.Color(0xa8bccb), DAEMMER = new THREE.Color(0xd8a080), NACHT = new THREE.Color(0x0b1020), GRAU = new THREE.Color(0x8a9096);
let nachtFaktor = 0;
function setzeLicht() {
  const uhr = uhrStunden(), t = (uhr - 5.25) / 15.5, hoeheSonne = Math.sin(Math.PI * Math.max(-0.15, Math.min(1.15, t))), W = WETTER[wetterHeute()];
  const tag = Math.max(0, Math.min(1, hoeheSonne * 4)), daemmer = Math.max(0, 1 - Math.abs(hoeheSonne) * 6) * (t > -0.1 && t < 1.1 ? 1 : 0);
  nachtFaktor = 1 - tag;
  const himmel = NACHT.clone().lerp(TAG, tag).lerp(DAEMMER, daemmer * 0.45).lerp(GRAU, W.grau * tag);
  scene.background.copy(himmel); scene.fog.color.copy(himmel);
  scene.fog.far = (W.fern * (0.35 + 0.65 * tag)); scene.fog.near = Math.min(120, scene.fog.far * 0.15);
  himmelLicht.intensity = 0.25 + 1.1 * tag; sonne.intensity = 1.7 * tag * W.sonne;
  const az = Math.PI * Math.max(0, Math.min(1, t));
  sonne.position.set(camera.position.x + Math.cos(az) * 300, camera.position.y + Math.max(0.05, hoeheSonne) * 300, camera.position.z + Math.sin(az) * 300);
  sonne.target.position.copy(camera.position);
  sonne.color.setRGB(1, 0.85 + 0.15 * tag, 0.7 + 0.3 * tag);
  for (const m of FENSTER_MAT) m.emissiveIntensity = nachtFaktor > 0.6 ? 0.9 : nachtFaktor * 0.5;
  for (const m of INNEN_MATS) { m.uniforms.hell.value = 0.8 + nachtFaktor * 0.15; m.uniforms.warm.value = nachtFaktor * 0.6; }

  // Im Kristallkeller ist es dunkel, nur am Spalt fällt etwas Tageslicht herein
  if (DRINNEN.raum === "keller") {
    const licht = Math.max(0, 1 - (KELLER.z + 5.8 - camera.position.z) / 4) * tag;
    himmelLicht.intensity = 0.03 + 0.5 * licht; sonne.intensity = 0;
    scene.background.setRGB(0.01, 0.01, 0.012); scene.fog.color.setRGB(0.01, 0.008, 0.008); scene.fog.near = 3; scene.fog.far = 28;
  }
}

// ===================== Zschau zu Fuß =====================
// Gehen, mit Umschalt schneller (verdichtetes Tal: zügiger als echt). Steile Hänge und Bruchwände hält man nicht hoch,
// in die Weißeritz geht man nicht – über die Brücken kommt man ans andere Ufer.
const zschau = {x: 0, z: 0, y: 0, gier: 0, nick: 0, lampe: false};
{ const o = ORTE.find(q => q.id === "zuhause"), p = welt(o.lat, o.lng); zschau.x = p.x - 4; zschau.z = p.z + 12; zschau.gier = Math.PI / 2 - 0.3; }
const tasten = {};
let pausiert = true, laufzeit = 0;
const lampe = new THREE.PointLight(0xffc070, 0, 22, 1.6); camera.add(lampe); lampe.position.set(0.3, -0.3, -0.4);
addEventListener("keydown", (e) => {
  tasten[e.code] = true;
  // M öffnet und schließt die Karte (nicht im Startbild); Esc schließt sie auch
  if (e.code === "KeyM" && $("start").hidden) { if ($("kartenPanel").hidden) zeigeKarte(); else schliesse(); }
  if (e.code === "Escape" && !$("kartenPanel").hidden) schliesse();
  if (e.code === "KeyL") { zschau.lampe = !zschau.lampe; meldung(zschau.lampe ? (HEUTE ? "Die Stirnlampe ist an." : istBindrich() ? "Die Karbidlampe zischt und brennt." : "Die Öllampe brennt.") : "Lampe aus."); }
  if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
});
addEventListener("keyup", (e) => { tasten[e.code] = false; });
addEventListener("mousemove", (e) => {
  if (document.pointerLockElement !== canvas) return;
  if (BLICK.an) { BLICK.drehe(e.movementX, e.movementY); return; }
  zschau.gier -= e.movementX * 0.0022; zschau.nick = Math.max(-1.4, Math.min(1.4, zschau.nick - e.movementY * 0.0022));
});
// Drinnen (in Zschaus Wohnung, siehe teil4e_haus.js) gelten die Wände des Zimmers statt Tal und Fluss
const DRINNEN = {an: false, raum: null, y: 0, erlaubt: () => true};
// Was oben rechts steht, wenn Zschau drinnen ist (Wohnung, Droops Laden, Felsenkeller, Museum, Kristallkeller)
const RAUM_ORT = {};
// Betrachten einer Stufe in der Hand (teil4f_stufen3d.js): dann dreht die Maus die Stufe, Zschau bleibt stehen
const BLICK = {an: false, drehe: () => {}};
function darfHin(x, z, vonY) {
  if (DRINNEN.an) return DRINNEN.erlaubt(x, z);
  if (x < GELAENDE.x0 + 10 || x > GELAENDE.x1 - 10 || z < GELAENDE.z0 + 10 || z > GELAENDE.z1 - 10) return false;
  if (amFluss(x, z).d < TAL.bett - 1 && aufBruecke(x, z) === null) return false;
  return true;
}
const bodenHoehe = (x, z) => DRINNEN.an ? DRINNEN.y : aufBruecke(x, z) ?? spornBoden(x, z) ?? hoehe(x, z);
function gehe(dt) {
  const still = BLICK.an ? 0 : 1;
  const vor = still * (tasten.KeyW || tasten.ArrowUp ? 1 : 0) - (tasten.KeyS || tasten.ArrowDown ? 1 : 0), seit = still * (tasten.KeyD || tasten.ArrowRight ? 1 : 0) - (tasten.KeyA || tasten.ArrowLeft ? 1 : 0);
  // In den Kriechgängen des Kristallkellers geht es nur gebückt oder auf allen vieren voran
  const auge = DRINNEN.an && DRINNEN.raum === "keller" && DRINNEN.auge ? DRINNEN.auge(zschau.x, zschau.z) : 1.65;
  zschau.auge = (zschau.auge || 1.65) + (auge - (zschau.auge || 1.65)) * Math.min(1, dt * 6);
  const tempo = (tasten.ShiftLeft || tasten.ShiftRight ? 7 : 3.4) * (auge < 1.2 ? 0.4 : 1), s = Math.sin(zschau.gier), c = Math.cos(zschau.gier);
  let dx = -s * vor + c * seit, dz = -c * vor - s * seit; const l = Math.hypot(dx, dz);
  if (l > 0) {
    const nx = zschau.x + dx / l * tempo * dt, nz = zschau.z + dz / l * tempo * dt, hNeu = bodenHoehe(nx, nz);

    // Zu steil (Bruchwand, Felshang) oder ins Wasser: stehen bleiben. Eine Stufe bis 0,65 m (Brückenauffahrt, Schwelle) geht
    const steig = (hNeu - zschau.y) / Math.max(0.001, tempo * dt);
    if (darfHin(nx, nz) && (steig < 1.4 || hNeu - zschau.y < 0.65)) { zschau.x = nx; zschau.z = nz; }
  }
  const p = {x: zschau.x, z: zschau.z}; schiebeKreis(p, 0.4); zschau.x = p.x; zschau.z = p.z;
  zschau.y += (bodenHoehe(zschau.x, zschau.z) - zschau.y) * Math.min(1, dt * 12);
  const wippen = l > 0 ? Math.sin(laufzeit * 9) * 0.035 : 0;
  camera.position.set(zschau.x, zschau.y + zschau.auge + wippen, zschau.z); camera.rotation.set(zschau.nick, zschau.gier, 0, "YXZ");
  lampe.intensity = zschau.lampe ? (DRINNEN.raum === "keller" ? 2.2 : 4) : 0;
}

// ===================== Wo bin ich? =====================
// Namen nach Zeitstand: Der Rat zu Dresden kaufte 1872 den unteren Forsthausbruch und vereinigte ihn mit dem flussabwärts
// liegenden Ratssteinbruch (Wikipedia „Ehemaliger Ratssteinbruch Dölzschen“, Dresdner Glossar). Davor hieß er Unterer
// Forsthausbruch; Sammler wie Zschau sprachen auch danach noch vom oberen und unteren Forsthausbruch.
const RATSBRUCH_AB = 1872;
const HEUTE_NAMEN = {"Carl Droop": ["Mineralienbörse Dresden", "Sonnabends und sonntags 10–17 Uhr · Händler aus der Region"], "Museum im Zwinger": ["Senckenbergmuseum", "Senckenberg Naturhistorische Sammlungen Dresden · Di–So 10–18 Uhr"], "Zuhause": ["Zuhause", "Julianes Wohnung nahe Dölzschen"], "Felsenkeller": ["Felsenkeller", "Gaststätte im Grund · abends Vereinsabend der Mineralienfreunde"]};
function bruchName(q) {
  if (q.b.id === "R" && jetzt().getFullYear() < RATSBRUCH_AB) return "Unterer Forsthausbruch";
  return q.b.name;
}
const bruchAlterName = (q) => q.b.id === "R" && jetzt().getFullYear() >= RATSBRUCH_AB ? "bei den Sammlern noch „unterer Forsthausbruch“" : "";
function ortJetzt() {
  if (DRINNEN.an) return RAUM_ORT[DRINNEN.raum] || {name: "Drinnen", zusatz: ""};
  const q = bruchBereich(zschau.x, zschau.z);
  if (q && HEUTE) return {name: "Ehemals " + bruchName(q) + ` (${q.b.id})`, zusatz: textHeute(q)};
  if (q) return {name: bruchName(q) + ` (${q.b.id})`, zusatz: (q.b.aktiv ? "in Betrieb – Schicht Montag bis Sonnabend 7–16 Uhr" : "stillgelegt") + (bruchAlterName(q) ? " · " + bruchAlterName(q) : "")};
  if (imTunnel(zschau.x, zschau.z)) return HEUTE ? {name: "Straßentunnel am Forsthaus", zusatz: "durch den Felssporn, wo früher die Albertbahn fuhr"} : {name: "Tunnel der Albertbahn", zusatz: "57 m durch den Fels am Forsthaus; wird 1894/95 beim Streckenausbau abgetragen"};
  const nah = BRUCH_ORTE.find(o => Math.hypot(o.eingang.x - zschau.x, o.eingang.z - zschau.z) < 22);
  if (nah) return {name: "Vor " + nah.b.name, zusatz: nah.b.lage};
  const g = GEBAEUDE.find(o => Math.hypot(o.x - zschau.x, o.z - zschau.z) < 32);
  if (g && HEUTE && HEUTE_NAMEN[g.name]) return {name: HEUTE_NAMEN[g.name][0], zusatz: HEUTE_NAMEN[g.name][1]};
  if (g) return {name: g.name, zusatz: (ORTE.find(o => o.name === g.name || (g.name === "Zuhause" && o.id === "zuhause")) || {}).text || ""};
  const d = amFluss(zschau.x, zschau.z).d;
  return {name: "Plauenscher Grund", zusatz: d < TAL.aue ? "an der Weißeritz" : d < TAL.hang ? "am Hang" : "oben auf der Hochfläche"};
}

// ===================== Meldungen =====================
let meldungZeit = 0;
function meldung(text, dauer = 4) { $("meldung").textContent = text; $("meldung").style.opacity = 1; meldungZeit = dauer; }

// ===================== Karte: Überblick und Hingehen =====================
// Zeichnet den Grund aus denselben Daten wie die Welt; ein Klick auf einen Bruch oder Ort und Zschau geht hin.
const KARTEN_ZIELE = [...BRUCH_ORTE.map(q => ({get name() { return bruchName(q); }, kurz: q.b.id, x: q.eingang.x, z: q.eingang.z, bruch: q, aktiv: q.b.aktiv})), ...GEBAEUDE.map(g => g.tuer ? {name: g.name, x: g.tuer.x + g.tuer.nx * 3, z: g.tuer.z + g.tuer.nz * 3} : {name: g.name, x: g.x, z: g.z + 10})];
// Die Karte selbst (Messtischblatt aus dem 2D-Spiel) steht in teil4b_karte.js
function zeigeKarte() { zeichneKarte(); oeffne("kartenPanel"); }
$("kartenBild").onclick = (e) => {
  const best = kartenZielBei(e);
  if (!best) return;
  geheHin(best);
};
// Hingehen: der echte Weg ist doppelt so lang wie im verdichteten Tal; Zschau geht gut 4 km in der Stunde
function geheHin(ziel) {
  const weg = Math.hypot(ziel.x - zschau.x, ziel.z - zschau.z) / MASS, minuten = Math.max(2, Math.round(weg / 70));
  ZEIT.minuten += minuten;

  // Wer aus einem Raum heraus über die Karte losgeht, ist danach draußen
  DRINNEN.an = false; DRINNEN.raum = null;
  zschau.x = ziel.x; zschau.z = ziel.z; zschau.y = bodenHoehe(ziel.x, ziel.z);
  if (ziel.bruch) zschau.gier = Math.atan2(ziel.bruch.ux, ziel.bruch.uz) + Math.PI;
  schliesse();
  meldung(`${SPIELER()} geht zu ${ziel.name} – ${minuten} Minuten unterwegs.`);
}

// ===================== Ablauf =====================
const PANELE = ["start", "pause", "kartenPanel"];
function oeffne(id) { pausiert = true; for (const p of PANELE) $(p).hidden = p !== id; if (document.pointerLockElement) document.exitPointerLock(); }
function schliesse() { for (const p of PANELE) $(p).hidden = true; pausiert = false; if (!TEST) canvas.requestPointerLock(); }
$("los").onclick = () => {
  schliesse();

  // Nach dem Neuladen zum Saisonwechsel steht die Meldung noch aus
  if (STAND.naechsteMeldung) { meldung(STAND.naechsteMeldung, 9); delete STAND.naechsteMeldung; speichere(); return; }
  meldung("Montagmorgen in Dresden-Plauen. Die Brüche des Grundes liegen die Weißeritz hinauf – M zeigt die Karte.", 6);
};
$("losBindrich").onclick = () => {
  // Die Welt sieht 1911 anders aus (Brüche weiter im Hang, kein Bahntunnel mehr): Stand setzen und neu laden
  ZEIT.minuten = STAND.minuten = (1911 - ZEIT.start.getFullYear()) * SAISON_TAGE * 1440 + 60; STAND.jahr = 1911;
  STAND.naechsteMeldung = "Mai 1911. Johannes Bindrich hat die Sammlung des alten Professors Zschau übernommen. In der Isis erzählt man von einer Kluft mit schwarzen Quarzen im Ratssteinbruch …";
  speichere(); location.reload();
};
$("weiter").onclick = schliesse; $("karteZu").onclick = schliesse;
document.addEventListener("pointerlockchange", () => { if (document.pointerLockElement !== canvas && !pausiert && !TEST) oeffne("pause"); });
canvas.addEventListener("click", () => { if (!pausiert && document.pointerLockElement !== canvas) canvas.requestPointerLock(); });

function schritt(dt) {
  laufzeit += dt;
  ZEIT.minuten += dt * MINUTEN_JE_SEKUNDE;
  gehe(dt);
  klopfSchritt(dt);
  hausSchritt(dt);
  blickSchritt(dt);
  bruchSchritt(dt);
  konkurrenzSchritt(dt);
  steinschlagSchritt(dt);
  dresdenSchritt(dt); heuteSchritt(dt); zettelSchritt(); geinitzSchritt();
  for (const r of MUEHLRAEDER) r.rotation.z -= dt * 0.8;
  bewegeRegen(dt);
}
function zeigeHud(dt) {
  setzeLicht();
  $("zeit").textContent = zeitText();
  const o = ortJetzt(); $("ort").innerHTML = `${o.name}${o.zusatz ? `<small>${o.zusatz}</small>` : ""}`;
  meldungZeit -= dt; if (meldungZeit <= 0) $("meldung").style.opacity = 0;
}
let letzte = performance.now();
function schleife(t) {
  const dt = Math.min(0.05, (t - letzte) / 1000); letzte = t;
  if (!pausiert) schritt(dt);
  else { camera.position.set(zschau.x, zschau.y + 1.65, zschau.z); camera.rotation.set(zschau.nick, zschau.gier, 0, "YXZ"); }
  zeigeHud(dt);
  portalSchritt(); renderer.render(scene, camera);
  requestAnimationFrame(schleife);
}
