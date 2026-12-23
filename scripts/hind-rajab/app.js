// Quelle für public/hind-rajab/app.js. Bauen: npx esbuild scripts/hind-rajab/app.js --bundle --minify --format=iife --target=es2021 --outfile=public/hind-rajab/app.js
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const $=s=>document.querySelector(s),box=$('#buehne'),msg=$('#lade');
// Blender (x Ost, y Nord, z oben) -> three (x, y oben, z Süd)
const V=(x,y,z)=>new THREE.Vector3(x,z,-y);
const LAT=31.51371*Math.PI/180,LON=34.4369;
function sonne(min){const r=Math.PI/180,h=min/60-2,N=29,B=360/365*(N-81)*r,dec=-23.44*Math.cos(360/365*(N+10)*r)*r;
  const eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),ha=15*(h+LON/15+eot/60-12)*r;
  const el=Math.asin(Math.sin(LAT)*Math.sin(dec)+Math.cos(LAT)*Math.cos(dec)*Math.cos(ha));
  return [el,Math.atan2(-Math.sin(ha),Math.tan(dec)*Math.cos(LAT)-Math.sin(LAT)*Math.cos(ha))]}
let ren;
try{ren=new THREE.WebGLRenderer({antialias:true})}catch(e){msg.textContent='Dieser Browser kann das 3D-Modell nicht anzeigen. Die Draufsicht weiter unten zeigt denselben Stand.'}
if(ren){
  ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);ren.domElement.setAttribute('aria-label','Drehbares 3D-Modell der Umgebung');ren.domElement.setAttribute('role','img');
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.2,900),ctl=new OrbitControls(cam,ren.domElement);
  ctl.maxPolarAngle=1.5;ctl.minDistance=2;ctl.maxDistance=330;
  const hemi=new THREE.HemisphereLight(0xdfe8f5,0x8a7a63,1.5),sun=new THREE.DirectionalLight(0xffffff,3);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.12;
  const k=sun.shadow.camera;k.left=k.bottom=-95;k.right=k.top=95;k.near=1;k.far=420;sc.add(hemi,sun,sun.target);sun.target.position.copy(V(-6,-12,0));
  const G={},aus=new Set(),marken=[];let sicht=null,offen=false;
  const LBL=[['auto','Auto 29.1.',4.3,-4.3,2.4],['krankenwagen','Krankenwagen',-27,-51,3.6],['panzera','A',15.9,9.5,4],['panzerb','B',17.1,-11.1,4],['panzerc','C',11,-21,4],['umgebung','Tankstelle Fares',-9,9,7],['sektor','130° ±5°',8.6,-15.2,1],['autofeb','Auto 8.–10.2.',-1.1,-2.8,2.4]];
  for(const [g,t,x,y,z] of LBL){const e=document.createElement('span');e.className='marke m-'+g;e.textContent=t;box.append(e);marken.push([g,e,V(x,y,z)])}
  const zeichne=()=>{if(offen)return;offen=true;requestAnimationFrame(()=>{offen=false;ren.render(sc,cam);const w=box.clientWidth,h=box.clientHeight;
    const belegt=[];
    for(const [g,e,p] of marken){const q=p.clone().project(cam);let da=sichtbar(g)&&!(sicht&&g!=='auto')&&q.z<1&&Math.abs(q.x)<1&&Math.abs(q.y)<1;
      if(da){e.hidden=false;const b=e.offsetWidth,l=e.offsetHeight,x=(q.x+1)/2*w,y=(1-q.y)/2*h,r=[x-b/2,y-l,x+b/2,y];da=r[0]>2&&r[2]<w-2&&r[1]>2&&r[3]<h-2&&!belegt.some(o=>r[0]<o[2]+2&&r[2]>o[0]-2&&r[1]<o[3]+2&&r[3]>o[1]-2);if(da){belegt.push(r);e.style.transform=`translate(${r[0]}px,${r[1]}px)`}}
      e.hidden=!da}})};
  const sichtbar=g=>!aus.has(g);
  const zeige=()=>{for(const n in G){const g=n.split('__')[0];G[n].forEach(o=>o.visible=sichtbar(g)&&!(sicht&&(g.startsWith('panzer')||g==='sektor')))}zeichne()};
  const groesse=()=>{const w=box.clientWidth,h=box.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();zeichne()};
  new ResizeObserver(groesse).observe(box);ctl.addEventListener('change',zeichne);
  const S={ueber:[V(-42,-88,62),V(-2,-15,0),42],oben:[V(4,-8.01,112),V(4,-8,0),42],auto:[V(20,-22,8),V(4,-5,.8),42],a:[V(15.09,8.58,3.2),V(4.35,-5.16,1.05),30],b:[V(16.02,-10.6,3.2),V(4.35,-5.16,1.05),30],c:[V(10.54,-19.9,3.2),V(4.35,-5.16,1.05),30]};
  const knoepfe=[...document.querySelectorAll('[data-sicht]')];
  const gehe=n=>{const [p,z,f]=S[n];sicht='abc'.includes(n)?n:null;cam.fov=f;const hoch=box.clientWidth<box.clientHeight*1.1&&!sicht&&n!=='auto';cam.position.copy(z).add(p.clone().sub(z).multiplyScalar(hoch?1.35:1));ctl.target.copy(z);cam.updateProjectionMatrix();ctl.update();knoepfe.forEach(b=>b.setAttribute('aria-pressed',b.dataset.sicht===n));zeige()};
  knoepfe.forEach(b=>b.onclick=()=>gehe(b.dataset.sicht));
  ctl.addEventListener('start',()=>{knoepfe.forEach(b=>b.setAttribute('aria-pressed','false'));if(sicht){sicht=null;zeige()}});
  document.querySelectorAll('[data-ebene]').forEach(c=>c.onchange=()=>{for(const g of c.dataset.ebene.split(' '))c.checked?aus.delete(g):aus.add(g);zeige()});
  const uhr=$('#uhr'),uhrT=$('#uhrT');
  const zeit=()=>{const m=+uhr.value,[el,az]=sonne(m),e=el*180/Math.PI,s=Math.max(0,Math.min(1,(e+1)/12));sun.position.copy(sun.target.position).add(V(Math.cos(el)*Math.sin(az),Math.cos(el)*Math.cos(az),Math.sin(Math.max(el,.01))).multiplyScalar(210));
    sun.intensity=3.4*s;sun.color.setRGB(1,.8+.17*s,.6+.32*s);hemi.intensity=.45+1.15*Math.max(0,Math.min(1,(e+8)/22));sc.background=new THREE.Color(0xbfcbd8).multiplyScalar(.35+.65*Math.max(0,Math.min(1,(e+8)/18)));
    const t=`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} Uhr`;uhrT.textContent=t+(e>0?`, Sonne ${e.toLocaleString('de-AT',{maximumFractionDigits:0})}° hoch`:', nach Sonnenuntergang');uhr.setAttribute('aria-valuetext',t);zeichne()};
  uhr.oninput=zeit;document.querySelectorAll('[data-uhr]').forEach(b=>b.onclick=()=>{uhr.value=b.dataset.uhr;zeit()});
  new GLTFLoader().load('/hind-rajab/modell.glb',g=>{g.scene.traverse(o=>{if(!o.isMesh)return;let n=o;while(n&&!/--\d+/.test(n.name))n=n.parent;const key=(n?n.name:'umgebung').split('--')[0];(G[key]??=[]).push(o);
      const flach=/^(ring|sektor)|__linie/.test(key);o.castShadow=!flach;o.receiveShadow=!flach;o.material.side=THREE.DoubleSide;if(o.material.transparent)o.material.depthWrite=false});
    sc.add(g.scene);msg.remove();document.body.dataset.modell='bereit';groesse();gehe('ueber');zeit()},undefined,()=>{msg.textContent='Das 3D-Modell konnte nicht geladen werden. Bitte die Seite neu laden.'});
}
const zeilen=[...document.querySelectorAll('#beweise article')];
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));const f=b.dataset.filter;let n=0;zeilen.forEach(z=>{z.hidden=f!=='alle'&&z.dataset.art!==f;n+=!z.hidden});$('#anzahl').textContent=`${n} von ${zeilen.length} Einträgen`});
