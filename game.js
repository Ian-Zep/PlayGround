import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#c7e8ef');
scene.fog = new THREE.Fog('#d9eddc', 19, 53);
const camera = new THREE.PerspectiveCamera(42, 1, .1, 120);
const clock = new THREE.Clock();
const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;

scene.add(new THREE.HemisphereLight('#f6fff4', '#718a58', 2.05));
const sun = new THREE.DirectionalLight('#fff0cb', 3.15);
sun.position.set(-7, 13, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -18; sun.shadow.camera.right = 18; sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
sun.shadow.bias = -.00025; sun.shadow.normalBias = .035; scene.add(sun);
const fill = new THREE.DirectionalLight('#d9f4ed', .72); fill.position.set(8, 5, -9); scene.add(fill);

function mat(color, roughness=.85, extra={}) { return new THREE.MeshStandardMaterial({ color, roughness, ...extra }); }
const grassMat = mat('#7fad64');
const ground = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), grassMat);
ground.rotation.x = -Math.PI/2; ground.position.y = -.08; ground.receiveShadow = true; scene.add(ground);
// Fine blades and soft variations give the lawn a little life without obscuring play.
const patchColors = ['#96bd72','#6f9c5e','#aac77c','#78a461'];
for(let i=0;i<130;i++){
  const patch = new THREE.Mesh(new THREE.CircleGeometry(.15+Math.random()*.38, 12), new THREE.MeshStandardMaterial({color:patchColors[i%patchColors.length],roughness:1,transparent:true,opacity:.2,depthWrite:false}));
  patch.rotation.x=-Math.PI/2; patch.position.set((Math.random()-.5)*38,-.055,(Math.random()-.5)*35); patch.scale.set(1,.4+Math.random()*.6,1); scene.add(patch);
}
const path = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), mat('#c4b995'));
path.rotation.x=-Math.PI/2; path.position.set(0,-.045,-12); scene.add(path);

function makeTree(x,z,scale=1){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(scale); scene.add(g);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.22,2.1,8),mat('#806548')); trunk.position.y=1.03; trunk.castShadow=true; g.add(trunk);
  const greens=['#6e9d67','#81a96a','#91b475'];
  for(let i=0;i<5;i++){
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.8+Math.random()*.35,1),mat(greens[i%3]));
    crown.position.set((Math.random()-.5)*1.1,2.2+Math.random()*1.25,(Math.random()-.5)*.8); crown.castShadow=true; crown.receiveShadow=true; g.add(crown);
  }
  return g;
}
for(const [x,z,s] of [[-8,-4,1.15],[8,-6,1.05],[-12,0,1.45],[12,2,1.4],[-7,-14,1.4],[7,-16,1.5],[-15,-13,1.8],[15,-14,1.9],[-4,-21,1.9],[4,-23,2]]) makeTree(x,z,s);
// Distant park hedge band.
for(let i=0;i<15;i++){
  const hedge=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,1),mat(i%2?'#6c985e':'#7ba46b'));
  hedge.position.set(-16+i*2.3,.55,-25+Math.random()*1.2); hedge.scale.set(1.3,.8,.65); hedge.castShadow=true; scene.add(hedge);
}
// Tiny meadow flowers are concentrated well outside the play lane.
for(let i=0;i<100;i++){
  const x=(Math.random()<.5?-1:1)*(4.7+Math.random()*8), z=-3+Math.random()*14;
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.018,.22,5),mat('#66894f'));
  stem.position.set(x,.1,z); scene.add(stem);
  const bloom=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),mat(['#fff1c6','#f0c1a8','#fff8ec'][i%3])); bloom.position.set(x,.23,z); scene.add(bloom);
}

