
// ===================== Echte Durchblicke durch die Fenster (wie in der Garnison) =====================
// Wohnung, Droop, Museum und Felsenkeller: Häuser und Räume haben dieselben Maße (Wand 0,25 m). Steht man draußen in der Nähe,
// rechnet eine zweite Kamera den Blick vom Haus in den echten Raum um und malt ihn in PORTAL_BILD – die Erdgeschossfenster
// zeigen genau das, was dahinter steht (Vitrine mit deinen Stufen, Droop am Regal, der Stammtisch). Drinnen umgekehrt:
// In den Raumwänden sitzen Fenster an denselben Stellen, durch die man die Welt draußen sieht.

{
  const raeume = {zuhause: {x: ZIMMER.x, y: ZIMMER.y, z: ZIMMER.z}, laden: RAEUME.laden, museum: RAEUME.museum, felsenkeller: RAEUME.felsenkeller};
  for (const [id, P] of Object.entries(PORTALE)) {
    const R = raeume[id];
    if (!R) continue;

    // Haus- und Raumrahmen: Ursprung Mitte Fußboden, +z zeigt zur Tür
    const haus = new THREE.Matrix4().makeTranslation(P.x, P.y, P.z).multiply(new THREE.Matrix4().makeRotationY(P.dreh));
    const raum = new THREE.Matrix4().makeTranslation(R.x, R.y || 0, R.z);
    P.zumRaum = raum.clone().multiply(haus.clone().invert());
    P.zurWelt = P.zumRaum.clone().invert();
    P.innenMat = portalMaterial();

    // Gegenstücke der Erdgeschossfenster innen in der Raumwand
    const rahmen = new THREE.MeshLambertMaterial({color: HEUTE && id === "zuhause" ? 0xf4f4f0 : 0xe8e0d0});
    for (const f of P.fenster) {
      const g = new THREE.Group(); g.position.set(R.x, R.y || 0, R.z); g.rotation.y = f.winkel; scene.add(g);
      const glas = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.45), P.innenMat); glas.position.set(f.px, 1.9, f.abstand - 0.27); glas.rotation.y = Math.PI; g.add(glas);
      for (const [b, h, y, x] of [[1.16, 0.08, 1.9 + 0.765, 0], [1.16, 0.08, 1.9 - 0.765, 0], [0.08, 1.6, 1.9, -0.54], [0.08, 1.6, 1.9, 0.54], [0.05, 1.45, 1.9, 0]]) {
        const leiste = new THREE.Mesh(new THREE.BoxGeometry(b, h, 0.06), rahmen); leiste.position.set(f.px + x, y, f.abstand - 0.3); g.add(leiste);
      }
      const bank = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.22), rahmen); bank.position.set(f.px, 1.9 - 0.78, f.abstand - 0.38); g.add(bank);
    }
  }
  // Das gemalte Fenster der Wohnung braucht es nicht mehr
  if (PORTALE.zuhause) { ZIMMER.fenster.visible = false; for (const k of ZIMMER.fensterKreuz) k.visible = false; }
}

// Vitrine und Ladenregal sollen auch von draußen bestückt sein
aktualisiereVitrine3D();
let portalLadenTag = -1;

const PORTAL_KAMERA = new THREE.PerspectiveCamera(), PORTAL_GROESSE = new THREE.Vector2();
/// Vor jedem Bild: den passenden Durchblick malen (nur einen, den nächsten)
function portalSchritt() {
  const alle = Object.values(PORTALE).filter(p => p.zumRaum);
  for (const p of alle) { p.mat.uniforms.an.value = 0; p.innenMat.uniforms.an.value = 0; }

  // Drinnen: Blick hinaus; draußen: das nächste Haus bis 70 m
  let aktiv = null, hinein = true;
  if (DRINNEN.an) { aktiv = PORTALE[DRINNEN.raum] || null; hinein = false; }
  else {
    let best = 70;
    for (const p of alle) { const d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z); if (d < best) { best = d; aktiv = p; } }
  }
  if (!aktiv || !aktiv.zumRaum) return;
  if (aktiv === PORTALE.laden && portalLadenTag !== tagNummer()) { portalLadenTag = tagNummer(); zeigeLadenRegal(); }

  // Zielgröße: halbe Bildschirmauflösung
  renderer.getDrawingBufferSize(PORTAL_GROESSE);
  const bw = Math.max(16, Math.round(PORTAL_GROESSE.x / 2)), bh = Math.max(16, Math.round(PORTAL_GROESSE.y / 2));
  if (PORTAL_BILD.width !== bw || PORTAL_BILD.height !== bh) PORTAL_BILD.setSize(bw, bh);

  // Zweite Kamera: Hauptkamera umgerechnet in den Raum (oder hinaus in die Welt)
  camera.updateMatrixWorld();
  const K = PORTAL_KAMERA;
  new THREE.Matrix4().multiplyMatrices(hinein ? aktiv.zumRaum : aktiv.zurWelt, camera.matrixWorld).decompose(K.position, K.quaternion, K.scale);
  K.fov = camera.fov; K.aspect = camera.aspect; K.near = camera.near; K.far = hinein ? 60 : camera.far; K.updateProjectionMatrix();

  // Malen, ohne dass die Durchblick-Scheiben sich selbst zeigen
  for (const p of alle) { p.mat.visible = false; p.innenMat.visible = false; }
  renderer.setRenderTarget(PORTAL_BILD); renderer.render(scene, K); renderer.setRenderTarget(null);
  for (const p of alle) { p.mat.visible = true; p.innenMat.visible = true; }
  const ziel = hinein ? aktiv.mat : aktiv.innenMat;
  ziel.uniforms.an.value = 1; ziel.uniforms.aufl.value.copy(PORTAL_GROESSE);
}
