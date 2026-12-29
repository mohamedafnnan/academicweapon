"""Original score, Drift. Six cues, 120 bpm, 24.000 s. Synthesized from scratch."""
from pathlib import Path
import numpy as np
from numpy import sin,cos,exp,pi
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from scipy.io.wavfile import write
S = 24000
root = Path(__file__).resolve().parent
rng = np.random.default_rng(84430)
rand = rng.uniform
TAU = 2*pi
N = S * 24
out = np.zeros((2,N))
hall = np.zeros_like(out)
tape = np.zeros_like(out)

def times(d): return np.arange(round(d*S))/S
def hz(key): return 440*2**((key-69)/12)
def noise(t): return rng.standard_normal(len(t))
def smooth(x):
    x = np.clip(x,0.,1.)
    return x*x*(3-2*x)
def shape(t,a=.003,r=.08):
    return smooth(t/a)*smooth((t[-1]-t)/r)
def filt(y,at,kind='lowpass',order=2):
    return sosfilt(butter(order,at,btype=kind,output='sos',fs=S),y)
def band(y,a,b): return filt(y,(a,b),'bandpass')
def unit(y): return y/(np.std(y)+1e-10)
def place(start,y,amp,pan=0.,rv=.2,delay=0.):
    i=round(start*S)
    j=min(i+len(y),N)
    if i>=j:return
    off=max(0,-i)
    a=y[off:j-i]*amp
    p=(np.clip(pan,-1,1)+1)*(pi/4)
    if not np.isscalar(p):p=p[off:j-i]
    L,R=cos(p)*a,sin(p)*a
    sl=slice(i+off,j)
    for bus,g in [(out,1.),(hall,rv),(tape,delay)]:
        if g:
            bus[0,sl]+=g*L
            bus[1,sl]+=g*R

def pluck(st,n,vol=.29,pan=0.,glass=False,dec=1.):
    # Timbre opens on the attack, the two strings beat as the strike dies away.
    t=times(2.7*dec)
    f=hz(n);q=TAU*f*t
    h=.34*exp(-t*9)*sin(q*2.011)+.013*sin(23*t)
    wave=sin(q+h)+.53*sin(q*1.00185+h+.23)
    for k,a in [(2.001,.37),(3.009 if not glass else 2.756,.24),(4.028 if not glass else 4.193,.16),(5.054,.11),(6.079,.09)]:
        wave+=a*sin(q*k+.3*k)*exp(-t*(1.7+k)*.8)
    wave+=.085*unit(band(noise(t),740,4700))*exp(-t*98)
    place(st,wave*shape(t,.0035,.19)*exp(-t*2.61/dec),vol*.72,pan,.53,.31 if glass else .17)

def bowed(st,notes,length,vol=.11,bloom=.66):
    # Suspended swells of detuned strings with evolving high partials.
    t=times(length+1.25)
    env=shape(t,bloom,1.35)
    for j,n in enumerate(notes):
        for k in (-1,1):
            p=TAU*t*hz(n)*(1+rand(.001,.0036)*k)+rand(0,TAU)
            p+=.113*sin(t*rand(21.,30.)+rand(0,TAU))+.15*sin(5*t)
            motion=.77+.12*sin(rand(.23,.83)*TAU*t+rand(0,TAU))
            y=sin(p)+.36*sin(p*2+.53)+.21*sin(p*3+.19)+.13*sin(p*4)+.075*sin(p*5)
            place(st,y*env*motion,vol*.67,k*(.25+(j%3)*.24),.58)
def bass(st,n,d,v):
    t=times(d+.43); p=TAU*hz(n)*t+.34*(1-exp(-t*58))
    move=.65+.35*(.5+.5*cos(TAU*t*2))
    y=sin(p)+move*(.42*sin(p*2)+.19*sin(p*3)+.082*sin(p*4))
    y=np.tanh(y*1.07)*shape(t,.085,.49)
    place(st,y,.82*v,0,.037)
def breath(st,d,vol,pan):
    # Filtered foam washes, stereo inlets at different rates.
    t=times(d)
    for k in (-1,1):
        y=unit(band(noise(t),290,1120))+.2*unit(band(noise(t),2000,6800))
        y*=shape(t,d*.43,d*.62)*(.84+.16*sin(TAU*t*1.7+k))
        place(st,y,vol,pan+k*.45,.5)
def pulse(st,n,v,pan):
    t=times(.46);p=TAU*t*hz(n)+.1*sin(14*t)
    y=(sin(p)+.38*sin(2*p)+.21*sin(3*p)+.11*sin(4*p))*(1-exp(-150*t))*exp(-10*t)
    place(st,y*shape(t,.003,.06),v,pan,.21,.16)
