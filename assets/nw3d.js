let THREE;
let renderer,scene,camera,root,raf,drag=null,angle=.72,tilt=.92,distance=35,active=false;
const mat=(color,metalness=.35,roughness=.32,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:emissive});
const addBox=(g,m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
const addCyl=(g,m,x,y,z,r1,r2,h,n=12)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
const addSphere=(g,m,x,y,z,r)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,12),m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
function makeBuilding(o){
 const g=new THREE.Group(),base=mat('#142b3b',.75,.3),trim=mat('#8deaff',.7,.22,.5),glass=mat('#70dff5',.4,.18,1.1),body=mat(o.col,.55,.28,.18),dark=mat('#1a2835',.7,.3),gold=mat('#f6b85c',.65,.25,.5);
 const w=o.w,d=o.d,h=o.h;addBox(g,base,0,.16,0,w*1.18,.32,d*1.18);
 for(let k=0;k<4;k++){const t=(k+1)/4;addBox(g,body,0,h*t/2+.25,0,w*(1-.12*t),h*t/4,d*(1-.12*t));}
 addBox(g,trim,0,.36,0,w*1.1,.09,d*1.1);
 if(o.type==='Core'){
  for(let k=0;k<5;k++){let yy=.5+k*h*.18;addBox(g,glass,0,yy,d*.51,w*.72,.11,.055);addBox(g,glass,w*.51,yy,0,.055,.11,d*.72);addBox(g,glass,-w*.51,yy,0,.055,.11,d*.72);}
  addCyl(g,trim,0,h+.35,0,w*.32,w*.32,.18,32);addCyl(g,glass,0,h+.52,0,w*.23,w*.23,.18,32);addCyl(g,gold,0,h+.7,0,.12,.12,.55,12);addSphere(g,trim,0,h+1,0,.18);
  for(let k=0;k<4;k++){let a=k*Math.PI/2;const p=addBox(g,trim,Math.cos(a)*w*.42,h*.48,Math.sin(a)*d*.42,.13,h*.92,.13);p.rotation.y=-a;}
 }else if(o.type==='Factory'||o.type==='Industry'){
  addBox(g,dark,0,h*.78,0,w*.92,.2,d*.92);
  for(let k=0;k<3;k++){let xx=(k-1)*w*.27;addBox(g,glass,xx,h*.43,d*.51,w*.15,h*.24,.06);}
  for(let k=0;k<2;k++){let xx=(k?1:-1)*w*.32;addCyl(g,dark,xx,h+(.5+k*.15),-d*.28,.18,.2,1.1,10);addCyl(g,gold,xx,h+1.08+k*.15,-d*.28,.2,.2,.1,12);}
  addBox(g,trim,0,h*.92,d*.54,w*.8,.12,.1);
 }else if(o.type==='Power'){
  addCyl(g,dark,0,h*.52,0,w*.48,w*.48,h*.9,24);addCyl(g,trim,0,h*.52,0,w*.36,w*.36,h*.94,24);addCyl(g,glass,0,h*.52,0,w*.24,w*.24,h*.72,24);addCyl(g,gold,0,h+.15,0,w*.18,w*.18,.2,24);
  for(let k=0;k<8;k++){let a=k*Math.PI/4;addBox(g,trim,Math.cos(a)*w*.48,h*.5,Math.sin(a)*d*.48,.09,h*.88,.09);}
 }else if(o.type==='Food'){
  const dome=new THREE.Mesh(new THREE.SphereGeometry(w*.55,24,12,0,Math.PI*2,0,Math.PI/2),glass);dome.position.y=h*.65;dome.scale.z=d/w;g.add(dome);for(let k=0;k<4;k++){let xx=(k-1.5)*w*.22;addBox(g,trim,xx,h*.28,0,.06,h*.52,d*.9);}
 }else if(o.type==='Medical'){
  addBox(g,glass,0,h*.9,0,w*.35,.12,d*.35);addBox(g,mat('#f5f8fb'),0,h*.95,0,w*.12,.08,d*.12);addBox(g,mat('#f5f8fb'),0,h*.95,0,w*.35,.08,d*.12);
  addBox(g,trim,0,h*.56,d*.52,w*.55,.15,.06);
 }else if(o.type==='Research'){
  addBox(g,glass,0,h*.88,0,w*.72,.12,d*.72);const orb=addSphere(g,trim,0,h+1,0,w*.28);orb.material=glass;const ring=new THREE.Mesh(new THREE.TorusGeometry(w*.42,.045,8,48),gold);ring.position.y=h+1;ring.rotation.x=Math.PI/2.5;g.add(ring);
 }else if(o.type==='Mine'){
  addBox(g,dark,0,h*.8,0,w*.9,.18,d*.9);addBox(g,trim,0,h*.53,d*.48,w*.7,h*.55,.12);for(let k=0;k<3;k++)addBox(g,gold,(k-1)*w*.22,h*.3,d*.55,.07,.12,.05);
 }
 const beacon=addSphere(g,trim,0,h+1.25,0,.09);beacon.userData.pulse=true;
 return g;
}
function build(){
 if(!window.NW3D?.buildings)return;
 root.clear();const ground=new THREE.Mesh(new THREE.BoxGeometry(29,.5,25),mat('#102a37',.4,.7));ground.position.y=-.28;ground.receiveShadow=true;root.add(ground);
 const grid=new THREE.GridHelper(28,28,'#2d6879','#1a4050');grid.position.y=0;root.add(grid);
 for(const o of window.NW3D.buildings){const g=makeBuilding(o);g.position.set(o.a,o.h*.08,o.b);g.userData.building=o;root.add(g);}
}
function resize(){if(!renderer)return;const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
function fail3D(err){console.error('NEW WORLD 3D render failed:',err);active=false;cancelAnimationFrame(raf);const el=document.querySelector('#nw3d'),old=document.querySelector('#game'),b=document.querySelector('#nw3dToggle'),n=document.querySelector('#notice');if(el)el.style.display='none';if(old)old.style.display='block';if(b)b.textContent='3D RETRY';if(n)n.textContent='3D graphics could not run on this browser. The 2D city has been restored; refresh and try again.';}\nfunction frame(){if(!active)return;raf=requestAnimationFrame(frame);try{const t=performance.now()*.001;root.children.forEach(g=>g.traverse(o=>{if(o.userData.pulse)o.scale.setScalar(.85+.2*Math.sin(t*2.5));}));renderer.render(scene,camera);}catch(err){fail3D(err);}}
function setView(on){active=on;const el=document.querySelector('#nw3d');const old=document.querySelector('#game');if(el)el.style.display=on?'block':'none';if(old)old.style.display=on?'none':'block';if(on){if(!renderer){scene=new THREE.Scene();scene.background=new THREE.Color('#071522');scene.fog=new THREE.Fog('#071522',30,70);camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,150);renderer=new THREE.WebGLRenderer({canvas:el,antialias:false,alpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;root=new THREE.Group();scene.add(root);scene.add(new THREE.HemisphereLight('#b9edff','#172b42',2));const key=new THREE.DirectionalLight('#fff1d0',3);key.position.set(-12,24,10);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);const rim=new THREE.PointLight('#36bde9',45,35);rim.position.set(10,9,-10);scene.add(rim);camera.position.set(23,24,27);camera.lookAt(0,2,0);el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(!drag)return;angle-=(e.clientX-drag.x)*.008;tilt=Math.max(.35,Math.min(1.35,tilt+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};camera.position.set(Math.sin(angle)*distance,Math.sin(tilt)*distance,Math.cos(angle)*distance);camera.lookAt(0,2,0)});el.addEventListener('pointerup',()=>drag=null);el.addEventListener('wheel',e=>{distance=Math.max(17,Math.min(55,distance+e.deltaY*.025));camera.position.set(Math.sin(angle)*distance,Math.sin(tilt)*distance,Math.cos(angle)*distance);camera.lookAt(0,2,0)},{passive:true});window.addEventListener('resize',resize);}
 build();resize();camera.position.set(Math.sin(angle)*distance,Math.sin(tilt)*distance,Math.cos(angle)*distance);camera.lookAt(0,2,0);frame();}else{cancelAnimationFrame(raf);}}
async function boot3D(){
 const b=document.querySelector('#nw3dToggle');
 if(!b)return;
 try{
  try{THREE=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');}
  catch(first){THREE=await import('https://unpkg.com/three@0.170.0/build/three.module.js');}
  b.disabled=false;
  b.addEventListener('click',()=>{
   const on=document.querySelector('#nw3d')?.style.display!=='block';
   try{setView(on);b.textContent=on?'2D VIEW':'3D VIEW';}
   catch(err){fail3D(err);}
  });
 }catch(err){
  console.error('NEW WORLD could not load its 3D engine:',err);
  b.textContent='3D RETRY';const n=document.querySelector('#notice');if(n)n.textContent='3D engine could not load. Check connection, then tap 3D RETRY.';
  b.addEventListener('click',()=>location.reload());
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot3D,{once:true});else boot3D();
