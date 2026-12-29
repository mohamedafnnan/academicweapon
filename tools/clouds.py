"""Pack a generic face, cortical template and an original six-wheel sketch into GPU points."""
from pathlib import Path
import numpy as np,base64,gzip,zlib,xml.etree.ElementTree as ET
from scipy.spatial.transform import Rotation
root=Path(__file__).resolve().parents[1]
data=root/'tools/geometry'
rng=np.random.default_rng(2110)
N=76000
def unit(v):
 return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-10)
def normals(v,f):
 a,b,c=v[f].transpose(1,0,2)
 cross=np.cross(b-a,c-a)
 n=np.zeros_like(v)
 for i in range(3):np.add.at(n,f[:,i],cross)
 return unit(n),np.linalg.norm(cross,axis=1)
def smooth(v,f):
 n,_=normals(v,f)
 edges=np.vstack([f[:,[i,(i+1)%3]] for i in range(3)])
 e,ids=np.unique(np.sort(edges,axis=1),axis=0,return_inverse=True)
 x,y=e.T
 mid=(v[x]+v[y])/2
 for i in (x,y):mid-=.25*n[i]*np.sum((mid-v[i])*n[i],axis=-1,keepdims=True)
 a,b,c=f.T
 d,h,g=(ids.reshape((3,-1))+len(v))
 return np.vstack([v,mid]),np.vstack([np.stack(t,1)for t in [(a,d,g),(d,b,h),(h,c,g),(d,h,g)]])
def sample(v,f,count):
 n,w=normals(v,f)
 tr=f[rng.choice(len(f),count,p=w/w.sum())]
 r=rng.dirichlet([1,1,1],count)[...,None]
 return (v[tr]*r).sum(1),unit((n[tr]*r).sum(1))
def save(name,p,n,lum):
 # Coordinates and normal in six 16-bit fields. Brightness stored in normal length.
 order=rng.permutation(len(p))
 assert len(p)==N
 dest=(root/'assets')/(name+'.bin')
 out=np.hstack((p/22, n*lum[:,None]/2))
 assert np.abs(out).max()<1.01,np.abs(out).max()
 np.rint(out[order]*32767).astype('<i2').tofile(dest)
 print(name,len(p),p.min(0),p.max(0))
def face():
 obj=(data/'canonical_face_model.obj').read_text().splitlines()
 v=np.array([s.split()[1:]for s in obj if s.startswith('v ')],float)
 f=np.array([[int(i.split('/')[0])-1 for i in s.split()[1:]]for s in obj if s.startswith('f ')])
 for _ in range(3):v,f=smooth(v,f)
 p,n=sample(v,f,N-3500)
 x,y,z=p.T
 lum=np.ones(len(p))
 # Give the eyes and lip contours a little more contrast.
 for side in [-1,1]:
  r=(side*x-3.17)/1.33
  lum*=1-.6*np.exp(-r*r-((y-3.42)/.56)**2)
  lum*=1-.64*np.exp(-(r*.8)**2-((y-4.43+.24*r*r)/.21)**2)
  lum*=1-.8*np.exp(-((x-.81*side)/.44)**2-((y+1.74)/.34)**2)
 lum*=1-.56*np.exp(-((y+4.17)/.28)**2-(x/1.74)**2)
 for side in [-1,1]:
  a=rng.uniform(0,2*np.pi,1750)
  r=rng.uniform(.18,.435,len(a))
  u,w=r*np.cos(a),r*np.sin(a)
  iris=np.column_stack([side*(3.16+u),2.63+w,3.997-.36*(u*u+w*w)-.22*u])
  p=np.vstack((p,iris))
  n=np.vstack((n,unit(np.column_stack([side*(.19+u),w,np.ones(len(u))]))))
  lum=np.concatenate((lum,(.22+.54*(r>.38)+.84*((u-.13)**2+(w-.17)**2<.006))*(np.abs(w)<.33)+.02))
 p[:,1]+=.56
 p[:,2]-=2.62
 p[:,0]*=.95
 save('face',p,n,lum)
