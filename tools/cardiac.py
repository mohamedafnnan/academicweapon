"""Original parametric heart for an ECG illustration. No patient data.
Run with NumPy and SciPy to regenerate assets/heart.bin.
"""
from pathlib import Path
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial.transform import Rotation
rng=np.random.default_rng(2077)
N=76000
rand=rng.random
def unit(v):
 return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
parts=[]
def add(p,n,light=1):
 parts.append((p,n,np.full(len(p),light)))
def tube(path,rad,amount,lum=1):
 pts=np.array(path,float)
 u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
 u/=u[-1]
 f=CubicSpline(u,pts,bc_type='natural')
 t=rand(amount)
 t[:amount//20]=.997
 p=f(t)
 axis=unit(f(t,1))
 ref=[0.,0.,1.] if abs(axis[:,2]).mean()<.65 else [0.,1.,0.]
 a=unit(np.cross(axis,ref))
 b=np.cross(axis,a)
 theta=rand(len(p))[:,None]*np.pi*2
 n=a*np.sin(theta)+b*np.cos(theta)
 r=np.interp(t,u,rad) if np.ndim(rad) else np.full_like(t,rad)
 add(p+n*r[:,None],n,lum)
def hull(a,t):
 # Silhouette loft, groove along the anterior surface, apex angled caudally
 x,r,d,y=profile(t).T
 groove=np.exp(-((np.sin(a)-(.43-.18*t+.07*np.sin(6*t)))/.09)**2)
 top=np.exp(-((t-.743+.04*np.sin(a))/.027)**2)
 f=1-.08*groove-.06*top+.018*np.cos(a*10+7*t)+.012*np.sin(a*14-11*t)
 return np.array([x+r*f*np.sin(a), y+.28*t*np.sin(a), np.cos(a)*d*f]).T
profile=CubicSpline(np.linspace(0,1,10),np.array([
 [3.15,.02,.02,-9.3],[2.78,1.65,1.32,-8.57],[1.85,3.5,2.8,-7.03],[.93,4.92,3.57,-5.18],[.34,5.9,4.18,-2.95],[.06,6.45,4.5,-.72],[-.23,6.43,4.3,1.36],[-.31,5.81,3.7,2.94],[-.05,4.68,2.72,4.19],[-.6,.01,.01,4.91]]))
a=rand(43500)*np.pi*2;t=rng.beta(1.93,1.65,len(a))
p=hull(a,t)
n=unit(np.cross(hull(a+.0001,t)-p,hull(a,t+.0001)-p))
add(p,n,.82)
# Arch, trunk and branches
tube([[-2,1.2,.8],[-2.28,4,1.35],[-1.64,6.25,1.35],[.16,7.24,.54],[2.56,6.82,-.44],[3.35,5.2,-2],[3,1,-2.9]],[1.46,1.62,1.51,1.48,1.43,1.32,1.12],6800)
for i,(x,dx,y,r) in enumerate([(-1.28,-.86,9.72,.61),(.27,-.13,10.13,.52),(1.84,.77,9.45,.53)]):
 tube([[x,6,.2-i*.5],[x+.19*dx,8,.1-i*.5],[x+dx,y,-.22-i*.5]],[r*1.2,r,r*.86],650)
tube([[-4.34,1.15,-.72],[-4.7,4,-.8],[-4.89,6,-1.25],[-4.78,7.18,-1.55]],[1.43,1.29,1.18,1.19],2400,.76)
tube([[-1.26,-1,1.5],[-.8,1.92,3.31],[.34,3.95,3.25],[2.5,4.76,2.54],[5.75,5.19,.24]],[1.65,1.53,1.28,1.15,1.02],5300,1.12)
tube([[1.34,4.03,2.12],[1.98,4.75,.23],[3.05,5.3,-1.4],[4.76,5.42,-3.56]],[1.16,1.05,.87,.74],1600,.86)
for side in [-1,1]:
 for z in range(2):
  tube([[side*2.25,1.34,-1.96],[side*4.88,2.45-1.57*z,-2.16],[side*6.97,2.99-1.67*z,-2.61]],[1.15,.75,.68],980,.91)
# Fine branching vessels on the curved surface
def vessel(A,U,size,count):
 t=np.linspace(0,1,31)
 aa=CubicSpline(np.linspace(0,1,len(A)),A)(t)
 tt=CubicSpline(np.linspace(0,1,len(U)),U)(t)
 p=hull(aa,tt)
 p[:,2]+=np.sign(np.cos(aa))*size*.78
 tube(p,np.linspace(size,.32*size,len(p)),count,1.91)
vessel([.24,.37,.32,.41,.56,.53,.7],[.78,.63,.58,.45,.31,.17,.08],.19,2000)
vessel([.21,-.23,-.64,-1.23,-1.71],[.755,.734,.77,.73,.61],.18,1450)
vessel([.19,.53,.93,1.48,1.88],[.76,.71,.67,.63,.49],.16,1100)
for i in range(13):
 t=.65-i*.039
 a=.34+.25*(.65-t)/.52
 side=1 if i%2 else -1
 vessel([a,a+.18*side,a+.41*side,a+(.61+.23*rand())*side],[t,t-.07*rand(),t-.085,max(.068,t-.17)],.095,440)
for i in range(9):
 a=-1.24+i*.29
 vessel([a,a-.06,a+.06,a-.13],[.73,.63,.47,.18+.17*rand()],.081,390)
p,n,light=[np.concatenate(k) for k in zip(*parts)]
order=rng.choice(len(p),N,replace=False)
out=np.hstack((p/22, n*light[:,None]/2))
np.rint(out[order]*32767).astype('<i2').tofile(Path(__file__).resolve().parents[1]/'assets/heart.bin')
