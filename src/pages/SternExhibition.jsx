import { useEffect, useMemo, useRef, useState } from "react";

// 42 Bilder. vogel31-1 ist absichtlich nicht enthalten.
const BASE = import.meta.env.BASE_URL;
const WORKS = Array.from({ length: 42 }, (_, i) => ({
  src: `${BASE}gallery/stern/stern${String(i + 1).padStart(2, "0")}.webp`,
  title: `Wenn ein Stern fällt · Bild ${String(i + 1).padStart(2, "0")}`,
}));

export default function SternExhibition({ onBack = () => {} }) {
  const frame = useRef(null);
  const [active, setActive] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [loadError, setLoadError] = useState("");
  const world = useMemo(() => makeWorld(WORKS), []);
  useEffect(() => {
    const listen = e => {
      if (e.source !== frame.current?.contentWindow || (e.origin !== "null" && e.origin !== window.location.origin)) return;
      if (e.data?.type === "stern-error") {
        setLoadError(e.data.message || "Die 3D-Galerie konnte nicht geladen werden.");
        return;
      }
      if (e.data?.type === "stern-open-art" && Number.isInteger(e.data.index) && e.data.index >= 0 && e.data.index < WORKS.length) {
        setActive(e.data.index);
        setZoom(1);
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);
  useEffect(() => {
    if (active === null) return;
    const key = e => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        setActive(v => (v + (e.key === "ArrowRight" ? 1 : -1) + WORKS.length) % WORKS.length);
        setZoom(1);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active]);
  const next = delta => { setActive(v => (v + delta + WORKS.length) % WORKS.length); setZoom(1); };
  return (
    <main className="stern-exhibition">
      <style>{styles}</style>
      <section className="stern-stage" aria-label="Wenn ein Stern fällt – begehbare 3D-Galerie">
        <iframe ref={frame} className="stern-world" title="Wenn ein Stern fällt – Meer und Sternenlicht" srcDoc={world} sandbox="allow-scripts allow-same-origin" />
        <button className="stern-back" type="button" onClick={onBack}>← Zurück zur Galerie-Lobby</button>
        {loadError && <p className="stern-load-error" role="alert">{loadError}</p>}
      </section>
      {active !== null && <div className="stern-modal" role="dialog" aria-modal="true" aria-label="Bild vergrößern" onClick={() => setActive(null)}>
        <header onClick={e => e.stopPropagation()}><span>WENN EIN STERN FÄLLT · {active + 1} / 42</span><button onClick={() => setActive(null)} aria-label="Schließen">Schließen ✕</button></header>
        <div className="stern-modal-art" onClick={e => e.stopPropagation()}>
          <button onClick={() => next(-1)} aria-label="Vorheriges Bild">‹</button>
          <img alt={WORKS[active].title} src={WORKS[active].src} style={{ transform: `scale(${zoom})` }} />
          <button onClick={() => next(1)} aria-label="Nächstes Bild">›</button>
        </div>
        <footer onClick={e => e.stopPropagation()}><span>{WORKS[active].title}</span><div><button onClick={() => setZoom(v => Math.max(1, v - 0.5))}>−</button><span> {Math.round(zoom * 100)}% </span><button onClick={() => setZoom(v => Math.min(3, v + 0.5))}>+</button></div></footer>
      </div>}
    </main>
  );
}

function makeWorld(works) {
  const data = JSON.stringify(works).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><style>
  html,body{height:100%;margin:0;overflow:hidden;background:#d9e8e7;font:12px Arial,sans-serif}
  canvas{display:block;width:100%;height:100%;touch-action:none}
  #hint{position:fixed;bottom:15px;left:50%;transform:translateX(-50%);background:#f9fff9e8;color:#284f59;border-radius:22px;padding:10px 18px;white-space:nowrap;pointer-events:none;box-shadow:0 3px 20px #173a5530}
  #status{position:fixed;left:13px;bottom:14px;background:#fff9e8e9;color:#395766;border-radius:20px;padding:10px 13px;pointer-events:none}
  #ctrl{position:fixed;right:13px;bottom:13px;display:grid;grid-template-columns:repeat(3,38px);gap:4px}#ctrl button{min-height:38px;border:1px solid #d5d9d4;border-radius:9px;background:#fffdf5e9;color:#315d68;font-size:19px;cursor:pointer}#ctrl .f{grid-column:2}#ctrl .l{grid-column:1;grid-row:2}#ctrl .b{grid-column:2;grid-row:2}#ctrl .r{grid-column:3;grid-row:2}
  #error{display:none;position:absolute;inset:30%;color:#fff;text-align:center;background:#2348}
  @media(max-width:850px){#hint{white-space:normal;bottom:92px;font-size:10px;max-width:70%;text-align:center}#status{font-size:10px;bottom:9px}}
  </style></head><body><div id="status">WENN EIN STERN FÄLLT · 42 BILDER</div><div id="hint">Maus ziehen: umsehen · W/A/S/D: bewegen · Bild anklicken: vergrößern</div><div id="ctrl"><button class="f" data-key="w">↑</button><button class="l" data-key="a">←</button><button class="b" data-key="s">↓</button><button class="r" data-key="d">→</button></div><div id="error">Die 3D-Szene konnte nicht geladen werden. Bitte Internetverbindung prüfen.</div>
  <script type="module">
  const artworks = ${data};
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
    const scene = new THREE.Scene();scene.background=new THREE.Color(0xd8e8ec);
    const renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(innerWidth,innerHeight);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.65;
    document.body.prepend(renderer.domElement);
    const camera=new THREE.PerspectiveCamera(73,innerWidth/innerHeight,.1,130);camera.position.set(0,1.8,13.7);camera.rotation.order='YXZ';
    let yaw=0,pitch=0;const look=()=>{camera.rotation.y=yaw;camera.rotation.x=pitch;};look();
    const amb=new THREE.HemisphereLight(0xfff9e9,0x6799ab,2.4);scene.add(amb);
    const sun=new THREE.DirectionalLight(0xffead0,2.4);sun.position.set(-15,24,8);scene.add(sun);
    const material=(c,opts={})=>new THREE.MeshStandardMaterial({color:c,roughness:.88,...opts});
    const sea=material(0x74b7c8,{metalness:.18,roughness:.34,side:THREE.DoubleSide}),pale=material(0xf4eee2),gold=material(0xe4bd73,{metalness:.38,roughness:.45}),wood=material(0xbaa486),green=material(0x9ec69c),sky=material(0xb7d2df),navy=material(0x12354d,{side:THREE.BackSide}),white=material(0xfff7dc,{emissive:0xffe6a2,emissiveIntensity:.3});
    function add(geo,mat,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;}
    const floor=add(new THREE.CylinderGeometry(21.3,21.3,.22,120),sea,0,-.17,0);
    // Wooden circular walking deck with an open view toward the center island.
    const deck=add(new THREE.RingGeometry(8,19.5,160),wood,0,.005,0);deck.rotation.x=-Math.PI/2;
    const lane=add(new THREE.RingGeometry(17.25,17.35,160),gold,0,.028,0);lane.rotation.x=-Math.PI/2;
    for(let i=0;i<80;i++){const a=i/80*Math.PI*2;const p=add(new THREE.BoxGeometry(.035,.015,11.45),material(i%2?0xa89880:0xc2b098),Math.sin(a)*13.75,.026,Math.cos(a)*13.75);p.rotation.y=a;}
    // Real curved wall, composed of independent flat pieces without protruding columns.
    const R=20.15, count=42;
    const loader=new THREE.TextureLoader();loader.setCrossOrigin('anonymous');
    const clickable=[]; let missing=0;
    for(let i=0;i<count;i++){
      const a=i/count*Math.PI*2, x=Math.sin(a)*R,z=Math.cos(a)*R;
      const wall=add(new THREE.BoxGeometry(2.98,5.25,.25),pale,x,2.6,z);wall.rotation.y=a;
      const upper=add(new THREE.BoxGeometry(2.97,.095,.33),gold,x,4.92,z);upper.rotation.y=a;
      const lower=add(new THREE.BoxGeometry(2.97,.075,.32),gold,x,.54,z);lower.rotation.y=a;
      const frame=add(new THREE.BoxGeometry(2.53,2.08,.095),gold,Math.sin(a)*19.92,2.78,Math.cos(a)*19.92);frame.rotation.y=a;
      const back=add(new THREE.PlaneGeometry(2.36,1.91),material(0xfbf9ee,{side:THREE.DoubleSide}),Math.sin(a)*19.848,2.78,Math.cos(a)*19.848);back.rotation.y=a+Math.PI;
      const work=artworks[i];
      loader.load(work.src,texture=>{
        texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
        const img=new THREE.Mesh(new THREE.PlaneGeometry(2.33,1.86),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
        img.position.set(Math.sin(a)*19.782,2.78,Math.cos(a)*19.782);img.rotation.y=a+Math.PI;
        // contain, never crop a painting; the surrounding paper stays ivory.
        const aspect=texture.image.width/texture.image.height,box=2.33/1.86;
        if(aspect>box)img.scale.y=box/aspect;else img.scale.x=aspect/box;
        img.userData.index=i;scene.add(img);clickable.push(img);
      }, undefined, err => {
        missing++;
        document.getElementById('status').textContent = 'WENN EIN STERN FÄLLT · ' + (count-missing) + ' / ' + count + ' BILDER';
        console.warn('Bild fehlt: ' + work.src, err);
      });
      const lamp=add(new THREE.SphereGeometry(.072,12,10),white,Math.sin(a)*19.65,4.12,Math.cos(a)*19.65);
      const plaque=add(new THREE.BoxGeometry(.53,.095,.07),gold,Math.sin(a)*19.81,1.56,Math.cos(a)*19.81);plaque.rotation.y=a;
    }
    // Storybook center island, with a leafy tree and two SEATED figures.
    const islandBase=add(new THREE.CylinderGeometry(5.35,5.55,.47,96),material(0xc5ac91),0,.055,0);
    add(new THREE.CylinderGeometry(5.22,5.35,.20,96),material(0xb7d2a3),0,.40,0);
    const halo=add(new THREE.TorusGeometry(5.42,.045,10,110),material(0xffe6a1,{emissive:0xffd683,emissiveIntensity:1.35}),0,.37,0);halo.rotation.x=Math.PI/2;
    // Asymmetrical trunk / low branches feel more organic than a geometric column.
    const trunk=add(new THREE.CylinderGeometry(.28,.44,3.8,14),material(0x9e8868),-.62,2.24,-1.32);
    const bark=material(0xa58c67),leafA=material(0x90b98a),leafB=material(0xb6cf98),leafC=material(0xd0d8a0);
    for(let j=0;j<7;j++){
      const a=j*2.399;
      const branch=add(new THREE.CylinderGeometry(.06,.13,1.9,8),bark,-.62+Math.sin(a)*.56,3.87,-1.32+Math.cos(a)*.48);
      branch.rotation.z=Math.sin(a)*.65;branch.rotation.x=Math.cos(a)*.6;
    }
for(let j=0;j<17;j++){
      const a=j*2.39996,r=.35+(j%5)*.37;
      const blob=add(new THREE.SphereGeometry(.92+(j%4)*.17,14,10),[leafA,leafB,leafC][j%3],-.62+Math.cos(a)*r,4.52+(j%4)*.14,-1.32+Math.sin(a)*r);
      blob.scale.set(1.3,.57,1.08);
    }
    // Two seated scarecrow friends: yellow dress, blue dungarees, hats and soft faces.
    function sittingFriend(x,z,dress,hat,skin,skirt){
      const g=new THREE.Group();g.position.set(x,.67,z);g.rotation.y=-.16;scene.add(g);
      const fabric=material(dress), straw=material(0xe4caa2), face=material(skin);
      const body=add(skirt?new THREE.ConeGeometry(.60,1.07,16):new THREE.BoxGeometry(.78,1.05,.40),fabric,0,.92,0,g);
      if(skirt)body.rotation.z=.05;
      // Legs extend forwards and are bent at the knees, visibly seated.
      for(const side of [-1,1]){
        const leg=add(new THREE.CylinderGeometry(.13,.14,.67,10),fabric,side*.26,.25,.38,g);leg.rotation.x=1.08;
        const shoe=add(new THREE.SphereGeometry(.19,10,8),material(skirt?0x62845a:0x507e83),side*.26,.08,.82,g);shoe.scale.z=1.65;
        const arm=add(new THREE.CylinderGeometry(.095,.12,.58,9),material(skirt?0xffdc86:0xe9e9d8),side*.52,.91,.08,g);arm.rotation.z=side*1.03;
        add(new THREE.SphereGeometry(.11,10,8),face,side*.79,.73,.11,g);
      }
      add(new THREE.SphereGeometry(.33,16,12),face,0,1.67,0,g);
      for(let j=0;j<8;j++){const a=j*Math.PI/4;const lock=add(new THREE.CylinderGeometry(.025,.055,.37,5),straw,Math.cos(a)*.33,1.58,Math.sin(a)*.16,g);lock.rotation.z=Math.cos(a)*.4;}
      add(new THREE.CylinderGeometry(.27,.29,.26,16),material(hat),0,2.01,0,g);
      add(new THREE.CylinderGeometry(.48,.48,.055,18),material(hat),0,1.91,0,g);
      // Eyes and gentle smile, on the face visible from entry side.
      for(const xx of [-.11,.11])add(new THREE.SphereGeometry(.019,8,7),material(0x5c594e),xx,1.69,.303,g);
      const smile=add(new THREE.TorusGeometry(.09,.013,6,16,Math.PI),material(0x8c6b5c),0,1.59,.316,g);smile.rotation.z=Math.PI;
    }
    sittingFriend(-1.6,1.25,0xc0e2e8,0x468f95,0xffe7cb,false);
    sittingFriend(1.38,1.20,0xffdb62,0xf5c963,0xffe2c2,true);
    // Low shell, head, flippers – a separate 3D turtle beside the friends.
    const turtleShell=add(new THREE.SphereGeometry(.66,20,12),material(0x8fae93),2.6,.72,-.34);turtleShell.scale.set(1,.5,.75);
    add(new THREE.SphereGeometry(.22,14,10),material(0xb0c3a0),3.29,.70,-.34);
    for(const dx of [-.42,.42])for(const dz of [-.32,.32]){
      const fin=add(new THREE.SphereGeometry(.20,10,8),material(0xa8c39b),2.6+dx,.51,-.34+dz);fin.scale.set(1.2,.35,.72);
    }
    for(let i=0;i<38;i++){
      const a=i*2.39996,r=2.7+((i%5)*.36);
      const flower=add(new THREE.SphereGeometry(.055+(i%3)*.016,8,6),material(i%3?0xffe5a0:0xfff7dd,{emissive:0xffdc83,emissiveIntensity:.42}),Math.cos(a)*r,.56,Math.sin(a)*r);
    }
    // Sea ripples are physical flat rings, not painted into the artworks.
    const rippleMat=new THREE.MeshBasicMaterial({color:0xd9fcff,transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false});
    for(let i=0;i<6;i++){const ring=add(new THREE.RingGeometry(5.6+i*.33,5.615+i*.33,100),rippleMat,0,-.033,0);ring.rotation.x=-Math.PI/2;}
    // Starry sky in a genuinely three-dimensional vaulted ceiling.
    const ceiling=add(new THREE.SphereGeometry(48,64,28,0,Math.PI*2,0,Math.PI/2),navy,0,.5,0);
    const stars=[];for(let i=0;i<170;i++){
      const a=i*2.399963, r=Math.sqrt((i+.5)/170)*18.5;
      const x=Math.cos(a)*r,z=Math.sin(a)*r,y=10.4+3.4*(1-r/20);
      const star=add(new THREE.OctahedronGeometry(.038+(i%9===0?.077:0),0),i%4?white:gold,x,y,z);stars.push(star);
    }
    function fivePointStar(radius,depth){
      const path=new THREE.Shape();
      for(let k=0;k<10;k++){
        const angle=-Math.PI/2+k*Math.PI/5;
        const r=k%2?radius*.46:radius;
        const xx=Math.cos(angle)*r,yy=Math.sin(angle)*r;
        if(k===0)path.moveTo(xx,yy);else path.lineTo(xx,yy);
      }
      path.closePath();
      return new THREE.ExtrudeGeometry(path,{depth:depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.014,bevelThickness:.012});
    }
    const starGeometry=fivePointStar(.35,.03);
    const hanging=[];
    for(let i=0;i<16;i++){
      const a=i*2.399,r=4+(i%5)*2.1, x=Math.cos(a)*r,z=Math.sin(a)*r, y=8.3+(i%3)*.6;
      const star=add(starGeometry,material(0xffe49c,{emissive:0xffd16e,emissiveIntensity:1.35,side:THREE.DoubleSide}),x,y,z);star.scale.setScalar(.85+(i%4)*.1);
      hanging.push(star);
      add(new THREE.CylinderGeometry(.008,.008,1.2,6),material(0xc7d7e5,{transparent:true,opacity:.48}),x,y+.75,z);
    }
    // WASD, arrows, dragging to look, click a painting, touch buttons.
    const keys=new Set();let dragging=false,lx=0,ly=0,suppressClick=false;
    const down=e=>{if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())){keys.add(e.key.toLowerCase());e.preventDefault();}};
    const up=e=>keys.delete(e.key.toLowerCase());window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lx=e.clientX;ly=e.clientY;suppressClick=false;renderer.domElement.setPointerCapture(e.pointerId);});
    renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;let dx=e.clientX-lx,dy=e.clientY-ly;if(Math.abs(dx)+Math.abs(dy)>2)suppressClick=true;yaw-=dx*.0045;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*.0037));look();lx=e.clientX;ly=e.clientY;});
    renderer.domElement.addEventListener('pointerup',()=>dragging=false);
    const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
    renderer.domElement.addEventListener('click',e=>{if(suppressClick){suppressClick=false;return;}const r=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;raycaster.setFromCamera(mouse,camera);const hit=raycaster.intersectObjects(clickable,false)[0];if(hit)parent.postMessage({type:'stern-open-art',index:hit.object.userData.index},'*');});
    const buttons=document.querySelectorAll('#ctrl button');buttons.forEach(b=>{const key=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(key);});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(key)));});
    const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();
      const speed=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);
      const side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
      const step=.115;
      if(speed||side){const nx=camera.position.x+(-Math.sin(yaw)*speed+Math.cos(yaw)*side)*step,nz=camera.position.z+(-Math.cos(yaw)*speed-Math.sin(yaw)*side)*step;
        const rad=Math.hypot(nx,nz);if(rad<18.5&&rad>5.65){camera.position.x=nx;camera.position.z=nz;}
      }
      hanging.forEach((s,i)=>{s.rotation.y+=.0025;s.position.y=8.3+(i%3)*.6+Math.sin(t*.8+i)*.13;});
      renderer.render(scene,camera);
    }
    animate();window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
  }catch(e){console.error(e);document.getElementById('error').style.display='block';parent.postMessage({type:'stern-error',message:'Three.js konnte nicht gestartet werden. Bitte Internetverbindung und Browserkonsole prüfen.'},'*');}
  </script></body></html>`;
}
const styles = `
.stern-exhibition{position:relative;background:#e6f0ee;min-height:calc(100vh - 110px)}
.stern-stage{position:relative;height:min(780px,calc(100dvh - 112px));min-height:460px;overflow:hidden}
.stern-world{display:block;width:100%;height:100%;border:0}
.stern-load-error{position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-50%);padding:18px 22px;max-width:85%;color:#762a29;background:#fff9f3;border:1px solid #d5afa2;border-radius:12px;font:14px Arial,sans-serif}
.stern-back{position:absolute;top:15px;left:16px;z-index:4;border:1px solid #d8d2c8;border-radius:40px;padding:12px 18px;color:#37546a;background:#fffdf4e9;cursor:pointer;font:13px Arial,sans-serif;box-shadow:0 3px 20px #1c425224}
.stern-modal{position:fixed;z-index:99999;inset:0;background:#061b29f7;color:white;display:flex;flex-direction:column;font:14px Arial,sans-serif}
.stern-modal header,.stern-modal footer{padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.stern-modal header button,.stern-modal footer button{background:#ffffff1a;color:white;border:1px solid #ffffff50;border-radius:8px;padding:10px;cursor:pointer}
.stern-modal-art{flex:1;min-height:0;display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;justify-items:center;gap:5px;padding:8px}
.stern-modal-art img{object-fit:contain;max-width:100%;max-height:calc(100dvh - 160px);min-height:0;transition:transform .2s}
.stern-modal-art button{font-size:36px;border:0;background:#ffffff1a;color:white;width:44px;height:60px;border-radius:10px;cursor:pointer}
.stern-modal footer div{display:flex;align-items:center;gap:12px}
@media(max-width:640px){.stern-stage{height:calc(100dvh - 95px)}.stern-back{font-size:11px;padding:10px}.stern-modal header,.stern-modal footer{font-size:11px;padding:10px}}
`;

