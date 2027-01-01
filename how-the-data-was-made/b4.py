import pickle,json,numpy as np,cv2,base64
d=pickle.load(open('b1.pkl','rb'));S=pickle.load(open('b2.pkl','rb'));D=json.load(open('vis/data.json'));T=d['T'];ids=d['ids'];F=np.array(d['F']);fin=S[-1];born=d['born'];done=d['done']
import re
s=open('vis3/measured.js').read();M=json.loads(s[s.index('{'):s.rindex('}')+1]);mx=np.frombuffer(base64.b64decode(M['xyz']),'<i2').reshape(-1,3)/100;mc=np.frombuffer(base64.b64decode(M['rgb']),'u1').reshape(-1,3)
st=[x for x in S if x['tag']=='chain' or x['tag'][0]=='a'];st=st[:7]+[st[-1]];print([x['tag'] for x in st])
ok=(born>=0)&~np.isnan(fin['X'][:,0])&(np.linalg.norm(fin['X']-np.array([4.7,3,1.3]),axis=1)<50);J=np.flatnonzero(ok)
near=np.array([np.argmin(((mx-fin['X'][j])**2).sum(1)) for j in J]);col=mc[near]
enc=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
Y=fin['X'][J];w0=np.linalg.norm(Y-np.array([4.7,3,1.3]),axis=1)<32
def realign(x): # line each step up with the finished street on the nearby dots, so only real bending is left
    P=x['X'][J];k=w0.copy()
    for _ in range(6):
        a,b=P[k],Y[k];ma,mb=a.mean(0),b.mean(0);U,S_,Vt=np.linalg.svd((b-mb).T@(a-ma));E=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);W=U@E@Vt;q=(S_*np.diag(E)).sum()/((a-ma)**2).sum();o=mb-q*W@ma;e=np.linalg.norm(q*P@W.T+o-Y,axis=1);k=w0&(e<np.percentile(e[w0],80))
    return dict(x,X=q*x['X']@W.T+o,c=q*x['c']@W.T+o,R=np.einsum('ij,njk->nik',W,x['R']))
st=[realign(x) for x in st]
delta=[np.clip(x['X'][J]-fin['X'][J],-6,6) for x in st];print('median move m',[round(float(np.median(np.linalg.norm(v,axis=1))),3) for v in delta])
print('cams',[round(float(np.linalg.norm(x['c'][done]-fin['c'][done],axis=1).max()),2) for x in st],'p90',[round(float(np.percentile(np.linalg.norm(v,axis=1),90)),2) for v in delta])
# one detail, seen by many photos: where each sees it, and where the model of the moment puts it
g={'main24/p00':('main','original-photos/photo-a.jpg')}
import glob
vid={v.split('/')[-1].split('_')[2][:6]:v for v in glob.glob('original-photos/VID*')}
def proj(x,j,a):z=x['R'][a].T@(x['X'][j]-x['c'][a]);return z[:2]/z[2]*F[a]
best=[]
for j in J:
    c={}
    for a in T[j]:
        if not st[0]['on'][a]:continue
        k=ids[a].split('/')[0]
        if k!='main24' and k[1:] not in vid:continue
        e0,e1=[np.linalg.norm(proj(x,j,a)-T[j][a]*F[a]) for x in(st[0],st[-1])];c.setdefault(k,[]).append((e0,e1,a))
    if len(c)>=4:best.append((len(c),sum(len(v) for v in c.values()),j,c))
print(len(best));best=[b for b in best if b[1]>=6];
def sc(b):
    v=sorted([x for q in b[3].values() for x in q],reverse=True)[:6];return b[0]*1.2+min(5,np.mean([x[0] for x in v]))-3*np.mean([x[1] for x in v])
best.sort(key=sc,reverse=True);rows=[]
import pycolmap as pc;r=pc.Reconstruction('/mnt/project-files/corner-3d/measure/model');I={i.name[:-4]:i for i in r.images.values()}
def frame(n):
    k,f=n.split('/')
    if k=='main24':im=cv2.imread(g[n][1]);return im
    c=cv2.VideoCapture(vid[k[1:]]);c.set(1,int(f));return c.read()[1]
for b in [b for b in best if b[2]==2601]:
    j=b[2];pick=[];q={k:sorted(v,reverse=True) for k,v in b[3].items()}
    while len(pick)<6 and any(q.values()):
        for k in list(q):
            if q[k] and len(pick)<6:pick.append(q[k].pop(0)[2])
    row=[]
    for a in pick:
        im=frame(ids[a]);cam=r.cameras[I[ids[a]].camera_id];k=im.shape[1]/cam.width;u=np.array(cam.img_from_cam(np.r_[T[j][a],1.][None] if 0 else T[j][a][None]))[0]*k if 0 else (T[j][a]*F[a]+[cam.params[1],cam.params[2]])*k
        h=24*k;M2=np.float32([[800/(2*h),0,400-u[0]*800/(2*h)],[0,800/(2*h),400-u[1]*800/(2*h)]]);row.append(cv2.warpAffine(im,M2,(800,800),flags=cv2.INTER_CUBIC))
    print(j,[(ids[a],*[round(float(np.linalg.norm(proj(x,j,a)-T[j][a]*F[a])),1) for x in(st[0],st[-1])]) for a in pick]);rows.append((j,pick,row))
cv2.imwrite('ck/t.jpg',np.vstack([cv2.resize(np.hstack(x[2]),(1500,250)) for x in rows]));pickle.dump(rows,open('s/rows.pkl','wb'))
json.dump(dict(n=len(J),f=enc(np.round(fin['X'][J]*500),'<i2'),c=enc(col,'u1'),b=born[J].tolist(),d=[enc(np.round(v*5000),'<i2') for v in delta],done=[ids[a] for a in done],cams=[[((x['c'][a]-fin['c'][a])).round(4).tolist() for a in done] for x in st],mean=[round(x['mean'],3) for x in st],nobs=[x['n'] for x in st]),open('s/ba.json','w'))
j,pick,row=rows[0]
for i,x in enumerate(row):cv2.imwrite(f'vis3/t{i}.jpg',x,[1,95])
H=json.load(open('s/hyp.json'));B=json.load(open('s/ba.json'))
B['tile']=dict(X=int(np.flatnonzero(J==j)[0]),ids=[ids[a] for a in pick],e=[[((proj(x,j,a)-T[j][a]*F[a])).round(2).tolist() for a in pick] for x in st])
json.dump(dict(hyp=H,ba=B,**D),open('vis3/data.json','w'),separators=(',',':'))
