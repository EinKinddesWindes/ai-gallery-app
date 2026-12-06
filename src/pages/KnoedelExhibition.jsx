import { useEffect, useMemo, useRef, useState } from "react";

// 23 Originalillustrationen: Titelbild + knudel1 bis knudel22.
// Die Namen bleiben unverändert unter public/gallery/knoedel/.
const BASE = import.meta.env.BASE_URL;
const filenames = ["cover.webp", ...Array.from({ length: 22 }, (_, i) => `knudel${i + 1}.${[6, 10].includes(i + 1) ? "png" : "webp"}`)];
const artworks = filenames.map((name, i) => ({
  src: `${BASE}gallery/knoedel/${name}`,
  title: i === 0 ? "Titelillustration" : `Illustration ${String(i).padStart(2, "0")}`,
}));

export default function KnoedelExhibition({ onBack }) {
  const [active, setActive] = useState(null);
  const [zoom, setZoom] = useState(1);
  const frame = useRef(null);
  const museum = useMemo(() => makeMuseumHTML(artworks), []);

  useEffect(() => {
    function onMessage(event) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type !== "knoedel-open-art") return;
      const i = Number(event.data.index);
      if (Number.isInteger(i) && i >= 0 && i < artworks.length) { setActive(i); setZoom(1); }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (active == null) return;
    function onKey(e) {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        setActive(i => (i + (e.key === "ArrowRight" ? 1 : -1) + artworks.length) % artworks.length);
        setZoom(1);
      }
    }
    window.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = old; };
  }, [active]);

  const change = delta => { setActive(i => (i + delta + artworks.length) % artworks.length); setZoom(1); };
  return (
    <main className="kp-exhibition">
      <style>{styles}</style>
      <section className="kp-stage" aria-label="Knödelprinzessin – interaktive 3D-Ausstellung">
        <iframe ref={frame} title="Knödelprinzessin – Rundgalerie in 3D" srcDoc={museum} className="kp-world" sandbox="allow-scripts allow-same-origin" />
        <button type="button" className="kp-back" onClick={onBack}>← Zurück zur Galerie-Lobby</button>
      </section>
      {active != null && (
        <div className="kp-lightbox" role="dialog" aria-modal="true" aria-label={`${artworks[active].title} vergrößert`} onClick={() => setActive(null)}>
          <header onClick={e => e.stopPropagation()}>
            <span>KNÖDELPRINZESSIN · {active + 1} / {artworks.length}</span>
            <button type="button" onClick={() => setActive(null)}>Schließen ✕</button>
          </header>
          <div className="kp-picture" onClick={e => e.stopPropagation()}>
            <button type="button" className="kp-arrow" onClick={() => change(-1)} aria-label="Vorheriges Bild">‹</button>
            <img src={artworks[active].src} alt={artworks[active].title} style={{ transform: `scale(${zoom})` }} />
            <button type="button" className="kp-arrow" onClick={() => change(1)} aria-label="Nächstes Bild">›</button>
          </div>
          <footer onClick={e => e.stopPropagation()}>
            <span>{artworks[active].title}</span>
            <div className="kp-zoom">
              <button type="button" onClick={() => setZoom(v => Math.max(1, v - .5))} disabled={zoom === 1}>−</button>
              <span>{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom(v => Math.min(3, v + .5))} disabled={zoom === 3}>+</button>
            </div>
          </footer>
        </div>
      )}
    </main>
  );
}
function makeMuseumHTML(works) {
  const pictures = JSON.stringify(works).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="de"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
html,body{height:100%;margin:0;overflow:hidden;background:#e8e1c8;font:13px Arial,sans-serif}
canvas{display:block;width:100%;height:100%;touch-action:none}
#help{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);white-space:nowrap;max-width:90%;font:12px Arial,sans-serif;color:#32513d;background:#fff9e9ee;padding:10px 15px;border-radius:20px;box-shadow:0 3px 14px #0002;pointer-events:none}
#move{position:fixed;bottom:15px;right:14px;display:grid;grid-template-columns:repeat(3,36px);gap:4px}#move button{background:#fffaf0ea;color:#42603e;border:1px solid #c5a963;border-radius:8px;cursor:pointer;font-size:20px;padding:7px 0}#move .f{grid-column:2}#move .l{grid-column:1;grid-row:2}#move .b{grid-column:2;grid-row:2}#move .r{grid-column:3;grid-row:2}
#status{position:fixed;left:15px;bottom:15px;background:#fff9e9e9;color:#486039;padding:9px 13px;border-radius:18px;font:12px Arial,sans-serif;pointer-events:none}
@media(max-width:820px){#help{bottom:94px;font-size:10px;max-width:80%;white-space:normal;text-align:center}#status{font-size:10px;bottom:10px}}
</style></head><body>
<div id="status">KNÖDELPRINZESSIN · 23 BILDER</div><div id="help">Maus ziehen: umsehen · W/A/S/D: bewegen · Bild anklicken: vergrößern</div>
<div id="move"><button class="f" data-key="w" aria-label="Vorwärts">↑</button><button class="l" data-key="a" aria-label="Links">←</button><button class="b" data-key="s" aria-label="Zurück">↓</button><button class="r" data-key="d" aria-label="Rechts">→</button></div>
<script type="module">
const artworks = ${pictures};
try {
 const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
 const renderer = new THREE.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.setSize(innerWidth,innerHeight);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.65;
 document.body.prepend(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xf2e9d8);
 const camera=new THREE.PerspectiveCamera(73,innerWidth/innerHeight,.1,95);
 camera.position.set(0,1.68,9.3);
 let yaw=0,pitch=0;
 function orient(){camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;}
 orient();
 scene.add(new THREE.HemisphereLight(0xfff9eb,0xbcae88,2.4));
 const ambient=new THREE.AmbientLight(0xffffff,.5);scene.add(ambient);
 const material=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness,side:THREE.DoubleSide});
 const cream=material(0xf7f0dd),jade=material(0x58765a),gold=material(0xb99655,.31),floorM=material(0xe4d2ad),accent=material(0x779a78),centerM=material(0xd4b36b,.3);
 const R=14.2, N=48, h=5.25;
 function mesh(g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;}
 // Round, walkable palace room: real 3D floor, 48 curved wall segments and cornice.
 const floor=mesh(new THREE.CylinderGeometry(14.55,14.55,.18,96),floorM,0,-.12,0);
 const ceiling=mesh(new THREE.CylinderGeometry(14.55,14.55,.14,96),cream,0,5.25,0);
 for(let k=0;k<N;k++){
   const a=(k+.5)*Math.PI*2/N, len=2*R*Math.tan(Math.PI/N)+.035;
   const panel=mesh(new THREE.BoxGeometry(len,h,.24),k%12<6?cream:material(0xf1eddd),R*Math.sin(a),h/2,R*Math.cos(a));
   panel.rotation.y=a;
   const line=mesh(new THREE.BoxGeometry(len,.12,.33),gold,R*Math.sin(a),.12,R*Math.cos(a));line.rotation.y=a;
   const cornice=mesh(new THREE.BoxGeometry(len,.18,.42),gold,R*Math.sin(a),4.78,R*Math.cos(a));cornice.rotation.y=a;
 }
  // Elegant slim pillars placed BETWEEN the paintings, leaving the title wall clear.
 const pillarAngles = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]
   .map(d => d * Math.PI / 180);
 pillarAngles.forEach((a) => {
   const px = 13.48 * Math.sin(a);
   const pz = 13.48 * Math.cos(a);
   mesh(new THREE.CylinderGeometry(.14, .18, 4.6, 18), cream, px, 2.36, pz);
   mesh(new THREE.CylinderGeometry(.28, .28, .12, 20), gold, px, .10, pz);
   mesh(new THREE.CylinderGeometry(.24, .24, .12, 20), gold, px, 4.63, pz);
 });
 // Circular floor ornament: keep the original gallery/pedestal unchanged.
 const ring=mesh(new THREE.TorusGeometry(8.7,.045,10,112),gold,0,.03,0);ring.rotation.x=Math.PI/2;
 const ring2=mesh(new THREE.TorusGeometry(3,.065,10,96),jade,0,.05,0);ring2.rotation.x=Math.PI/2;
 const podium=mesh(new THREE.CylinderGeometry(1.7,1.85,.54,48),cream,0,.27,0);
 mesh(new THREE.CylinderGeometry(1.65,1.7,.085,48),gold,0,.59,0);

 // One solid, continuous crown instead of separate cones. Bright yellow gold.
 // A sculpted circular band rises into five joined points with rounded gold tips.
 const crownYellow = new THREE.MeshStandardMaterial({
   color: 0xffd600, metalness: .36, roughness: .31,
   emissive: 0xffb900, emissiveIntensity: .10, side: THREE.DoubleSide
 });
 const crownHighlight = new THREE.MeshStandardMaterial({
   color: 0xffe54a, metalness: .28, roughness: .27,
   emissive: 0xffd000, emissiveIntensity: .09
 });
 const crownRadius = .96, crownInnerRadius = .82;
 const crownBaseY = .70, crownLowEdgeY = 1.36;
 const crownTeeth = 5, crownSegments = 240;
 const vertices = [], indices = [];
 const TAU = Math.PI * 2;
 // Put all FIVE points across the FRONT half of the same continuous crown.
 // Previously the five points were distributed all around the circle,
 // which made only two or three visible from the entrance viewpoint.
 function upperEdge(angle) {
   const frontAngle = Math.atan2(Math.sin(angle), Math.cos(angle));
   if (Math.abs(frontAngle) > Math.PI / 2) return crownLowEdgeY;
   const segment = (frontAngle + Math.PI / 2) / (Math.PI / crownTeeth);
   const triangularRise = 1 - 2 * Math.abs((segment % 1) - .5);
   return crownLowEdgeY + .69 * Math.pow(Math.max(0, triangularRise), 1.12);
 }
 for (let i=0; i<=crownSegments; i++) {
   const angle = TAU * i / crownSegments;
   const sn=Math.sin(angle), cs=Math.cos(angle), tip=upperEdge(angle);
   // Outer lower edge, outer pointed edge, inner pointed edge, inner lower edge.
   vertices.push(crownRadius*sn,crownBaseY,crownRadius*cs);
   vertices.push(crownRadius*sn,tip,crownRadius*cs);
   vertices.push(crownInnerRadius*sn,tip,crownInnerRadius*cs);
   vertices.push(crownInnerRadius*sn,crownBaseY,crownInnerRadius*cs);
 }
 for (let i=0; i<crownSegments; i++) {
   const k=i*4, next=k+4;
   for (const [a,b,c,d] of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]) {
     indices.push(k+a,k+b,k+c, k+a,k+c,k+d);
   }
 }
 const crownGeometry = new THREE.BufferGeometry();
 crownGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 crownGeometry.setIndex(indices);crownGeometry.computeVertexNormals();
 mesh(crownGeometry,crownYellow);
 // The two golden rings are physically joined to the curved crown band.
 const lowerTrim=mesh(new THREE.TorusGeometry(crownRadius,.055,12,100),crownHighlight,0,.80,0);
 lowerTrim.rotation.x=Math.PI/2;
 const upperBandTrim=mesh(new THREE.TorusGeometry(crownRadius,.038,12,100),crownHighlight,0,1.12,0);
 upperBandTrim.rotation.x=Math.PI/2;
 for(let j=0;j<crownTeeth;j++){
   const peakAngle=-Math.PI/2+(j+.5)*Math.PI/crownTeeth;
   mesh(new THREE.SphereGeometry(.075,16,12),crownHighlight,
     crownRadius*Math.sin(peakAngle),crownLowEdgeY+.69,crownRadius*Math.cos(peakAngle));
 }
 // Diffuse decorative lights and an illuminated circular ceiling ornament.
 const ceilRing=mesh(new THREE.TorusGeometry(5.1,.07,12,100),gold,0,5.08,0);ceilRing.rotation.x=Math.PI/2;
 const ceilRing2=mesh(new THREE.TorusGeometry(4.5,.034,12,100),accent,0,5.07,0);ceilRing2.rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){
  const a=i*2*Math.PI/12;
  const lamp=mesh(new THREE.SphereGeometry(.13,12,12),material(0xffe6aa,.1),10.6*Math.sin(a),4.83,10.6*Math.cos(a));
  const light=new THREE.PointLight(0xffe6b5,8,7);light.position.copy(lamp.position);scene.add(light);
 }
 // 23 original pictures around the inner wall. The missing 24th slot serves as the entrance.
 const loader=new THREE.TextureLoader(),targets=[];
 const backing=material(0x6a5432,.5),white=material(0xfffcf4);
 const labelMaterial=(index)=>{
  const c=document.createElement('canvas');c.width=256;c.height=64;
  const ctx=c.getContext('2d');ctx.fillStyle='#f9f3e5';ctx.fillRect(0,0,256,64);
  ctx.fillStyle='#5e704e';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText('BILD '+String(index+1).padStart(2,'0'),128,42);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map:tx});
 };
 artworks.forEach((art,index)=>{
  const a=(index+1)*Math.PI*2/24;
  const g=new THREE.Group();g.position.set(13.92*Math.sin(a),2.35,13.92*Math.cos(a));g.rotation.y=a+Math.PI;scene.add(g);
  const border=new THREE.Mesh(new THREE.BoxGeometry(2.8,2.05,.11),gold);g.add(border);
  border.position.z=.06;
  const rim=new THREE.Mesh(new THREE.BoxGeometry(2.62,1.87,.12),backing);rim.position.z=.12;g.add(rim);
  const mount=new THREE.Mesh(new THREE.PlaneGeometry(2.47,1.7),white);mount.position.z=.185;g.add(mount);
  const picture=new THREE.Mesh(new THREE.PlaneGeometry(2.38,1.62),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));picture.position.z=.2;g.add(picture);picture.userData.index=index;targets.push(picture);
  loader.load(art.src,t=>{
   t.colorSpace=THREE.SRGBColorSpace;
   const iw=t.image.naturalWidth||t.image.width||1,ih=t.image.naturalHeight||t.image.height||1;
   const ratio=iw/ih;const w=Math.min(2.38,1.62*ratio),hh=w/ratio;
   picture.geometry.dispose();picture.geometry=new THREE.PlaneGeometry(w,hh);
   picture.material.dispose();picture.material=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide});
  },undefined,e=>console.warn('Bild fehlt:',art.src,e));
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(.76,.19),labelMaterial(index));plaque.position.set(0,-1.23,.25);g.add(plaque);
 });
  // Museum entrance panel toward the unoccupied angle.
 const signC=document.createElement('canvas');signC.width=1024;signC.height=256;
 const ctx=signC.getContext('2d');ctx.fillStyle='#f6efdb';ctx.fillRect(0,0,1024,256);
 ctx.fillStyle='#547257';ctx.textAlign='center';ctx.font='73px Georgia';ctx.fillText('KNÖDELPRINZESSIN',512,109);
 ctx.font='25px Arial';ctx.fillText('DIE BILDERWELT VON CLARA KANG',512,179);
 const signTx=new THREE.CanvasTexture(signC);signTx.colorSpace=THREE.SRGBColorSpace;
 const sign=mesh(new THREE.PlaneGeometry(5.2,1.25),new THREE.MeshBasicMaterial({map:signTx,side:THREE.DoubleSide}),0,3.55,13.78);
 sign.rotation.y=Math.PI;
 // Mouse-look and keyboard navigation. Hold direction buttons for touch.
 const keys=new Set();let held=null;let drag=false,changed=false,startX=0,startY=0,lastX=0,lastY=0;
 const ray=new THREE.Raycaster(),p=new THREE.Vector2();
 renderer.domElement.addEventListener('pointerdown',e=>{drag=true;changed=false;startX=lastX=e.clientX;startY=lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientX-startX)+Math.abs(e.clientY-startY)>8)changed=true;yaw-=(e.clientX-lastX)*.004;pitch=Math.max(-.55,Math.min(.55,pitch-(e.clientY-lastY)*.004));orient();lastX=e.clientX;lastY=e.clientY;});
 renderer.domElement.addEventListener('pointerup',e=>{drag=false;if(changed)return;const rect=renderer.domElement.getBoundingClientRect();p.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height*2-1));ray.setFromCamera(p,camera);const hit=ray.intersectObjects(targets)[0];if(hit)parent.postMessage({type:'knoedel-open-art',index:hit.object.userData.index},'*');});
 window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);}});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
 document.querySelectorAll('#move button').forEach(button=>{
  button.addEventListener('pointerdown',e=>{e.preventDefault();held=button.dataset.key;button.setPointerCapture(e.pointerId);});
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>button.addEventListener(n,()=>held=null));
 });
 let prev=0;
 function animate(ms){requestAnimationFrame(animate);const dt=Math.min((ms-prev)/16.67,2);prev=ms;
  const f=(keys.has('w')||keys.has('arrowup')||held==='w'?1:0)-(keys.has('s')||keys.has('arrowdown')||held==='s'?1:0);
  const strafe=(keys.has('d')||held==='d'?1:0)-(keys.has('a')||held==='a'?1:0);
  const nx=camera.position.x+(-Math.sin(yaw)*f+Math.cos(yaw)*strafe)*.115*dt;
  const nz=camera.position.z+(-Math.cos(yaw)*f-Math.sin(yaw)*strafe)*.115*dt;
  const d=Math.hypot(nx,nz);
  if(d<12.15 && d>2.42){camera.position.x=nx;camera.position.z=nz;}
  if(keys.has('arrowleft'))yaw+=.026*dt;
  if(keys.has('arrowright'))yaw-=.026*dt;
  orient();renderer.render(scene,camera);
 }
  requestAnimationFrame(animate);
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
} catch(err){document.getElementById('status').textContent='3D-Ausstellung konnte nicht geladen werden';document.getElementById('help').textContent='Bitte Internetverbindung prüfen und neu laden';console.error(err);}
</script></body></html>`;
}

const styles = `
.kp-exhibition{margin:0!important;padding:0!important;background:#f1ebdc;min-height:0;font-family:Arial,sans-serif}
.kp-exhibition *{box-sizing:border-box}
.kp-stage{position:relative;width:100%;height:calc(100dvh - 92px);min-height:440px;overflow:hidden;background:#f1ebdc}
.kp-world{width:100%;height:100%;display:block;border:0}
.kp-back{position:absolute;left:14px;top:14px;z-index:5;background:#fff9e9ee;border:1px solid #ceb886;color:#3e5d44;border-radius:24px;padding:11px 16px;font:12px Arial,sans-serif;cursor:pointer;box-shadow:0 4px 12px #0002}
.kp-back:hover{background:#fff;color:#254631}
.kp-lightbox{position:fixed;inset:0;z-index:9999;background:#152218f2;color:#fff4db;display:flex;flex-direction:column}
.kp-lightbox header,.kp-lightbox footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 24px;min-height:64px;font:13px Arial,sans-serif;letter-spacing:1px}
.kp-lightbox button{cursor:pointer;border:1px solid #dac38e;color:#fff8e9;background:#ffffff20;border-radius:7px;padding:8px 13px;font:13px Arial,sans-serif}
.kp-picture{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:8px;overflow:hidden}
.kp-picture img{max-width:calc(100% - 115px);max-height:100%;object-fit:contain;transition:transform .15s ease}
.kp-lightbox .kp-arrow{font:40px Georgia,serif;border:0;background:transparent;padding:10px}
.kp-zoom{display:flex;align-items:center;gap:12px}
.kp-zoom button:disabled{opacity:.35;cursor:not-allowed}
@media(max-width:700px){.kp-stage{height:calc(100dvh - 68px);min-height:360px}.kp-back{font-size:10px;padding:8px 10px;left:7px;top:7px}.kp-lightbox header,.kp-lightbox footer{padding:10px;min-height:52px;font-size:10px}.kp-picture img{max-width:calc(100% - 65px)}.kp-lightbox .kp-arrow{padding:3px;font-size:30px}}
`;
