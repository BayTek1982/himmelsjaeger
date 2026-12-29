/* Nordmeer: verteilt die Aufgaben auf die Bauteile. Jedes Bauteil meldet sich mit NORD.push({bauen,schritt(dt),beruehrung(s)}). */
const NORD=[];GA.bauen=async()=>{for(const u of ['js/nordmeer-eis.js','js/nordmeer-land.js','js/nordmeer-himmel.js','js/nordmeer-flugzeug.js']){await new Promise(a=>{const e=document.createElement('script');e.src=u;e.onload=a;e.onerror=()=>{console.warn(u+' fehlt noch');a();};document.head.append(e);});}for(const t of NORD)if(t.bauen)await t.bauen();};
/* Gletscherfront: dort heißt es „Eis berührt!“ */GA.eis=s=>s.z<1700&&Math.abs(s.x-2560)<380&&s.y<90;
GA.schritt=dt=>{for(const t of NORD)if(t.schritt)t.schritt(dt);};GA.beruehrung=s=>NORD.some(t=>t.beruehrung&&t.beruehrung(s));
