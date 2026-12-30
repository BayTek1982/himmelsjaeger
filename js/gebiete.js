/* ================= GEBIETE =================
   Jedes Gebiet hat eigene Daten, Startplätze, Wetter und Texte. Gewählt über ?gebiet=...; ein Wechsel lädt die Seite neu, damit der Grafikspeicher frei wird.
   dir    Ordner mit eigenem daten/ und (falls in eigen genannt) texturen/
   eigen  Texturen, die das Gebiet selbst mitbringt; alles andere kommt aus dem gemeinsamen texturen/
   skript eigene Bauteile des Gebiets; darf GA.bauen(), GA.schritt(dt) und GA.beruehrung(s) setzen (beruehrung: true = schon behandelt) */
const GEBIETE={
  tropenbucht:{n:'Tropenbucht',text:'Flieg durch die Felsbögen im Meer und den Fluss hinauf zum Wasserfall.',laden:'Der Dschungel wächst …',dir:'',eigen:[],wetter:'bucht',zurueck:'Zurück zur Insel',mitte:[2560,2900,3300],wald:1,fluss:1,leben:1,
    /* Startplätze: [Name, x, y, z, Blickrichtung in Grad (0 = Süden, 180 = Norden), Neigung] */
    orte:[['Bucht',2560,150,4350,180,0],['Strand',2150,32,3420,150,0],['Felsbögen',2440,45,4080,190,0],['Dschungel',2850,150,3050,215,-.05],['Wasserfall',2640,85,2620,186,.02],['Berge',1500,560,2900,150,0]]},
  nordmeer:{n:'Nordmeer',text:'Flieg zwischen Eisbergen hindurch, den Fjord hinauf bis zur Gletscherwand.',laden:'Der Fjord friert zu …',dir:'gebiete/nordmeer/',eigen:[],wetter:'nord',zurueck:'Zurück zum Fjord',mitte:[2560,2900,3300],wald:0,fluss:0,leben:0,skript:'js/nordmeer.js',
    orte:[['Offenes Meer',2560,160,4900,180,0],['Eisberge',2476,20,4430,190,0],['Leuchtturm',2050,60,4500,130,0],['Fischerdorf',2750,70,3750,140,0],['Fjord',2560,90,3000,180,0],['Gletscher',2560,120,2250,180,0]]},
  hochgebirge:{n:'Hochgebirge',text:'Flieg über den Bergsee, durch die Klamm und zwischen den Zinnen hindurch bis zum Gletscher.',laden:'Die Berge wachsen …',dir:'gebiete/hochgebirge/',eigen:[],wetter:'berg',zurueck:'Zurück ins Tal',mitte:[2560,2700,3300],wald:0,fluss:0,leben:0,skript:'js/hochgebirge.js',boden:'js/hochgebirge-boden.js',
    orte:[['Bergsee',2560,130,4900,180,0],['Viadukt',2740,46,3606,108,0],['Klamm',3165,48,3478,97,.02],['Zinnen',3804,630,3020,180,0],['Alm',2250,380,3500,215,0],['Gletscher',2580,330,1950,180,.10]]},
  wueste:{n:'Wüstenschlucht',text:'Flieg den Fluss entlang durch die rote Schlucht, um die Hufeisen-Schleife und durch den Felsbogen bis zur Oase.',laden:'Die Schlucht wird ausgewaschen …',dir:'gebiete/wueste/',eigen:[],wetter:'wueste',zurueck:'Zurück zur Schlucht',mitte:[2560,2700,3300],wald:0,fluss:0,leben:0,skript:'js/wueste.js',boden:'js/wueste-boden.js',
    orte:[['Stausee',2560,90,4900,180,0],['Brücke',2440,150,4000,180,-.05],['Hufeisen',2700,700,3800,180,-.35],['Felsbogen',1800,365,3300,180,0],['Seitenschlucht',2950,60,2800,90,.03],['Oase',2960,60,1080,172,.06]]},
vulkan:{n:'Vulkaninsel',text:'Flieg um den rauchenden Vulkan, über den Lavasee, durch die Lavaröhre und das Felstor im Meer.',laden:'Die Lava kühlt ab …',dir:'gebiete/vulkan/',eigen:[],wetter:'vulkan',zurueck:'Zurück zur Insel',mitte:[2560,2700,3300],wald:0,fluss:0,leben:0,skript:'js/vulkan.js',boden:'js/vulkan-boden.js',
    orte:[['Anflug',2300,140,5000,180,0],['Krater',2020,1480,1660,37,-.25],['Lavastrom',3750,250,4050,217,.05],['Lavaröhre',1700,660,1900,0,0],['Felstor',2900,30,4300,270,0],['Station',2600,110,200,0,-.03]]},};
const GKEY=new URLSearchParams(location.search).get('gebiet'),GAK=GEBIETE[GKEY]?GKEY:'tropenbucht',GA=GEBIETE[GAK],/* KALT: Gebiete mit den neueren Oberflächen, BG: nur Hochgebirge */VUL=GAK==='vulkan',/* VUL: nur Vulkaninsel; WUE gilt für Wüstenschlucht UND Vulkaninsel (gleiche Technik) */WUE=GAK==='wueste'||VUL,/* BG: Hochgebirge und Wüstenschlucht (gleiche Technik), WUE: nur Wüstenschlucht */KALT=GAK==='nordmeer'||GAK==='hochgebirge'||WUE,BG=GAK==='hochgebirge'||WUE;
/* Pfad einer Datei im gewählten Gebiet; das Flugzeug ist überall gleich */
const gpfad=u=>GA.dir&&((u.startsWith('daten/')&&!u.startsWith('daten/flugzeug'))||GA.eigen.includes(u))?GA.dir+u:u,hol=u=>fetch(gpfad(u));
