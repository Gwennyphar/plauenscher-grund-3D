// ===================== Daten aus dem 2D-Spiel (plauenscher_grund.html, unverändert übernommen) =====================
// ===== Minerale (Namen wie auf plauenschergrund.de) =====

/// form bestimmt die Zeichnung der Kristalle; wert in Mark fuer ein mittleres Stueck
const MINERALE = {
  kalkspat: { name: 'Kalkspat', farbe: '#f2e8d2', form: 'skaleno', wert: 1, info: 'Calcit – der häufigste Kluftbewohner im Syenit, oft als Unterlage anderer Minerale.' },
  quarz: { name: 'Quarz', farbe: '#eef4fa', form: 'prisma', wert: 1, info: 'Klare Quarzkristalle aus Klüften und Quarzgängen.' },
  rauchquarz: { name: 'Rauchquarz', farbe: '#7a6252', form: 'prisma', wert: 5, info: 'Rauchbraun durch natürliche Strahlung.' },
  amethyst: { name: 'Amethyst', farbe: '#9a6ad6', form: 'prisma', wert: 10, info: 'Amethyst in Syenodiorit, im Ratssteinbruch oft mit Schwerspat.' },
  schwarzamethyst: { name: 'Schwarzer Amethyst', farbe: '#2e2034', form: 'prisma', wert: 60, info: 'Aus den Kristallkellern im Süden des Ratssteinbruchs, Fund 1913/14 und um 1920. Wechsellagerung mit Rauchquarz, ölig schimmernde Hämatithaut. Echte Stücke haben immer eine Baryt-Anwachsfläche.' },
  laumontit: { name: 'Laumontit', farbe: '#d8826a', form: 'prisma', wert: 3, info: 'Zeolith, im Grund oft ziegelrot, gern auf Kalkspat. Zerfällt an trockener Luft.' },
  natrolith: { name: 'Natrolith', farbe: '#faf6f0', form: 'nadeln', wert: 3, info: 'Feine Nadeln und Büschel, ein Zeolith der Klüfte.' },
  analcim: { name: 'Analcim', farbe: '#f2e2dc', form: 'kugel', wert: 4, info: 'Zeolith in Ikositetraedern, im Grund auch derb und rot.' },
  phillipsit: { name: 'Phillipsit', farbe: '#f4e6b0', form: 'prisma', wert: 5, info: 'Zeolith, wasserklar bis weingelb.' },
  heulandit: { name: 'Heulandit', farbe: '#f6e0cc', form: 'tafel', wert: 4, info: 'Früher „Stilbit“ genannt – die alten Namen verwirren bis heute.' },
  desmin: { name: 'Desmin', farbe: '#f8e8d8', form: 'garbe', wert: 4, info: 'Heute Stilbit genannt: garbenförmige Büschel.' },
  titanit: { name: 'Titanit', farbe: '#c8a44a', form: 'keil', wert: 6, info: 'Briefkuvertförmige Kristalle, im Syenit als „Titanitspiegel“.' },
  orthoklas: { name: 'Orthoklas', farbe: '#e8b8a0', form: 'prisma', wert: 3, info: 'Kalifeldspat, Hauptbestandteil des Syenits; schöne Kristalle in Drusen.' },
  oligoklas: { name: 'Oligoklas', farbe: '#e8e2d4', form: 'tafel', wert: 4, info: 'Plagioklas; bestes Vorkommen im Oberen Forsthausbruch.' },
  hornblende: { name: 'Hornblende', farbe: '#2e3a2e', form: 'nadeln', wert: 2, info: 'Dunkler Gemengteil des Syenits.' },
  biotit: { name: 'Biotit', farbe: '#3a2a1a', form: 'tafel', wert: 2, info: 'Dunkler Glimmer in Pegmatiten.' },
  orthit: { name: 'Orthit', farbe: '#3a2a20', form: 'tafel', wert: 8, info: 'Seltenerd-Epidot; Hauptvorkommen F, G und J2.' },
  malakon: { name: 'Malakon', farbe: '#a8743a', form: 'prisma', wert: 8, info: 'Veränderter, wasserhaltiger Zirkon aus Pegmatiten.' },
  scheelit: { name: 'Scheelit', farbe: '#e8d880', form: 'oktaeder', wert: 14, info: 'Grünlichgelb bis weingelb, selten im Pegmatit.' },
  molybdaenglanz: { name: 'Molybdänglanz', farbe: '#8a90a0', form: 'tafel', wert: 9, info: 'Bleigraue Blättchen; Hauptvorkommen J2 und G.' },
  magnetit: { name: 'Magnetit', farbe: '#2a2a30', form: 'oktaeder', wert: 3, info: 'Oktaeder aus Glimmerschlieren.' },
  kupferglanz: { name: 'Kupferglanz', farbe: '#4a4a58', form: 'derb', wert: 5, info: 'Aus basischen Schlieren, oft als Flitter auf Spaltrissen.' },
  malachit: { name: 'Malachit', farbe: '#2e9a5a', form: 'kugel', wert: 4, info: 'Grüner Belag, wo Kupfererz verwittert.' },
  kupferlasur: { name: 'Kupferlasur', farbe: '#2a4ac8', form: 'kugel', wert: 8, info: 'Azurit – im Oberen Forsthausbruch fraglich belegt.' },
  rotkupfererz: { name: 'Rotkupfererz', farbe: '#a81e1e', form: 'oktaeder', wert: 12, info: 'Cuprit, selten auf Kluftflächen.' },
  kupfer: { name: 'Gediegen Kupfer', farbe: '#c8763a', form: 'derb', wert: 15, info: 'Selten auf Kluftflächen im Oberen Forsthausbruch.' },
  schwerspat: { name: 'Schwerspat', farbe: '#f2eee6', form: 'tafel', wert: 3, info: 'Baryt, oft als Rosetten; Unterlage der schwarzen Amethyste.' },
  dolomit: { name: 'Dolomit', farbe: '#f0e4d6', form: 'rhomboeder', wert: 3, info: 'Sattelförmige Rhomboeder in Klüften.' },
  roteisen: { name: 'Roteisen', farbe: '#8a2a20', form: 'derb', wert: 3, info: 'Hämatit als Kluftfüllung.' },
  eisenglanz: { name: 'Eisenglanz', farbe: '#5a5a66', form: 'tafel', wert: 5, info: 'Glänzende Hämatittafeln.' },
  aragonit: { name: 'Aragonit', farbe: '#f6f0d0', form: 'nadeln', wert: 4, info: 'Strahlig-garbenförmig, weingelb bis weiß.' },
  apatit: { name: 'Apatit', farbe: '#c8d890', form: 'prisma', wert: 6, info: 'Körnig, gelblichgrün im Syenit.' },
  beryll: { name: 'Beryll', farbe: '#9ad8c0', form: 'prisma', wert: 25, info: 'Einziger Beryll-Fund des Grundes: Oberer Forsthausbruch.' },
  schoerl: { name: 'Schwarzer Turmalin', farbe: '#1e1e24', form: 'prisma', wert: 7, info: 'Schörl aus Pegmatiten.' },
  chlorit: { name: 'Chlorit', farbe: '#4a7a4a', form: 'tafel', wert: 2, info: 'Grüne Schuppen auf Klüften.' },
  epidot: { name: 'Epidot', farbe: '#6a8a2a', form: 'nadeln', wert: 5, info: 'Pistazit – pistaziengrüne Säulchen.' },
  adular: { name: 'Adular', farbe: '#f4f2ec', form: 'prisma', wert: 4, info: 'Kluftfeldspat, wasserklar.' },
  kupferkies: { name: 'Kupferkies', farbe: '#d8b83a', form: 'derb', wert: 3, info: 'Messinggelbe Anflüge.' },
  schwefelkies: { name: 'Schwefelkies', farbe: '#d8c060', form: 'wuerfel', wert: 3, info: 'Pyrit als Kluftanflug.' },
  anatas: { name: 'Anatas', farbe: '#3a3a6a', form: 'oktaeder', wert: 20, info: 'Hurbans Bruch – einziger Fundpunkt echter Anatas-Kristalle im Grund.' },
  siderit: { name: 'Eisenspat', farbe: '#a8784a', form: 'rhomboeder', wert: 4, info: 'Siderit, aus der Kluft der Kristallkeller.' },
  chalcedon: { name: 'Chalcedon', farbe: '#c8d0e0', form: 'kugel', wert: 3, info: 'Krusten in Klüften des Ratssteinbruchs. Nach Zschau (1892) im oberen Forsthausbruch nur sehr selten: dünner, milchig weißer Überzug auf Kalkspat.' }
};

