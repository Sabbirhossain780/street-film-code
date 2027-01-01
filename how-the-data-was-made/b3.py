import numpy as np,json,cv2,pickle
D=json.load(open('vis/data.json'));ids=[c['id'] for c in D['cams']];CA=D['cams'][ids.index('main24/p00')];CB=D['cams'][ids.index('v111347/00035')]
m=np.array(D['m']);p=(m[:,:2]-[960,540])/CA['f'];q=(m[:,2:4]-[960,540])/CB['f'];RA,RB=np.array(CA['R']),np.array(CB['R']);ca,cb=np.array(CA['c']),np.array(CB['c']);BL=np.linalg.norm(cb-ca)
h=lambda x:np.c_[x,np.ones(len(x))]
def cnt(R,t):
    E=np.array([[0,-t[2],t[1]],[t[2],0,-t[0]],[-t[1],t[0],0]])@R;a=h(p)@E.T;b=h(q)@E;n=(h(q)*a).sum(1);s=np.abs(n)/np.sqrt((a[:,:2]**2).sum(1)+(b[:,:2]**2).sum(1))*1440;return s<1.5
R0=RB.T@RA;t0=RB.T@(ca-cb);print('true pose agrees',cnt(R0,t0/BL).sum(),'kept',int(m[:,4].sum()),'both',(cnt(R0,t0/BL)&(m[:,4]>0)).sum(),'baseline m',BL)
rng=np.random.default_rng(4);L=[]
for i in range(4000):
    k=rng.choice(len(m),5,replace=False);E,_=cv2.findEssentialMat(p[k],q[k],np.eye(3),cv2.RANSAC,.99,1e-4)
    if E is None:continue
    for e in range(0,len(E),3):
        n,R,t,_=cv2.recoverPose(E[e:e+3],p[k],q[k],np.eye(3))
        if n<5:continue
        g=cnt(R,t.ravel());Rw=RA@R.T;c=ca-Rw@(t.ravel()*BL);L.append((int(g.sum()),i,c,Rw,g))
print(len(L),np.percentile([l[0] for l in L],[5,25,50,75,95,99,100]))
c=sorted(L,key=lambda l:l[0]);pick=[]
H=[]
for tgt in(20,55,35,110,70,210,300):
    o=sorted(L,key=lambda l:abs(l[0]-tgt))[:25]
    # a camera must stay roughly upright and nearby to be drawable: choose among the closest counts the one most different from those already shown
    def sc(l):return min([np.linalg.norm(l[2]-h['c']) for h in H]+[9])+1.5*(l[3][2,2]**2<.5)
    b=max(o,key=sc);H.append(dict(c=b[2].round(3).tolist(),R=b[3].round(5).tolist(),n=b[0],ok=[int(x) for x in b[4]]));print(tgt,b[0],b[1],b[2].round(1),'view dir',b[3][:,2].round(2))
print('A',ca,RA[:,2],'B',cb,RB[:,2])
json.dump(H,open('s/hyp.json','w'))
