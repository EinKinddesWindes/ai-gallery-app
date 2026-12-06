import { useEffect, useMemo, useRef, useState } from "react";

// 29 original illustrations — all paths are relative to the Vite BASE_URL.
const BASE = import.meta.env.BASE_URL;
const FILES = ["0-1CMYK.webp", "0–2(1).webp", ...Array.from({ length: 27 }, (_, i) => `wind${i + 1}.webp`)];
const WORKS = FILES.map((file, i) => ({
  src: `${BASE}gallery/wind/${encodeURIComponent(file)}`,
  title: i === 0 ? "Titelbild" : i === 1 ? "Der Junge und der Schmetterling" : `Illustration ${String(i - 1).padStart(2, "0")}`,
}));

export default function WindExhibition({ onBack }) {
  const frame = useRef(null);
  const [active, setActive] = useState(null);
  const [zoom, setZoom] = useState(1);
  const world = useMemo(() => makeWindWorld(WORKS), []);

  useEffect(() => {
    function onMessage(e) {
      if (e.source !== frame.current?.contentWindow || e.origin !== "null" && e.origin !== location.origin) return;
      if (e.data?.type !== "wind-open-art") return;
      const idx = Number(e.data.index);
      if (Number.isInteger(idx) && idx >= 0 && idx < WORKS.length) { setActive(idx); setZoom(1); }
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
        setActive(i => (i + (e.key === "ArrowRight" ? 1 : -1) + WORKS.length) % WORKS.length);
        setZoom(1);
      }
    }
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = old; window.removeEventListener("keydown", onKey); };
  }, [active]);

  const change = (by) => { setActive(i => (i + by + WORKS.length) % WORKS.length); setZoom(1); };

  return (
    <main className="wind-exhibition">
      <style>{styles}</style>
      <section className="wind-stage" aria-label="Das Kind des Windes – 3D-Waldgalerie">
        <iframe ref={frame} className="wind-world" title="Das Kind des Windes – Wald der Geschichten" srcDoc={world} sandbox="allow-scripts allow-same-origin" />
        <button className="wind-back" onClick={onBack} type="button">← Zurück zur Galerie-Lobby</button>
      </section>
      {active != null && <div className="wind-lightbox" role="dialog" aria-modal="true" aria-label="Illustration vergrößern" onClick={() => setActive(null)}>
        <header onClick={e => e.stopPropagation()}><span>DAS KIND DES WINDES · {active + 1} / {WORKS.length}</span><button onClick={() => setActive(null)}>Schließen ✕</button></header>
        <div className="wind-large-art" onClick={e => e.stopPropagation()}>
          <button className="wind-side" onClick={() => change(-1)} aria-label="Vorheriges Bild">‹</button>
          <img src={WORKS[active].src} alt={WORKS[active].title} style={{transform:`scale(${zoom})`}} />
          <button className="wind-side" onClick={() => change(1)} aria-label="Nächstes Bild">›</button>
        </div>
        <footer onClick={e => e.stopPropagation()}><span>{WORKS[active].title}</span><div><button onClick={() => setZoom(v => Math.max(1, v - .5))}>−</button><span> {Math.round(zoom * 100)}% </span><button onClick={() => setZoom(v => Math.min(3, v + .5))}>+</button></div></footer>
      </div>}
    </main>
  );
}