// A friendly thrower at the far end of the lawn.
const person=new THREE.Group(); person.position.set(1.2,0,-8.2); person.rotation.y=.18; scene.add(person);
const shirt=mat('#d88662'), pants=mat('#526d68'), skin=mat('#d9a77f'), hair=mat('#574b3d');
function mesh(geo,material,parent,pos,scale){const m=new THREE.Mesh(geo,material);m.position.set(...pos);if(scale)m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
mesh(new THREE.CapsuleGeometry(.28,.65,5,10),shirt,person,[0,1.3,0],[1,.85,1]);
mesh(new THREE.SphereGeometry(.24,14,12),skin,person,[0,2.1,-.015],[.92,1,1]);
mesh(new THREE.SphereGeometry(.245,12,8),hair,person,[0,2.25,.04],[1,.62,1]);
for(const s of [-1,1]){
  mesh(new THREE.CylinderGeometry(.09,.12,.65,8),pants,person,[s*.16,.47,0]);
  mesh(new THREE.SphereGeometry(.13,10,8),mat('#e2dac7'),person,[s*.17,.11,-.06],[1,.55,1.3]);
}
const arm=mesh(new THREE.CylinderGeometry(.075,.1,.76,9),shirt,person,[.38,1.58,-.12]); arm.rotation.z=-1.03;
const forearm=mesh(new THREE.CylinderGeometry(.055,.075,.53,8),skin,person,[.66,1.82,-.15]); forearm.rotation.z=-1.12;
mesh(new THREE.SphereGeometry(.09,10,8),skin,person,[.81,2.02,-.16]);

// Soft projected landing marker.
const marker=new THREE.Group(); marker.position.y=-.018; scene.add(marker);
const ring=new THREE.Mesh(new THREE.CircleGeometry(.7,48),new THREE.MeshBasicMaterial({color:'#fff7db',transparent:true,opacity:.35,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.scale.set(1.45,.64,1); marker.add(ring);
const ring2=new THREE.Mesh(new THREE.RingGeometry(.53,.58,48),new THREE.MeshBasicMaterial({color:'#fff9e8',transparent:true,opacity:.82,side:THREE.DoubleSide})); ring2.rotation.x=-Math.PI/2; ring2.scale.set(1.45,.64,1); marker.add(ring2);
for(let i=0;i<4;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:'#fffbe9',transparent:true,opacity:.76})); const a=i*Math.PI/2; dot.position.set(Math.cos(a)*.78,.008,Math.sin(a)*.43); marker.add(dot);}

// A curly, groomed gray Standard Poodle, built from rounded anatomy and a dense field of curls.
const dog=new THREE.Group(); dog.scale.setScalar(1.16); scene.add(dog);
const dogBody=new THREE.Group(); dog.add(dogBody);
const coat=mat('#777c82',.92), coatLight=mat('#92969a',.91), coatDark=mat('#62686d',.94), muzzleMat=mat('#a3a4a2',.94), noseMat=mat('#252a2b',.4), eyeMat=mat('#171b1c',.22), whiteEye=mat('#fff8e9',.28), mouthMat=mat('#343033',.8);
function ballMesh(parent,pos,scale,material,seg=18){const m=new THREE.Mesh(new THREE.SphereGeometry(1,seg,Math.max(10,Math.floor(seg*.7))),material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
ballMesh(dogBody,[0,.86,.12],[.52,.62,.91],coat,24); // deep chest and barrel
ballMesh(dogBody,[0,1.13,-.39],[.49,.62,.48],coat,22); // shoulder rise
ballMesh(dogBody,[0,1.32,-.72],[.43,.44,.47],coatLight,22); // head
// Dense little curls conforming to ellipsoids. Instancing keeps the coat light enough for mobile.
function curlField(parent,center,radii,count,size,material,seed=1){
  let q=seed; const rand=()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};
  const geo=new THREE.SphereGeometry(1,7,6), inst=new THREE.InstancedMesh(geo,material,count); inst.castShadow=true; inst.receiveShadow=true;
  const dummy=new THREE.Object3D();
  for(let i=0;i<count;i++){
    const u=rand()*2-1, a=rand()*Math.PI*2, k=Math.sqrt(1-u*u);
    dummy.position.set(center[0]+radii[0]*k*Math.cos(a),center[1]+radii[1]*u,center[2]+radii[2]*k*Math.sin(a));
    const s=size*(.72+rand()*.65); dummy.scale.set(s*(.85+rand()*.3),s,s); dummy.rotation.set(rand()*Math.PI,rand()*Math.PI,rand()*Math.PI); dummy.updateMatrix(); inst.setMatrixAt(i,dummy.matrix);
  }
  parent.add(inst); return inst;
}
curlField(dogBody,[0,.86,.12],[.53,.61,.92],510,.043,coat,21);
curlField(dogBody,[0,1.13,-.39],[.49,.61,.49],310,.041,coatLight,31);
curlField(dogBody,[0,1.32,-.72],[.435,.445,.47],250,.039,coatLight,44);
// Floppy, curly ears and unmistakable rounded topknot.
for(const s of [-1,1]){
  const ear=ballMesh(dogBody,[s*.39,1.25,-.53],[.2,.37,.16],coatDark,16); ear.rotation.z=s*.16;
  curlField(dogBody,[s*.39,1.25,-.53],[.205,.36,.165],76,.036,coat,66+s);
}
ballMesh(dogBody,[0,1.68,-.65],[.27,.28,.28],coatLight,18);
curlField(dogBody,[0,1.68,-.65],[.27,.27,.27],120,.039,coatLight,53);
// Muzzle, soft jawline, nose and expressive dark eyes.
ballMesh(dogBody,[0,1.16,-1.03],[.28,.2,.39],muzzleMat,18);
ballMesh(dogBody,[0,1.075,-1.02],[.235,.11,.32],mouthMat,16);
const jaw=ballMesh(dogBody,[0,1.04,-1.04],[.23,.075,.3],muzzleMat,16);
ballMesh(dogBody,[0,1.26,-1.34],[.13,.105,.14],noseMat,16);
for(const s of [-1,1]){
  ballMesh(dogBody,[s*.25,1.47,-1.015],[.088,.095,.055],whiteEye,12);
  ballMesh(dogBody,[s*.258,1.47,-1.061],[.052,.065,.037],eyeMat,12);
  ballMesh(dogBody,[s*.275,1.492,-1.09],[.018,.02,.012],mat('#ffffff',.1),8);
}
// Four sturdy, animated legs with the traditional ankle pom-poms.
const legs=[];
for(const x of [-.32,.32]) for(const z of [-.48,.65]){
  const pivot=new THREE.Group(); pivot.position.set(x,.78,z); dogBody.add(pivot);
  const upper=mesh(new THREE.CapsuleGeometry(.13,.34,4,9),coat,pivot,[0,-.27,0],[1,.95,1]);
  const knee=ballMesh(pivot,[0,-.48,0],[.125,.14,.13],coat,12);
  const lower=mesh(new THREE.CylinderGeometry(.085,.105,.36,9),coat,pivot,[0,-.66,0]);
  ballMesh(pivot,[0,-.82,-.005],[.18,.18,.18],coatLight,14);
  curlField(pivot,[0,-.82,-.005],[.18,.18,.18],26,.034,coatLight,Math.round((x+1)*20+(z+1)*30));
  ballMesh(pivot,[0,-1.0,-.06],[.16,.11,.23],coat,12);
  legs.push({pivot,x,z,phase:(x<0?0:Math.PI)+(z>0?Math.PI:0)});
}
// Upright plume tail with a bouncing pom at the tip.
const tail=new THREE.Group(); tail.position.set(0,1.22,.78); dogBody.add(tail); tail.rotation.x=-.8;
mesh(new THREE.CylinderGeometry(.075,.11,.48,10),coat,tail,[0,.22,.02]);
ballMesh(tail,[0,.49,.02],[.23,.25,.23],coatLight,16);
curlField(tail,[0,.49,.02],[.23,.24,.23],70,.039,coatLight,102);

// The green ball has subtle felt speckle and a curved ivory seam.
const texCanvas=document.createElement('canvas'); texCanvas.width=256; texCanvas.height=128;
const tx=texCanvas.getContext('2d'); tx.fillStyle='#c9df57'; tx.fillRect(0,0,256,128);
for(let i=0;i<1800;i++){const v=155+Math.random()*75;tx.fillStyle=`rgba(65,105,24,${.04+Math.random()*.12})`;tx.fillRect(Math.random()*256,Math.random()*128,1+Math.random()*2,1+Math.random()*2);}
tx.strokeStyle='#f8f2d6';tx.lineWidth=7;tx.beginPath();tx.moveTo(-20,25);tx.bezierCurveTo(55,122,185,122,276,24);tx.stroke();tx.beginPath();tx.moveTo(-20,104);tx.bezierCurveTo(65,8,190,8,276,104);tx.stroke();
const ballTexture=new THREE.CanvasTexture(texCanvas); ballTexture.colorSpace=THREE.SRGBColorSpace;
const tennisBall=new THREE.Mesh(new THREE.SphereGeometry(.19,24,18),new THREE.MeshStandardMaterial({map:ballTexture,roughness:.72})); tennisBall.castShadow=true; tennisBall.receiveShadow=true; scene.add(tennisBall);
const ballShadow=new THREE.Mesh(new THREE.CircleGeometry(.24,28),new THREE.MeshBasicMaterial({color:'#3c5836',transparent:true,opacity:.2,depthWrite:false})); ballShadow.rotation.x=-Math.PI/2; ballShadow.position.y=-.025; scene.add(ballShadow);

// Gentle ambient details: a few distant clouds made of soft, bright puffs.
const cloudMat=new THREE.MeshBasicMaterial({color:'#f9fff3',transparent:true,opacity:.48});
for(const [x,y,z,s] of [[-9,8,-20,1.2],[1,9,-24,1.5],[10,7,-19,1.1]]){
  const cloud=new THREE.Group(); cloud.position.set(x,y,z); scene.add(cloud);
  for(let i=0;i<4;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.75,12,8),cloudMat);puff.position.set(i*.65-.9,Math.sin(i*2)*.12,0);puff.scale.set(1.35,.55,.65);cloud.add(puff);}
}

