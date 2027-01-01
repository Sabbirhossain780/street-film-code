# empty-street plates: line every frame up with one solved frame, then take the middle value of each pixel over time
import cv2,numpy as np,glob,sys
U='original-photos/VID_'
v,ref,a,b,st,keep=sys.argv[1],*map(int,sys.argv[2:6]),float(sys.argv[6])
c=cv2.VideoCapture(glob.glob(U+v+'*')[0]);F=[]
n=0
while 1:
    ok,f=c.read()
    if not ok:break
    if n==ref:R=f
    if a<=n<b and (n-a)%st==0:F.append(f)
    n+=1
S=cv2.SIFT_create(4000);g=lambda f:cv2.cvtColor(f,6);m=np.zeros(R.shape[:2],np.uint8);m[:int(R.shape[0]*keep)]=255
kr,dr=S.detectAndCompute(g(R),m);W=[];M=[]
for f in F:
    k,d=S.detectAndCompute(g(f),None);q=[x for x,y in cv2.BFMatcher().knnMatch(d,dr,k=2) if x.distance<.75*y.distance]
    if len(q)<40:continue
    H,i=cv2.findHomography(np.float32([k[x.queryIdx].pt for x in q]),np.float32([kr[x.trainIdx].pt for x in q]),cv2.USAC_MAGSAC,2.)
    if H is None or i.sum()<40:continue
    W.append(cv2.warpPerspective(f,H,(1920,1080),flags=cv2.INTER_CUBIC));M.append(cv2.warpPerspective(np.full(f.shape[:2],255,np.uint8),H,(1920,1080))>250)
W=np.array(W);M=np.array(M);print(v,len(W));o=np.zeros_like(R);cnt=M.sum(0)
for y in range(0,1080,60):
    w=np.ma.array(W[:,y:y+60],mask=~np.repeat(M[:,y:y+60,:,None],3,3));o[y:y+60]=np.ma.median(w,axis=0).filled(0)
cv2.imwrite(f'pl/{v}.png',np.dstack([o,np.where(cnt>=3,255,0).astype(np.uint8)]));cv2.imwrite(f'pl/{v}.jpg',cv2.resize(o,(960,540)))
