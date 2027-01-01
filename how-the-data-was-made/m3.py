# hang the empty-street plates on the fitted walls and ground: every wall pixel looks back to the phone that saw it best
import cv2,numpy as np,json,subprocess
pl=json.loads(subprocess.run(['node','-e','global.window={};require("/mnt/project-files/corner-3d/place.js");console.log(JSON.stringify(window.PLACE))'],capture_output=True,text=True).stdout)
D=json.load(open('vis/data.json'));C={c['id']:c for c in D['cams']}
def poly(m,p,v):cv2.fillPoly(m,[np.array(p,np.int32)],v)
S=[]
def src(name,im,cam,mask,pri):
    h,w=im.shape[:2];c=C[cam];e=70*w/1920;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);mask=mask*np.clip(np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy))/e,0.02,1);S.append(dict(n=name,im=im.astype(np.float32),c=np.array(c['c']),R=np.array(c['R']),f=c['f']*w/c['w'],w=w,h=h,m=cv2.GaussianBlur(mask.astype(np.float32),(0,0),6*w/1920),pri=pri))
def load(v):i=cv2.imread(f'pl/{v}.png',-1);return i[...,:3],(i[...,3]>0).astype(np.float32)
i,m=load('111347c');m=cv2.erode(m,np.ones((15,15)));g7=m.copy();poly(g7,[(880,560),(1480,560),(1480,760),(880,760)],0.);src('347',i,'v111347/00035',m,1.)
i,m=load('111400');m=cv2.erode(m,np.ones((15,15)));poly(m,[(0,500),(660,500),(660,800),(0,900)],0);poly(m,[(780,730),(1100,730),(1100,1080),(780,1080)],0);poly(m,[(1180,0),(1920,0),(1920,1080),(1380,1080),(1660,560),(1660,100)],0);src('400',i,'v111400/00083',m,.8)
i,m=load('111838');m=cv2.erode(m,np.ones((15,15)));poly(m,[(1400,0),(1920,0),(1920,1080),(1400,1080)],0);poly(m,[(520,735),(1920,735),(1920,1080),(0,1080),(0,1020),(300,820)],0);src('838',i,'v111838/00286',m,.75)
i,m=load('111823');m=cv2.erode(m,np.ones((15,15)));poly(m,[(560,720),(1260,720),(1260,960),(560,960)],0);src('823',i,'v111823/00307',m,.5)
a=cv2.imread('s/ua.png');m=np.ones(a.shape[:2],np.float32);k=4096/1600;poly(m,(np.array([(0,0),(0,900),(1600,900),(1600,320),(1000,300),(840,290),(840,210),(560,205),(520,300),(470,300),(470,160),(290,160),(200,240),(0,235)])*k),0);poly(m,(np.array([(0,0),(0,235),(200,235),(290,160),(470,160),(540,215),(840,215),(840,0)])*k),1);src('A',a,'main24/p00',m,1.1)
edges=[(np.array(b['poly'][i],float),np.array(b['poly'][(i+1)%len(b['poly'])],float),b['h'],b['id']) for b in pl['buildings'] for i in range(len(b['poly']))]
edges+=[(np.array(w['pts'][i],float),np.array(w['pts'][i+1],float),w['h'],w['name']) for w in pl['walls'] for i in range(len(w['pts'])-1)]
def look(X,N,s,only=None):
    d=X-s['c'];q=d@s['R'];z=np.maximum(q[...,2],1e-3);u=q[...,0]/z*s['f']+s['w']/2;v=q[...,1]/z*s['f']+s['h']/2
    ok=(q[...,2]>.5)&(u>2)&(u<s['w']-3)&(v>2)&(v<s['h']-3);L=np.linalg.norm(d,axis=-1);cos=np.abs((d*N).sum(-1))/L
    c=s['c'][:2];P=X[...,:2];E=c+(P-c)*(1-.35/np.maximum(L,1))[...,None];r=E-c
    for A,B,h,_ in edges:
        e=B-A;den=r[...,0]*e[1]-r[...,1]*e[0];den=np.where(np.abs(den)<1e-9,1e-9,den);t=((A-c)[0]*e[1]-(A-c)[1]*e[0])/den;w=((A-c)[0]*r[...,1]-(A-c)[1]*r[...,0])/den
        hit=(t>0)&(t<1)&(w>0)&(w<1)&(s['c'][2]+(X[...,2]-s['c'][2])*t*(1-.35/np.maximum(L,1))<h);ok&=~hit
    u=u.astype(np.float32);v=v.astype(np.float32);px=cv2.remap(s['im'],u-.5,v-.5,cv2.INTER_LANCZOS4 if s['n']!='A' else cv2.INTER_AREA);m=cv2.remap(s['m'],u,v,cv2.INTER_LINEAR)
    res=s['f']/L*np.minimum(1,cos*1.0)*(1920/s['w']**1 if s['n']=='A' else 1);return px,ok*m*s['pri']*res*s.get('on',1)
