(()=>{
// From dots to a place to a painting. Starts where vis.js stops (t=70). Counts are made live from the real dots; walls come from place.js, photos from the empty-street plates.
{
const S=SET,P=PLACE,T0=70,PAINT=61.5,MV=5.2,STAY=13,n3=(x,y,z)=>S.v3(x,y,z),gl3=S.gl,rad=Math.PI/180;
gl3.setPixelRatio(1);gl3.setSize(W*K,H*K,false);S.life.visible=false;gl3.shadowMap.autoUpdate=false;S.sc.fog=null;const FG=new T.Fog(0xffffff,1e5,2e5);
const bgc=document.createElement('canvas');bgc.width=480;bgc.height=270;const bgx=bgc.getContext('2d'),bgt=new T.CanvasTexture(bgc);bgt.colorSpace=T.SRGBColorSpace;S.sc.background=bgt;
const hex=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
// ---- dots, same size and colours as in the last piece, now in the same space as the walls
const N=order.length,dp=new Float32Array(N*3),dc=new Float32Array(N*3),dh=new Float32Array(N);order.forEach((p,i)=>{dp.set([p.x,p.z,-p.y],i*3);const m=p.c.match(/\d+/g);dc.set([m[0]/255,m[1]/255,m[2]/255],i*3)});
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));dg.setAttribute('col',new T.BufferAttribute(dc,3));dg.setAttribute('hit',new T.BufferAttribute(dh,1));
const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cap:{value:4},al:{value:1},k:{value:K}},vertexShader:`attribute vec3 col;attribute float hit;uniform float cap,k;varying vec3 c;varying float a,h;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float z=-m.z;h=hit;c=col;a=min(1.,42./z+.3);float r=clamp(74./z,1.35,cap)*(1.+.7*h);gl_PointSize=2.*r*k+2.;m.z+=.12+.004*z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform float al;varying vec3 c;varying float a,h;void main(){vec2 q=gl_PointCoord-.5;float d=length(q),w=fwidth(d);float o=1.-smoothstep(.47-w,.47,d);if(o<=0.)discard;gl_FragColor=vec4(mix(c,vec3(${[1,3,5].map(i=>(parseInt(COL.keep.substr(i,2),16)/255).toFixed(3)).join()}),h),o*mix(a,1.,h)*al);}`});
const dots=new T.Points(dg,dm);dots.frustumCulled=false;dots.renderOrder=20;S.sc.add(dots);
// ---- sheets that are tried against the dots
const gridT=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='rgba(190,214,255,.13)';x.fillRect(0,0,1024,1024);return c})();
function sheet(L,h){const c=document.createElement('canvas'),q=Math.min(64,2048/Math.max(L,h));c.width=L*q;c.height=h*q;const x=c.getContext('2d');x.fillStyle='rgba(150,190,255,.16)';x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(214,230,255,.55)';x.lineWidth=q*.035;for(let i=0;i<=L;i++){x.beginPath();x.moveTo(i*q,0);x.lineTo(i*q,c.height);x.stroke()}for(let i=0;i<=h;i++){x.beginPath();x.moveTo(0,c.height-i*q);x.lineTo(c.width,c.height-i*q);x.stroke()}x.strokeStyle='#fff';x.lineWidth=q*.16;x.strokeRect(0,0,c.width,c.height);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(L,h),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false}));m.renderOrder=10;m.visible=false;S.sc.add(m);m.L=L;m.h=h;return m}
const face=(id,i=0)=>{const b=P.buildings.find(b=>b.id===id),n=b.poly.length;return{a:b.poly[i],b:b.poly[(i+1)%n],h:b.h,id,src:b.src}};
const F=[face('orange'),face('blue'),face('blue',1),face('white'),face('curve'),face('sky',3)];F.forEach(f=>{f.L=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]);f.m=sheet(f.L,f.h);f.an=Math.atan2(f.b[1]-f.a[1],f.b[0]-f.a[0]);f.c=[(f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2]});
const gs=sheet(64,64);gs.rotation.x=-Math.PI/2;gs.position.copy(n3(4,18,0));
const place=(f,dy,da,ky=1)=>{const an=f.an+da,nx=-Math.sin(f.an),ny=Math.cos(f.an),c=[f.c[0]+nx*dy,f.c[1]+ny*dy];f.m.position.copy(n3(c[0],c[1],f.h*ky/2));f.m.rotation.y=an;f.m.scale.y=Math.max(.001,ky);return{c,an}};
function touch(c,an,L,h,e=.25){const ux=Math.cos(an),uy=Math.sin(an),o=[];order.forEach((p,i)=>{const x=p.x-c[0],y=p.y-c[1],u=x*ux+y*uy,v=-x*uy+y*ux;if(Math.abs(u)<L/2&&Math.abs(v)<e&&p.z>0&&p.z<h)o.push(i)});return o}
const flat=(z,e=.2)=>{const o=[];order.forEach((p,i)=>{if(Math.abs(p.z-z)<e&&Math.abs(p.x-4)<32&&Math.abs(p.y-18)<32)o.push(i)});return o};
F.forEach(f=>f.hit=touch(f.c,f.an,f.L,f.h));const G0=flat(0);
const TRY=[[-6,-.5],[2.4,.1],[-4.2,.38],[-1.9,-.42],[1.2,.3],[-.9,-.14],[0,0]],TT=[10.9,11.9,12.9,13.9,14.9,15.9,17];const tries=TRY.map(([dy,da])=>{const q=place(F[0],dy,da);return touch(q.c,q.an,F[0].L,F[0].h)});
window.COUNTS={ground:[-3,-2,-1,-.5,0].map(z=>[z,flat(z).length]),tries:tries.map(t=>t.length),faces:F.map(f=>[f.id,f.hit.length]),all:new Set([...G0,...F.flatMap(f=>f.hit)]).size,N};
// ---- the solid world: every part knows how well it is known
const items=[];S.world.children.forEach((k,i)=>{const src=m=>m.material.userData.src||'i';if(k.isGroup&&i<P.buildings.length)k.children.forEach(m=>items.push({o:m,src:src(m),c:P.buildings[i].poly[0],b:P.buildings[i].id}));else{let m=k;k.traverse(q=>{if(q.isMesh&&!m.isMesh)m=q});items.push({o:k,src:m.isMesh?src(m):'e',c:[k.position.x,-k.position.z],ground:i===P.buildings.length,strip:m.isMesh&&Math.abs(k.rotation.x+Math.PI/2)<.01&&!k.isGroup})}});
items.forEach(k=>{k.y=k.o.position.y;k.s=k.o.scale.y;k.flat=Math.abs(k.o.rotation.x+Math.PI/2)<.01;k.d=Math.hypot(k.c[0]-4,k.c[1]-14);k.t={m:0,e:2.6,i:5.1}[k.src]+Math.min(1.4,k.d*.016)});
const wm=new Set;S.world.traverse(o=>{if(o.isMesh)wm.add(o.material)});const CERT={m:'#0f8f80',e:'#c08a1c',i:'#b23a69'},lineM=[];S.world.traverse(o=>{if(o.isLineSegments)lineM.push(o.material)});const LM=lineM[0];
const clay=new T.Color('#c6c3bd'),tmpc=new T.Color;let lastMode='';
function look3(mode,x=0){ // x: from certainty colours to clay
  const key=mode==='world'?'w':'c';if(key!==lastMode){wm.forEach(m=>{m.map=key==='w'?m.userData.map||null:null;m.needsUpdate=true});lastMode=key}
  wm.forEach(m=>{if(key==='w')m.color.copy(m.userData.color||m.color);else m.color.set(CERT[m.userData.src]||CERT.i).lerp(clay,x)})}
