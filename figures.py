"""Original vector studies. No observations or experimental data."""
from math import sin,cos,pi,exp
from random import Random

def path(points,color,width=1,alpha=1,extra=''):
    return f'<path d="{points}" fill="none" stroke="{color}" stroke-width="{width}" opacity="{alpha}" {extra}/>'
def dot(x,y,r,c,alpha=1):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" opacity="{alpha}"/>'
def svg(w,h,s):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{s}</svg>'
def blend(a,b,t):return tuple(p*(1-t)+q*t for p,q in zip(a,b))
def curve(c):return 'M'+' '.join(f'{v:.1f}'for v in c[:2])+'C'+' '.join(f'{v:.1f}'for v in c[2:])
def weave(p,q,n,c,alpha,width):
    s=''
    for i in range(n):
        u=i/(n-1)
        s+=path(curve(blend(p,q,u)),c,width,round(alpha*(.64+.35*sin(u*pi)),2))
    return s
def graph():
    # Two folded signal surfaces, one fine carrier and projected points.
    rng=Random(591)
    s='''<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2=".16">
    <stop stop-color="#65d3c6" stop-opacity="0"/><stop offset=".23" stop-color="#23ada5"/><stop offset=".51" stop-color="#008e8a"/><stop offset=".76" stop-color="#00616c"/><stop offset="1" stop-color="#02a7a1" stop-opacity=".15"/></linearGradient>
    <linearGradient id="b"><stop stop-color="#396283" stop-opacity="0"/><stop offset=".23" stop-color="#1c7086"/><stop offset=".54" stop-color="#174468"/><stop offset=".81" stop-color="#1d99a3"/><stop offset="1" stop-color="#62bfc4" stop-opacity="0"/></linearGradient>
    <linearGradient id="c"><stop stop-color="#ffb15f" stop-opacity="0"/><stop offset=".27" stop-color="#dd9142"/><stop offset=".58" stop-color="#ed9739"/><stop offset=".9" stop-color="#ecac55"/><stop offset="1" stop-color="#d89446" stop-opacity="0"/></linearGradient></defs>'''
    for i in range(1,27):
        for j in range(1,18):
            x,y=i*30,j*26
            s+=dot(x,y,1,'#609998',.30)
    for x,y in [(90,104),(180,390),(600,78),(690,338),(420,416),(330,52)]:
        s+=path(f'M{x-5} {y}h10M{x} {y-5}v10','#428983',1,.62)
    for i in range(750):
        x=rng.uniform(40,770);y=228+72*sin(.017*x)+rng.gauss(0,65)
        if y<28 or y>427:continue
        s+=dot(x,y,round(rng.uniform(.5,1.75),1),rng.choice(['#006b7c','#42bcae','#d89242']),round(rng.uniform(.15,.6),1))
    s+=weave([0,234,141,210,185,438,310,313,430,196,442,103,545,233,663,382,701,268,810,162],
            [0,251,137,264,167,263,271,190,418,87,385,429,579,349,679,308,719,180,821,219],44,'url(#b)',.83,1.04)
    s+=weave([0,272,177,234,100,56,235,151,351,233,381,409,537,313,635,254,644,121,810,198],
            [0,268,134,238,191,367,271,283,354,195,400,92,497,166,552,207,610,341,815,154],32,'url(#c)',.91,1.07)
    s+=weave([0,252,146,245,167,407,322,229,419,117,459,-40,560,88,642,191,600,389,819,233],
            [0,217,111,265,169,42,299,164,406,264,430,469,561,341,634,269,652,118,817,238],77,'url(#a)',.97,1.16)
    # One short sweep along three of the original signal paths.
    s+='''<style>
        .pulse{stroke-dasharray:4 100;stroke-dashoffset:4;animation:pass 2.8s ease-in-out 1 forwards}
        @keyframes pass{to{stroke-dashoffset:-100}}
    </style>'''
    for coords,col,delay in [
        ([0,234,141,210,185,438,310,313,430,196,442,103,545,233,663,382,701,268,810,162],'#174468',.18),
        ([0,272,177,234,100,56,235,151,351,233,381,409,537,313,635,254,644,121,810,198],'#db7d2b',.32),
        ([0,252,146,245,167,407,322,229,419,117,459,-40,560,88,642,191,600,389,819,233],'#006b6d',0)]:
        s+=path(curve(coords),col,2.5,.72,f'class="pulse" pathLength="100" stroke-linecap="round" stroke-dasharray="0 120" stroke-dashoffset="5" style="animation-delay:{delay}s"')
    return svg(800,455,s)
