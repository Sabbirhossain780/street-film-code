// VISION chapter: every point, match, ray and camera here is real data from data.json / measured.js. Units: 1920x1080, drawn at scale K.
const COL=FILM.colours,K=window.SCALE||2,W=1920,H=1080,o=document.getElementById('o');o.width=W*K;o.height=H*K;const g=o.getContext('2d'),T=THREE,M=MEASURED;
const END=1e9,cl=x=>Math.max(0,Math.min(1,x)),sm=x=>(x=cl(x),x*x*x*(x*(6*x-15)+10)),out=x=>1-(1-cl(x))**3,mix=(a,b,t)=>a+(b-a)*t,sp=(t,a,b)=>cl((t-a)/(b-a));
const YEL=COL.keep,RED=COL.miss,BG='#0a0e16';let D,A,B,xyz,rgb,hero,order;const HERO=82;
const img=f=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=f}),b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let gl,sc,cam,pa,pb;const v3=p=>new T.Vector3(p[0],p[2],-p[1]);
window.ready2=(async()=>{D=await(await fetch('data/part2.json')).json();prep();TI=await Promise.all([0,1,2,3,4,5].map(i=>img(`pictures/t${i}.jpg`)));[A,B]=await Promise.all([img('pictures/a.jpg'),img('pictures/b.jpg')]);await document.fonts.load('600 40px I');await document.fonts.load('500 40px I');
  xyz=new Int16Array(b64(M.xyz).buffer);rgb=b64(M.rgb);hero=D.t[HERO];
  gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});gl.setPixelRatio(1);gl.setSize(W*K,H*K,false);gl.setClearColor(0,0);sc=new T.Scene;cam=new T.PerspectiveCamera(44,W/H,.05,500);
  const tex=i=>{const t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
  const plane=(c,i)=>{const h=DEP/c.f,m=new T.Mesh(new T.PlaneGeometry(c.w*h,c.h*h),new T.MeshBasicMaterial({map:tex(i),transparent:true,side:T.DoubleSide,toneMapped:false,depthWrite:false}));m.quaternion.copy(quat(c));m.position.copy(v3(onRay(c,960,540,DEP)));sc.add(m);return m};
  CA=D.cams.find(c=>c.id==='main24/p00');CB=D.cams.find(c=>c.id==='v111347/00035');pa=plane(CA,A);pb=plane(CB,B);
  const c0=CA.c;order=[...Array(M.n).keys()].map(i=>{const x=xyz[i*3]/100,y=xyz[i*3+1]/100,z=xyz[i*3+2]/100;return{x,y,z,d:Math.hypot(x-hero[4],y-hero[5],z-hero[6]),c:light(rgb[i*3],rgb[i*3+1],rgb[i*3+2])}}).filter(p=>Math.hypot(p.x-c0[0],p.y-c0[1])<70);order.sort((a,b)=>a.d-b.d);
})();
let CA,CB;const DEP=1.9;
const light=(r,g,b)=>{const y=(r+g+b)/3;[r,g,b]=[r,g,b].map(v=>Math.max(0,y+(v-y)*1.5));const m=Math.max(r,g,b,1),k=Math.max(1,Math.min(3,235/m));return`rgb(${Math.min(255,r*k)|0},${Math.min(255,g*k)|0},${Math.min(255,b*k)|0})`};
const onRay=(c,u,v,d)=>{const q=[(u-c.w/2)/c.f*d,(v-c.h/2)/c.f*d,d];return c.R.map((r,i)=>c.c[i]+r[0]*q[0]+r[1]*q[1]+r[2]*q[2])};
const quat=c=>{const col=j=>v3([c.R[0][j],c.R[1][j],c.R[2][j]]);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(col(0),col(1).negate(),col(2).negate()))};
// ---- type
function text(s,x,y,size,w=600,al='left',a=1,col='#fff'){g.save();g.globalAlpha*=a;g.font=`${w} ${size}px I`;g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=col;g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=18*K;g.fillText(s,x,y);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=4*K;g.fillText(s,x,y);g.restore()}
function shade(a){const q=g.createLinearGradient(0,760,0,H);q.addColorStop(0,'rgba(6,9,15,0)');q.addColorStop(1,`rgba(6,9,15,${.8*a})`);g.fillStyle=q;g.fillRect(0,760,W,H-760);const p=g.createLinearGradient(0,0,0,260);p.addColorStop(0,`rgba(6,9,15,${.62*a})`);p.addColorStop(1,'rgba(6,9,15,0)');g.fillStyle=p;g.fillRect(0,0,W,260)}
const stat=(n,l,a=1)=>{text(Math.round(n).toLocaleString('en'),80,122,64,600,'left',a);text(l,80,162,28,500,'left',a*.92)};
const ring=(x,y,r,c,w,a=1)=>{g.save();g.globalAlpha*=a;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.restore()};
// ---- part 1 and 2: the photos
const LP={x:60,y:255,w:880,h:495},RP={x:980,y:255,w:880,h:495},full={x:0,y:0,w:W,h:H};
const lerpR=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),w:mix(a.w,b.w,t),h:mix(a.h,b.h,t)});
const at=(r,u,v)=>[r.x+u/1920*r.w,r.y+v/1080*r.h];
const pic=(i,r,dim,a=1)=>{g.save();g.globalAlpha=a;g.drawImage(i,r.x,r.y,r.w,r.h);if(dim){g.fillStyle=`rgba(8,12,20,${dim})`;g.fillRect(r.x,r.y,r.w,r.h)}g.restore()};
// ---- part 3: space
const proj=(p)=>{const q=v3(p).applyMatrix4(cam.matrixWorldInverse);return q};
function seg(p,q,col,w,a){let A=proj(p),B=proj(q);const n=-.06;if(A.z>n&&B.z>n)return;if(A.z>n)A=A.clone().lerp(B,(n-A.z)/(B.z-A.z));if(B.z>n)B=B.clone().lerp(A,(n-B.z)/(A.z-B.z));const f=H/2/Math.tan(cam.fov*Math.PI/360),s=v=>[W/2+v.x/-v.z*f,H/2-v.y/-v.z*f],a0=s(A),b0=s(B);g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...a0);g.lineTo(...b0);g.stroke()}
const dot=(p,f)=>{const q=proj(p);if(q.z>-.3)return null;return[W/2+q.x/-q.z*f,H/2-q.y/-q.z*f,-q.z]};
const look=(e,t)=>{const m=new T.Matrix4().lookAt(v3(e),v3(t),new T.Vector3(0,1,0));return new T.Quaternion().setFromRotationMatrix(m)};
function frust(c,d,col,w,a){const k=[[0,0],[c.w,0],[c.w,c.h],[0,c.h]].map(([u,v])=>onRay(c,u,v,d));k.forEach((p,i)=>{seg(c.c,p,col,w,a);seg(p,k[(i+1)%4],col,w,a)})}