function rise(t){items.forEach(k=>{const e=out(sp(t,k.t,k.t+.9));k.o.visible=e>0;if(k.flat){const m=k.o.material,q=sm(sp(t,k.t-.15,k.t+1.1));k.o.visible=q>0;if(m){m.transparent=q<1;m.opacity=q;m.depthWrite=q>=1}}else{const q=Math.max(.001,e);k.o.scale.y=k.s*q;k.o.position.y=k.y*q}})}
// ---- the photos on the walls
const tex=new T.Group;S.sc.add(tex);const loads=[];const pimg=async(u)=>{const i=await img(u),t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;t.needsUpdate=true;return t};
const TX=[['blue0','blue',0],['blue1','blue',1],['orange0','orange',0],['white0','white',0],['curve0','curve',0],['r40','r4',0],['sky3','sky',3]];
for(const[n,id,i]of TX)loads.push(pimg(`pictures/walls/${n}w.png`).then(t=>{const f=face(id,i),L=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]),an=Math.atan2(f.b[1]-f.a[1],f.b[0]-f.a[0]),m=new T.Mesh(new T.PlaneGeometry(L,f.h),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide}));
  const b=P.buildings.find(b=>b.id===id),cx=b.poly.reduce((s,p)=>s+p[0],0)/b.poly.length,cy=b.poly.reduce((s,p)=>s+p[1],0)/b.poly.length;let nx=Math.sin(an),ny=-Math.cos(an);const mx=(f.a[0]+f.b[0])/2,my=(f.a[1]+f.b[1])/2;if((cx-mx)*nx+(cy-my)*ny>0){nx=-nx;ny=-ny}
  m.position.copy(n3(mx+nx*.05,my+ny*.05,f.h/2-(id==='sky'?.0:0)));m.rotation.y=an;tex.add(m)}));