const state={score:0,streak:0,mode:'waiting',throwTimer:1.6,elapsed:0,jumpV:0,groundY:0,ballV:new THREE.Vector3(),land:new THREE.Vector3(0,0,3),heldTime:0,throws:0,catchFlash:0,missFlash:0};
dog.position.set(0,0,3.2);
const drag={active:false,id:null,startX:0,startY:0,dx:0,dy:0,length:0};
const gameShell=document.querySelector('.game-shell');
function stopDrag(e){if(!drag.active||e.pointerId!==drag.id)return;drag.active=false;drag.id=null;drag.dx=drag.dy=drag.length=0;document.body.classList.remove('dragging');}
gameShell.addEventListener('pointerdown',e=>{if(e.target.closest('button,a')||e.clientY<innerHeight*.46)return;e.preventDefault();drag.active=true;drag.id=e.pointerId;drag.startX=e.clientX;drag.startY=e.clientY;drag.dx=drag.dy=drag.length=0;gameShell.setPointerCapture(e.pointerId);document.body.classList.add('dragging');});
gameShell.addEventListener('pointermove',e=>{if(!drag.active||e.pointerId!==drag.id)return;e.preventDefault();drag.dx=e.clientX-drag.startX;drag.dy=e.clientY-drag.startY;drag.length=Math.hypot(drag.dx,drag.dy);});
gameShell.addEventListener('pointerup',stopDrag);gameShell.addEventListener('pointercancel',stopDrag);gameShell.addEventListener('lostpointercapture',stopDrag);
window.addEventListener('blur',()=>{drag.active=false;drag.dx=drag.dy=drag.length=0;document.body.classList.remove('dragging');});
let soundEnabled=true, audioCtx=null;
function tone(freq,duration=.11,type='sine',volume=.045){if(!soundEnabled)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);}catch{}}


