# one pixel over time (real colours), from the lined-up frames of clip 111347; and how many dots each wall touches
import cv2,numpy as np,glob,json,subprocess,base64
U='original-photos/VID_';c=cv2.VideoCapture(glob.glob(U+'111347*')[0]);F=[];n=0
while 1:
    ok,f=c.read()
    if not ok:break
    if n==35:R=f
    if n%3==0:F.append(f)
    n+=1
print('frames',n,c.get(5));S=cv2.SIFT_create(3000);g=lambda f:cv2.cvtColor(f,6);m=np.zeros(R.shape[:2],np.uint8);m[:620]=255;kr,dr=S.detectAndCompute(g(R),m);W=[];M=[]
for f in F:
    k,d=S.detectAndCompute(g(f),None);q=[x for x,y in cv2.BFMatcher().knnMatch(d,dr,k=2) if x.distance<.75*y.distance]
    if len(q)<40:continue
    H,i=cv2.findHomography(np.float32([k[x.queryIdx].pt for x in q]),np.float32([kr[x.trainIdx].pt for x in q]),cv2.USAC_MAGSAC,2.)
    if H is None:continue
    w=cv2.warpPerspective(f,H,(1920,1080));W.append(cv2.resize(w,(480,270),interpolation=cv2.INTER_AREA));M.append(cv2.resize((cv2.warpPerspective(np.full(f.shape[:2],255,np.uint8),H,(1920,1080))>250).astype(np.uint8),(480,270))>0)
W=np.array(W);M=np.array(M);print(W.shape);np.savez_compressed('px.npz',W=W,M=M)