// ===== Fossilien aus dem Plaener (Obercenoman), Listen von plauenschergrund.de =====

/// form bestimmt die Zeichnung; sie werden wie Minerale gesammelt
const FOSSILIEN = {
  cretolamna: { name: 'Cretolamna appendiculata', gruppe: 'Haizahn', form: 'haizahn', farbe: '#4a3a2a', wert: 6 },
  paranomotodon: { name: 'Paranomotodon angustidens', gruppe: 'Haizahn', form: 'haizahn', farbe: '#5a4632', wert: 6 },
  cyclothyris: { name: 'Cyclothyris compressa', gruppe: 'Brachiopode', form: 'brachiopode', farbe: '#cfc2a2', wert: 3 },
  grasirhynchia: { name: 'Grasirhynchia grasiana', gruppe: 'Brachiopode', form: 'brachiopode', farbe: '#c8bc9c', wert: 3 },
  sellithyris: { name: 'Sellithyris phaseolina', gruppe: 'Brachiopode', form: 'bohne', farbe: '#d4c8aa', wert: 3 },
  thecidiopsis: { name: 'Thecidiopsis essensis', gruppe: 'Brachiopode', form: 'bohne', farbe: '#c4b898', wert: 4 },
  plenus: { name: 'Praeactinocamax plenus', gruppe: 'Belemnit, Leitfossil des oberen Cenomans', form: 'belemnit', farbe: '#b8864a', wert: 6 },
  fungiastraea: { name: 'Fungiastraea lamellistriata', gruppe: 'Koralle', form: 'koralle', farbe: '#d8ccb0', wert: 5 },
  negoporites: { name: 'Negoporites michelini', gruppe: 'Koralle', form: 'koralle', farbe: '#d0c4a8', wert: 5 },
  moltkia: { name: 'Moltkia foveolata', gruppe: 'Oktokoralle', form: 'koralle', farbe: '#e0d4b8', wert: 5 },
  chlamys: { name: 'Chlamys elongatus', gruppe: 'Kammmuschel', form: 'muschel', farbe: '#d8ccae', wert: 3 },
  glycymeris: { name: 'Glycymeris obsoleta', gruppe: 'Muschel', form: 'muschel', farbe: '#ccc0a0', wert: 3 },
  pseudolimea: { name: 'Pseudolimea granulata', gruppe: 'Kammmuschel', form: 'muschel', farbe: '#d4c8aa', wert: 3 },
  neithella: { name: 'Neithella notabilis', gruppe: 'Muschel', form: 'muschel', farbe: '#cec2a4', wert: 4 },
  brachidontes: { name: 'Brachidontes lineatus', gruppe: 'Muschel', form: 'muschel', farbe: '#c8bca0', wert: 3 },
  rastellum: { name: 'Rastellum carinatum', gruppe: 'Kammauster', form: 'auster', farbe: '#c8b898', wert: 4 },
  amphidonte: { name: 'Amphidonte sigmoidea', gruppe: 'Meeresauster', form: 'auster', farbe: '#d0c2a2', wert: 3 },
  pycnodonte: { name: 'Pycnodonte vesiculosum', gruppe: 'Meeresauster', form: 'auster', farbe: '#d8caa8', wert: 3 },
  hyotissa: { name: 'Hyotissa semiplana', gruppe: 'Auster', form: 'auster', farbe: '#ccbe9e', wert: 3 },
  turritella: { name: 'Turritella sp.', gruppe: 'Turmschnecke', form: 'turmschnecke', farbe: '#d4c6a6', wert: 4 },
  chemnitzia: { name: 'Chemnitzia reussiana', gruppe: 'Turmschnecke', form: 'turmschnecke', farbe: '#cabc9c', wert: 4 },
  trajanella: { name: 'Trajanella stoliczkai', gruppe: 'Schnecke', form: 'schnecke', farbe: '#d0c2a0', wert: 4 },
  turbo: { name: 'Turbo goupilianus', gruppe: 'Schnecke', form: 'schnecke', farbe: '#c8ba9a', wert: 5 },
  otostoma: { name: 'Otostoma nodosa', gruppe: 'Schnecke', form: 'schnecke', farbe: '#d2c4a4', wert: 4 },
  euomphaloceras: { name: 'Euomphaloceras septemseriatum', gruppe: 'Ammonit', form: 'ammonit', farbe: '#bcae8c', wert: 12 },
  serpula: { name: 'Serpula ootatoorensis', gruppe: 'Wurmröhre', form: 'wurm', farbe: '#e0d6bc', wert: 2 },
  cidarisSorigneti: { name: 'Cidaris sorigneti', gruppe: 'Seeigelstachel', form: 'stachel', farbe: '#c8b48c', wert: 4 },
  cidarisVesiculosa: { name: 'Cidaris vesiculosa', gruppe: 'Bleistiftseeigel-Stachel', form: 'stachel', farbe: '#bca880', wert: 4 },
  salenia: { name: 'Salenia sp.', gruppe: 'Seeigelstachel', form: 'stachel', farbe: '#c4b088', wert: 4 },
  cyphosoma: { name: 'Cyphosoma cenomanense', gruppe: 'Seeigelplatte', form: 'seeigel', farbe: '#d0c0a0', wert: 5 }
};

