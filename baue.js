// Spiel zusammensetzen: die Teile in quelle\ werden mit Zeilenumbruch aneinandergehängt -> index.html
// Aufruf: node baue.js
const fs = require("fs"), path = require("path");
const teile = ["teil1_kopf.html", "teil2_daten.js", "teil3_tal.js", "teil4_spiel.js", "teil4b_karte.js", "teil4d_kristalle.js", "teil4c_klopfen.js", "teil4f_stufen3d.js", "teil4e_haus.js", "teil4g_bruchleben.js", "teil4h_konkurrenz.js", "teil4i_dresden.js", "teil4j_heute.js", "teil4k_zeitreise.js", "teil4l_geinitz.js", "teil4m_fenster.js", "teil5_start.js"];
const inhalt = teile.map(t => fs.readFileSync(path.join(__dirname, "quelle", t), "utf8")).join("\n");
fs.writeFileSync(path.join(__dirname, "index.html"), inhalt);
console.log("index.html gebaut: " + teile.length + " Teile, " + Math.round(inhalt.length / 1024) + " KB");
