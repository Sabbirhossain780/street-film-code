import cv2,numpy as np,json,re
src=open('s3.py').read();ns={};exec(src[:src.index('def go')],ns)
def mask(P,w,h):
    M=np.zeros((h,w),np.uint8)
    for p in P:cv2.fillPoly(M,[(np.array(p)*w/1600).astype(int)],255)
    return cv2.dilate(M,np.ones((15,15)))
Ua=cv2.imread('s/ua.png');Ub=cv2.imread('s/ub.png');MA=mask(ns['A'],1920,1080);MB=mask(ns['B'],1920,1080)
ga=cv2.cvtColor(cv2.resize(Ua,(1920,1080),interpolation=3),6);gb=cv2.cvtColor(Ub,6)
S=cv2.SIFT_create(8000);ka,da=S.detectAndCompute(ga,None);kb,db=S.detectAndCompute(gb,None)
D=json.load(open('vis/data.json'));M=np.array([m for m in D['m'] if m[4]]);T=np.array([t[:8] for t in D['t']])
g=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.8*y.distance]
C=[]
for x in g:
    p,q=ka[x.queryIdx],kb[x.trainIdx];
    if p.size<5 or not (np.abs(M[:,:4]-[*p.pt,*q.pt]).max(1)<.2).any():continue
    R=int(p.size*3.2);X,Y=map(int,p.pt);
    if Y-R<0 or X-R<0 or MA[Y-R:Y+R,X-R:X+R].any():continue
    R2=int(q.size*3.2);X2,Y2=map(int,q.pt)
    if Y2-R2<0 or MB[Y2-R2:Y2+R2,X2-R2:X2+R2].any():continue
    tr=np.abs(T[:,:4]-[*p.pt,*q.pt]).max(1).min();C.append((x.distance,x.queryIdx,x.trainIdx,round(p.size,1),round(q.size,1),round(p.angle),round(q.angle),round(tr,1),[round(v) for v in(*p.pt,*q.pt)]))
C.sort();print(len(C));
def up(im,k,s,n=150):
    th=np.radians(360-k.angle);w=6*k.size/n;c=np.arange(n)-n/2+.5;cc,rr=np.meshgrid(c*w,c*w);j=cc*np.cos(th)+rr*np.sin(th);i=-cc*np.sin(th)+rr*np.cos(th)
    return cv2.remap(im,((k.pt[0]+.5+j)*s-.5).astype('f4'),((k.pt[1]+.5+i)*s-.5).astype('f4'),cv2.INTER_CUBIC)
t=[]
for n,c in enumerate(C[:36]):
    p,q=ka[c[1]],kb[c[2]];u=np.vstack([up(Ua,p,4096/1920),up(Ub,q,1)]);cv2.putText(u,str(n),(4,18),0,.6,(0,0,255),2);t.append(u);print(n,c)
while len(t)%12:t.append(t[0]*0)
cv2.imwrite('f/k.jpg',np.vstack([np.hstack(t[i:i+12]) for i in range(0,len(t),12)]))
import sys
g32=cv2.GaussianBlur(ga,(0,0),1).astype('f4');R,Sf=10,12
def ssd(x,y):
    a=g32[y-R:y+R+1,x-R:x+R+1];return np.array([[np.sqrt(((g32[y+j-R:y+j+R+1,x+i-R:x+i+R+1]-a)**2).mean()) for i in range(-Sf,Sf+1)] for j in range(-Sf,Sf+1)])
gx=cv2.Sobel(g32,5,1,0)/8;gy=cv2.Sobel(g32,5,0,1)/8;b=lambda z:cv2.boxFilter(z,-1,(21,21));xx,yy,xy=b(gx*gx),b(gy*gy),b(gx*gy);tr=xx+yy;de=np.sqrt(((xx-yy)/2)**2+xy*xy);l1=tr/2+de;l2=tr/2-de
ok=np.ones_like(MA);ok=cv2.erode((MA==0).astype(np.uint8),np.ones((71,71)));ok[:36]=0;ok[-300:]=0;ok[:,:40]=0;ok[:,-40:]=0
big=cv2.boxFilter(l1,-1,(61,61))
def top(score,n=6):
    s=np.where(ok>0,score,-1e9).copy();o=[]
    for _ in range(n):
        y,x=np.unravel_index(s.argmax(),s.shape);o.append((int(x),int(y)));s[max(0,y-50):y+50,max(0,x-50):x+50]=-1e9
    return o