const CAPS=FILM.captions["part 2"];
let TI,BA;
function prep(){const b=D.ba,i2=s=>new Int16Array(b64(s).buffer);BA={n:b.n,f:i2(b.f),c:b64(b.c),d:b.d.map(i2),b:b.b,done:b.done,cams:b.cams,mean:b.mean,tile:b.tile};BA.col=[...Array(b.n).keys()].map(i=>light(BA.c[i*3],BA.c[i*3+1],BA.c[i*3+2]))}
const V={sub:(a,b)=>a.map((v,i)=>v-b[i]),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ad:(a,b,k)=>a.map((v,i)=>v+b[i]*k),mix:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)};
// ---- part 1: the photos side by side, exactly where the last piece stopped
function photos(t){const back=sm(sp(t,4.9,5.7));const r=lerpR(LP,full,back),dim=.28*sm(sp(t,.6,1.2))*(1-back);pic(A,r,dim);const r2={...RP,x:RP.x+W*1.02*sm(sp(t,4.8,5.5))};pic(B,r2,dim);
  const n=D.m.length,app=sp(t,.8,3.2)*(n+60),fade=1-sm(sp(t,4.6,5));let c=0;g.save();D.m.forEach((m,i)=>{const a=cl((app-(i*263)%n)/60);if(a<=0)return;c++;const[x,y]=at(r,m[0],m[1]),[X,Y]=at(r2,m[2],m[3]),e=out(a);g.globalAlpha=.34*fade;g.strokeStyle='#dfe8f5';g.lineWidth=1.15;g.beginPath();g.moveTo(x,y);g.lineTo(mix(x,X,e),mix(y,Y,e));g.stroke()});g.restore();
  const p=at(r,hero[0],hero[1]),q=at(r2,hero[2],hero[3]);g.globalAlpha=fade;g.strokeStyle=YEL;g.lineWidth=3.5;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.lineWidth=4;for(const z of[p,q]){g.beginPath();g.arc(...z,15,0,7);g.stroke()}g.globalAlpha=1;
  const s=on(t,1,4.9);if(s>0){shade(s*.6);stat(c,'guesses between these two photos',s)}}