let gm;loads.push(pimg('pictures/walls/ground.jpg').then(async t=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),q=x.createRadialGradient(256,256,150,256,256,254);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(0,0,512,512);const al=new T.CanvasTexture(c);gm=new T.Mesh(new T.PlaneGeometry(70,68),new T.MeshBasicMaterial({map:t,alphaMap:al,transparent:true,depthWrite:false}));gm.rotation.x=-Math.PI/2;gm.position.copy(n3(5,16,.07));tex.add(gm)}));
let plate,PX;loads.push(img('pictures/plate.jpg').then(i=>plate=i),fetch('data/one-pixel.json').then(r=>r.json()).then(j=>{PX=j;PX.s=j.c.map((c,i)=>i).sort((a,b)=>lum(j.c[a])-lum(j.c[b]))}));const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
// ---- the two friends, as simple shapes, where the painting has them
const A15=15*rad,SS=(u,v,z)=>[1.5+u*Math.cos(A15)-v*Math.sin(A15),-2.9+u*Math.sin(A15)+v*Math.cos(A15),z],two=new T.Group;S.sc.add(two);
{const lam=c=>new T.MeshLambertMaterial({color:c}),mk=(u,v,ry,sk,top,leg,hair,tall)=>{const q=new T.Group,add=(ge,m,x,y,z)=>{const o=new T.Mesh(ge,m);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);q.add(o);return o};add(new T.CylinderGeometry(.19,.24,.8,10),lam(leg),0,.42,0);add(new T.CylinderGeometry(.17,.21,.56,10),lam(top),0,1.1,0);add(new T.SphereGeometry(.155,14,10),lam(sk),0,1.56,0);add(new T.SphereGeometry(.165,14,8,0,7,0,1.35),lam(hair),0,1.58,0);for(const s of[-1,1]){const a=add(new T.CylinderGeometry(.05,.05,.55,7),lam(s<0?sk:top),s*.26,1.1,0);a.rotation.z=s*.25}q.position.copy(n3(...SS(u,v,0)));q.rotation.y=ry;q.scale.setScalar(tall);two.add(q);return q};
 const r=mk(-.84,2.25,A15,'#8a5330','#f4efe2','#3a5f8a','#231a18',1),h=mk(.06,2.3,A15,'#b87c50','#5f8f45','#6e675c','#eeeae2',1.02);const um=new T.Mesh(new T.ConeGeometry(.72,.3,10,1,true),new T.MeshLambertMaterial({color:'#c8342c',side:T.DoubleSide,flatShading:true}));um.position.copy(n3(...SS(-.5,2.47,2.02)));um.castShadow=true;two.add(um);const st=new T.Mesh(new T.CylinderGeometry(.015,.015,1,6),lam('#777'));st.position.copy(n3(...SS(-.5,2.47,1.6)));two.add(st)
 // the same stall as in the painting, as plain boxes
 const g0=new T.Group;g0.position.copy(n3(1.5,-2.9,0));g0.rotation.y=A15;two.add(g0);const bx=(w,d,h,u,v,z,c,tilt=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),lam(c));o.castShadow=o.receiveShadow=true;o.position.set(u,z,-v);o.rotation.x=tilt;g0.add(o);return o},bam='#c9953f';
 for(const u of[-1.72,2.25])bx(.1,.1,2.5,u,1.52,1.25,bam);bx(5,.09,.09,.2,1.55,2.45,bam);bx(5,.08,.08,.2,.2,2.67,bam);for(let i=0;i<11;i++)bx(.06,3.38,.06,-2.2+i*.48,.27,2.68,bam,-.145*-1);bx(5.4,3.55,.03,.2,.25,2.76,'#8d9297',.145);bx(5.3,.03,.215,.2,1.9,2.35,'#0e7a4d');
 bx(2.1,.6,.05,1.35,.6,.9,'#8a5a2e');bx(2.16,.05,.1,1.35,.3,.87,'#0e7a6d');bx(.05,.62,.9,.33,.6,.45,'#0e7a6d');const cy=(r,h,u,v,z,c)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,16),lam(c));o.castShadow=true;o.position.set(u,z+h/2,-v);g0.add(o)};cy(.22,.02,.72,.55,.925,'#c9ced2');for(let i=0;i<6;i++)cy(.028,.088,.72+.125*Math.cos(i*Math.PI/3+.4),.55+.125*Math.sin(i*Math.PI/3+.4),.93,'#a5612f');[[1.12,.72],[1.34,.76],[1.56,.74],[1.78,.76]].forEach(([u,v],i)=>{cy(.09,.2,u,v,.92,['#d99a3d','#b5622a','#f0c95a','#e38b62'][i]);cy(.078,.04,u,v,1.13,'#c8202c')});
 [[-4.9,7.2,104],[4.7,9.6,72]].forEach(([x,y,a],i)=>{const r=S.make('rickshaw',i);r.position.copy(n3(x,y,0));r.rotation.y=a*rad;two.add(r);r.traverse(o=>{if(o.isMesh)o.castShadow=true})})}two.visible=false;