// Fossilien laufen im Spiel wie Minerale (Rucksack, Handel, Sammlung)
Object.entries(FOSSILIEN).forEach(([id, f]) => {
  MINERALE[id] = Object.assign({ fossil: true, info: `${f.gruppe} aus dem Pläner (Obercenoman, Kreidezeit). Die Kreide- und Plänerablagerungen liegen hier direkt auf dem Syenit – das Meer brandete einst gegen die Syenitklippen.` }, f);
});

/// Fossilien im Ratssteinbruch: die eigene Liste und die vom Hohen Stein (dieselbe Plaener-Fauna)
const FOSSILIEN_R = ['cretolamna', 'cyclothyris', 'plenus', 'fungiastraea', 'chlamys', 'rastellum', 'turritella', 'trajanella', 'glycymeris', 'chemnitzia', 'turbo', 'euomphaloceras', 'grasirhynchia', 'serpula',
  'thecidiopsis', 'sellithyris', 'otostoma', 'amphidonte', 'pycnodonte', 'hyotissa', 'pseudolimea', 'neithella', 'brachidontes', 'cidarisSorigneti', 'cyphosoma', 'moltkia', 'paranomotodon', 'cidarisVesiculosa'];

// ===== Die Brueche (Daten von plauenschergrund.de; Betrieb nach Fischer 1934, fuer 1920 uebernommen) =====