const on=(t,a,b,e=.35)=>sm(sp(t,a,a+e))*(1-sm(sp(t,b-e,b)));
// ---- a camera guess: where the second phone might have stood
const qOf=R=>{const m=new T.Matrix4().set(R[0][0],R[0][1],R[0][2],0,R[1][0],R[1][1],R[1][2],0,R[2][0],R[2][1],R[2][2],0,0,0,0,1);return new T.Quaternion().setFromRotationMatrix(m)};
const Rof=q=>{const e=new T.Matrix4().makeRotationFromQuaternion(q).elements;return[[e[0],e[4],e[8]],[e[1],e[5],e[9]],[e[2],e[6],e[10]]]};
const HT=[22,23.5,25,26.4,27.7,28.9,30.1,31.2],OR=[0,2,1,4,3,5,6];
function second(t){ // pose of camera B at this moment
  const o={...CB};if(t>11.3&&t<18.4){const k=.93*(sm(sp(t,11.4,13.6))-sm(sp(t,14.9,17.4)));o.c=V.mix(CB.c,CA.c,k);return o}
  if(t<19.2||t>32.2)return o;const P=[[CB.c,qOf(CB.R)],...OR.map(i=>[D.hyp[i].c,qOf(D.hyp[i].R)]),[CB.c,qOf(CB.R)]];let c=P[0][0],q=P[0][1].clone();for(let i=0;i<8;i++){const e=sm(sp(t,(i?HT[i]:20.4)-(i==7?.1:0),HT[i]+(i?.6:.1)));if(e>0){c=V.mix(P[i][0],P[i+1][0],e);q=P[i][1].clone().slerp(P[i+1][1],e)}}o.c=c;o.R=Rof(q);return o}
const dirOf=(c,u,v)=>{const q=[(u-c.w/2)/c.f,(v-c.h/2)/c.f,1],l=Math.hypot(...q);return c.R.map(r=>V.dot(r,q)/l)};
function meet(c1,u1,c2,u2){const a=dirOf(c1,...u1),b=dirOf(c2,...u2),w=V.sub(c1.c,c2.c),k=V.dot(a,b),d=V.dot(a,w),e=V.dot(b,w),z=Math.max(1e-5,1-k*k);let s=(k*e-d)/z,r=(e-k*d)/z;s=Math.max(.5,Math.min(40,s));r=Math.max(.5,Math.min(40,r));return[V.ad(c1.c,a,s),V.ad(c2.c,b,r),s,r]}
const pts=(c)=>c.map(v=>v);
function poly(P,f,col,a){const q=P.map(p=>dot(p,f));if(q.some(x=>!x))return;g.globalAlpha=a;g.fillStyle=col;g.beginPath();q.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath();g.fill()}
// ---- the view: one camera that never cuts
const KEY=[ // t, eye, look
 [7.9,[17,-6.5,7.2],[4.6,10.5,2.5]],[10.6,[16,-6.5,7.4],[4.6,11,2.6]],[12.4,[28,6,13],[6,15.5,3]],[18.2,[27.5,8,13.5],[6,15.5,3]],[20.2,[13,-7,6.5],[4.2,8.5,1.9]],[30.5,[9.5,-9.5,7],[4.4,8.5,2]],[36.6,[7,-12,9],[4.4,10,2.2]],[41.6,[11,-20,16],[4,10,0]],[51,[7,-21,16],[4,10,-.6]],[55.6,[2,-18,13],[3.4,14,3.6]]];