const swap=[];S.world.children.forEach((k,i)=>{if(i<P.buildings.length)return;const q=k.position,near=(x,y,r)=>Math.hypot(q.x-x,-q.z-y)<r;if(k.isGroup&&near(1.5,-2.9,.2)||k.geometry&&k.geometry.type==='BoxGeometry'&&(near(6.65,0,.5)||near(12.65,3.5,.5))||near(4.8,1.9,.3))swap.push(k)});const p3=swap.filter(k=>Math.hypot(k.position.x-4.8,-k.position.z-1.9)<.3);
// ---- camera
const CB0=D.cams.find(c=>c.id==='v111347/00035'),CBd=dirOf(CB0,960,540),bl=V.ad(CB0.c,CBd,18),fB=2*Math.atan(540/CB0.f)/rad;
const KEYS=[[1.5,[11.5,-13,10.5],[3.6,16,3.5],46],[5.9,[13.3,23.6,5.2],[8.2,30.3,6.2],46],[7.6,[12.6,23.2,5.5],[8.2,29.8,6.4],46],[10.4,[17,7,10],[7,25,4.6],46],[17.6,[13.6,3.6,9],[8,25,5.4],46],[20.6,[10,-9,12.5],[6.5,20,5],50],[23.6,[2,-20,20],[6,16,4],50],[27.6,[30,-24,30],[5,15,3],48],[31.2,[44,-6,33],[4,16,2],47],[35.2,CB0.c,bl,fB],[45.2,CB0.c,bl,fB],[48.6,[5.5,11,3.4],[13.5,30,6],52],[51.6,[21,15,8.5],[11,31.5,9.5],52],[54.6,[20,9,11],[-4,18,8],54],[57,[9.5,-9.5,13],[0,13,4],52],[59.4,[3,-14,7.6],[1.5,6,3],50],[PAINT,SS(.5,-4.5,1.22),SS(1.05,2.6,1.62),0]];
const fovL=l=>2*Math.atan(18*9/16/l)/rad;KEYS[KEYS.length-1][3]=fovL(31);
const EL=[.5,-4.5,1.22,1.05,2.6,1.62,31],EE=[-.34,-1.35,1.66,-.12,2.2,1.33,29.5];
function eye(t){ // smooth path through the keys: cubic with matched speeds, standing still where two keys repeat
  if(t>=PAINT){const q=t-PAINT,x=Math.min(1,q/(MV-.4)),u=.75*(1-(1-x)**2.2)+.25*sm(x),k=EL.map((a,i)=>mix(a,EE[i],u));return[SS(k[0],k[1],k[2]),SS(k[3],k[4],k[5]),fovL(k[6])]}
  let i=0;while(i<KEYS.length-2&&t>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],h=b[0]-a[0],x=cl((t-a[0])/h),fl=k=>[...k[1],...k[2],k[3]],A=fl(a),B=fl(b),sl=(p,q)=>{const P0=fl(p),Q0=fl(q);return P0.map((v,j)=>(Q0[j]-v)/(q[0]-p[0]))};const zero=A.map(()=>0),still=k=>k===0||k>=KEYS.length||['35.2','45.2'].includes(String(KEYS[k][0]));
  const d=k=>{if(still(k))return zero;if(k===KEYS.length-1){const e=.06,p=eye(PAINT+e),q=eye(PAINT);return[...p[0],...p[1],p[2]].map((v,j)=>(v-[...q[0],...q[1],q[2]][j])/e)}const l=sl(KEYS[k-1],KEYS[k]),r=sl(KEYS[k],KEYS[k+1]);return l.map((v,j)=>v*r[j]<=0?0:2*v*r[j]/(v+r[j]))},m0=d(i),m1=d(i+1),h0=2*x**3-3*x*x+1,h1=x**3-2*x*x+x,h2=-2*x**3+3*x*x,h3=x**3-x*x,o=A.map((v,j)=>h0*v+h1*h*m0[j]+h2*B[j]+h3*h*m1[j]);return[o.slice(0,3),o.slice(3,6),o[6]]}