def thud(st,f,v,weight=1.):
    t=times(.6*weight)
    p=TAU*(f*t+1.27*(1-exp(-48*t)))
    y=sin(p)*exp(-12*t/weight)+.28*sin(2*p)*exp(-32*t/weight)
    y+=.25*unit(band(noise(t),110,390))*exp(-23*t/weight)
    place(st,y*shape(t,.002,.065),v,0,.13)
def swipe(at,vol,d=.93):
    # Sweep the point of focus, cross a harmonic on the cut, fall into a low tail.
    t=times(d+.87);phase=t/d
    bend=np.interp(t,[0,d,d+.87],[.05,1,.12])
    wind=unit(band(noise(t),110,850))+.3*unit(band(noise(t),680,4600))*bend
    tone=.69*sin(TAU*np.cumsum(45+315*bend**2)/S)
    env=smooth(phase)**2*exp(-np.maximum(t-d,0)*5.5)
    place(at-d,(wind+tone)*env*shape(t,.03,.15),vol,.79*np.tanh((t-d)*4.8),.69)
    t=times(1.86)
    y=sin(TAU*(39*t+2*(1-exp(-10*t))))+.27*unit(band(noise(t),68,155))
    place(at,y*shape(t,.023,.68)*exp(-2.9*t),vol*2.28,0,.42)
def voices(st,n,d,pan,vol):
    # An artificial vowel opens into the light. No recorded voices.
    t=times(d)
    ph=TAU*hz(n)*t+.14*sin(32*t)+.19*sin(7*t)
    u=.5-.5*cos(TAU*t/3.2)
    y=np.zeros_like(t)
    for j in range(1,16):
        f=hz(n)*j
        weight=.1/j+.78*exp(-((f-390-300*u)/141)**2)+.41*exp(-((f-1200-380*u)/220)**2)+.09*exp(-((f-2850)/260)**2)
        y+=weight*sin(j*ph+rand(0,6.28))
    place(st,y*shape(t,.88,1.12),vol,pan,.81,.15)

# Underwater. Light from the upper octaves, a slow current in D.
bowed(-.66,[50,57,65,76],3.73,.075,1.34)
bass(-.2,38,2.95,.16)
breath(-1.3,4.15,.039,-.12)
for st,n,a,p in [(.14,81,.27,.17),(.64,88,.13,-.3),(1.12,84,.22,-.1),(1.86,79,.21,.4),(2.19,76,.18,-.15)]:
    pluck(st,n,a,p,True,1.13)
for j in range(30):
    t=times(.19);f=rand(450,2400)
    y=sin(TAU*f*(t+.35*t**2))*exp(-t*43)*shape(t,.002,.04)
    place(rand(0.,2.6),y,rand(.014,.058),rand(-.9,.9),.65,.4)

# The score changes harmony on camera cuts.
chords=[(3,38,[50,57,60,64,65],4,.32,.086),
        (7,34,[46,53,57,60,62],4,.39,.099),
        (11,33,[48,53,57,60,67],4,.39,.104),
        (15,31,[43,50,57,58,62],2,.39,.115),
        (17,36,[48,55,58,62,65],2,.42,.124),
        (19,29,[41,48,57,60,67],3.79,.49,.145)]
for st,n,ch,d,v,p in chords:
    bowed(st-.33,ch,d+.15,p)
    bass(st,n,d-.03,v)
    pluck(st,ch[0],.28,-.1,False,1.34)
    for j,note in enumerate(ch[1:]):
        pluck(st+.049*(j+1),note,.15-.015*j,(-1)**j*.32,False,.88)
for cut,level in [(3,.098),(7,.13),(11,.115),(15,.147),(19,.185)]:
    swipe(cut,level,1.34 if cut==19 else .83)
    breath(cut-.48,2.02,.019,.1)
# Electrocardiogram, transitioning to a rhythmic engine.
for st in (3.,4.,5.,6.):
    thud(st,53,.68,.92);thud(st+.237,74,.32,.54)
    t=times(.25)
    place(st+.042,sin(TAU*880*t)*exp(-t*23)*shape(t,.009,.05),.046,-.29,.72,.19)

# A repeating four-note contour with changing endings.
theme=[(3.04,77,.31),(3.79,76,.24),(4.28,72,.23),(4.55,69,.27),(5.54,72,.29),(6.03,74,.32),(6.73,76,.2),
       (7.04,77,.38),(7.8,81,.31),(8.55,79,.28),(9.04,77,.26),(9.8,72,.26),(10.54,74,.21),
       (11.04,81,.36),(11.8,79,.3),(12.3,77,.3),(12.55,76,.23),(13.52,72,.3),(14.05,77,.34),(14.8,81,.21),
       (15.05,82,.41),(15.8,81,.34),(16.55,79,.39),(17.04,77,.32),(17.79,76,.34),(18.53,79,.28),
       (19.02,81,.47),(19.78,84,.32),(20.54,79,.34),(21.03,77,.38),(22.07,72,.23),(22.59,77,.24),(22.79,89,.13)]