const qc=(a,b,c,d,x)=>.5*((2*b)+(-a+c)*x+(2*a-5*b+4*c-d)*x*x+(-a+3*b-3*c+d)*x*x*x);
function rail(t){let i=0;while(i<KEY.length-2&&t>KEY[i+1][0])i++;const x=sm(sp(t,KEY[i][0],KEY[i+1][0]))*.55+sp(t,KEY[i][0],KEY[i+1][0])*.45;return[1,2].map(k=>KEY[i][k].map((v,j)=>mix(v,KEY[i+1][k][j],x)))}
let F0;
function setCam(t){const fA=2*Math.atan(540/CA.f)*180/Math.PI,pc=onRay(CA,960,540,DEP),far=onRay(CA,960,540,9);let eye,q,fov=44;
  if(t<7.9){const a=sm(sp(t,5.75,7.9));eye=V.mix(CA.c,KEY[0][1],a);const tg=V.mix(pc,KEY[0][2],sm(sp(t,6.3,7.9)));q=quat(CA).slerp(look(eye,tg),sm(sp(t,5.75,6.4)));fov=mix(fA,44,a)}
  else{const[e,l]=rail(Math.min(t,55.6));eye=e;q=look(e,l);if(t>55.6){ // fly down the street, turn, and land exactly where the phone was
      const s=sm(sp(t,55.6,60.4)),x=1-s,P=[e,[-3,-8,5.5],[3.6,-3.5,2.2],CA.c];eye=[0,1,2].map(i=>x*x*x*P[0][i]+3*x*x*s*P[1][i]+3*x*s*s*P[2][i]+s*s*s*P[3][i]);q=look(eye,V.mix(l,far,sm(sp(t,55.6,59.5)))).slerp(quat(CA),sm(sp(t,57.6,60.3)));fov=mix(44,fA,sm(sp(t,57,60.3)));
      const u=sm(sp(t,64.2,71.5));if(u>0){eye=V.mix(CA.c,[11.5,-13,10.5],u);q=quat(CA).slerp(look(eye,[3.6,16,3.5]),sm(sp(t,64.2,67.5)));fov=mix(fA,46,u)}}}
  cam.position.copy(v3(eye));cam.quaternion.copy(q);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);return H/2/Math.tan(cam.fov*Math.PI/360)}