gain={}
def bake(X,N):
    num=np.zeros(X.shape[:2]+(3,));den=np.zeros(X.shape[:2]);P=[look(X,N,s) for s in S];b=np.max([w for _,w in P],0)
    for (px,w),s in zip(P,S):
        k=np.where(b>0,(w/np.maximum(b,1e-6))**8*w,0);num+=(px*gain.get(s['n'],1))*k[...,None];den+=k
    return num/np.maximum(den,1e-9)[...,None],np.clip(b/2,0,1),P
def face(a,b,h,ppm):
    a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);w,hh=int(L*ppm),int(h*ppm);t=(np.arange(w)+.5)/w;z=h*(1-(np.arange(hh)+.5)/hh);X=np.zeros((hh,w,3));X[...,:2]=a+(b-a)*t[None,:,None];X[...,2]=z[:,None];n=np.array([-(b-a)[1],(b-a)[0],0])/L;return X,n
# match brightness and colour between the clips, on walls that several of them saw
X,N=face([-17,24],[1.1,18.8],26,12);_,_,P=bake(X,N);X2,N2=face([4.8,22.8],[15.5,32.8],20.2,12);_,_,P2=bake(X2,N2)
import itertools
ref={s['n']:i for i,s in enumerate(S)}
for n in ('400','838','823','A'):
    r=[]
    for Q in (P,P2):
        for m0 in ('347',):
            k=(Q[ref[n]][1]>3)&(Q[ref[m0]][1]>3)
            if k.sum()>200:r.append(np.median(Q[ref[m0]][0][k]/np.maximum(Q[ref[n]][0][k],4),0))
    if r:gain[n]=np.clip(np.mean(r,0),.6,1.6)
if '823' not in gain:gain['823']=1
print({k:np.round(v,2).tolist() if hasattr(v,'tolist') else v for k,v in gain.items()})
out=[]
def save(name,c,a,meta):
    im=np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8);cv2.imwrite(f'vis4/tx/{name}.png',im);out.append(dict(n=name,cov=round(float((a>.3).mean()),2),**meta));print(name,im.shape,out[-1]['cov'])
if __name__=='__main__':
    only={'blue0':None,'blue1':None,'orange0':None,'white0':('400','A'),'curve0':('400','A'),'r40':('400',)}
    from concurrent.futures import ThreadPoolExecutor
    def one(nm,use):
        global S
        b=next(b for b in pl['buildings'] if b['id']==nm[:-1]);i=int(nm[-1]);p,q=b['poly'][i],b['poly'][(i+1)%len(b['poly'])]
        ppm={'blue':64,'orange':64}.get(b['id'],44);X,N=face(p,q,b['h'],ppm);keep=S;S=[x for x in S if use is None or x['n'] in use];c,a,_=bake(X,N);S=keep;save(nm,c,a,dict(a=p,b=q,h=b['h'],src=b['src'],id=b['id']))
    import sys
    for k,v in only.items():one(k,v)
    b=next(b for b in pl['buildings'] if b['id']=='sky');X,N=face(b['poly'][3],b['poly'][0],4.2,110);X[...,2]=X[...,2]-.95;c,a,_=bake(X,N);save('sky3',c,a,dict(a=b['poly'][3],b=b['poly'][0],h=4.2,src='m',id='sky'))
    S[0]['m']=cv2.GaussianBlur(g7,(0,0),9);x0,x1,y0,y1,pp=-30,40,-18,50,36
    gx,gy=np.meshgrid(x0+(np.arange((x1-x0)*pp)+.5)/pp,y1-(np.arange((y1-y0)*pp)+.5)/pp);X=np.dstack([gx,gy,0*gx]);c,a,_=bake(X,np.array([0,0,1.]));save('ground',c,a,dict(x0=x0,x1=x1,y0=y0,y1=y1,src='m',id='ground'))
    json.dump(out,open('vis4/tx/tx.json','w'))
