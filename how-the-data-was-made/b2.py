import numpy as np,pickle,json,cv2,base64
d=pickle.load(open('b1.pkl','rb'));D=json.load(open('vis/data.json'));T=d['T'];N=len(d['ids']);on=np.array([x is not None for x in d['R']]);F=np.array(d['F']);X=d['X'];born=d['born'];done=d['done']
R=np.array([np.eye(3) if x is None else x for x in d['R']]);t=np.array([np.zeros(3) if x is None else x for x in d['t']]);G=np.array([c['c'] for c in D['cams']])
oa=np.array([a for o in T for a in o]);op=np.array([j for j,o in enumerate(T) for a in o]);ou=np.array([o[a] for o in T for a in o])
sk=lambda v:np.stack([np.stack([0*v[:,0],-v[:,2],v[:,1]],1),np.stack([v[:,2],0*v[:,0],-v[:,0]],1),np.stack([-v[:,1],v[:,0],0*v[:,0]],1)],1)
def res(R,t,X,k):
    a,p=oa[k],op[k];y=np.einsum('nij,nj->ni',R[a],X[p]);z=y+t[a];return (z[:,:2]/z[:,2:]-ou[k])*F[a,None],y,z
def align(R,t):
    C=-np.einsum('nji,nj->ni',R,t);a=C[on]-C[on].mean(0);b=G[on]-G[on].mean(0);U,S,V=np.linalg.svd(b.T@a);E=np.diag([1,1,np.sign(np.linalg.det(U@V))]);W=U@E@V;s=(S*np.diag(E)).sum()/(a**2).sum();return s,W,G[on].mean(0)-s*W@C[on].mean(0),C
snap=[]
def rec(tag,k):
    s,W,o,C=align(R,t);e=np.linalg.norm(res(R,t,X,k)[0],axis=1);snap.append(dict(tag=tag,mean=float(e.mean()),med=float(np.median(e)),on=on.copy(),c=(s*C@W.T+o),R=np.einsum('ij,nkj->nik',W,R),X=s*X@W.T+o,n=int((~np.isnan(X[:,0])).sum())));print(tag,len(k),round(e.mean(),3),round(np.median(e),3),'cam move m',np.abs(snap[-1]['c']-G)[on].max().round(2),on.sum(),snap[-1]['n'])
def ba(k,it,tag,dl,lam=1e-3):
    global R,t,X
    cost=lambda R,t,X:(lambda s:(dl*dl*np.log1p(s/dl/dl)).sum())((res(R,t,X,k)[0]**2).sum(1))
    c0=cost(R,t,X)
    for q in range(it):
        r,y,z=res(R,t,X,k);a,p=oa[k],op[k];f=F[a];w=1/(1+(r**2).sum(1)/dl/dl);J=np.zeros((len(k),2,3));J[:,0,0]=J[:,1,1]=f/z[:,2];J[:,:,2]=-(z[:,:2]*f[:,None])/z[:,2:]**2
        Jc=np.concatenate([J@-sk(y),J],2);Jp=J@R[a];w1=w[:,None,None]
        U=np.zeros((N,6,6));np.add.at(U,a,w1*Jc.transpose(0,2,1)@Jc);V=np.zeros((len(X),3,3));np.add.at(V,p,w1*Jp.transpose(0,2,1)@Jp);W=w1*Jc.transpose(0,2,1)@Jp
        U+=np.eye(6)*1e-6;gc=np.zeros((N,6));np.add.at(gc,a,-(w1*Jc.transpose(0,2,1)@r[:,:,None])[:,:,0]);gp=np.zeros((len(X),3));np.add.at(gp,p,-(w1*Jp.transpose(0,2,1)@r[:,:,None])[:,:,0])
        while 1:
            V2=V+np.eye(3)*1e-9+V*np.eye(3)*lam;Vi=np.linalg.inv(V2);S=np.zeros((6*N,6*N));
            for i in range(N):S[6*i:6*i+6,6*i:6*i+6]=U[i]+np.diag(np.diag(U[i]))*lam
            Y=W@Vi[p];H=np.zeros((len(X),N*6,3));
            M=np.zeros((N,len(X),6,3));M[a,p]=W;MV=np.einsum('npij,pjk->npik',M,Vi);S-=np.einsum('npij,mpkj->nimk',MV,M,optimize=True).reshape(6*N,6*N)
            b=gc.ravel()-np.einsum('npij,pj->ni',MV,gp).ravel();fx=[6*A0+i for i in range(6)];S[fx]=0;S[:,fx]=0;S[fx,fx]=1;b[fx]=0
            dc=np.linalg.solve(S+np.eye(6*N)*1e-9,b).reshape(N,6);dp=np.einsum('pij,pj->pi',Vi,gp-np.einsum('npij,ni->pj',M,dc))
            R2=np.array([cv2.Rodrigues(dc[i,:3])[0]@R[i] for i in range(N)]);X2=X+dp;t2=t+dc[:,3:];c1=cost(R2,t2,X2)
            if c1<c0:R,t,X=R2,t2,X2;lam=max(lam/5,1e-7);break
            lam*=8
            if lam>1e8:return
        stop=c0-c1<c0*1e-4;c0=c1;rec(f'{tag}{q}',k)
        if stop:break
A0=d['ids'].index('main24/p00')

sel=lambda:np.flatnonzero(~np.isnan(X[op,0])&on[oa])
def grow():
    for j,o in enumerate(T):
        c=[a for a in o if on[a]]
        if len(c)<2:continue
        if not np.isnan(X[j,0]):
            z=[R[a]@X[j]+t[a] for a in c]
            if all(q[2]>0 and np.linalg.norm(q[:2]/q[2]-o[a])*F[a]<8 for q,a in zip(z,c)):continue
            X[j]=np.nan
        dd=[R[a].T@np.r_[o[a],1] for a in c];P=[np.eye(3)-np.outer(v,v)/(v@v) for v in dd]
        if min((u@v)/np.linalg.norm(u)/np.linalg.norm(v) for u in dd for v in dd)>np.cos(np.radians(1)):continue
        x=np.linalg.solve(sum(P),sum(p@(-R[a].T@t[a]) for p,a in zip(P,c)))
        if all((R[a]@x+t[a])[2]>0 and np.linalg.norm((R[a]@x+t[a])[:2]/(R[a]@x+t[a])[2]-o[a])*F[a]<6 for a in c):X[j]=x
rec('chain',sel());ba(sel(),30,'a',4.)
while not on.all():
    grow();best=None
    for a in np.flatnonzero(~on):
        J=[j for j in np.flatnonzero(~np.isnan(X[:,0])) if a in T[j]]
        if best is None or len(J)>len(best[1]):best=(a,J)
    a,J=best;ok,rv,tv,inl=cv2.solvePnPRansac(X[J],np.array([T[j][a] for j in J]),np.eye(3),None,iterationsCount=5000,reprojectionError=8/F[a],flags=cv2.SOLVEPNP_EPNP);rv,tv=cv2.solvePnPRefineLM(X[J][inl.ravel()],np.array([T[j][a] for j in J])[inl.ravel()],np.eye(3),None,rv,tv)
    R[a]=cv2.Rodrigues(rv)[0];t[a]=tv.ravel();on[a]=True;print('+',d['ids'][a],len(J),len(inl));ba(sel(),5,'c',2.)
grow();ba(sel(),12,'d',2.)
pickle.dump(snap,open('b2.pkl','wb'))
