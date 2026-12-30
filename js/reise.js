/* ================= REISE DURCH ALLE GEBIETE =================
   ?reise=1: die Gebiete hängen in fester Reihenfolge aneinander. Je Gebiet eine Kette von Zielpunkten (Lichtsäule);
   am letzten geht es durch die Wolken ins nächste Gebiet (die Seite lädt neu, damit der Grafikspeicher frei wird).
   ziele: [Name, x, z, Höhe über Grund für die Anzeige]; getroffen wird nur nach Abstand am Boden gemessen, die Flughöhe ist frei.
   start: [x, y, z, Blickrichtung in Grad (0 = Süden), Neigung]; fehlt er, gilt der erste Startplatz des Gebiets. */
const REISE_WEG=[
  {g:'nordmeer',ziele:[['Eisberge',2476,4300,60],['Fischerdorf',2750,3650,90],['Fjord',2560,2950,110],['Gletscher',2560,2050,220]],weiter:'Über den Gletscher ins Hochgebirge …'},
  {g:'hochgebirge',ziele:[['Bergsee',2560,4250,120],['Viadukt',2740,3606,110],['Alm',2250,3300,160],['Gletscher',2580,1850,260]],weiter:'Der Schnee bleibt zurück, vor dir liegt die Wüste …'},
  {g:'wueste',ziele:[['Brücke',2440,3900,150],['Felsbogen',1800,3150,160],['Seitenschlucht',2950,2800,200],['Oase',2960,1150,120]],weiter:'Hinter der Oase wird es grün: der Dschungel …'},
  {g:'tropenbucht',start:[2640,720,1750,0,-.12],ziele:[['Wasserfall',2640,2560,170],['Dschungel',2850,3050,150],['Strand',2250,3500,80],['Felsbögen',2440,4120,70],['Offenes Meer',2560,5000,120]],weiter:'Weit draußen raucht ein Vulkan …'},
  {g:'vulkan',ziele:[['Felstor',2560,4300,60],['Lavastrom',3500,3600,200],['Krater',2500,2300,330],['Station',2620,800,110]],weiter:''}];
const REISE_I=REISE_WEG.findIndex(r=>r.g===GAK);let REISE=new URLSearchParams(location.search).has('reise')&&REISE_I>=0;
if(REISE&&REISE_I>0)document.body.classList.add('wolke');
const RS={i:0,ziel:null,mesh:null,ring:null,ende:0,t:0};
const reiseUrl=g=>{const u=new URLSearchParams(location.search);u.set('gebiet',g);u.set('reise','1');for(const k of ['auto','ort','blick'])u.delete(k);return '?'+u;};
function reiseZiel(){const R_=REISE_WEG[REISE_I],z=R_.ziele[RS.i];if(!z){RS.ziel=null;RS.mesh.visible=false;return;}const b=Math.max(0,flugBoden(z[1],z[2]));RS.ziel={n:z[0],x:z[1],z:z[2],y:b+z[3],b};RS.mesh.visible=true;RS.mesh.position.set(z[1],b,z[2]);RS.ring.position.y=z[3];}
/* Lichtsäule mit Ring: warmes Licht, nach oben verblassend */
function reiseStart(){const R_=REISE_WEG[REISE_I];if(R_.start)ort(['Reise · '+GA.n,...R_.start]);
  const g=new T.Group(),u={uT:{value:0}},m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uT;varying vec2 vU;void main(){float a=pow(1.-vU.y,2.2)*(.6+.2*sin(vU.y*40.-uT*2.2))*smoothstep(0.,.02,vU.y);gl_FragColor=vec4(vec3(1.,.78,.36)*a*.42,1.);}'});
  const s=new T.Mesh(new T.CylinderGeometry(9,9,1400,20,1,true),m);s.position.y=700;s.renderOrder=50;g.add(s);
  const r=new T.Mesh(new T.TorusGeometry(70,2.2,8,48),new T.MeshBasicMaterial({color:new T.Color(1.6,1.15,.45),transparent:true,opacity:.85,depthWrite:false,fog:false}));r.renderOrder=51;g.add(r);
  RS.mesh=g;RS.ring=r;RS.u=u;g.frustumCulled=false;s.frustumCulled=false;SC.add(g);RS.i=0;reiseZiel();reiseText();}
function reiseText(){const e=$('#ziel');if(!e)return;if(!REISE){e.textContent='';return;}e.dataset.fest=`Reise ${REISE_I+1} von ${REISE_WEG.length} · ${GA.n}`;}
function reiseWeiter(){if(RS.ende)return;const n=REISE_WEG[REISE_I+1];RS.ende=1;RS.mesh.visible=false;RS.ziel=null;
  if(!n){msg('Reise geschafft! Du bist an der Forschungsstation.',6);REISE=false;$('#ziel').textContent='Reise geschafft · jetzt frei fliegen';return;}
  const b=$('#blende');b.querySelector('span').textContent=REISE_WEG[REISE_I].weiter;b.classList.add('an');setTimeout(()=>{location.search=reiseUrl(n.g);},1700);}
function reiseSchritt(dt){if(!RS.mesh)return;RS.u.uT.value+=dt;const z=RS.ziel,s=G.me;if(!z||RS.ende)return;const dx=z.x-s.x,dz=z.z-s.z,d=Math.hypot(dx,dz);
  /* Ring zeigt zum Flugzeug */RS.ring.rotation.y=Math.atan2(-dx,-dz);
  if(dt>0&&d<230){RS.i++;if(RS.i>=REISE_WEG[REISE_I].ziele.length){reiseWeiter();return;}msg(z.n+' erreicht',1.8);reiseZiel();return;}
  RS.t-=dt;if(RS.t<0){RS.t=.15;const f=fwd(s,tv(58)),w=wrapA(Math.atan2(dx,dz)-Math.atan2(f.x,f.z)),p=Math.abs(w)<.3?'▲':w>0?'◀':'▶',km=d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d/10)*10+' m';
    $('#ziel').innerHTML=`<small>${$('#ziel').dataset.fest}</small><br>${p} Ziel ${RS.i+1} von ${REISE_WEG[REISE_I].ziele.length}: <b>${z.n}</b> · ${km}`;}}
/* Auswahl im Start- und Pausenbild */
function reiseWahl(){for(const e of document.querySelectorAll('.gebiete')){const b=document.createElement('button');b.className='gebiet';b.textContent=REISE?'Reise: '+(REISE_I+1)+' von '+REISE_WEG.length:'Reise durch alle Gebiete';b.setAttribute('aria-current',REISE?'true':'false');b.onclick=v=>{v.stopPropagation();if(REISE){if(!$('#pause').classList.contains('weg'))starte();return;}location.search=reiseUrl(REISE_WEG[0].g);};e.append(b);if(REISE)for(const x of e.querySelectorAll('[data-g]'))x.setAttribute('aria-current','false');}
  if(REISE){$('.gname').textContent=GA.n;$('#gtext').textContent=`Reise durch alle Gebiete, Abschnitt ${REISE_I+1} von ${REISE_WEG.length}. Flieg von Lichtsäule zu Lichtsäule: ${REISE_WEG[REISE_I].ziele.map(z=>z[0]).join(', ')}. Taste N springt ins nächste Gebiet.`;if(REISE_I>0)for(const b of document.querySelectorAll('#start .los'))b.textContent='Weiterfliegen';}}
