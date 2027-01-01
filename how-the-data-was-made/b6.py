import cv2,numpy as np,glob,json,re
U='original-photos/VID_';c=cv2.VideoCapture(glob.glob(U+'111347*')[0]);F=[]
while 1:
    ok,f=c.read()
    if not ok:break
    F.append(f)
R=F[35];S=cv2.SIFT_create(3000);g=lambda f:cv2.cvtColor(f,6);m=np.zeros(R.shape[:2],np.uint8);m[:620]=255;kr,dr=S.detectAndCompute(g(R),m);o=[];ids=[]
P=[(1238,645),(1300,700),(1180,640),(1200,560),(978,710),(1330,610)];T=[]
for n,f in enumerate(F):
    k,d=S.detectAndCompute(g(f),None);q=[x for x,y in cv2.BFMatcher().knnMatch(d,dr,k=2) if x.distance<.75*y.distance]
    if len(q)<40:continue
    H,i=cv2.findHomography(np.float32([k[x.queryIdx].pt for x in q]),np.float32([kr[x.trainIdx].pt for x in q]),cv2.USAC_MAGSAC,2.)
    if H is None or i.sum()<40:continue
    w=cv2.warpPerspective(f,H,(1920,1080));o.append([w[y-2:y+3,x-2:x+3].mean((0,1))[::-1].round().astype(int).tolist() for x,y in P]);ids.append(n);T.append(w[560:820,880:1460])
print(len(o),ids.index(35),len(F));json.dump(dict(p=P,c=o,ref=ids.index(35)),open('vis4/px_all.json','w'))
im=np.array(o,np.uint8).transpose(1,0,2)[...,::-1];cv2.imwrite('k.jpg',cv2.resize(im,(1272,360),interpolation=0))
# the road under the passing vehicle is covered about half the time: take the brighter half's middle there, vehicles and shadows are darker than this road
T=np.array(T);v=T.sum(-1);ix=np.argsort(v,0);valid=(v>0).sum(0);k=(len(T)-valid+valid*.74).astype(int);pick=np.take_along_axis(ix,k[None],0)[0];r=np.take_along_axis(T,pick[None,...,None].repeat(3,-1),0)[0]
p=cv2.imread('pl/111347.png',-1);M=np.zeros(p.shape[:2],np.float32);cv2.fillPoly(M,[np.array([(900,640),(1080,612),(1440,588),(1450,640),(1290,720),(1000,800),(900,800)])],1);M=cv2.GaussianBlur(M,(0,0),14)[...,None]
Q=p[...,:3].astype(float);full=Q.copy();full[560:820,880:1460]=cv2.medianBlur(r,3);Q=Q*(1-M)+full*M;p[...,:3]=Q;cv2.imwrite('pl/111347c.png',p)
s=open('s3.py').read();B=eval(re.search(r'^B=(.*)$',s,re.M).group(1))
B+=[[(895,455),(1110,460),(1110,505),(895,500)],[(980,360),(1090,360),(1090,410),(980,410)],[(905,310),(1092,318),(1092,372),(905,372)],[(880,372),(968,372),(968,460),(880,460)],[(982,436),(1044,436),(1044,468),(982,468)],[(757,406),(815,406),(815,486),(752,486)],[(980,390),(1060,390),(1060,465),(980,465)]]
k=1920/1600;i=Q.astype(np.uint8);M=np.zeros(i.shape[:2],np.uint8)
for q in B:cv2.fillPoly(M,[(np.array(q)*k).astype(int)],255)
m=np.clip(cv2.GaussianBlur(M,(0,0),2.6)[...,None]/255.*1.5,0,1);b=cv2.resize(cv2.resize(cv2.GaussianBlur(i,(0,0),11),None,fx=.1,fy=.1,interpolation=3),(1920,1080),interpolation=cv2.INTER_CUBIC)
cv2.imwrite('vis4/plate.jpg',(i*(1-m)+b*m).astype(np.uint8),[1,96])