// Jumping is fully automatic; touch input is used only for steering.
document.querySelector('#soundButton').addEventListener('click',e=>{soundEnabled=!soundEnabled;e.currentTarget.innerHTML=soundEnabled?'♫ <span>SOUND ON</span>':'♫ <span>SOUND OFF</span>';if(soundEnabled)tone(660,.1);});

const mouthLocal=new THREE.Vector3(0,1.19,-1.38), mouthWorld=new THREE.Vector3();
const tmp=new THREE.Vector3();
function startThrow(){
  state.throws++;
  const difficulty=Math.min(1,(state.throws-1)/14);
  const dogX=dog.position.x, dogZ=dog.position.z;
  const spread=1.45+difficulty*2.5;
  const zSpread=.35+difficulty*1.1;
  const targetX=clamp(dogX+(Math.random()*2-1)*spread,-5.7,5.7);
  // Account for the long flight: the ball crosses muzzle height near the end of its arc.
  const targetZ=clamp(dogZ-.42+(Math.random()*2-1)*zSpread,.5,6.3);
  const startX=1.2+(Math.random()-.5)*.5, startZ=-7.65;
  const flight=1.62+(Math.random()-.5)*.2+difficulty*(Math.random()*.32-.07);
  const startY=1.95+difficulty*(Math.random()*.65);
  const gravity=9.8;
  const vy=(.19-startY+.5*gravity*flight*flight)/flight;
  const target=new THREE.Vector3(targetX,.19,targetZ);
  state.land.copy(target); marker.position.set(targetX,0,targetZ); marker.visible=true;
  tennisBall.position.set(startX,startY,startZ); tennisBall.rotation.set(0,0,0); tennisBall.visible=true;
  ballShadow.position.set(startX,-.025,startZ); ballShadow.visible=true;
  state.ballV.set((targetX-startX)/flight,vy,(targetZ-startZ)/flight);
  state.elapsed=0;state.mode='flying';state.throwTimer=0;
  document.querySelector('#throwNote').classList.remove('hide');
  tone(520,.08,'triangle',.022);
}
function beginCatch(){
  state.mode='held';state.score++;state.streak++;state.heldTime=0;state.catchFlash=.85;
  document.querySelector('#score').textContent=String(state.score).padStart(2,'0');
  document.querySelector('#streak').textContent=state.streak;
  document.querySelector('#catchFlash').classList.add('show');
  document.querySelector('#throwNote').classList.add('hide');
  jaw.scale.y=.48;
  tone(740,.12,'sine',.055);setTimeout(()=>tone(990,.2,'sine',.045),90);
}
function resetMiss(){
  if(state.mode==='flying'){state.mode='bouncing';state.streak=0;document.querySelector('#streak').textContent='0';state.throwTimer=0;}
  document.querySelector('#throwNote').classList.add('hide');
}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<650?47:42;camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);resize();