const BRUECHE = [
  { id: 'D1', name: 'Bruch 1 unterhalb Dölzschen', lat: 51.022937, lng: 13.689888, aktiv: true, lage: 'Östlicher Bruch unterhalb der Begerburg; zum Begerbruch von Otto Beger gehörig.', kluft: ['analcim', 'phillipsit', 'kalkspat', 'quarz', 'natrolith'], peg: ['orthit'], erz: ['kupferglanz', 'malachit'], syenit: ['titanit'] },
  { id: 'D2', name: 'Bruch 2 unterhalb Dölzschen', lat: 51.023031, lng: 13.688965, aktiv: true, lage: 'Unterhalb der Begerburg (Kanapee); Besitzer Otto Beger. (1934 seit längerer Zeit außer Betrieb.)', kluft: ['laumontit', 'natrolith', 'kalkspat', 'phillipsit', 'analcim', 'quarz'], peg: ['scheelit', 'molybdaenglanz', 'orthit', 'malakon'], erz: ['magnetit', 'kupferglanz'], syenit: ['titanit', 'magnetit'] },
  { id: 'D3', name: 'Bruch 3 unterhalb Dölzschen', lat: 51.023349, lng: 13.687699, aktiv: true, lage: 'Laumontit auf Calcit, der Laumontitgang an der Grenze zu D4.', kluft: ['laumontit', 'kalkspat'], peg: [], erz: ['kupferglanz'], syenit: ['titanit'] },
  { id: 'D4', name: 'Bruch 4 unterhalb Dölzschen', lat: 51.023143, lng: 13.686674, aktiv: true, lage: 'Grenze zum großen Laumontit-Gang.', kluft: ['laumontit', 'kalkspat', 'schwerspat', 'dolomit', 'phillipsit'], peg: ['molybdaenglanz'], erz: [], syenit: ['titanit'] },
  { id: 'D5', name: 'Bruch 5 unterhalb Dölzschen', lat: 51.022785, lng: 13.686079, aktiv: true, lage: 'Unterer Bruch an der Bergstraße; Besitzer Otto Beger.', kluft: ['roteisen', 'kalkspat', 'schwerspat'], peg: [], erz: [], syenit: [] },
  { id: 'D6', name: 'Bruch 6 unterhalb Dölzschen', lat: 51.022519, lng: 13.685054, aktiv: true, lage: 'Oberer Bruch an der Bergstraße; Besitzer Otto Beger. (1934 stillgelegt.)', kluft: ['kalkspat', 'analcim'], peg: [], erz: [], syenit: [] },
  { id: 'F', name: 'Oberer Forsthausbruch', lat: 51.023912, lng: 13.699908, aktiv: true, lage: 'Andrichs Bruch, 1892 vom Rat zu Dresden angekauft, betrieben von Max Mros; der mineralreichste Bruch des Grundes. Nach Zschau (1892) häufig kleine, ganz farblose Quarze auf Dolomit, sehr selten Chalzedon auf Kalkspat.', kluft: ['laumontit', 'natrolith', 'kalkspat', 'adular', 'epidot', 'quarz', 'quarz', 'dolomit', 'chlorit', 'kupferkies', 'schwefelkies', 'aragonit', 'chalcedon'], peg: ['orthoklas', 'oligoklas', 'quarz', 'biotit', 'hornblende', 'apatit', 'titanit', 'orthit', 'malakon', 'beryll', 'schoerl', 'scheelit', 'molybdaenglanz', 'chlorit', 'epidot', 'eisenglanz'], erz: ['kupferglanz', 'rotkupfererz', 'kupfer', 'malachit', 'kupferlasur', 'schwefelkies'], syenit: ['titanit', 'oligoklas', 'apatit', 'magnetit'], fossil: ['sellithyris', 'negoporites', 'cyclothyris', 'plenus', 'salenia'] },
  { id: 'G', name: 'Günthers Bruch', lat: 51.018412, lng: 13.678343, aktiv: true, lage: 'Letzter Bruch vor Potschappel, rechtes Ufer, am Fuß des Collmberges. (1934 nicht mehr vorhanden.)', kluft: ['schoerl', 'epidot', 'kalkspat', 'quarz'], peg: ['orthoklas', 'oligoklas', 'quarz', 'biotit', 'apatit', 'titanit', 'orthit', 'malakon', 'scheelit', 'schoerl', 'molybdaenglanz', 'chlorit', 'epidot', 'eisenglanz'], erz: ['kupferglanz', 'schwefelkies', 'kupferkies'], syenit: ['titanit', 'apatit'] },
  { id: 'H', name: 'Hurbans Bruch', lat: 51.02045, lng: 13.685998, aktiv: true, lage: 'Unterer Bruch hinter der Garnisonmühle; Besitzer Hermann Israel, Pächter Max Hurban. Einziger Fundpunkt echter Anatas-Kristalle. Nach Zschau (1892) dunkelbraune, schwarz erscheinende Quarzkristalle mit Goethit, seltener amethystartig violett.', kluft: ['analcim', 'natrolith', 'heulandit', 'desmin', 'kalkspat', 'rauchquarz', 'rauchquarz', 'rauchquarz', 'rauchquarz', 'amethyst'], peg: [], erz: ['magnetit'], syenit: ['oligoklas', 'anatas'] },
  { id: 'R', name: 'Ratssteinbruch', lat: 51.026146, lng: 13.699168, aktiv: true, lage: 'Hauptbruch des Stadtrates Dresden, der größte Bruch im Grund; seit 1906 verpachtet, u. a. an Steinsetzermeister Max Mros. Im Süden die Kristallkeller und ein gewundener Amethystgang, oben in der Wand Kreide- und Plänerablagerungen mit Fossilien.', kluft: ['schwerspat', 'kalkspat', 'quarz', 'dolomit', 'laumontit', 'amethyst', 'aragonit', 'malachit', 'chalcedon', 'siderit', 'epidot'], peg: ['orthoklas', 'titanit'], erz: ['kupferglanz', 'rotkupfererz', 'schwefelkies'], syenit: ['titanit'], hoehle: ['schwarzamethyst', 'rauchquarz', 'schwerspat', 'siderit', 'quarz'], fossil: FOSSILIEN_R },
  { id: 'B', name: 'Bruch nach der Bienertmühle', lat: 51.027489, lng: 13.699372, aktiv: false, lage: 'Kleiner Bruch nördlich neben dem Ratssteinbruch, links der Weißeritz.', kluft: ['epidot', 'kalkspat'], peg: [], erz: [], syenit: [] },
  { id: 'J1', name: '1. Bruch westl. Jungfernsprung', lat: 51.0223, lng: 13.6812, aktiv: true, lage: 'Oberhalb der Garnisonmühle; Besitzer Hermann Israel. Strahliger Aragonit und Rauchquarz. Nach Zschau (1892) Quarzkristalle mit ausgebildeter Säule, bedeckt mit gelbem Dolomit, auf dolomitisiertem Kalkspat mit dünner Roteisenlage; dazu kleine farblose Quarze auf Dolomit. (1934 stillgelegt.)', kluft: ['laumontit', 'natrolith', 'kalkspat', 'aragonit', 'rauchquarz', 'quarz', 'quarz', 'dolomit'], peg: ['orthoklas', 'quarz', 'biotit', 'orthit'], erz: ['malachit'], syenit: ['titanit'] },
  { id: 'J2', name: 'Letzter Bruch vor Potschappel', lat: 51.019033, lng: 13.676766, aktiv: true, lage: 'Linkes Ufer, gegenüber Günthers Bruch; Besitzer Otto Beger. Molybdänglanz-Hauptvorkommen, Laumontit ziegelrot. (1934 stillgelegt.)', kluft: ['laumontit', 'epidot', 'quarz', 'kalkspat', 'schwerspat', 'natrolith'], peg: ['orthit', 'malakon', 'molybdaenglanz', 'schoerl', 'orthoklas', 'quarz'], erz: ['molybdaenglanz', 'kupferkies', 'schwefelkies'], syenit: ['titanit'] },
  { id: 'K', name: 'Bruch an der Königsmühle', lat: 51.023365, lng: 13.699651, aktiv: false, lage: 'Linkes Ufer bei der Königsmühle, gegenüber dem Felsenkeller; längst eingegangen.', kluft: ['kalkspat', 'roteisen'], peg: [], erz: [], syenit: [] },
  { id: 'N', name: 'Bruch an der Neumühle', lat: 51.02294, lng: 13.694576, aktiv: true, lage: 'Linkes Ufer bei der Neumühle. (1934 aufgelassen.)', kluft: ['kalkspat'], peg: [], erz: [], syenit: [] },
  { id: 'X', name: 'Pläner-Bruch', lat: 51.028251, lng: 13.699136, aktiv: false, gestein: 'plaener', lage: 'Hinter der Gasanstalt Plauen; einziger Nicht-Syenit-Bruch: Pläner, Kreidekalk.', kluft: ['aragonit', 'kalkspat', 'dolomit'], peg: [], erz: [], syenit: [] },
  { id: 'C', name: 'Körners Bruch', lat: 51.021081, lng: 13.68816, aktiv: true, lage: 'Bruch auf der Heidenschanze; Besitzer Paul Körner, Dresden-Coschütz, verpachtet an Wünschmann, Maul u. Esche. (1934 stillgelegt.)', kluft: ['kalkspat', 'natrolith'], peg: ['schoerl'], erz: [], syenit: [] },
  { id: 'L', name: 'Lorenzsche Bruch', lat: 51.019674, lng: 13.686057, aktiv: true, lage: 'Oberer Bruch hinter der Garnisonmühle; Besitzer Fa. A. Lorenz. Aragonitklüfte.', kluft: ['aragonit', 'laumontit', 'kalkspat', 'quarz'], peg: [], erz: [], syenit: ['titanit'] }
];


