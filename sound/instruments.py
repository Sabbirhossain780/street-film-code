"""The instruments. Every sound in the film is made here, from sine waves and filtered noise. No recordings.

pad    slow chord underneath        bell   a soft ping on one note
tick   a 0.03 s click               air    a whoosh made of filtered noise
sub    a deep thud                  rain   steady filtered noise (Track only)
Notes are numbers: 69 is A (440 Hz), +1 is the next piano key.
"""
import numpy as np,soundfile as sf,os
R=48000                                   # samples per second
T=lambda d:np.arange(int(d*R))/R          # the moments in time, for a sound of d seconds
OUT=os.environ.get('FILM_OUT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out'));os.makedirs(OUT,exist_ok=True)
O=.8                                      # every piece starts .8 s early and ends late, to melt into its neighbours
rng=None;L=Q=None
def seed(n):
    global rng;rng=np.random.default_rng(n);return rng
def start(seconds,lead=0,n=3):
    """An empty piece of sound. Returns add(time, sound, loudness, left -1 to right 1) and the dice."""
    global L,Q;seed(n);N=int(seconds*R);L=np.zeros(N);Q=np.zeros(N)
    def add(t,x,g=1,p=0):
        i=int((t+lead)*R);x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*np.sqrt((1-p)/2);Q[i:i+len(x)]+=x*g*np.sqrt((1+p)/2)
    return add,rng
def finish(name,fade=.6):
    M=np.stack([L,Q],1);M[-int(fade*R):]*=np.linspace(1,0,int(fade*R))[:,None]
    for d,g in((1499,.22),(2687,.17),(4507,.13),(7919,.09)):M[d:]+=M[:-d,::-1]*g      # a small room
    M*=.7/abs(M).max();sf.write(os.path.join(OUT,name),M,R);print(name,round(len(M)/R,1),'s')
def bp(x,a,b):F=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F*(1/(1+(q/b)**4)-1/(1+(q/a)**4)),len(x))
hz=lambda m:440*2**((m-69)/12)
def pad(ms,d,at=1.2,re=1.6):
    t=T(d);e=np.minimum(1,t/at)*np.minimum(1,(d-t)/re);x=0
    for m in ms:
        for c in(-.06,.05):x=x+sum(np.sin(2*np.pi*hz(m+c)*k*t+rng.uniform(0,6))*a for k,a in((1,1),(2,.25),(3,.08)))
    return x*e*(1+.08*np.sin(2*np.pi*.4*t))/len(ms)
def bell(m,d=1.6):t=T(d);return (np.sin(2*np.pi*hz(m)*t)+.35*np.sin(2*np.pi*hz(m)*2.01*t)*np.exp(-t*5))*np.exp(-t*3.2)*np.minimum(1,t/.004)
def tick(f):t=T(.03);return np.sin(2*np.pi*f*t)*np.exp(-t*220)
def air(d,a,b):t=T(d);return bp(rng.normal(size=len(t)),a,b)*np.sin(np.pi*t/d)**2
def sub(d=1.8):t=T(d);return np.sin(2*np.pi*(42*t+6*(1-np.exp(-t*9))))*np.exp(-t*2.6)
P=[[38,50,57,62,66],[43,50,59,62,69],[40,52,59,64,67],[45,52,57,61,64]]
class Tr:
    def __init__(s,d):s.d=d;s.n=int((d+2*O)*R);s.M=np.zeros((s.n,2))
    def add(s,t,x,g=1,p=0):
        i=int((t+O)*R)
        if i<0:x=x[-i:];i=0
        x=x[:max(0,s.n-i)];s.M[i:i+len(x),0]+=x*g*np.sqrt((1-p)/2);s.M[i:i+len(x),1]+=x*g*np.sqrt((1+p)/2)
    def rain(s,a,b,g=.035,fi=.6,fo=.8):
        n=int((b-a)*R);r=bp(rng.normal(size=n),900,7000)*np.clip(np.arange(n)/(fi*R),0,1)*np.clip((n-np.arange(n))/(fo*R),0,1);s.add(a,r,g*1.4,-.4);s.add(a,np.roll(r,4001),g*1.4,.4)
    def pads(s,l):
        for t,c,d in l:s.add(t,pad(P[c],d,1.5,1.9),.1)
    def hit(s,t,f=74,g=.3):s.add(t,sub(1.5),g);s.add(t+.04,bell(f,2.2),.08);s.add(t+.04,bell(f+7,2.2),.05,.3)
    def ticks(s,t,d,n,a=1400,b=3000,g=.045):
        for k in range(n):s.add(t+d*k/n,tick(rng.uniform(a,b)),g,rng.uniform(-.8,.8))
    def done(s,f):
        M=s.M
        for d,g in((1499,.22),(2687,.17),(4507,.13),(7919,.09)):M[d:]+=M[:-d,::-1]*g
        M*=1.9;k=int(O*R);e=np.ones(len(M));e[:k]=np.linspace(0,1,k);e[-k:]=np.linspace(1,0,k);M*=e[:,None];m=abs(M).max();M=np.tanh(M*1.0) if m>.75 else M;sf.write(os.path.join(OUT,f),M,R);print(f,round(m,2),'rms',round(float(np.sqrt((M**2).mean())),3))

