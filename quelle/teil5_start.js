
// ===================== Start =====================

// Prüfhilfe (nur mit ?test): Startbild zu, wahlweise an einen Bruch oder zu einer Uhrzeit
if (TEST) {
  $("start").hidden = true; pausiert = false;
  if (param.has("bruch")) { const q = BRUCH_ORTE.find(o => o.b.id === param.get("bruch")); if (q) { zschau.x = q.eingang.x; zschau.z = q.eingang.z; zschau.gier = Math.atan2(q.ux, q.uz) + Math.PI; } }
  if (param.has("uhr")) ZEIT.minuten = (+param.get("uhr") - 6.5) * 60;
  zschau.y = bodenHoehe(zschau.x, zschau.z);
}
// Titel mit dem Spieljahr: Zschau sammelte im Grund von den 1850er Jahren bis 1908; das Spiel beginnt wie das 2D-Spiel 1891
$("startTitel").textContent = "Plauenscher Grund · " + jetzt().getFullYear();
requestAnimationFrame(schleife);
</script>
</body>
</html>
