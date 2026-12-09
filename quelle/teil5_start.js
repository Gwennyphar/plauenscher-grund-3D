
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

// Gegenwart oder Zschaus Zeit: der Knopf merkt sich die Wahl und lädt neu (die Welt sieht heute anders aus)
$("losHeute").textContent = HEUTE ? "Zurück zu Zschau (1891)" : "Heute – als Juliane Ramm";
$("losHeute").onclick = () => { localStorage.setItem(ZEIT_WAHL, HEUTE ? "damals" : "heute"); location.search = ""; location.reload(); };
if (HEUTE) {
  $("losBindrich").hidden = true;
  $("startUnter").textContent = "Du bist Juliane Ramm, Sammlerin nahe Dölzschen. Die Steinbrüche des Plauenschen Grundes liegen seit Jahrzehnten still – zugewachsen, verfüllt, Betriebsgelände oder Klettergarten. Du suchst die Fundstellen von Zschau und Bindrich und dokumentierst, was heute noch zu finden ist.";
  $("startKlein").textContent = "Frei zugänglich sind der Ratssteinbruch, der Forsthausbruch, der Klettergarten (D2/D3), der Königsbruch und die Heidenschanze. Privatgrund ist mit Maschendrahtzaun und Stahltor gesperrt: In D1 fragst du den Schreiner, in J2 den Förster (wenn er da ist); auf das Betriebsgelände (H) und die Sprengschule (L) kommst du nur heimlich, am besten nach Feierabend. F fotografiert einen Bruch oder – beim Ansehen – einen Fund (gewaschen wird das Foto besser). Zu Hause trägst du alles am Laptop auf plauenschergrund.de ein: Das bringt Ansehen, und mit Ansehen lassen dich die Eigentümer eher hinein. Die Mineralienbörse ist sonnabends und sonntags, der Vereinsabend der Mineralienfreunde abends im Felsenkeller.";
  $("tasten").textContent = $("tasten").textContent.replace("B Bemme", "B Bemme · F Foto");
  $("los").onclick = () => { schliesse(); meldung("Montag, 4. Mai " + jetzt().getFullYear() + ". Die Brüche im Grund warten – M zeigt die Karte, F macht ein Foto.", 6); };
}
requestAnimationFrame(schleife);
</script>
</body>
</html>
