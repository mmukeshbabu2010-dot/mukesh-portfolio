import * as THREE from 'three';
import { gsap } from 'gsap';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#scene');
const fallback = $('#fallback');
const loading = $('#loading');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width:760px)').matches;
const C = { carbon:0x151719, graphite:0x252a2d, gunmetal:0x454d51, steel:0x858d91, silver:0xd9dedf, lime:0xc7f000 };
const clock = new THREE.Clock();
let scene, camera, renderer, pmrem, envTexture, raycaster, pointer;
let desk, monitor, started=false, free=false, stopIndex=0, drag=null, dragged=false;
let clickables=[], hovered=null, frame=0;
const target = new THREE.Vector3(0,1.15,0);
const spherical = new THREE.Spherical(19,1.08,0);
const stops = [
 {name:'THE WORKBENCH',cam:[14,11,18],look:[0,1.1,0]},
 {name:'OQERUN OS',cam:[-8,6,10],look:[-5,.9,-1.5]},
 {name:'RIGCRAFT 3D',cam:[-3,5,13],look:[-1.7,.8,2]},
 {name:'PHANTOMX OS',cam:[4,5,13],look:[2.1,.8,2]},
 {name:'OQERUN STORE',cam:[9,6,9],look:[5,.8,-1.5]},
 {name:'ABOUT',cam:[10,5,-1],look:[5,.9,-3]},
 {name:'EXPERIENCE',cam:[4,5,-9],look:[1.8,.9,-3.8]},
 {name:'AI LAB',cam:[-4,5,-9],look:[-1.8,.9,-3.8]},
 {name:'EDUCATION & CONTACT',cam:[-10,5,-1],look:[-5,.9,-3]}
];
const material=(color,roughness=.42,metalness=.72,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:1.15,...extra});
function box(parent,size,pos,mat,opts={}){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);mesh.position.set(...pos);mesh.castShadow=false;mesh.receiveShadow=false;parent.add(mesh);if(opts.hit)mesh.userData.payload=opts.hit;return mesh}
function cylinder(parent,r1,r2,h,pos,mat,segments=20){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat);mesh.position.set(...pos);parent.add(mesh);return mesh}
function texture(title,subtitle){
 const c=document.createElement('canvas');c.width=768;c.height=384;const x=c.getContext('2d');
 x.fillStyle='#151719';x.fillRect(0,0,c.width,c.height);
 x.fillStyle='#c7f000';x.fillRect(0,0,12,c.height);
 x.strokeStyle='#454d51';x.lineWidth=3;x.strokeRect(24,24,720,336);
 x.fillStyle='#c7f000';x.font='600 23px monospace';x.fillText(subtitle.toUpperCase().slice(0,38),54,88);
 x.fillStyle='#d9dedf';x.font='600 54px Arial';let t=title.length>22?title.slice(0,21)+'…':title;x.fillText(t,54,190);
 x.fillStyle='#858d91';x.font='20px monospace';x.fillText('SELECT MODULE  /  WORKBENCH',54,292);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer?.capabilities.getMaxAnisotropy?.()||1);return tex;
}
function screen(parent,title,subtitle,size=[1.8,1.02],pos=[0,.1,.18]){
 const tex=texture(title,subtitle);
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(...size),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
 mesh.position.set(...pos);parent.add(mesh);return mesh;
}
function addInteractive(group,data){
 group.traverse(o=>{if(o.isMesh){o.userData.payload=data;clickables.push(o)}});
 group.userData.payload=data;return group;
}
function addScrew(parent,x,y,z){
 const screw=cylinder(parent,.035,.035,.018,[x,y,z],material(C.steel,.28,.86),12);
 screw.rotation.x=Math.PI/2;
 const slot=box(parent,[.045,.006,.008],[x,y,z+.012],material(C.carbon,.65,.3));
 return screw;
}
function buildDesk(){
 desk=new THREE.Group();scene.add(desk);
 const top=material(C.graphite,.34,.62),edge=material(C.steel,.3,.88),frame=material(C.gunmetal,.4,.8),rubber=material(C.carbon,.82,.08);
 box(desk,[15,.48,9],[0,.12,0],top);
 box(desk,[15,.08,9],[0,-.16,0],edge);
 box(desk,[14.7,.035,8.7],[0,.38,0],material(C.gunmetal,.52,.48));
 for(const x of [-6.7,6.7])for(const z of [-3.7,3.7]){
   box(desk,[.24,2.35,.24],[x,-1.25,z],frame);
   box(desk,[.58,.08,.72],[x,-2.43,z],rubber);
 }
 box(desk,[13.5,.16,.28],[0,-.82,-3.85],frame);
 box(desk,[13.5,.16,.28],[0,-.82,3.85],frame);
 for(const x of [-7.15,7.15]){box(desk,[.16,.16,7.6],[x,-.82,0],frame)}
 for(const x of [-7.15,7.15])for(const z of [-4.1,4.1])addScrew(desk,x,.38,z);
 // Rear cable channel and a few restrained cable runs.
 box(desk,[11,.18,.5],[0,.52,-4.05],frame);
 for(let i=0;i<3;i++){const cable=new THREE.Mesh(new THREE.TorusGeometry(.28,.035,6,24,Math.PI),rubber);cable.rotation.z=Math.PI/2;cable.position.set(-4.8+i*.55,.55,-4.1);desk.add(cable)}
 // Compact keyboard: instanced keycaps keep draw calls low.
 const keyboard=new THREE.Group();keyboard.position.set(0,.43,2.65);desk.add(keyboard);
 box(keyboard,[4.2,.16,1.42],[0,0,0],rubber);
 const keyGeo=new THREE.BoxGeometry(.25,.075,.25),keyMat=material(C.steel,.58,.32);
 const count=48,inst=new THREE.InstancedMesh(keyGeo,keyMat,count),dummy=new THREE.Object3D();
 for(let i=0;i<count;i++){const row=Math.floor(i/16),col=i%16;dummy.position.set(-1.82+col*.24,.105,-.48+row*.43);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)}
 keyboard.add(inst);
 box(keyboard,[.8,.045,.24],[.12,.11,.49],material(C.gunmetal,.55,.35));
 // Monitor stand and display.
 const stand=material(C.steel,.28,.86),bezel=material(C.carbon,.32,.65);
 box(desk,[.42,.65,.42],[0,.83,-3.15],stand);
 box(desk,[2.6,.12,1.1],[0,.53,-3.15],frame);
 monitor=new THREE.Group();monitor.position.set(0,2.15,-3.2);desk.add(monitor);
 box(monitor,[5.9,3.25,.28],[0,0,0],bezel);
 box(monitor,[5.72,3.06,.035],[0,0,.16],material(C.graphite,.5,.2));
 screen(monitor,'WORKBENCH','MUKESH BABU / PERSONAL PORTFOLIO',[5.42,2.78],[0,0,.19]);
 // Small lime power indicator.
 const led=new THREE.Mesh(new THREE.CircleGeometry(.045,16),new THREE.MeshBasicMaterial({color:C.lime}));led.position.set(2.76,-1.48,.2);monitor.add(led);
}
function createModule(data,pos,size=[2.45,.68,1.9],shape='flat'){
 const g=new THREE.Group();g.position.set(...pos);desk.add(g);
 const body=material(C.gunmetal,.34,.82),top=material(C.graphite,.38,.66),silver=material(C.steel,.25,.9),dark=material(C.carbon,.7,.16);
 const [w,h,d]=size;
 box(g,[w,h,d],[0,h/2,0],body,{hit:data});
 box(g,[w-.12,.08,d-.12],[0,h+.025,0],top,{hit:data});
 // Front fascia and inset screen.
 box(g,[w-.22,.16,.035],[0,h*.55,d/2+.01],silver);
 const panel=box(g,[w*.72,h*.45,.025],[0,h*.56,d/2+.035],dark,{hit:data});
 screen(g,data.short||data.title,data.kind||'PROJECT MODULE',[w*.68,h*.38],[0,h*.56,d/2+.052]);
 // Fasteners and one unmistakable accent status light.
 for(const x of [-w/2+.13,w/2-.13])addScrew(g,x,h+.08,-d/2+.13);
 const led=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshBasicMaterial({color:C.lime}));led.position.set(w/2-.2,h+.1,d/2-.2);g.add(led);
 // Variant-specific hardware details.
 if(shape==='tower'){
  for(let i=0;i<3;i++)cylinder(g,.12,.12,.045,[-w*.28+i*.28,h+.1,-d*.28],silver,16).rotation.x=Math.PI/2;
  box(g,[.14,h*.52,.08],[w/2+.03,h*.55,0],silver);
 }else if(shape==='cartridge'){
  box(g,[w*.45,.12,d*.48],[0,h+.12,0],silver);
  for(let i=0;i<5;i++)box(g,[.06,.045,.24],[-.42+i*.21,h+.2,0],dark);
 }else if(shape==='board'){
  for(let i=0;i<4;i++){const chip=box(g,[.28,.08,.28],[-.58+i*.38,h+.1,-.2],silver);chip.rotation.y=.2}
  for(let i=0;i<5;i++)box(g,[.035,.04,.48],[w*.35,h+.08,-.55+i*.22],material(C.lime,.5,.15));
 }
 addInteractive(g,data);return g;
}
const projects=[
 {short:'OQERUN OS',title:'Oqerun OS',kind:'SOFTWARE / SYSTEMS',kicker:'PROJECT / 01 · SOFTWARE',description:'A browser-native OS-style project with a cloud backend. Explore its desktop-like interface and system experience.',links:[['VIEW PROJECTS','./projects.html'],['GITHUB PROFILE','https://github.com/mmukeshbabu2010-dot']]},
 {short:'RIGCRAFT 3D',title:'RigCraft 3D',kind:'3D / PC CONFIGURATOR',kicker:'PROJECT / 02 · 3D CONFIGURATION',description:'A 3D PC configurator with a limited catalogue and compatibility checks. The experience focuses on visual assembly and component selection.',links:[['VIEW PROJECTS','./projects.html'],['GITHUB PROFILE','https://github.com/mmukeshbabu2010-dot']]},
 {short:'PHANTOMX',title:'PhantomX OS',kind:'BROWSER CYBERDECK',kicker:'PROJECT / 03 · WEB INTERFACE',description:'A browser-based cyberdeck launcher—not a standalone operating system. It presents a focused, desktop-inspired launch experience.',links:[['VIEW PROJECTS','./projects.html'],['GITHUB PROFILE','https://github.com/mmukeshbabu2010-dot']]},
 {short:'OQERUN STORE',title:'Oqerun Store',kind:'APP CATALOGUE / CLIENT',kicker:'PROJECT / 04 · SOFTWARE',description:'An app catalogue and client. Its native installation bridge is still pending, so this portfolio does not present native installation as completed.',links:[['VIEW PROJECTS','./projects.html'],['GITHUB PROFILE','https://github.com/mmukeshbabu2010-dot']]}
];
const sections=[
 {short:'ABOUT',title:'About Mukesh',kind:'PROFILE / IDENTITY',kicker:'PORTFOLIO / ABOUT',description:'A little context behind the work: interests, values, current learning and the person building these experiments.',links:[['ABOUT ME','./about.html']]},
 {short:'EXPERIENCE',title:'Experience',kind:'TIMELINE / JOURNEY',kicker:'PORTFOLIO / EXPERIENCE',description:'A timeline of independent work, responsibilities and experiences shaping this portfolio.',links:[['VIEW EXPERIENCE','./experience.html']]},
 {short:'AI / COMPUTE',title:'AI Lab',kind:'EXPERIMENTS / LEARNING',kicker:'PORTFOLIO / AI LAB',description:'Experiments and learning notes around artificial intelligence, practical tools and the engineering behind useful systems.',links:[['VISIT AI LAB','./ai-lab.html']]},
 {short:'EDUCATION',title:'Education',kind:'LEARNING / STUDIES',kicker:'PORTFOLIO / EDUCATION',description:'Academic background and the learning journey behind the projects in this collection.',links:[['VIEW EDUCATION','./education.html']]},
 {short:'CONTACT',title:'Contact',kind:'COMMUNICATION / LINKS',kicker:'PORTFOLIO / CONTACT',description:'For project questions, collaboration ideas or a useful resource to share, reach out through email or LinkedIn.',links:[['SEND EMAIL','mailto:mmukeshbabu.2010@gmail.com'],['LINKEDIN','https://linkedin.com/in/mukesh-babu']]}
];
function buildModules(){
 const positions=[[-5.25,.43,-1.2],[-1.85,.43,1.15],[1.75,.43,1.15],[5.15,.43,-1.2]];
 createModule(projects[0],positions[0],[2.45,.62,1.85],'tower');
 createModule(projects[1],positions[1],[2.5,.56,1.9],'board');
 createModule(projects[2],positions[2],[2.5,.56,1.9],'flat');
 createModule(projects[3],positions[3],[2.45,.62,1.85],'cartridge');
 const extra=[[-6.05,.43,2.45],[-3.25,.43,-3.1],[0,.43,-4.8],[3.25,.43,-3.1],[6.05,.43,2.45]];
 sections.forEach((d,i)=>createModule(d,extra[i],[2.05,.48,1.45],i===2?'board':'cartridge'));
}
function setupEnvironment(){
 pmrem=new THREE.PMREMGenerator(renderer);
 const room=new RoomEnvironment(renderer);
 envTexture=pmrem.fromScene(room,.04).texture;
 scene.environment=envTexture;
 room.dispose();
 pmrem.dispose();
 pmrem=null;
}
function init(){
 if(!canvas||!window.WebGLRenderingContext)throw new Error('WebGL is not available');
 scene=new THREE.Scene();scene.background=new THREE.Color(C.carbon);scene.fog=new THREE.Fog(C.carbon,28,58);
 camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);camera.position.set(14,11,18);camera.lookAt(target);
 renderer=new THREE.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(innerWidth,innerHeight,false);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=false;
 setupEnvironment();
 scene.add(new THREE.HemisphereLight(0xd9dedf,0x252a2d,1.35));
 const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(-7,12,8);scene.add(key);
 const rim=new THREE.DirectionalLight(0x9ba6aa,.75);rim.position.set(8,7,-8);scene.add(rim);
 buildDesk();buildModules();
 raycaster=new THREE.Raycaster();pointer=new THREE.Vector2();
 addEventListener('resize',resize);
 document.addEventListener('visibilitychange',visibilityChange);
 canvas.addEventListener('webglcontextlost',contextLost,false);
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);canvas.addEventListener('click',canvasClick);canvas.addEventListener('wheel',wheel,{passive:false});
 $('#play').addEventListener('click',enterWorkbench);$('#skip').addEventListener('click',skipIntro);
 $('#prev').addEventListener('click',()=>goStop((stopIndex+stops.length-1)%stops.length));$('#next').addEventListener('click',()=>goStop((stopIndex+1)%stops.length));
 $('#mode').addEventListener('click',toggleMode);$('#panel-close').addEventListener('click',closePanel);$('#help').addEventListener('click',toggleHelp);$('#help-close').addEventListener('click',toggleHelp);
 document.addEventListener('keydown',keyDown);
 fallback.style.display='none';loading.textContent='WORKBENCH READY';invalidate();
}
function resize(){if(!camera||!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.setSize(innerWidth,innerHeight,false);invalidate()}
function visibilityChange(){if(document.hidden){if(frame){cancelAnimationFrame(frame);frame=0}}else invalidate()}
function contextLost(e){e.preventDefault();showFallback(new Error('WebGL context lost'))}
function invalidate(){if(!renderer||!scene||!camera||document.hidden||frame)return;frame=requestAnimationFrame(()=>{frame=0;if(renderer&&scene&&camera)renderer.render(scene,camera)})}
function reveal(){ $('#intro').hidden=true;$('#hud').hidden=false;$('#footer').hidden=false;loading.style.display='none';}
function enterWorkbench(){if(started)return;started=true;reveal();const s=stops[0];gsap.to(camera.position,{x:s.cam[0],y:s.cam[1],z:s.cam[2],duration:reduced?0:1.25,ease:'power2.inOut',onUpdate:invalidate,onComplete:invalidate});gsap.to(target,{x:s.look[0],y:s.look[1],z:s.look[2],duration:reduced?0:1.25,ease:'power2.inOut',onUpdate:()=>{camera.lookAt(target);invalidate()},onComplete:invalidate});stopIndex=0;updateHud();invalidate()}
function skipIntro(){if(started)return;started=true;reveal();stopIndex=0;camera.position.set(...stops[0].cam);target.set(...stops[0].look);camera.lookAt(target);updateHud();invalidate()}
function updateHud(){$('#place-name').textContent=stops[stopIndex].name;$('#place-count').textContent=String(stopIndex+1).padStart(2,'0')+' / '+String(stops.length).padStart(2,'0')}
function goStop(i){if(!started)return;stopIndex=i;free=false;$('#mode').textContent='FREE EXPLORE';updateHud();closePanel();const s=stops[i],d=reduced?0:1.05;gsap.to(camera.position,{x:s.cam[0],y:s.cam[1],z:s.cam[2],duration:d,ease:'power2.inOut',onUpdate:invalidate,onComplete:invalidate});gsap.to(target,{x:s.look[0],y:s.look[1],z:s.look[2],duration:d,ease:'power2.inOut',onUpdate:()=>{camera.lookAt(target);invalidate()},onComplete:invalidate});spherical.setFromVector3(camera.position.clone().sub(target));invalidate()}
function toggleMode(){free=!free;$('#mode').textContent=free?'GUIDED MODE':'FREE EXPLORE';if(free){spherical.setFromVector3(camera.position.clone().sub(target));$('#place-name').textContent='FREE EXPLORATION'}else goStop(stopIndex)}
function pointerDown(e){if(!started||!free||e.button!==0)return;drag={x:e.clientX,y:e.clientY};dragged=false;canvas.setPointerCapture?.(e.pointerId)}
function pointerUp(){drag=null}
function pointerMove(e){
 const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-(e.clientY-r.top)/r.height*2+1;
 if(drag&&free){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)dragged=true;spherical.theta-=dx*.004;spherical.phi=THREE.MathUtils.clamp(spherical.phi+dy*.003,.48,1.48);camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(spherical));camera.lookAt(target);invalidate();drag.x=e.clientX;drag.y=e.clientY;return}
 if(!started)return;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(clickables,false);hovered=hit.length?hit[0].object:null;canvas.style.cursor=hovered?'pointer':free?'grab':'default';
}
function canvasClick(e){if(!started)return;if(dragged){dragged=false;return;}const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-(e.clientY-r.top)/r.height*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(clickables,false);if(hit.length)openPanel(hit[0].object.userData.payload)}
function wheel(e){if(!started||!free)return;e.preventDefault();spherical.radius=THREE.MathUtils.clamp(spherical.radius+e.deltaY*.012,9,29);camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(spherical));camera.lookAt(target);invalidate()}
function openPanel(d){if(!d)return;$('#panel-kicker').textContent=d.kicker;$('#panel-title').textContent=d.title;$('#panel-description').textContent=d.description;const links=$('#panel-links');links.replaceChildren();(d.links||[]).forEach(([name,href])=>{const a=document.createElement('a');a.href=href;a.textContent=name+' ↗';if(/^https?:/.test(href)){a.target='_blank';a.rel='noopener noreferrer'}links.append(a)});$('#panel').hidden=false;$('#help-box').hidden=true}
function closePanel(){$('#panel').hidden=true}
function toggleHelp(){$('#help-box').hidden=!$('#help-box').hidden;$('#help').setAttribute('aria-expanded',String(!$('#help-box').hidden))}
function keyDown(e){if(e.key==='Escape'){closePanel();$('#help-box').hidden=true}if(!started||!free)return;if(e.key==='ArrowLeft')spherical.theta+=.06;if(e.key==='ArrowRight')spherical.theta-=.06;if(e.key==='ArrowUp')spherical.phi=THREE.MathUtils.clamp(spherical.phi-.04,.48,1.48);if(e.key==='ArrowDown')spherical.phi=THREE.MathUtils.clamp(spherical.phi+.04,.48,1.48);camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(spherical));camera.lookAt(target);invalidate()}
function showFallback(err){console.error('WORKBENCH initialisation failed:',err);if(canvas)canvas.style.display='none';if(loading)loading.style.display='none';if(fallback)fallback.style.display='block';if(frame){cancelAnimationFrame(frame);frame=0}if(renderer){renderer.dispose();renderer=null}if(envTexture){envTexture.dispose();envTexture=null}if(pmrem){pmrem.dispose();pmrem=null}}
try{init()}catch(err){showFallback(err)}
