from instruments import *
import instruments as I
add,rng=start(76.1,O)
for i,(t,c,d) in enumerate([(-.8,1,8.2),(5.4,2,6),(10.4,3,7.4),(16.9,0,6.6),(22.6,1,6),(27.8,2,5),(32,3,5),(36.2,1,6.5),(41.8,2,4.2),(45,0,7),(51.2,1,6),(56.4,2,5),(60.6,3,6.4),(65.6,2,4.6),(68.6,0,7)]):add(t,pad(P[c],d,1.5,1.9),.1)
add(1.6,air(4.2,150,2200),.14);add(5.8,sub(1.4),.24)
for k in range(26):add(5.9+rng.uniform(0,1.8),bell(rng.choice([74,78,81,86,90]),.7),.018,rng.uniform(-.9,.9))
add(8,air(2,120,1400),.12)
for k in range(34):add(9.2+.75*k/34,tick(rng.uniform(1400,3000)),.045,rng.uniform(-.8,.8))
add(9.9,sub(1.2),.26);add(9.95,bell(62,1.6),.08)
TT=[10.9,11.9,12.9,13.9,14.9,15.9,17];C=[8,9,16,121,133,176,243];N_=[57,57,59,64,66,69,74]
for i,(h,c) in enumerate(zip(TT,C)):
    if i:add(h-.5,air(.55,250+60*i,1800+250*i),.07,(-1)**i*.4)
    for k in range(c//7):add(h-.1+.35*k/(c//7),tick(rng.uniform(1400,3000)),.045,rng.uniform(-.8,.8))
    add(h+.05,bell(N_[i],1.2),.045+.013*i)
add(17,sub(1.8),.36);add(17.05,bell(81,2.4),.1);add(17.05,bell(86,2.4),.07,.4)
for i in range(1,6):add(19.3+i*.42,air(.5,300,2400),.06,i/2.5-1);add(19.75+i*.42,sub(.6),.18);add(19.75+i*.42,bell([0,62,66,69,74,78][i],1),.07,i/2.5-1)
for a,f in((23.1,62),(25.7,66),(28.2,69)):
    add(a-.2,air(1.4,120,1500),.11);add(a,sub(1.2),.26);add(a+.1,bell(f,1.8),.08);add(a+.1,bell(f+12,1.8),.05,.3)
    for k in range(9):add(a+.1*k,tick(500+rng.uniform(0,500)),.06,rng.uniform(-.7,.7))
add(31.5,air(3,90,500),.12);add(34.2,air(1.2,400,3500),.09);add(35.1,sub(1.2),.2)
for k in range(80):add(38.6+1.7*k/80,tick(900+((k>18)&(k<48))*-420+rng.uniform(-60,60)),.07,k/40-1)
add(40.9,air(1.2,500,4000),.08)
for k in range(40):add(40.95+.9*k/40,tick(500+k*55),.04,k/20-1)
add(42.1,bell(81,2),.11);add(42.1,bell(74,2),.07);add(42.9,air(1.6,300,3600),.13);add(44.4,sub(1.4),.28)
add(45.3,bell(74,2.4),.08);add(45.3,bell(78,2.4),.06,.4);add(46,air(4.6,120,1900),.15);add(52,air(3,120,1600),.1);add(53,bell(69,2),.06)
add(56.4,bell(61,1.8),.06);add(58.4,air(2,300,3800),.14);add(60.2,sub(1.6),.3);add(60.2,bell(78,2),.08);add(59,air(4,90,700),.1)
add(66.3,air(2.9,250,4200),.17);add(69,sub(2.2),.4);add(69.05,bell(74,3),.1);add(69.05,bell(81,3),.09,-.3);add(69.05,bell(86,3),.07,.4)
# steady rain under the painting
n=int(7.9*R);r=bp(rng.normal(size=n),900,7000)*np.clip(np.arange(n)/(2.4*R),0,1)*.035;i0=int((67.4+O)*R);m=min(n,len(I.L)-i0);I.L[i0:i0+m]+=r[:m];I.Q[i0:i0+m]+=np.roll(r,4001)[:m]
finish('part3.wav',.8)