/// Brueche heute: frei zugaenglich, nur einsehbar (Privatgrund, Erlaubnis noetig) oder verschwunden
const HEUTE_BRUECHE = {
  D1: ['sicht', 'Unterhalb der Begerburg; heute eine Schreinerei. Der Besitzer ist oft da – mit seinem Hund.'],
  D2: ['frei', 'Unterhalb der Begerburg (Kanapee); gehört heute zum Klettergarten von Thomas Löwinger.'],
  D3: ['frei', 'Heute Klettergarten von Thomas Löwinger. Am Fuß des Klettersteigs C „Elena“ steckt eine Kluft mit Laumontit auf Calcit.'],
  D4: ['weg', 'Weder einsehbar noch zugänglich.'],
  D5: ['weg', 'Weder einsehbar noch zugänglich.'],
  D6: ['sicht', 'Einsehbar, aber Privatgrundstück.'],
  F: ['frei', 'Der ehemalige Forsthausbruch ist zugänglich.'],
  G: ['weg', 'Nicht mehr vorhanden.'],
  H: ['sicht', 'Hinter der Weizenmühle; heute Betriebsgelände mit Sandgrube – abgebaut wird nicht mehr, hier wird gelagert, deponiert und aufbereitet. Privatgelände.'],
  R: ['frei', 'Der Ratssteinbruch ist als einziger noch gut einsehbar und zugänglich.'],
  B: ['frei', 'Kleiner Bruch neben dem Ratssteinbruch, zugänglich.'],
  J1: ['sicht', 'Oberhalb der Weizenmühle; einsehbar, aber Privatgrund.'],
  J2: ['sicht', 'Gegenüber dem ehemaligen Günthers Bruch; Betriebsgelände eines Försters mit Forstbetrieb und Straßenbaufirma. Er ist oft selbst da – und auf Sammler nicht gut zu sprechen.'],
  K: ['frei', 'Über dem Tunnel-Westausgang; längst eingegangen und zugewachsen, aber begehbar.'],
  N: ['weg', 'Nicht mehr einsehbar.'],
  X: ['weg', 'Aufgelassen und verfüllt, im Bereich des Bienertparks.'],
  C: ['frei', 'Auf der Heidenschanze, zugänglich.'],
  L: ['sicht', 'Hinter der Weizenmühle; heute Gelände der Sprengschule – Privatgelände. Hinten am Steinbruch kommt man heimlich hin.']
};