const AMP=1,ST=[46.9,47.6,48.2,48.8,49.3,49.8,50.3,50.9]; // the recorded steps of the adjustment, one per beat
const state=t=>{let k=0,x=0;for(let i=0;i<7;i++)if(t>ST[i]){k=i;x=sm(sp(t,ST[i],ST[i]+.5))}return[k,x]};
function space(t){const f=setCam(t);let bg=g.createRadialGradient(W/2,H*.45,100,W/2,H*.45,1200);bg.addColorStop(0,COL.spaceLight);bg.addColorStop(1,COL.spaceDark);g.globalAlpha=1;g.fillStyle=bg;g.fillRect(0,0,W,H);
  const gr=sm(sp(t,6.3,7.6))*(1-.6*sm(sp(t,58,60)));for(let i=-8;i<=12;i++)seg([i*5,-20,0],[i*5,70,0],'#6f86ad',1,.13*gr);for(let j=-4;j<=14;j++)seg([-40,j*5,0],[60,j*5,0],'#6f86ad',1,.13*gr);
  const c2=second(t),sb=sm(sp(t,6.8,7.6)),pf=1-.55*sm(sp(t,37.2,38.6))-.45*sm(sp(t,52,53.4));
  // the cloud: first as recorded before adjusting (mistakes enlarged), then the finished one
  const[k,x]=state(t),full1=sm(sp(t,51.6,53.4)),grow=sp(t,37.6,42.2),amp=AMP,sh=i=>{const a=BA.d[k],b=BA.d[k+1],e=j=>mix(a[i*3+j],b[i*3+j],x)/5000,s=1-full1;let v=[e(0),e(1),e(2)];return v.map(z=>z*amp*s)};
  const tl=on(t,42.3,51.4,.5);
  if(t>37.6&&t<53.6){const nc=2+grow*(BA.done.length);g.fillStyle='#fff';const al=(1-sm(sp(t,52.4,53.5)));for(let i=0;i<BA.n;i++){const age=nc-BA.b[i];if(age<0)continue;const s=sh(i);if(Math.hypot(...s)>6)continue;const q=dot([BA.f[i*3]/500+s[0],BA.f[i*3+1]/500+s[1],BA.f[i*3+2]/500+s[2]],f);if(!q)continue;const n=cl(age/1.5),r=Math.max(1.35,Math.min(4,74/q[2]))*mix(2.2,1,out(n));g.globalAlpha=Math.min(1,42/q[2]+.3)*al;g.fillStyle=n<1?YEL:BA.col[i];g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill()}}
  if(t>51.6){const nn=sm(sp(t,51.6,54.6))*order.length,ph=on(t,60.3,64.3,.9);order.forEach((p,i)=>{if(i>nn)return;const q=dot([p.x,p.y,p.z],f);if(!q)return;const r=Math.max(1.35,Math.min(4,74/q[2]))*mix(1,1.05,ph);g.globalAlpha=Math.min(1,42/q[2]+.3);g.fillStyle=p.c;g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill()});
    if(ph>0){g.globalAlpha=.88*ph;g.drawImage(A,0,0,W,H);order.forEach(p=>{const q=dot([p.x,p.y,p.z],f);if(!q)return;g.globalAlpha=.85*ph;g.fillStyle=YEL;g.beginPath();g.arc(q[0],q[1],1.9,0,7);g.fill()})}}
  // every guess, as two lines of sight that either cross or miss
  const ha=sm(sp(t,19,20.2)),hz=1-sm(sp(t,37.4,38.6));if(ha>0&&hz>0){const last=t>HT[7]+.45,h=D.hyp,cur=HT.findIndex((v,i)=>t>=v&&(i===7||t<HT[i+1])),settled=cur>=0?sm(sp(t,HT[cur]+.45,HT[cur]+.75)):0,ok=cur<0?null:cur===7?null:h[OR[cur]].ok,rj=sm(sp(t,34.3,35.8));let n=0;
    D.m.forEach((m,i)=>{const good=cur<0?0:cur===7?m[4]>0:ok[i],[P,Q]=meet(CA,[m[0],m[1]],c2,[m[2],m[3]]),gq=good?settled:0,mid=V.mix(P,Q,.5);if(good)n++;const al=ha*hz,gone=good?1:1-rj;
      if(i%3===0||last&&good){const ra=(good?.05+.10*gq:.05)*al*gone*(1-.6*sm(sp(t,35.5,37)));seg(CA.c,P,COL.photoA,1,ra);seg(c2.c,Q,COL.photoB,1,ra)}
      if((gq<1||!good)&&Math.hypot(...V.sub(P,CA.c))>.6&&Math.hypot(...V.sub(Q,c2.c))>.6){const D0=Math.hypot(...V.sub(P,Q)),fall=rj*rj*3;if(D0>.02)seg(V.ad(P,[0,0,-1],fall),V.ad(Q,[0,0,-1],fall),RED,1.3,(good?1-gq:1)*.5*al*gone*(cur<0?.35:1))}
      if(good&&gq>0){const q=dot(mid,f);if(q){g.globalAlpha=al*gq;g.fillStyle=YEL;g.beginPath();g.arc(q[0],q[1],3,0,7);g.fill()}}});
    window._n=n;const a=on(t,22,37);if(a>0){shadeTop(a);stat(mix(0,n,settled),`of ${D.m.length} guesses cross`,a)}}
  g.globalAlpha=1;
  const camOff=id=>{const i=BA.done.indexOf(id);if(i<0||t<37.6)return[0,0,0];const a=BA.cams[k][i],b=BA.cams[k+1][i],s=(1-full1)*amp*sm(sp(t,37.6,38.4));return a.map((v,j)=>mix(v,b[j],x)*s)};
  // photos standing in front of their cameras
  const wb=sb;pa.material.opacity=mix(1,.9,sm(sp(t,5.75,7)))*pf;pb.material.opacity=wb*.9*pf;pa.visible=pf>.01;pb.visible=wb*pf>.01;pb.quaternion.copy(quat(c2));pb.position.copy(v3(V.ad(onRay(c2,960,540,DEP),camOff(CB.id),1)));pa.position.copy(v3(V.ad(onRay(CA,960,540,DEP),camOff(CA.id),1)));gl.render(sc,cam);g.drawImage(gl.domElement,0,0,W,H);
  const mv=(c,o)=>({...c,c:V.ad(c.c,o,1)});
  const fin=1-.0*t,hideA=1-sm(sp(t,58.6,59.8))+sm(sp(t,64.8,66));frust(mv(CA,camOff(CA.id)),DEP*mix(1,.5,sm(sp(t,52,53.4))),COL.photoA,2,sm(sp(t,6.1,6.9))*hideA);frust(mv(c2,camOff(CB.id)),DEP*mix(1,.5,sm(sp(t,52,53.4))),COL.photoB,2,sb*hideA);
  // the one corner
  const X=hero.slice(4,7),h1=out(sp(t,7.9,8.7)),h2=out(sp(t,8.4,9.2)),hf=1-sm(sp(t,18.6,19.4));if(hf>0&&h1>0){const bl=on(t,11.5,18.6,.6);
    if(bl>0){const da=6,e1=CA,mk=(c,u,v,s)=>{const d=dirOf(c,u,v),ax=V.sub(c2.c,CA.c),l=Math.hypot(...ax),n=ax.map(v=>v/l),k=s*da/c.f,pd=V.ad(n,d,-V.dot(n,d)),pl=Math.hypot(...pd);return V.ad(d,pd.map(v=>v/pl),k)},ux=[hero[0],hero[1]],ub=proj2(c2,X),crossP=(a,b)=>{const w=V.sub(CA.c,c2.c),A2=V.dot(a,a),B2=V.dot(a,b),C2=V.dot(b,b),d=V.dot(a,w),e=V.dot(b,w),z=A2*C2-B2*B2;let s=(B2*e-C2*d)/z;if(!(s>0)||s>46)s=46;return V.ad(CA.c,a,s)};
      const a1=mk(CA,...ux,1),a2=mk(CA,...ux,-1),b1=mk(c2,...ub,1),b2=mk(c2,...ub,-1);const q=[crossP(a1,b1),crossP(a2,b1),crossP(a2,b2),crossP(a1,b2)];const far1=(c,d)=>V.ad(c,d,46);
      poly([CA.c,far1(CA.c,a1),far1(CA.c,a2)],f,COL.photoA,.16*bl);poly([c2.c,far1(c2.c,b1),far1(c2.c,b2)],f,COL.photoB,.16*bl);poly(q,f,YEL,.9*bl);for(let i=0;i<4;i++)seg(q[i],q[(i+1)%4],YEL,6,.9*bl);const ds=q.map(p=>Math.hypot(...V.sub(p,CA.c))),R=Math.max(...ds)-Math.min(...ds),o=Math.max(...ds)>44;
      shadeTop(bl);text(Math.hypot(...V.sub(c2.c,CA.c)).toFixed(1)+' m',80,122,64,600,'left',bl);text('between the two phones',80,162,28,500,'left',bl*.92);text(o?'?':R.toFixed(R<10?1:0)+' m',520,122,64,600,'left',bl,YEL);text('of doubt in the distance, for a 6-pixel slip',520,162,28,500,'left',bl*.92)}
    for(const[c,kk,col]of[[CA,h1,COL.photoA],[c2,h2,COL.photoB]]){seg(c.c,V.mix(c.c,X,kk),col,3.2,hf*(1-.5*bl));const q=dot(V.ad(c.c,V.sub(X,c.c),DEP/V.dot(V.sub(X,c.c),c.R.map(r=>r[2]))),f);if(q&&kk>0){g.globalAlpha=hf;g.fillStyle='#fff';g.beginPath();g.arc(q[0],q[1],5,0,7);g.fill()}}
    const q=dot(X,f),m=sp(t,9.1,9.8);if(m>0&&q){g.globalAlpha=hf*(1-bl*.6);g.fillStyle=YEL;g.beginPath();g.arc(q[0],q[1],8*out(m*2)*(1-.5*bl),0,7);g.fill();ring(q[0],q[1],8+70*out(m),YEL,2.5,(1-m)*hf)}}
  // the other places the phone stood
  D.cams.forEach((c,i)=>{if(c===CA||c===CB)return;const o=BA.done.indexOf(c.id);const kk=o>=0?out(sp(t,37.7+(o-2)*.19,38.2+(o-2)*.19)):out(sp(t,51.7+(i%13)*.1,52.3+(i%13)*.1));if(kk>0)frust(mv(c,camOff(c.id)),.95*kk,'#cfdcf0',1.5,.85*kk*hideA)});g.globalAlpha=1;
  const sA=on(t,37.9,51.6);if(sA>0){shadeTop(sA);const nc=Math.min(BA.done.length,Math.floor(2+grow*(BA.done.length-1.5))),e=mix(BA.mean[k],BA.mean[k+1],x);const s1=sA*(1-sm(sp(t,42.3,42.7)));if(s1>0)stat(nc,'photos placed, each on top of the last',s1);const s2=sA*sm(sp(t,42.7,43.1));if(s2>0){text(e.toFixed(1)+' pixels',80,122,64,600,'left',s2);text('average miss',80,162,28,500,'left',s2*.92)}}
  if(tl>0)tiles(t,tl,f,k,x,sh);
  const st=on(t,53.6,59.2,.5);if(st>0){shadeTop(st);stat(37,'camera positions',st);text('7,310',400,122,64,600,'left',st);text('dots',400,162,28,500,'left',st*.92);text('0.7 pixels',640,122,64,600,'left',st);text('average miss',640,162,28,500,'left',st*.92)}
  shade2(t>60?mix(1,1,0):sm(sp(t,5.75,6.5)))}