function makeWindWorld(works) {
  const data = JSON.stringify(works).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><style>
  html,body{height:100%;margin:0;overflow:hidden;background:#d6e0d6;font:12px Arial,sans-serif}
  canvas{display:block;width:100%;height:100%;touch-action:none}
  #hint{position:fixed;bottom:15px;left:50%;transform:translateX(-50%);background:#f9fff4d9;color:#305749;border:1px solid #e8eee1;border-radius:22px;padding:10px 18px;white-space:nowrap;pointer-events:none;max-width:90%;text-align:center;box-shadow:0 2px 12px #163a321f}
  #status{position:fixed;left:14px;bottom:15px;background:#f9fff4db;color:#345a50;border-radius:22px;padding:10px 13px;pointer-events:none}
  #ctrl{position:fixed;right:13px;bottom:13px;display:grid;grid-template-columns:repeat(3,38px);gap:4px}#ctrl button{min-height:38px;border:1px solid #c5d5c8;border-radius:9px;background:#f7fff1e9;color:#284e47;font-size:19px;cursor:pointer}#ctrl .f{grid-column:2}#ctrl .l{grid-column:1;grid-row:2}#ctrl .b{grid-column:2;grid-row:2}#ctrl .r{grid-column:3;grid-row:2}
  @media(max-width:850px){#hint{white-space:normal;bottom:91px;font-size:10px}#status{font-size:10px;bottom:8px;max-width:40%}}
  </style></head><body><div id="status">DAS KIND DES WINDES · 29 BILDER</div><div id="hint">Maus ziehen: umsehen · W/A/S/D: bewegen · Bild anklicken: vergrößern</div><div id="ctrl"><button class="f" data-key="w">↑</button><button class="l" data-key="a">←</button><button class="b" data-key="s">↓</button><button class="r" data-key="d">→</button></div>
  <script type="module">
  const artworks = ${data};
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xdce9df); scene.fog = new THREE.FogExp2(0xdce9df,.008);
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(innerWidth,innerHeight);
    renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.62;
    document.body.prepend(renderer.domElement);
    const camera=new THREE.PerspectiveCamera(73,innerWidth/innerHeight,.1,135);
    camera.position.set(0,1.67,22); camera.rotation.order='YXZ';
    let yaw=0,pitch=0;
    function orient(){camera.rotation.y=yaw;camera.rotation.x=pitch;}
    const hemisphere=new THREE.HemisphereLight(0xfffaf0,0x748e87,2.4);scene.add(hemisphere);
    const sun=new THREE.DirectionalLight(0xffe6b9,2.7);sun.position.set(-11,27,19);scene.add(sun);
    function mat(hex,extra={}){return new THREE.MeshStandardMaterial({color:hex,roughness:.92,...extra});}
    const earth=mat(0x9cad94), trail=mat(0xc9bd9e), edging=mat(0x71928a),wood=mat(0x746e5a),leaves=mat(0x688e80,{side:THREE.DoubleSide}),pale=mat(0xb7c9b3,{side:THREE.DoubleSide});
    const violet=mat(0x9e8bb7,{side:THREE.DoubleSide}),plum=mat(0x776a8d,{side:THREE.DoubleSide}),light=mat(0xffe3af);
    const mist=mat(0xd2e6df,{transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide});
    function mesh(geo,material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);scene.add(m);return m;}
    const ground=mesh(new THREE.PlaneGeometry(200,190),earth,0,-.055,-20);ground.rotation.x=-Math.PI/2;
    // Walkable gently winding stone path: each segment has real length and depth.
    function trailX(z){return 1.0*Math.sin((z+15)*.084);}
    for(let i=0;i<80;i++){
      const z=24-i*1.25, next=z-1.25, x=trailX(z),nx=trailX(next);
      const stone=mesh(new THREE.BoxGeometry(3.35,.035,1.38),i%3===0?trail:mat(0xbfc4ae), (x+nx)/2,-.01,(z+next)/2);
      stone.rotation.y=Math.atan2(nx-x,1.25);
      if(i%4===0){
        const pebble=mesh(new THREE.IcosahedronGeometry(.11,0),light,x+2.35,.045,z);pebble.scale.y=.35;
      }
    }
    // Decorative forest at both edges of the path, always beyond the frames.
    const trunk=mat(0x756f62), foliage=[mat(0x85a392),mat(0x668c80),mat(0x9eb7a2),mat(0x557a71)];
    const treeParts=[];
    for(let i=0;i<115;i++){
      const z=24-(i%58)*1.67;
      const side=i%2===0?-1:1,far=(i%5)*.8;
      const x=side*(11.7+far)+Math.sin(i*9.3)*.65;
      const h=3.0+(i%6)*.44;
      const stem=mesh(new THREE.CylinderGeometry(.13,.23,h,7),trunk,x,h/2,z);treeParts.push(stem);
      const top=mesh(new THREE.IcosahedronGeometry(1.34+(i%4)*.18,1),foliage[i%4],x,h+.55,z);
      top.scale.set(1.18,1.35,.96);treeParts.push(top);
    }
    // Gentle banks and reflective lily pond off the path (never blocks visitor).
    const pondM=new THREE.MeshStandardMaterial({color:0x84b5af,roughness:.26,metalness:.1,transparent:true,opacity:.92,side:THREE.DoubleSide});
    const pool=mesh(new THREE.CircleGeometry(5.3,72),pondM,-10,.015,-20);pool.rotation.x=-Math.PI/2;pool.scale.set(1.0,1.7,1);
    const lily=mat(0x668c64,{side:THREE.DoubleSide});
    for(let i=0;i<18;i++){
      const a=i*2.399,r=.6+(i%5)*.63;
      const pad=mesh(new THREE.CircleGeometry(.21+(i%3)*.07,12),lily,-10+Math.cos(a)*r,.033,-20+Math.sin(a)*r*1.6);pad.rotation.x=-Math.PI/2;
    }
    // Landmark: a giant violet flowering tree behind the artwork trail.
    const blossomTrunk=mesh(new THREE.CylinderGeometry(.38,.67,7,10),trunk,-11.6,3.5,-47);
    const violetParts=[];
    for(let i=0;i<21;i++){
      const a=i*2.4,r=i%6===0?0:1.9+(i%3)*.8;
      const flower=mesh(new THREE.IcosahedronGeometry(1.45+(i%3)*.32,1),i%3===0?violet:plum,-11.6+r*Math.cos(a),8.1+Math.sin(i*3.2)*.7,-47+r*Math.sin(a));
      flower.scale.y=.72;violetParts.push(flower);
    }
    // Floating glassy balloons mark the last chapter, not a blocking wall.
    const balColors=[0xf1ad80,0xecc17b,0x8db5a8,0xe8a5a1,0xebd995,0xa0bac0];
    const floating=[];
    for(let i=0;i<22;i++){
      const a=i*2.4,xx=Math.sin(a)*3.1+(i%3)*.4,zz=-72+Math.cos(a)*2.8;
      const yy=4+(i%5)*.8;
      const balloon=mesh(new THREE.SphereGeometry(.35+(i%4)*.08,14,12),mat(balColors[i%6],{roughness:.42,metalness:.04}),xx,yy,zz);
      balloon.scale.y=1.2;
      const string=mesh(new THREE.CylinderGeometry(.006,.006,1.0,4),mat(0x8a8881),xx,yy-.82,zz);
      floating.push({balloon,original:yy,phase:i*1.2});
    }
    // Freestanding elegant gallery panels, angled toward the visitor and not interrupted by pillars.
    const frameGold=mat(0xb8a477,{metalness:.22,roughness:.54}), frameDark=mat(0x485d58), white=new THREE.MeshBasicMaterial({color:0xfffdf5,side:THREE.DoubleSide});
    const loader=new THREE.TextureLoader(),targets=[];
    const zoneLength=artworks.length;
    artworks.forEach((art,index)=>{
      const z=17-index*3.16,side=index%2===0?-1:1;
      const x=trailX(z)+side*5.15;
      const group=new THREE.Group();group.position.set(x,2.22,z);
      group.rotation.y=side===-1?.79:-.79;scene.add(group);
      // A framed panel with full source aspect ratio: no cropping or squashing.
      const outer=new THREE.Mesh(new THREE.BoxGeometry(3.3,2.27,.13),frameGold);group.add(outer);
      const inner=new THREE.Mesh(new THREE.BoxGeometry(3.09,2.06,.14),frameDark);inner.position.z=.09;group.add(inner);
      const mounting=new THREE.Mesh(new THREE.PlaneGeometry(2.94,1.92),white);mounting.position.z=.174;group.add(mounting);
      const pic=new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.77),new THREE.MeshBasicMaterial({color:0xfffaf5,side:THREE.DoubleSide}));pic.position.z=.188;group.add(pic);
      pic.userData.index=index;targets.push(pic);
      loader.load(art.src,t=>{
        t.colorSpace=THREE.SRGBColorSpace;
        const w=t.image.naturalWidth||t.image.width||1,h=t.image.naturalHeight||t.image.height||1;
        const actualW=Math.min(2.82,1.77*w/h),actualH=actualW*h/w;
        pic.geometry.dispose();pic.geometry=new THREE.PlaneGeometry(actualW,actualH);
        pic.material.dispose();pic.material=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide});
      },undefined,err=>console.warn('Missing original illustration',art.src,err));
      const leg1=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,1.12,8),wood);leg1.position.set(-1.3,-1.7,-.015);group.add(leg1);
      const leg2=leg1.clone();leg2.position.x=1.3;group.add(leg2);
    });
    // Three literary chapter labels floating over the path, placed high enough for unobstructed walking.
    function sign(txt,z){
      const c=document.createElement('canvas');c.width=1024;c.height=192;
      const ct=c.getContext('2d');ct.clearRect(0,0,c.width,c.height);
      ct.fillStyle='#f6f7ed';ct.fillRect(0,0,c.width,c.height);
      ct.fillStyle='#4b716c';ct.font='bold 58px Georgia';ct.textAlign='center';ct.fillText(txt,512,112);
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
      mesh(new THREE.PlaneGeometry(5.8,1.09),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}),trailX(z),5.0,z);
    }
    sign('DER WALD DES WINDES',20);
    sign('AM STILLEN WASSER',-18);
    sign('WO TRÄUME FLIEGEN',-63);
    const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
    let drag=false,moved=false,downX=0,downY=0,lastX=0,lastY=0,held=null;
    renderer.domElement.addEventListener('pointerdown',e=>{drag=true;moved=false;downX=lastX=e.clientX;downY=lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
    renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientX-downX)+Math.abs(e.clientY-downY)>7)moved=true;yaw-=(e.clientX-lastX)*.0042;pitch=Math.max(-.75,Math.min(.75,pitch-(e.clientY-lastY)*.004));orient();lastX=e.clientX;lastY=e.clientY;});
    renderer.domElement.addEventListener('pointerup',e=>{drag=false;if(moved)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height*2-1));ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(targets)[0];if(hit)parent.postMessage({type:'wind-open-art',index:hit.object.userData.index},'*');});
    const keys=new Set();window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);}});
    window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
    document.querySelectorAll('#ctrl button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();held=b.dataset.key;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>held=null));});
    let last=0;
    function animate(now){requestAnimationFrame(animate);const delta=Math.min((now-last)/16.67,2);last=now;
      const move=(keys.has('w')||keys.has('arrowup')||held==='w'?1:0)-(keys.has('s')||keys.has('arrowdown')||held==='s'?1:0);
      const side=(keys.has('d')||held==='d'?1:0)-(keys.has('a')||held==='a'?1:0);
      const nx=camera.position.x+(-Math.sin(yaw)*move+Math.cos(yaw)*side)*.11*delta;
      const nz=camera.position.z+(-Math.cos(yaw)*move-Math.sin(yaw)*side)*.11*delta;
      if(nz>-76 && nz<22 && Math.abs(nx-trailX(nz))<3.2){camera.position.x=nx;camera.position.z=nz;}
      if(keys.has('arrowleft'))yaw+=.025*delta;if(keys.has('arrowright'))yaw-=.025*delta;
      floating.forEach(o=>{o.balloon.position.y=o.original+Math.sin(now*.0008+o.phase)*.18;});
      orient();renderer.render(scene,camera);
    }requestAnimationFrame(animate);
    addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
  }catch(err){console.error(err);document.getElementById('status').textContent='3D-Galerie konnte nicht geladen werden';document.getElementById('hint').textContent='Bitte Internetverbindung prüfen und neu laden';}
  </script></body></html>`;
}

const styles = `
.wind-exhibition{margin:0!important;padding:0!important;background:#dce7dc;font-family:Arial,sans-serif}
.wind-exhibition *{box-sizing:border-box}
.wind-stage{position:relative;width:100%;height:calc(100dvh - 92px);min-height:420px;overflow:hidden;background:#dce7dc}
.wind-world{display:block;width:100%;height:100%;border:0}
.wind-back{position:absolute;z-index:5;top:14px;left:14px;background:#f8fff2ed;border:1px solid #c6d6c6;color:#345b4d;padding:11px 16px;border-radius:25px;font:12px Arial,sans-serif;cursor:pointer;box-shadow:0 2px 12px #123b3229}
.wind-back:hover{background:#fff}
.wind-lightbox{position:fixed;inset:0;z-index:9999;background:#152722f2;display:flex;flex-direction:column;color:#f8f6e8}
.wind-lightbox header,.wind-lightbox footer{min-height:62px;padding:12px 22px;display:flex;justify-content:space-between;align-items:center;gap:12px;letter-spacing:.5px;font:13px Arial,sans-serif}
.wind-lightbox button{cursor:pointer;border:1px solid #c0d0ba;border-radius:7px;background:#ffffff1a;color:#fff;padding:7px 12px;font-size:14px}
.wind-large-art{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;gap:8px;overflow:hidden}
.wind-large-art img{max-width:calc(100% - 112px);max-height:100%;object-fit:contain;transition:transform .16s ease}
.wind-lightbox .wind-side{border:0;background:transparent;font:40px Georgia,serif;padding:10px}
@media(max-width:680px){.wind-stage{height:calc(100dvh - 68px);min-height:330px}.wind-back{top:7px;left:7px;padding:8px 11px;font-size:10px}.wind-lightbox header,.wind-lightbox footer{padding:10px;font-size:10px;min-height:50px}.wind-large-art img{max-width:calc(100% - 62px)}.wind-lightbox .wind-side{padding:2px;font-size:29px}}
`;