function setEye(t){let f;if(t<1.5){f=setCam(T0+t);S.cam.position.copy(cam.position);S.cam.quaternion.copy(cam.quaternion);S.cam.fov=cam.fov}
  else{const[e,l,fo]=eye(t);S.cam.position.copy(n3(...e));S.cam.quaternion.copy(look(e,l));if(t>34&&t<46.5){const k=sm(sp(t,34,35.2))*(1-sm(sp(t,45.2,46.5)));S.cam.quaternion.slerp(quat(CB0),k)}S.cam.fov=fo}
  S.cam.aspect=W/H;S.cam.near=t>PAINT-1.5?.15:.3;S.cam.far=600;S.cam.updateProjectionMatrix();S.cam.updateMatrixWorld(true);cam.position.copy(S.cam.position);cam.quaternion.copy(S.cam.quaternion);cam.fov=S.cam.fov;cam.near=S.cam.near;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}
function bg(k){const q=bgx.createLinearGradient(0,0,0,270);if(k<1){const r=bgx.createRadialGradient(240,121,25,240,121,300);r.addColorStop(0,hex(COL.spaceLight,'#e6e6e2',k));r.addColorStop(1,hex(COL.spaceDark,'#b9c6d2',k));bgx.fillStyle=r}else{q.addColorStop(0,'#b4c5d6');q.addColorStop(.62,'#e9e7e1');q.addColorStop(1,'#d9d4ca');bgx.fillStyle=q}bgx.fillRect(0,0,480,270);bgt.needsUpdate=true}
const CAP4=FILM.captions["part 3"];
const hitset=(list,a)=>{for(const i of list)dh[i]=Math.max(dh[i],a)};
const draw3=()=>{gl3.render(S.sc,S.cam);g.globalAlpha=1;g.drawImage(gl3.domElement,0,0,W,H)};
const pad4=n=>String(n).padStart(4,'0');let PC={};const clip=async n=>{const u=`pictures/painted/${String(((n%120)+120)%120+1).padStart(3,'0')}.jpg`;return PC.u===u?PC.i:(PC={u,i:await img(u)}).i};
async function world(t){g.globalAlpha=1;setEye(t);dh.fill(0);const B=(a,b)=>sm(sp(t,a,b));
  const solid=t>22.6,photo=B(45.2,46.2),light=B(44.9,45.1),wipe=sp(t,58.5,60.3);
  dm.uniforms.cap.value=mix(4,15,B(1.5,4.5))-9*B(8,10)-2*B(20,23);dm.uniforms.al.value=1-.55*B(24,27)-.45*B(30,33);dots.visible=dm.uniforms.al.value>.01;
  // sheets
  gs.visible=t>7.8&&t<24.5;if(gs.visible){const z=mix(-3.2,0,out(sp(t,8,9.9)));gs.position.y=z;const h=flat(z);gs.material.opacity=(B(7.8,8.3))*(1-.55*B(10.2,11))*(1-B(23.2,24.4));if(t<11)hitset(h,1-B(10.2,10.9));world.n=h.length}
  F.forEach((f,i)=>{f.m.visible=false;if(i===0){if(t<10.3||t>24.5)return;f.m.visible=true;let k=0;while(k<6&&t>=TT[k+1]-.35)k++;let dy=TRY[0][0],da=TRY[0][1];for(let j=1;j<7;j++){const e=sm(sp(t,TT[j]-.45,TT[j]));dy=mix(dy,TRY[j][0],e);da=mix(da,TRY[j][1],e)}const q=place(f,dy,da,out(sp(t,10.3,10.8)));const h=touch(q.c,q.an,f.L,f.h);world.n2=h.length;if(t<22)hitset(h,t<17?1:1-.75*B(18.6,19.6)-.25*B(21,22));const lk=sp(t,17,17.7);f.m.material.opacity=(1-.4*B(18,19))*B(10.3,10.9);f.m.material.color.set('#ffffff').lerp(tmpc.set('#ffe28a'),t>17?1-.6*lk:0)}
    else{const s=19.3+i*.42;if(t<s||t>24.5)return;f.m.visible=true;place(f,0,0,out(sp(t,s,s+.55)));f.m.material.opacity=.6;hitset(f.hit,sm(sp(t,s+.2,s+.5))*(1-B(22.2,23)))}f.m.material.opacity*=1-B(23.3,24.4)});
  dg.attributes.hit.needsUpdate=true;
  // solid world
  S.world.visible=solid;const toClay=B(33.6,35);tex.visible=t>44.9;two.visible=false;if(solid)rise(t-22.9);if(t>34.2&&t<46)p3.forEach(k=>k.visible=false);const szz=t>31.4&&t<34.6?1+.15*Math.sin((t-31.5)/3*2*Math.PI)*B(31.5,31.9)*(1-B(34,34.5)):1;S.world.scale.setScalar(szz);
  LM.color.set(hex('#1b1a22','#6f6c68',toClay));
  const sun=t<58?11.25:mix(11.25,t<PAINT?15.9:15.9,sm(sp(t,58.9,62.5)));if(solid){const q=mix(11.25,16.7,sm(sp(t,58.7,64.2)));S.sc.fog=FG;S.sc.background=new T.Color;S.light(q);S.sc.background=bgt;S.sc.fog=null;gl3.shadowMap.needsUpdate=true}
  bg(Math.max(light,t<36?B(33.4,34.9):0));
  if(t>=35.2&&t<44.95){await photoPart(t)}
  else{
    if(solid)look3('sure',toClay);
    if(t<58.5||wipe<1){draw3();
      if(t<24.5)dark(t)}
    if(t>=58.5&&t<PAINT+8){ // simple shapes wipe in over the photos
      look3('world');tex.visible=false;two.visible=true;swap.forEach(k=>k.visible=false);gl3.shadowMap.needsUpdate=true;gl3.render(S.sc,S.cam);g.save();if(wipe<1){const x=mix(-60,W+60,sm(wipe));g.beginPath();g.rect(0,0,x,H);g.clip()}g.drawImage(gl3.domElement,0,0,W,H);g.restore();if(wipe<1)bar(mix(-60,W+60,sm(wipe)))}
    if(t>=PAINT+5){const w=sp(t,PAINT+5.2,PAINT+7.6);if(w>0){const i=await clip(Math.round((t-PAINT)*30));g.save();if(w<1){const x=mix(-120,W+120,sm(w));g.beginPath();g.moveTo(0,0);for(let y=0;y<=H;y+=8)g.lineTo(x+Math.sin(y*.011+2)*42+Math.sin(y*.05)*9+((y*7919/8)%17),y);g.lineTo(0,H);g.clip()}g.drawImage(i,0,0,W,H);g.restore()}}
    if(t>=33.9&&t<35.2){g.globalAlpha=B(34.5,35.2);g.drawImage(B_,0,0,W,H);g.globalAlpha=1}
    if(t>=44.95&&t<46.2){g.globalAlpha=1-photo;g.drawImage(plate,0,0,W,H);g.globalAlpha=1}
  }
  // numbers
  const s1=on(t,8.1,10.4),s2=on(t,10.8,19.2);if(s1>0){shadeTop(s1);stat(world.n,'dots touch the sheet',s1)}if(s2>0){shadeTop(s2);stat(world.n2,'dots touch the sheet',s2)}
  const s3=on(t,20.2,23);if(s3>0){shadeTop(s3);const q=F.slice(1).reduce((s,f,i)=>s+f.hit.length*sm(sp(t,19.5+(i+1)*.42,19.9+(i+1)*.42)),F[0].hit.length+G0.length);stat(Math.min(q,COUNTS.all),'dots now lie on a wall or the ground',s3)}
  shade2(1)}