def brain():
 parts=[]
 for h in ['left','right']:
  doc=ET.fromstring(gzip.decompress((data/('pial_'+h+'.gii.gz')).read_bytes()))
  v,f=[np.frombuffer(zlib.decompress(base64.b64decode(x.text)),dt).reshape(-1,3)for x,dt in zip(doc.findall('DataArray/Data'),['<f4','<i4'])]
  v=v.astype(float)
  v,f=smooth(v,f)
  parts.append(sample(v,f,N//2))
 p,n=[np.vstack(i)for i in zip(*parts)]
 p-=(p.min(0)+p.max(0))/2
 p=p[:,[0,2,1]]*[.112,.112,-.112]
 n=n[:,[0,2,1]]*[1,1,-1]
 lum=np.clip((unit(p)*n).sum(1)*.62+.46,.12,1)
 save('brain',p,n,lum)
def rover():
 # Local coordinates: y up, z forward. A stylised mast, deck, suspension and six treaded wheels.
 clouds=[]
 def part(p,n,center,l=1,rot=None):
  if rot is not None:p,n=p@rot.T,n@rot.T
  clouds.append((p+center,n,np.full(len(p),l)))
 def box(c,d,l=1,rot=None):
  d=np.array(d)
  for j in range(3):
   count=max(6,int(165*np.prod(np.delete(d,j))))
   a=rng.uniform(-.5,.5,(count,3))
   a[:,j]=rng.choice([-1,1],count)*.5
   b=np.zeros_like(a);b[:,j]=a[:,j]*2
   part(a*d,b,c,l,rot)
 def tube(c,r,h,l=1,rot=None):
  for cap in [0,1]:
   k=int(300*np.pi*r*(r if cap else h))+8
   a=rng.uniform(0,np.pi*2,k)
   z=rng.choice([-1,1],k)
   u=np.cos(a);w=np.sin(a)
   rad=r*(np.sqrt(rng.random(k)) if cap else 1.)
   p=np.column_stack([z*h*.5 if cap else rng.uniform(-h*.5,h*.5,k),rad*u,rad*w])
   n=np.column_stack([z*cap,u*(1-cap),w*(1-cap)])
   part(p,n,c,l,rot)
 def bar(a,b,r=.19,l=1):
  a=np.array(a);b=np.array(b)
  rot=Rotation.align_vectors(unit(b-a)[None,:],np.array([[1.,0.,0.]]))[0].as_matrix()
  tube((a+b)/2,r,np.linalg.norm(b-a),l,rot)
 box([0,-.15,0],[6.2,2.2,9],.78)
 box([0,1.12,0],[7.4,.28,10.5],1.45)
 for i in range(-2,3):
  for j in range(-3,4):box([1.38*i,1.32,1.43*j],[1.29,.14,1.27],.55)
 zrot=Rotation.from_euler('y',-np.pi/2).as_matrix()
 for sign in [-1,1]:
  x=sign*4.78
  for z in [-5.25,0,5.25]:
   tube([x,-3.27,z],1.87,1.46,.43)
   tube([x+sign*.8,-3.27,z],1.37,.17,1.45)
   tube([x+sign*.92,-3.27,z],1.12,.2,.38)
   tube([x+sign*1.1,-3.27,z],.53,.32,1.4)
   for a in np.arange(22)*np.pi/11:
    rot=Rotation.from_euler('x',a).as_matrix()
    box([x,-3.27+1.91*np.cos(a),z+1.91*np.sin(a)],[1.52,.15,.196],1.26,rot)
   bar([sign*3.88,.05,z*.4],[sign*4.08,-3.27,z],.26,1.4)
   bar([sign*2.98,.06,z*.4],[sign*4.08,.06,z*.4],.38)
  tube([sign*1.7,.1,4.65],.36,.27,1.52,zrot)
  bar([sign*1.92,1.3,-3.81],[sign*1.92,3.95,-3.81],.063)
 bar([0,1,2.46],[0,5.26,2.46],.38)
 box([0,5.72,2.46],[3.9,1.64,1.63],.8)
 for x in [-1,1]:
  tube([x,5.75,3.42],.62,.37,1.4,zrot)
  tube([x,5.75,3.63],.48,.19,.15,zrot)
 p,n,lum=[np.concatenate(i) for i in zip(*clouds)]
 i=rng.choice(len(p),N,replace=False)
 save('rover',p[i]*1.24,n[i],lum[i])
if __name__=='__main__':face();brain();rover()