function animateDog(dt,t,moving){
  const onGround=dog.position.y<.03;
  const speed=moving?1:0;
  for(const leg of legs){
    const stride=moving?Math.sin(t*11+leg.phase)*.58:Math.sin(t*2+leg.phase)*.035;
    leg.pivot.rotation.x=stride+(onGround?0:Math.sin(t*8+leg.phase)*.09);
  }
  dogBody.position.y=dog.position.y;
  dogBody.rotation.z=moving&&onGround?Math.sin(t*11)*.025:0;
  dogBody.rotation.x=moving&&onGround?Math.sin(t*11)*.025:0;
  const wag=state.mode==='held'?1.5:(moving?.75:.42);
  tail.rotation.z=Math.sin(t*(state.mode==='held'?15:7))*wag;
  tail.rotation.x=-.8+Math.sin(t*7)*.09;
  jaw.scale.y=mix(jaw.scale.y,1,Math.min(1,dt*7));
}

function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.035),t=clock.elapsedTime;
  // Drag direction is screen-relative. Screen distance sets speed, while release stops the dog.
  let dx=0,dz=0;
  if(drag.active&&drag.length>5){
    dx=drag.dx/drag.length;
    dz=drag.dy/drag.length;
  }
  const moving=drag.active&&drag.length>5;
  const dragSpeed=clamp((drag.length-5)/55,0,1);
  const walkSpeed=mix(1.8,5.2,dragSpeed);
  if(moving){
    dog.position.x=clamp(dog.position.x+dx*walkSpeed*dt,-7,7);
    dog.position.z=clamp(dog.position.z+dz*walkSpeed*dt,-1,8.2);
    const yaw=Math.atan2(dx,dz);
    dog.rotation.y=THREE.MathUtils.dampAngle(dog.rotation.y,yaw,10,dt);
  }

  // Jump automatically when the ball enters reachable arc proximity.
  if(state.mode==='flying'&&dog.position.y<=.015){
    const planar=tennisBall.position.clone();planar.y=0;
    const dogGround=dog.position.clone();dogGround.y=0;
    const ballClose=planar.distanceTo(dogGround)<1.65;
    const catchHeight=tennisBall.position.y>.58&&tennisBall.position.y<2.25;
    if(ballClose&&catchHeight&&!state.autoJump){state.autoJump=true;state.jumpV=6.4;tone(300,.09,'triangle',.025);}
  }
  if(state.mode!=='flying'&&dog.position.y<=.015)state.autoJump=false;
  state.jumpV-=15*dt;dog.position.y=Math.max(0,dog.position.y+state.jumpV*dt);if(dog.position.y===0&&state.jumpV<0)state.jumpV=0;
  animateDog(dt,t,moving);
  // Ball flight uses gravity and actual velocity; only the muzzle can score a catch.
  if(state.mode==='flying'){
    state.elapsed+=dt;state.ballV.y-=9.8*dt;tennisBall.position.addScaledVector(state.ballV,dt);
    tennisBall.rotation.x+=dt*8;tennisBall.rotation.z+=dt*10;
    ballShadow.position.x=tennisBall.position.x;ballShadow.position.z=tennisBall.position.z;ballShadow.material.opacity=clamp(.24-tennisBall.position.y*.022,.06,.2);
    dogBody.localToWorld(mouthWorld.copy(mouthLocal));
    if(tennisBall.position.distanceTo(mouthWorld)<.39&&tennisBall.position.y>.6){beginCatch();}
    else if(tennisBall.position.y<=.19){tennisBall.position.y=.19;resetMiss();}
  }else if(state.mode==='bouncing'){
    state.ballV.y-=9.8*dt;tennisBall.position.addScaledVector(state.ballV,dt);tennisBall.rotation.x+=dt*9;tennisBall.rotation.z+=dt*12;
    if(tennisBall.position.y<=.19){tennisBall.position.y=.19;if(state.ballV.y<-.7){state.ballV.y=-state.ballV.y*.37;state.ballV.x*=.8;state.ballV.z*=.8;tone(170,.05,'sine',.015);}else{state.ballV.y=0;state.ballV.x*=Math.pow(.16,dt);state.ballV.z*=Math.pow(.16,dt);}}
    ballShadow.position.x=tennisBall.position.x;ballShadow.position.z=tennisBall.position.z;ballShadow.material.opacity=.19;
    if(Math.hypot(state.ballV.x,state.ballV.z)<.2&&state.ballV.y===0){state.throwTimer+=dt;if(state.throwTimer>1.05){tennisBall.visible=false;ballShadow.visible=false;marker.visible=false;state.mode='waiting';state.throwTimer=.55;}}
  }else if(state.mode==='held'){
    state.heldTime+=dt;dogBody.localToWorld(mouthWorld.copy(mouthLocal));tennisBall.position.copy(mouthWorld);tennisBall.position.y-=.03;tennisBall.rotation.set(0,0,0);
    ballShadow.position.set(dog.position.x,-.025,dog.position.z);ballShadow.material.opacity=.1;
    if(state.heldTime>1.35){state.mode='waiting';state.throwTimer=.75;tennisBall.visible=false;ballShadow.visible=false;marker.visible=false;}
  }else{
    state.throwTimer-=dt;if(state.throwTimer<=0)startThrow();
  }
  if(state.catchFlash>0){state.catchFlash-=dt;if(state.catchFlash<=0)document.querySelector('#catchFlash').classList.remove('show');}
  // Camera trails the dog while keeping the incoming arc in the broad play view.
  const camX=dog.position.x*.32+2.2, camZ=dog.position.z+16;
  camera.position.x=mix(camera.position.x,camX,1-Math.exp(-dt*2.3));
  camera.position.y=mix(camera.position.y,8.2,1-Math.exp(-dt*2));
  camera.position.z=mix(camera.position.z,camZ,1-Math.exp(-dt*2.2));
  camera.lookAt(dog.position.x*.2+.1,1.2,dog.position.z-1.4);
  // Let the sky and trees breathe a little, and keep the marker easy to spot.
  marker.children[0].material.opacity=.25+Math.sin(t*3)*.06;
  renderer.render(scene,camera);
}
frame();