const proj2=(c,X)=>{const d=V.sub(X,c.c),q=[0,1,2].map(j=>c.R[0][j]*d[0]+c.R[1][j]*d[1]+c.R[2][j]*d[2]);return[q[0]/q[2]*c.f+c.w/2,q[1]/q[2]*c.f+c.h/2]};
function shadeTop(a){const p=g.createLinearGradient(0,0,0,260);p.addColorStop(0,`rgba(6,9,15,${.62*a})`);p.addColorStop(1,'rgba(6,9,15,0)');g.globalAlpha=1;g.fillStyle=p;g.fillRect(0,0,W,260)}
function shade2(a){const q=g.createLinearGradient(0,760,0,H);q.addColorStop(0,'rgba(6,9,15,0)');q.addColorStop(1,`rgba(6,9,15,${.8*a})`);g.globalAlpha=1;g.fillStyle=q;g.fillRect(0,760,W,H-760)}
function tiles(t,a,f,k,x,sh){const S=236,G=26,x0=(W-6*S-5*G)/2,y0=664,i=BA.tile.X,s=sh(i),q=dot([0,1,2].map(j=>BA.f[i*3+j]/500+s[j]),f),e=BA.tile.e,u=S/48;
  TI.forEach((im,j)=>{const r=a*sm(sp(t,42.3+j*.1,42.8+j*.1)),X=x0+j*(S+G),y=y0+30*(1-r);if(r<=0)return;if(q){g.globalAlpha=.55*r;g.strokeStyle='#dfe8f5';g.lineWidth=1.6;g.beginPath();g.moveTo(X+S/2,y);g.lineTo(q[0],q[1]);g.stroke()}
    g.globalAlpha=r;g.drawImage(im,X,y,S,S);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.5;g.strokeRect(X,y,S,S);const cx=X+S/2,cy=y+S/2,dx=mix(e[k][j][0],e[k+1][j][0],x)*u,dy=mix(e[k][j][1],e[k+1][j][1],x)*u,w=r*sm(sp(t,43.3+j*.08,43.8+j*.08));
    g.globalAlpha=w;g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=6*K;g.strokeStyle='#fff';g.lineWidth=3.5;g.beginPath();g.arc(cx,cy,15,0,7);g.stroke();g.strokeStyle=RED;g.lineWidth=3.5;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+dx,cy+dy);g.stroke();g.fillStyle=YEL;g.beginPath();g.arc(cx+dx,cy+dy,7,0,7);g.fill();g.shadowBlur=0});
  if(q){g.globalAlpha=a;g.fillStyle=YEL;g.beginPath();g.arc(q[0],q[1],8,0,7);g.fill();ring(q[0],q[1],20,YEL,2.5,a)}g.globalAlpha=1}
window.seek=async t=>{g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.imageSmoothingQuality='high';g.fillStyle=BG;g.fillRect(0,0,W,H);if(t<5.75){bg0();photos(t)}else space(t);g.globalAlpha=1;
  const c=CAPS.find(c=>t>=c[0]&&t<c[1]);if(c)text(c[2],W/2,FILM.text.y,FILM.text.size,600,'center',sm(sp(t,c[0],c[0]+.25))*(1-sm(sp(t,c[1]-.2,c[1]))));
  const fd=1-sm(sp(t,END-.5,END));if(fd<1){g.globalAlpha=1-fd;g.fillStyle='#05070c';g.fillRect(0,0,W,H);g.globalAlpha=1}return true};
const bg0=()=>{const b=g.createRadialGradient(W/2,H*.45,100,W/2,H*.45,1200);b.addColorStop(0,COL.spaceLight);b.addColorStop(1,COL.spaceDark);g.fillStyle=b;g.fillRect(0,0,W,H)};