E1=top(-l1-.3*big+ (ga>90)*5,8);E2=top(np.where(l2<6,l1-25*l2,-1e8),12);E3=top(np.where(l1/l2<2.2,l2,-1e8),12)
E3=[(1118,64),(1087,39)]+E3
rows=[]
for E in(E1,E2,E3):
    r=[]
    for n,(x,y) in enumerate(E[:12]):
        c=cv2.resize(cv2.resize(Ua,(1920,1080),interpolation=3)[y-30:y+31,x-30:x+31],(150,150));cv2.rectangle(c,(50,50),(100,100),(0,255,255),1);m=ssd(x,y);h=cv2.applyColorMap(np.clip(m*4,0,255).astype(np.uint8),cv2.COLORMAP_VIRIDIS);cv2.putText(c,str(n),(4,18),0,.6,(0,0,255),2);r.append(np.vstack([c,cv2.resize(h,(150,150),interpolation=0)]))
    while len(r)<12:r.append(r[0]*0)
    rows.append(np.hstack(r));print([(p,round(float(ssd(*p).max()),1)) for p in E[:12]])
cv2.imwrite('f/k.jpg',np.vstack(rows))
H=C[1];p,q=ka[H[1]],kb[H[2]];O=C[3];qo=kb[O[2]]
hx,hy=map(round,p.pt);best=min(((np.sort(ssd(x,y).ravel())[1:60].mean()*-1,x,y) for x in range(hx-4,hx+5) for y in range(max(hy-4,24),hy+5)));print('corner',best,hx,hy)
pts=[(1425,525),(433,527),(best[1],best[2])]
def grads(im,k,s):
    c=cv2.GaussianBlur(cv2.cvtColor(up(im,k,s,64),6).astype('f4'),(0,0),1.6);dx=cv2.Sobel(c,5,1,0)/8;dy=-cv2.Sobel(c,5,0,1)/8;f=lambda z:cv2.resize(z,(16,16),interpolation=3);return f(dx).round(2).tolist(),f(dy).round(2).tolist()
dA,dB,dO=da[H[1]],db[H[2]],db[O[2]];ds=lambda a,b:float(np.linalg.norm(a-b))
alld=np.linalg.norm(db-dA,axis=1);print('dist same',ds(dA,dB),'other',ds(dA,dO),'rank',int((alld<ds(dA,dB)).sum()),'next best',np.sort(alld)[:3],'median',np.median(alld))
# the strong arrows should agree with the stored numbers: redo the 4x4x8 sums from the arrows
dx,dy=map(np.array,grads(Ua,p,4096/1920));h=np.zeros((4,4,8));
for i in range(16):
    for j in range(16):h[i//4,j//4,int(round(np.degrees(np.arctan2(dy[i,j],dx[i,j]))/45))%8]+=np.hypot(dx[i,j],dy[i,j])
print('arrow sums vs SIFT correlation',np.corrcoef(h.ravel(),dA)[0,1])
import os;os.makedirs('vis2',exist_ok=True)
u=4096/1920;X,Y=int(p.pt[0]*u),int(p.pt[1]*u);px=Ua[Y-20:Y+21,X-36:X+37,::-1]
ks=sorted([k for k in ka],key=lambda k:-k.size)
json.dump(dict(hero=[*p.pt,p.size,p.angle],hb=[*q.pt,q.size,q.angle],ho=[*qo.pt,qo.size,qo.angle],dA=dA.astype(int).tolist(),dB=dB.astype(int).tolist(),dO=dO.astype(int).tolist(),dist=[ds(dA,dB),ds(dA,dO)],gx=dx.tolist(),gy=dy.tolist(),pts=pts,ssd=[ssd(*z).round(1).tolist() for z in pts],px=px.tolist(),pxo=[X-36,Y-20],kp=[[round(k.pt[0],1),round(k.pt[1],1),round(k.size,1),round(k.angle)] for k in ks]),open('vis2/d.json','w'))
n=300;cv2.imwrite('f/k.jpg',np.hstack([up(Ua,p,u,n),up(Ub,q,1,n),up(Ub,qo,1,n),cv2.resize(cv2.applyColorMap(np.clip(ssd(*pts[2])*4,0,255).astype(np.uint8),16),(n,n),interpolation=0)]))
