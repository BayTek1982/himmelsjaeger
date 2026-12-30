/* Die Tropenbucht: Boden, Dschungel, Palmen, Felsbögen, Fluss und Wasserfall.
   Alle Daten kommen vorberechnet aus daten/ (werkzeug/gelaende.py). */
/* Nordmeer: vorläufiges Wetter, nur solange meer.js noch keines unter 'nord' führt */
if(GAK==='nordmeer'&&!WX.some(w=>w.k==='nord'))WX.push({...WX.find(w=>w.k==='bucht'),k:'nord',n:'Nordmeer',sun:[-.62,.36,.55],sc:['#ffd9ae',6.2],zen:['#2a5a9c',.62],mid:['#7fa6cf',.85],hor:['#d5dde8',.95],camb:['#8a9fc0',.8],fog:.00007,deep:['#02202e',1],scat:['#0b4650',.5],exp:1.05});
if(BG&&!WX.some(w=>w.k==='berg'))WX.push({...WX.find(w=>w.k==='nord'),k:'berg',n:'Hochgebirge',sun:[-.60,.50,.52]});
let WELT=null,TEX={},TER=null,LAUB=null,FALL=null;
const smp=(a,x,z)=>{x=clamp(x/WS*HN-.5,0,HN-1.01);z=clamp(z/WS*HN-.5,0,HN-1.01);const x0=x|0,z0=z|0,tx=x-x0,tz=z-z0,i=z0*HN+x0;return (a[i]*(1-tx)+a[i+1]*tx)*(1-tz)+(a[i+HN]*(1-tx)+a[i+HN+1]*tx)*tz;};
/* Boden fürs Anstoßen */let KOLH=null;const flugBoden=(x,z)=>KOLH&&x>=0&&z>=0&&x<=WS&&z<=WS?smp(KOLH,x,z):heightAt(x,z);
const heightAt=(x,z)=>x<0||z<0||x>WS||z>WS?(KALT?FERN.h(x,z):-42):smp(HM,x,z);
async function bild(u,o={}){const b=await (await hol(u)).blob(),im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:o.oben?'flipY':'none'});const t=new T.Texture(im);t.flipY=false;t.wrapS=t.wrapT=o.rand?T.ClampToEdgeWrapping:T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=o.an??8;t.generateMipmaps=true;t.needsUpdate=true;return t;}
async function ladeWelt(pr){
  /* Nordmeer: eigene Oberflächen */const NM=KALT;if(NM){await new Promise((a,b)=>{const e=document.createElement('script');e.src=GA.boden||'js/nordmeer-boden.js';e.onload=a;e.onerror=()=>b(Error('js/nordmeer-boden.js fehlt'));document.head.append(e);});await nordFerneLaden().catch(e=>console.error('Ferne:',e));}
  const [w,h,b,f]=await Promise.all([hol('daten/welt.json').then(r=>r.json()),...['hoehe','baeume','felsen'].map(n=>hol(`daten/${n}.bin`).then(r=>r.arrayBuffer()))]);WELT=w;WELT.b=new Float32Array(b);WELT.f=f;pr(.3);
  const u=new Uint16Array(h);HM=new Float32Array(u.length);for(let i=0;i<u.length;i++)HM[i]=u[i]/(WELT.hs||80)-42;
  const hf=new Uint16Array(u.length);for(let i=0;i<u.length;i++)hf[i]=T.DataUtils.toHalfFloat(HM[i]);HTX=BG?(R.extensions.get('OES_texture_float_linear'),new T.DataTexture(HM,HN,HN,T.RedFormat,T.FloatType)):new T.DataTexture(hf,HN,HN,T.RedFormat,T.HalfFloatType);HTX.magFilter=HTX.minFilter=T.LinearFilter;HTX.needsUpdate=true;
  const N=HN,L=N-1,e=WS/N,d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,nx=-(HM[y*N+Math.min(L,x+1)]-HM[y*N+Math.max(0,x-1)])/(2*e),nz=-(HM[Math.min(L,y+1)*N+x]-HM[Math.max(0,y-1)*N+x])/(2*e),k=1/Math.hypot(nx,1,nz),q=i*4;d[q]=(nx*k*.5+.5)*255;d[q+1]=(nz*k*.5+.5)*255;d[q+3]=255;}
  TEX.nor=new T.DataTexture(d,N,N);TEX.nor.magFilter=T.LinearFilter;TEX.nor.minFilter=T.LinearMipmapLinearFilter;TEX.nor.generateMipmaps=true;TEX.nor.anisotropy=8;TEX.nor.needsUpdate=true;pr(.6);
  if(NM){const n=['daten/licht.png','daten/masken.png',NORDT+'gneis-f.webp',NORDT+'gneis-n.webp','texturen/sand.jpg','texturen/kies.jpg',NORDT+'schnee-n.webp',NORDT+'eis-n.webp','daten/spalten.webp'],t=await Promise.all(n.map((u,i)=>bild(u,{rand:i<2||i===8})));['licht','mask','fels','felsN','sand','kies','schneeN','eisN','spalten'].forEach((k,i)=>TEX[k]=t[i]);/* pflanzen.js tauscht die beiden gleich aus; hier zeichnet sie niemand */TEX.blatt={dispose(){}};TEX.blattN={dispose(){}};pr(1);return;}
  const n=['daten/licht.png','daten/masken.png','texturen/fels-f.webp','texturen/fels-n.webp','texturen/sand.jpg','texturen/sand_n.jpg','texturen/gras.jpg','texturen/gras_n.jpg','texturen/kies.jpg'];
  const t=await Promise.all([...n.map((u,i)=>bild(u,{rand:i<2})),bild('texturen/blatt-f.png',{oben:1,an:4}),bild('texturen/blatt-n.jpg',{oben:1,an:4})]);['licht','mask','fels','felsN','sand','sandN','gras','grasN','kies','blatt','blattN'].forEach((k,i)=>TEX[k]=t[i]);pr(1);}
/* gemeinsame Lichtwerte aller Oberflächen */
let WU=null;const LICHTF=`uniform vec3 uSun,uSC,uAmb,uCam;uniform float uT;uniform sampler2D uF;${FOGF}${WOLKF}
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 himmel(vec3 N){return uAmb*(.80+.48*N.y)+${VUL?'vec3(.045,.036,.034)':WUE?'vec3(.075,.036,.016)':'vec3(.040,.055,.022)'}*uSC*.33*(.5-.5*N.y);}`;
function lichtU(){const U=WM.uniforms;return WU={uSun:U.uSun,uSC:U.uSC,uAmb:U.uAmb,uCam:U.uCam,uSky:U.uSky,uFogD:U.uFogD,uFl:U.uFl,uSh:U.uSh,uT:seaU.uT,uF:{value:texFoam}};}
/* ================= FELSBERÜHRUNG ================= */
const imFels=(x,y,z,r=0)=>{for(const b of WELT.boegen){if(y>b.h*1.15)continue;const dx=x-b.x,dz=z-b.z;if(dx*dx+dz*dz>(b.l+20)**2)continue;const c=Math.cos(b.dreh),s=Math.sin(b.dreh),X=dx*c-dz*s,Z=dx*s+dz*c,t=1-.34*clamp(y/b.h,0,1)**1.6;if((Math.abs(X)/(b.l*1.08*t+r))**2.6+(Math.abs(Z)/(b.b*1.08*t+r))**2.4<.92&&!(b.r&&Math.hypot(X,(y-b.y)/1.25)<b.r*1.06-r))return true;}return false;};