def net():
    s=''
    pts=[[(165+100*j,150+(i-(c-1)/2)*31)for i in range(c)]for j,c in enumerate([4,7,5,3])]
    for a,b in zip(pts,pts[1:]):
        for x,y in a:
            for u,v in b:s+=path(f'M{x} {y}C{x+58} {y} {u-58} {v} {u} {v}','#047b75',1.1,.35)
    for j,g in enumerate(pts):
        for i,(x,y) in enumerate(g):
            s+=dot(x,y,7,'#007566')+dot(x,y,4.5,'#cef2e5' if (i+j)%3 else '#007566')
    return svg(560,300,s)
def trace():
    s=''
    for k in range(32):
        p='M'
        for i in range(0,551,4):
            x=i/550
            y=146+(k-15)*2.9+(43+50*sin(3*x))*sin(x*11+.046*k)*sin(x*pi)*cos(12*x-.019*k)
            p+=f'{i} {int(y)} '
        s+=path(p,'#255d99',1.25,.67)
    return svg(560,300,s)
def circuitry():
    s='<g transform="translate(285 154) scale(1 .57) rotate(45)">'
    for i in range(-3,4):
        for j in [-1,1]:
            x=i*23
            for mirror in [0,1]:
                d=180+(i*i%4)*17
                s+=f'<g transform="rotate({90*mirror})">'+path(f'M{x} {j*88}v{j*38} l{i*17} {j*51}V{j*d}','#aa632a',2,.8)+dot(x+i*17,j*d,5,'#be7034')+'</g>'
    s+='<rect x="-99" y="-99" height="198" width="198" fill="#f0dcc5" stroke="#a65d25" stroke-width="3" rx="12"/>'
    for i in [77,62,44]:s+=f'<rect x="{-i}" y="{-i}" height="{2*i}" width="{2*i}" fill="none" stroke="#b76a2c" stroke-width="2"/>'
    for x in range(-3,4):
        for y in range(-3,4):s+=dot(x*11,y*11,2.2,'#994a12')
    return svg(560,300,s+'</g>')
def icon():
    s=''
    for j in range(6):s+=path(f'M1 {25+j*1.9} C12 {24+j} 11 {2+4*j} 22 {2+j*4} S32 {37+j} 44 {9+j*2}','#04766e',1.85)
    return svg(46,43,s)
def images(out):
    for name,fn in [('wave',graph),('net',net),('trace',trace),('chip',circuitry),('mark',emblem),('harmonics',harmonics)]:
        (out/(name+'.svg')).write_text(fn())

def emblem():
    return svg(48,48,''.join(f'<ellipse cx="24" cy="24" rx="21" ry="8.5" fill="none" stroke="#c0fa56" stroke-width="1.65" transform="rotate({i*18} 24 24)"/>' for i in range(10)))
def harmonics():
    s=''
    for j in range(67):
        t=j/66
        pts=[]
        for x in range(0,512,3):
            a=x*pi/256
            y=75+t*176-(sin(a*2+t*4)*62+sin(4*a-5*t)*28+sin(9*a+t*10)*9)*sin(a*.5)
            pts.append(f'{x+106*t:.1f} {y:.1f}')
        s+=path('M'+' '.join(pts),'#c3ff57' if j%13!=0 else '#faffc4',1.15,.46+t*.5)
    return svg(620,325,s)