/// Orte auf der Karte, die keine Brueche sind
const ORTE = [
  { id: 'jungfernsprung', name: 'Jungfernsprung', lat: 51.02215, lng: 13.682806, text: 'Markanter Syenitfelsen am linken Ufer – namensgebend für die Brüche J1 und J2. Kein Steinbruch.' },
  { id: 'hoherstein', name: 'Hoher Stein', lat: 51.023683, lng: 13.703502, text: 'Syenitfels am Talrand mit Pläner-Einlagerung – laut Geinitz (1871) einer der reichsten Fossilfundorte im Grund. Kein Steinbruch. Dieselben Fossilien findest du in den Kreide- und Plänerablagerungen oben im Ratssteinbruch.' },
  { id: 'felsenkeller', name: 'Felsenkeller', lat: 51.0229, lng: 13.7012, text: 'Brauerei im Grund. Abends ab 18 Uhr treffen sich hier Mitglieder der Isis (Sektion für Mineralogie und Geologie) – es wird getauscht und gefachsimpelt.' },
  { id: 'dresden', name: 'Carl Droop', lat: 51.0270, lng: 13.7036, text: 'Mineralienhandlung Carl Droop in Dresden-Plauen: Ankauf und Verkauf, werktags von 8 bis 18 Uhr.' },
  { id: 'zwinger', name: 'Museum im Zwinger', nameHeute: 'Senckenbergmuseum', lat: 51.0294, lng: 13.7058, text: 'Das Mineralogische Museum im Zwinger sucht Stücke aus dem Plauenschen Grund – mit Frist.' },
  { id: 'zuhause', name: 'Zuhause', lat: 51.0265, lng: 13.7026, latHeute: 51.0255, lngHeute: 13.6916, text: 'Zschaus und Bindrichs Wohnung in Dresden-Plauen; heute wohnt Juliane nahe Dölzschen.' }
];

/// Lauf der Weissenitz (vereinfacht, zwischen linkem und rechtem Ufer der Brueche)
const WEISSERITZ = [[13.6715, 51.0176], [13.6745, 51.0182], [13.6776, 51.0187], [13.6812, 51.0218], [13.6855, 51.0216], [13.6900, 51.0220], [13.6946, 51.0223], [13.6985, 51.0228], [13.7010, 51.0236], [13.7012, 51.0256], [13.7012, 51.0275], [13.7025, 51.0300]];

const KARTE = { lngMin: 13.6715, lngMax: 13.7065, latMin: 51.0165, latMax: 51.0300 };