const bar=x=>{g.fillStyle='#fff';g.globalAlpha=.9;g.fillRect(x-1.5,0,3,H);g.globalAlpha=1};
let B_;loads.push(img('pictures/b.jpg').then(i=>B_=i));
function dark(t){const q=1-sm(sp(t,3,8)),hh=f=>f,f=H/2/Math.tan(cam.fov*rad/2);const gr=.4*.13*(1-sm(sp(t,7,9)));for(let i=-8;i<=12;i++)seg([i*5,-20,0],[i*5,70,0],'#6f86ad',1,gr);for(let j=-4;j<=14;j++)seg([-40,j*5,0],[60,j*5,0],'#6f86ad',1,gr);
  if(q>0){frust(CA,DEP*.5,COL.photoA,2,q);frust(CB,DEP*.5,COL.photoB,2,q);D.cams.forEach(c=>{if(c!==CA&&c!==CB)frust(c,.95,'#cfdcf0',1.5,.85*q)})}g.globalAlpha=1}
async function photoPart(t){const[px,py]=PX.p,w=sm(sp(t,42.9,44.5)),x=mix(-60,W+60,w);g.drawImage(B_,0,0,W,H);if(w>0){g.save();g.beginPath();g.rect(0,0,x,H);g.clip();g.drawImage(plate,0,0,W,H);g.restore();if(w<1)bar(x)}
  const a=on(t,38,43,.4);if(a<=0)return;g.globalAlpha=.5*a;g.fillStyle=COL.spaceDark;g.fillRect(0,0,W,H);g.globalAlpha=1;
  const n=PX.c.length,X0=200,bw=(W-2*X0)/n,Y=190,hh=190,grow=sp(t,38.6,40.3)*n,so=i=>sm(sp(t,40.9+i*.006,41.7+i*.006)),rank=[];PX.s.forEach((c,r)=>rank[c]=r);const fin=B2(t,42,42.4),mid=PX.s[n>>1],now=Math.min(n-1,Math.floor(grow));
  for(let i=0;i<n&&i<grow;i++){const c=PX.c[i],k=mix(i,rank[i],so(i));g.globalAlpha=a*(i===mid?1:1-.72*fin);g.fillStyle=`rgb(${c})`;g.fillRect(X0+k*bw,Y,bw+.6,hh)}
  const c=t<40.35?PX.c[now]:t<42?PX.c[n-1]:PX.c[mid];g.globalAlpha=a;if(fin>0){const k=rank[mid];g.strokeStyle=YEL;g.lineWidth=4;g.globalAlpha=a*fin;g.strokeRect(X0+k*bw-4,Y-10,bw+8,hh+20);g.globalAlpha=a*fin;g.lineWidth=2;g.beginPath();g.moveTo(X0+(k+.5)*bw,Y+hh+10);g.lineTo(px,py-46);g.stroke()}else{const k=t<40.35?now+.5:n-.5;g.globalAlpha=a*(1-sm(sp(t,40.5,40.9)));g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(X0+k*bw,Y+hh);g.lineTo(px,py-46);g.stroke()}
  g.globalAlpha=a;g.fillStyle=`rgb(${c})`;g.beginPath();g.arc(px,py,44,0,7);g.fill();g.strokeStyle=fin>.5?YEL:'#fff';g.lineWidth=4;g.stroke();
  text('first',X0,Y-18,26,500,'left',a*(1-sm(sp(t,40.7,41))));text('3 seconds later',W-X0,Y-18,26,500,'right',a*(1-sm(sp(t,40.7,41)))*sm(sp(t,40,40.3)));text('dark',X0,Y-18,26,500,'left',a*sm(sp(t,41.6,42)));text('bright',W-X0,Y-18,26,500,'right',a*sm(sp(t,41.6,42)));g.globalAlpha=1}
const B2=(t,a,b)=>sm(sp(t,a,b));
window.ready4=Promise.all(loads);const old=window.seek,END4=PAINT+STAY;window.seek=async T_=>{if(T_<T0)return old(T_);const t=T_-T0;g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.imageSmoothingQuality='high';await world(t);g.globalAlpha=1;
  const c=CAP4.find(c=>t>=c[0]&&t<c[1]);if(c)text(c[2],W/2,FILM.text.y,FILM.text.size,600,'center',sm(sp(t,c[0],c[0]+.25))*(1-sm(sp(t,c[1]-.2,c[1]))));
  return true};
// the intro, the rules, the ending and the making-of read everything above, so they run in here
eval(window.MORE)
}
})()