for i,(st,n,v) in enumerate(theme):
    pluck(st,n,v,.18*sin(i*1.9),False,1.25)
    if st>10.9:pluck(st+.016,n-12,v*.52,-.2,False,1.19)
# Scanner gates and the lidar arpeggiator.
for st,pat,count,level in [(5,[50,57,65,69,64,57,65,72],8,.12),
   (7,[46,53,62,69,65,60,57,62],16,.18),(11,[45,53,60,67,69,64,60,53],16,.13),
   (15,[43,50,58,62,69,62,58,50],8,.23),(17,[48,55,58,62,65,62,67,70],8,.25),
   (19,[41,48,57,60,67,69,72,79],12,.17)]:
    for j in range(count):
        pulse(st+.25*j,pat[j%8],level*(1-.24*(j%2)),.49*sin(j*pi/4))
for j in range(32):
    t=times(.075)
    n=[81,84,89,93,96,89,84,81][j%8]
    y=(sin(hz(n)*TAU*t)+.22*unit(band(noise(t),2700,5000)))*exp(-t*55)
    place(7+j*.125,y*shape(t,.002,.019),.067 if j%4==0 else .039,.85*cos(j*pi/8),.55,.49)
for n,pan,v in [(53,-.36,.104),(60,.34,.089),(69,.03,.079)]:
    voices(10.64,n,4.93,pan,v)
for n,pan,v in [(57,.33,.094),(65,-.37,.089),(72,.21,.085)]:
    voices(18.5,n,4.7,pan,v)
# Percussion, wheels, and a final climb.
for i in range(12):
    st=7+i
    thud(st,48,.51 if i<8 else .67)
    if i in (1,3,6,8,9,10):thud(st+.748,59,.34,.82)
    if i>7:thud(st+.5,67,.26,.72)
    t=times(.38)
    sn=unit(band(noise(t),400,3000))*exp(-17*t)+1.9*sin(TAU*185*t)*exp(-26*t)
    place(st+.5,sn*shape(t,.003,.066),.055 if i<8 else .108,.1,.51)
for j in range(32):
    t=times(.09)
    y=unit(band(noise(t),3900,9200))*shape(t,.002,.018)*exp(-t*45)
    place(15+.125*j,y,.074 if j%2==0 else .033,rand(-.55,.55),.27)
    if j%4==2:
        pulse(15+.125*j,38 if j<16 else 43,.19,-.14)
for j,n in enumerate([60,62,65,67,70,74,76,79]):
    pluck(18.+j*.125,n,.068+.008*j,.52*sin(j*.74),True,.45)
thud(19,45,.67,1.67)
breath(17.88,5.78,.051,.05)
for j,n in enumerate([81,84,89,91,93,96,93,91]):
    pluck(19.32+.19*j,n,.115-.006*j,.78*cos(.76*j),True,.75)

# Dotted-eighth ping-pong delay plus a stereo room with frequency-dependent decay.
for j in range(1,5):
    d=round(.375*S*j)
    for side in range(2):
        echo=band(tape[(side+j)%2,:-d],200,4700-j*650)*.52**(j-1)
        out[side,d:]+=echo
        hall[side,d:]+=echo*.39
t=times(3.75)
for side in range(2):
    ir=noise(t)*exp(-2.42*t)+.42*unit(filt(noise(t),1950))*exp(-1.67*t)
    ir=filt(ir,4800)*smooth((t-.027)/.044)
    ir=ir/np.linalg.norm(ir)
    for j,m in enumerate((.028,.044,.073,.098,.123,.141)):
        ir[round((m+rand(-.003,.003))*S)]+=.23*.85**j
    wet=band(fftconvolve(.68*hall[side]+.32*hall[1-side],ir)[:N],143,6400)
    out[side]=filt(out[side]+wet,27,'highpass')
# Common gain envelope for both channels retains localization.
env=np.sqrt(np.maximum(0,filt((out**2).mean(axis=0),6.,order=1)))
out*=np.minimum(1,(.36/(env+.001))**.36)
for side in range(2):out[side]+=filt(out[side],2150,'highpass',1)*.47
out=np.tanh(out*.755)
out*=smooth(times(24)/.15)*smooth((24-times(24))/1.34)
out=resample_poly(out,2,1,axis=1)
out*=.779/np.max(np.abs(out))
assert out.shape==(2,24*48000) and np.isfinite(out).all()
write(root/'mix.wav',48000,(out.T*32767).round().astype('<i2'))
print('Duration 24.000 seconds, 48 kHz stereo, peak and rms dBFS',20*np.log10([np.abs(out).max(),out.std()]))
print('L/R correlation',np.corrcoef(out)[0,1])
