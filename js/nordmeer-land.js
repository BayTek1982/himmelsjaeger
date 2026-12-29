/* ================= NORDMEER: Land =================
   Lädt Wald, Dorf und Leben und meldet sie als ein Bauteil. Jede Teildatei trägt sich in LAND ein: {bauen,schritt,beruehrung}. */
const LAND=[];
NORD.push({bauen:async()=>{for(const n of ['wald','teile','dorf','leben'])await new Promise(a=>{const e=document.createElement('script');e.src=`js/nordmeer-land-${n}.js`;e.onload=a;e.onerror=()=>{console.warn('nordmeer-land-'+n+' fehlt');a();};document.head.append(e);});
  for(const t of LAND)if(t.bauen)try{await t.bauen();}catch(e){console.error('Nordmeer Land:',e);}for(const t of LAND)if(t.fertig)try{t.fertig();}catch(e){console.error('Nordmeer Land:',e);}},
 schritt:dt=>{steineHeben();for(const t of LAND)if(t.schritt)t.schritt(dt);},beruehrung:s=>{let r=false;for(const t of LAND)if(t.beruehrung&&t.beruehrung(s))r=true;return r;}});
/* Uferblöcke, die fast ganz im Schnee steckten, sitzen jetzt auf; einmal, sobald die Daten da sind */
let STEINE=0;function steineHeben(){if(STEINE||!BRO||!BRO.L)return;STEINE=1;const a=BRO.a;for(let i=0;i<a.length;i+=8){const h=heightAt(a[i],a[i+2]);if(h<.5)continue;const g=a[i+3],z=h-g*lerp(.34,.10,ss(.6,1.8,h));if(a[i+1]<z)a[i+1]=z;}BRO.x=1e9;}
/* Dorf und Schäre: Lage aus welt.json, sonst nach Grundriss */
const NDORF=()=>WELT.dorf||{x:3170,z:3350},NSCHAERE=()=>WELT.schaere||{x:2150,z:4250,r:60};
/* Freiflächen, auf denen kein Baum steht: [x,z,Halbmesser]; füllt das Dorf, bevor der Wald verteilt wird */
const NFREI=[];
