# make the wall pictures showable: signs, plates and people blurred, unseen parts repeated from seen floors (estimated)
import cv2,numpy as np,json
T='vis4/tx/';rd=lambda n:cv2.imread(T+n+'.png',-1).astype(np.float32)
def blur(im,boxes,s=14):
    m=np.zeros(im.shape[:2],np.float32)
    for x0,y0,x1,y1 in boxes:cv2.rectangle(m,(x0,y0),(x1,y1),1,-1)
    m=cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),4)[...,None];a=im[...,3:]/255;c=im[...,:3]
    b=cv2.GaussianBlur(c*a,(0,0),s)/np.maximum(cv2.GaussianBlur(a[...,0],(0,0),s),.02)[...,None];im=im.copy();im[...,:3]=c*(1-m)+b*m;return im
def up(im,period,top):
    """above row `top` nothing was seen: repeat the floors below it"""
    im=im.copy();h=im.shape[0];a=im[...,3]/255;out=im[...,:3].copy();ok=a>.25
    src=im[...,:3].copy();have=ok.copy()
    for k in range(1,12):
        sh=int(round(period*k))
        if sh>=h:break
        cand=np.zeros_like(src);hv=np.zeros_like(ok);cand[:h-sh]=src[sh:];hv[:h-sh]=ok[sh:];y=np.arange(h)[:,None]+sh<h*0.9;use=~have&hv&y;out[use]=cand[use];have|=use
    soft=cv2.GaussianBlur(np.clip((a-.25)*2,0,1),(0,0),3)[...,None];r=im.copy();r[...,:3]=np.where(ok[...,None],im[...,:3]*soft+out*(1-soft),out);r[...,3]=have*255;return r,ok
def done(n,im):cv2.imwrite(f'{T}{n}_.png',np.clip(im,0,255).astype(np.uint8));return im
if __name__=='__main__':
    P={}
    b=rd('blue0');b=blur(b,[(640,1400,1040,1462),(425,1398,640,1460),(155,1465,230,1600),(1040,1440,1204,1663)]);b[:,1040:]=b[:,1039:1039-165-1:-1][:,:b.shape[1]-1040];P['blue0'],_=up(b,3.1*64,0)
    b=rd('blue1');h,w=b.shape[:2];b=blur(b,[(0,1380,w,h-1)],16);b=cv2.resize(b[:,:int(w*.8)],(w,h));b,_=up(b,3.1*64,0);z=int(h-4.3*64);q=P['blue0'][:z,400:400+w];b[:z]=q;P['blue1']=b
    o=rd('orange0');P['orange0']=blur(o,[(0,970,70,1050),(165,975,745,1110),(120,1095,715,1262),(735,1050,870,1110)])
    w_=rd('white0');h,w=w_.shape[:2];w_=blur(w_,[(85,325,190,590),(0,int(h*.72),w-1,h-1)],12);P['white0'],_=up(w_,3.05*44,0)
    c=rd('curve0');h,w=c.shape[:2];P['curve0'],_=up(blur(c,[(0,int(h*.8),w-1,h-1)],10),3*44,0)
    r=rd('r40');h,w=r.shape[:2];P['r40'],_=up(blur(r,[(0,int(h*.8),w-1,h-1)],10),3*44,0)
    s=rd('sky3');h,w=s.shape[:2];P['sky3']=blur(blur(s,[(112,285,532,434)],26),[(124,60,531,276)],13)
    g=rd('ground');G=g[...,:3];m=np.zeros(g.shape[:2],np.uint8)
    for p in([(640,740),(760,590),(900,520),(960,560),(800,740),(640,830)],[(455,635),(585,630),(570,745),(610,755),(600,825),(525,815)],[(270,590),(395,570),(400,740),(410,830)]):cv2.fillPoly(m,[np.array(p)*2],255)
    m=cv2.erode(m,np.ones((9,9)));m[g[...,3]<12]=0;print("seen",(m>0).mean())
    # the unseen road: plain dusty asphalt in the colour that was seen (estimated)
    rg=np.random.default_rng(3);hh,ww=g.shape[:2];mean=np.median(G[m>0],0)
    def n(s,sx=None):
        k=max(1,s/2);q=rg.normal(0,1,(int(hh/k)+2,int(ww/k)+2)).astype(np.float32);q=cv2.GaussianBlur(q,(0,0),1.2);q=cv2.resize(q,(ww,hh),interpolation=cv2.INTER_CUBIC);return q/q.std()
    tex=n(1)*3+n(3)*1.6+n(9)*1.2+n(40)*2.2+n(160)*5+n(420)*6
    crack=np.exp(-(np.abs(n(130))*38)**2)*np.clip(n(200),0,1)*16
    syn=mean*.93+(tex-crack)[...,None]*np.array([.9,.97,1.05])
    low=lambda q:cv2.GaussianBlur(q*(m>0)[...,None],(0,0),40)/np.maximum(cv2.GaussianBlur((m>0).astype(np.float32),(0,0),40),.02)[...,None]
    G2=G-low(G)*.75+mean*.70
    a=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),22)[...,None];a=a*0;G=G2
    r=np.dstack([G*a+syn*(1-a),np.full(g.shape[:2],255.)]);P['ground']=r
    seen=np.zeros(1);cv2.imwrite('vis4/tx/ground_seen.png',(a[...,0]*255).astype(np.uint8));done('ground',r)
    for n,i in P.items():done(n,i)
    H=620;v=[]
    for n,i in list(P.items())[6:]:
        a=i[...,3:]/255;j=(i[...,:3]*a+np.array([255,0,255])*(1-a)).astype(np.uint8);v.append(cv2.resize(j,(int(j.shape[1]*H/j.shape[0]),H),interpolation=cv2.INTER_AREA));print(n,i.shape)
    cv2.imwrite('m4.jpg',np.hstack(v))
