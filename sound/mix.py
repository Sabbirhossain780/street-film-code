"""Lays the pieces of sound under the film. Positions come from the scene order in film.json, so a longer or shorter scene moves what follows."""
import numpy as np,soundfile as sf,json,os
from instruments import R,OUT
here=os.path.dirname(os.path.abspath(__file__));FILM=json.load(open(os.path.join(here,'..','film.json'),encoding='utf-8'));F=FILM['fps']
at={};starts={};n=0
for s in FILM['scenes']:at[s['name']]=n/F;starts[s['name']]=s['start'];n+=s['frames']
M=np.zeros((int((n/F+1)*R),2))
def put(name,t,a=0,b=1e3,fade_in=0,fade_out=0,loud=1):
    """Plays seconds a to b of a piece, starting at film second t."""
    x,_=sf.read(os.path.join(OUT,name));x=x[int(a*R):int(b*R)].copy();k=int(fade_in*R)
    if k:x[:k]*=np.sin(np.linspace(0,np.pi/2,k))[:,None]
    k=int(fade_out*R)
    if k:x[-k:]*=np.cos(np.linspace(0,np.pi/2,k))[:,None]
    i=int(t*R)
    if i<0:x=x[-i:];i=0
    x=x[:len(M)-i];M[i:i+len(x)]+=x*loud
X=.5;LEAD=.8    # LEAD: these pieces begin .8 s before their picture
put('intro.wav',-LEAD,0,20.4,0,.3,.66)
# part 1 is cut in four, with a help between the pieces
p=['numbers','patch','corners','fingerprint'];cut=[starts[k] for k in p]+[60.5]
for j,k in enumerate(p):
    pre=.2 if j else 0;put('part1.wav',at[k]-pre,cut[j]-pre,cut[j+1]+(X if j<3 else 0),.5 if j else .05,X if j<3 else 0,.85)
for k in('help-colour','help-difference','help-cloud','help-eyes','help-size'):put(k+'.wav',at[k]-LEAD)
c=starts['cameras'];put('part2.wav',at['matches']-LEAD,0,LEAD+c+X,0,X);put('part2.wav',at['cameras']-.2,LEAD+c-.2,1e3,.5)
c=starts['street']-70;put('part3.wav',at['walls']+70-starts['walls']-LEAD,0,LEAD+c+X,0,X);put('part3.wav',at['street']-.2,LEAD+c-.2,1e3,.5)
put('rules.wav',at['rules']-LEAD)
EXTRA=os.path.join(here,'extra.py')
if os.path.exists(EXTRA):exec(open(EXTRA,encoding='utf-8').read())
M=M[:int(n/F*R)];M*=min(1.2,.85/abs(M).max());M[-int(.5*R):]*=np.linspace(1,0,int(.5*R))[:,None]
sf.write(os.path.join(OUT,'film.wav'),M,R,subtype='PCM_24');print('film.wav',round(n/F,2),'s')
