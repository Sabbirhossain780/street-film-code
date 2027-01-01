# The real thing, replayed: add photos one at a time with no correction, then adjust everything together and record every step.
import pycolmap as pc,numpy as np,cv2,json,time
r=pc.Reconstruction('/mnt/project-files/corner-3d/measure/model');D=json.load(open('vis/data.json'));ids=[c['id'] for c in D['cams']]
I={i.name[:-4]:i for i in r.images.values() if i.has_pose};N=len(ids)
P=[];F=[c['f'] for c in D['cams']];tr={}
for a,n in enumerate(ids):
    im=I[n];c=r.cameras[im.camera_id];pp=[p for p in im.points2D if p.has_point3D()];q=c.cam_from_img(np.array([p.xy for p in pp],float))
    for p,u in zip(pp,q):tr.setdefault(p.point3D_id,{})[a]=u
pid=[k for k,v in tr.items() if len(v)>=2];T=[tr[k] for k in pid];print('points',len(pid),'obs',sum(map(len,T)))
A=ids.index('main24/p00');B=ids.index('v111347/00035')
R=[None]*N;t=[None]*N;X=np.full((len(T),3),np.nan)
S0=[j for j,o in enumerate(T) if A in o and B in o];u=np.array([T[j][A] for j in S0]);v=np.array([T[j][B] for j in S0]);cv2.setRNGSeed(2)
E,m=cv2.findEssentialMat(u,v,np.eye(3),cv2.RANSAC,.9999,1.5/1400);_,Rb,tb,m2=cv2.recoverPose(E[:3],u,v,np.eye(3));print('pair',len(S0),m.sum(),m2.sum())
R[A]=np.eye(3);t[A]=np.zeros(3);R[B]=Rb;t[B]=tb.ravel();done=[A,B];born=np.full(len(T),-1);log=[]
def tri():
    n=0
    for j,o in enumerate(T):
        if born[j]>=0:continue
        c=[a for a in done if a in o]
        if len(c)<2:continue
        C=[-R[a].T@t[a] for a in c];d=[R[a].T@np.r_[o[a],1] for a in c];d=[x/np.linalg.norm(x) for x in d];best=(1,0,0)
        for i in range(len(c)):
            for k in range(i):best=min(best,(d[i]@d[k],i,k))
        if np.degrees(np.arccos(min(1,best[0])))<1.5:continue
        M=sum(np.eye(3)-np.outer(d[i],d[i]) for i in best[1:]);x=np.linalg.solve(M,sum((np.eye(3)-np.outer(d[i],d[i]))@C[i] for i in best[1:]))
        ok=True
        for i in best[1:]:
            z=R[c[i]]@x+t[c[i]];ok&=z[2]>0 and np.linalg.norm(z[:2]/z[2]-o[c[i]])*F[c[i]]<6
        if ok:X[j]=x;born[j]=len(done);n+=1
    return n
def err():
    e=[np.linalg.norm((lambda z:z[:2]/z[2])(R[a]@X[j]+t[a])-T[j][a])*F[a] for j in np.flatnonzero(born>=0) for a in T[j] if R[a] is not None];return np.mean(e),np.median(e)
tri()
while len(done)<N:
    cnt={a:sum(1 for j in np.flatnonzero(born>=0) if a in T[j]) for a in range(N) if R[a] is None};a=max(cnt,key=cnt.get)
    if cnt[a]<100:break
    J=[j for j in np.flatnonzero(born>=0) if a in T[j]];ok,rv,tv,inl=cv2.solvePnPRansac(X[J],np.array([T[j][a] for j in J]),np.eye(3),None,iterationsCount=3000,reprojectionError=8/F[a],flags=cv2.SOLVEPNP_EPNP)
    rv,tv=cv2.solvePnPRefineLM(X[J][inl.ravel()],np.array([T[j][a] for j in J])[inl.ravel()],np.eye(3),None,rv,tv);R[a]=cv2.Rodrigues(rv)[0];t[a]=tv.ravel();done.append(a);n=tri();log.append((ids[a],cnt[a],len(inl),n));
for l in log:print(*l)
print('before adjusting',err(),(born>=0).sum())
import pickle;pickle.dump(dict(R=R,t=t,X=X,born=born,done=done,T=T,F=F,ids=ids,pid=pid),open('b1.pkl','wb'))
