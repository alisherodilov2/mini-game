# Makes tileable texture layers: colour strip and normal+roughness strip
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
N=512;Y,X=np.mgrid[0:N,0:N]/N
fx=np.fft.fftfreq(N)*N;FX,FY=np.meshgrid(fx,fx)
def sp(b,s,ax=1,ay=1,lo=1):
    r=np.random.default_rng(s);f=np.hypot(FX*ax,FY*ay);f[0,0]=1;a=f**(-b/1.);a[np.hypot(FX,FY)<lo]=0
    h=np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((N,N)))*a));h-=h.mean();return h/h.std()
def u(h):return np.clip(h*.22+.5,0,1)
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def vor(n,s,sx=1,warp=0):
    r=np.random.default_rng(s);p=r.random((n,2));wx=X+warp*sp(1.6,s+1)*.02;wy=Y+warp*sp(1.6,s+2)*.02
    d,i=cKDTree(p,boxsize=1).query(np.stack([wx%1,wy%1],-1).reshape(-1,2)%1,k=2);return d[:,0].reshape(N,N),(d[:,1]-d[:,0]).reshape(N,N),r.random(n)[i[:,0]].reshape(N,N)
A=[];B=[]
def out(col,h,rough,k):
    col=np.stack([np.broadcast_to(c,(N,N)) for c in col],-1);col=col/col.mean()*.5
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(dx*dx+dy*dy+1)
    A.append(np.clip(col*255,0,255));B.append(np.clip(np.stack([-dx/l*.5+.5,-dy/l*.5+.5,np.broadcast_to(rough,(N,N))],-1)*255,0,255))
def g(v,t=(0,0,0)):return [v*(1+t[0]),v*(1+t[1]),v*(1+t[2])]
def bricks(rows,cols,m,s):
    r=np.random.default_rng(s);yy=Y*rows;ri=np.floor(yy).astype(int);xx=X*cols+(ri%2)*.5;ci=np.floor(xx).astype(int)%cols
    a=np.abs((xx%1)-.5)*N/cols;b=np.abs((yy%1)-.5)*N/rows;w=sp(1.5,s+3)*1.2;e=np.minimum(N/cols/2-a,N/rows/2-b)+w
    return ss(m,m+5,e),r.random((rows,cols))[ri%rows,ci],e
# 0 ashlar blocks
b,v,e=bricks(6,3,2.5,1);n=u(sp(1.1,5));f=u(sp(.45,6));h=b*(.75+v*.2)+n*.3+f*.09;chip=ss(.62,.75,u(sp(1.3,8)))*(1-ss(2,14,e));h-=chip*.35
st=u(sp(1.3,9,1,.12));c=(.42+v*.16+f*.12+n*.1)*(.45+.55*b)*(1-.35*ss(.5,.85,st));moss=ss(.58,.75,u(sp(1.4,10)))*(1-b*.55)
out([c*(1-.22*moss)*1.02,c*(1-.12*moss),c*(1-.3*moss)*.96],h,np.clip(.86+.1*f-.1*n,0,1),5)
# 1 rock
d,e,v=vor(26,11,warp=1.6);d2,e2,v2=vor(140,12,warp=1);r=1-np.abs(sp(1.35,13))/2.2;n=u(sp(1.2,14));f=u(sp(.4,15));h=v*.5+ss(0,.05,e)*.35+r*.45+v2*.12+ss(0,.02,e2)*.1+f*.06
c=.34+v*.16+r*.16+f*.12-(1-ss(0,.03,e))*.14;lich=ss(.66,.78,u(sp(1.2,16)));out([c*(1+.08*n),c*(1+.05*lich),c*(.95-.12*lich)],h,.9-.12*r,6)
# 2 forged metal
r=np.random.default_rng(20);sc=np.zeros((N,N))
from PIL import ImageDraw
im=Image.new('L',(N*2,N*2));dr=ImageDraw.Draw(im)
for i in range(420):
    x,y=r.random(2)*N*2;a=r.normal(.6,.7);l=r.exponential(60)+8;w=int(r.integers(30,190))
    for ox in(-2*N,0,2*N):
        for oy in(-2*N,0,2*N):dr.line([x+ox,y+oy,x+ox+np.cos(a)*l,y+oy+np.sin(a)*l],fill=w,width=1 if i%9 else 3)
sc=np.asarray(im.resize((N,N),Image.LANCZOS))/255.
dent,_,_=vor(60,21);n=u(sp(1.25,22));f=u(sp(.35,23));gr=ss(.5,.78,u(sp(1.05,24)));pit=ss(.7,.8,u(sp(.75,25)))
h=n*.5-ss(.055,0,dent)*.25-sc*.13-pit*.16+f*.03;c=.62+.12*n+sc*.35-gr*.2-pit*.22
out([c*(1+.1*gr),c,c*(1-.1*gr)],h,np.clip(.36+.3*gr+.25*pit+.12*n-.12*sc,.12,1),3.2)
# 3 wood planks
pl=X*5;pi=np.floor(pl).astype(int);e=.5-np.abs(pl%1-.5);v=np.random.default_rng(30).random(5)[pi%5];gx=u(sp(1.0,31,.12,1))
gw=np.sin((X*70+sp(1.6,32,1,.25)*2.2+v*20))*.5+.5;gw=u(sp(1.1,33,.08,2.2)[:, :].T*0+sp(.9,33,.35,.03)) if 0 else gw
grain=u(np.fft.ifft2(np.fft.fft2(np.random.default_rng(34).standard_normal((N,N)))*np.exp(-(FY/6)**2)/np.maximum(1,np.abs(FX))**.45).real*12);grain=(grain-grain.min())/(grain.max()-grain.min())
h=ss(0,.05,e)*.6+grain*.4+gw*.1;c=(.3+.3*grain+.12*v+.06*gw)*(.35+.65*ss(0,.04,e));out([c*1.12,c*.98,c*.82],h,.82-.1*grain,5)
# 4 cloth
w=np.sin(X*2*np.pi*64)*.5*(np.sin(Y*2*np.pi*64)>0)+np.sin(Y*2*np.pi*64)*.5*(np.sin(X*2*np.pi*64)>0);n=u(sp(1.3,40));f=u(sp(.5,41));fold=u(sp(1.7,42,1,.2));st=ss(.55,.8,u(sp(1.3,43)))
h=w*.12+fold*1.6+n*.3;c=.5+.12*w*.5+.2*fold+.1*f-.22*st;out(g(c,(.03,0,-.03)),h,.95-.08*f,3.5)
# 5 bone
n=u(sp(1.2,50));l=u(sp(1.0,51,1,.12));p=ss(.7,.8,u(sp(.7,52)));cr=1-ss(0,.012,vor(30,53,warp=2)[1]);h=l*.45+n*.3-p*.3-cr*.22;c=.62+.14*l+.1*n-.25*p-.2*cr;out([c*1.02,c*(1-.05*p),c*(.92-.12*p)],h,.55+.25*p+.1*n,4)
# 6 slate roof
rw=8;yy=Y*rw;ri=np.floor(yy).astype(int);xx=X*7+(ri%2)*.5;ci=np.floor(xx).astype(int)%7;v=np.random.default_rng(60).random((rw,7))[ri%rw,ci];e=.5-np.abs(xx%1-.5);t=yy%1;n=u(sp(1.1,61));f=u(sp(.4,62))
h=t*.8+ss(0,.05,e)*.25+v*.25+n*.12;c=(.42+.2*v+.1*f)*(.5+.5*ss(0,.04,e))*(.55+.45*ss(0,.12,1-t));moss=ss(.6,.75,u(sp(1.3,63)));out([c*(1-.22*moss),c*(1-.12*moss),c*(1.03-.3*moss)],h,.7+.15*f-.1*v,5)
# 7 riveted rusty sheets
px=X*2;py=Y*2;ex=.5-np.abs(px%1-.5);ey=.5-np.abs(py%1-.5);e=np.minimum(ex,ey);v=np.random.default_rng(70).random((2,2))[np.floor(py).astype(int)%2,np.floor(px).astype(int)%2]
def riv():
    q=12;a=(np.abs((X*q*2)%1-.5)/q/2*N,np.abs(py%1-.5));rr=np.zeros((N,N))
    for A1,B1 in((X,Y),(Y,X)):
        t=((A1*q)%1-.5)/q;s=((B1*2+.5)%1-.5)/2
        for o in(.022,-.022):rr=np.maximum(rr,ss(.0085,.004,np.hypot(t,s-o)))
    return rr
rv=riv();n=u(sp(1.2,71));f=u(sp(.45,72));ru=ss(.42,.66,u(sp(1.15,73)));dr=ss(.5,.8,u(sp(1.2,74,1,.1)));h=ss(0,.012,e)*.5+rv*.6+n*.35+f*.08-ru*.12;c=.5+.1*v+.1*f-.1*n;ru=np.clip(ru+dr*.5,0,1)
out([c*(1+.2*ru),c*(1-.18*ru),c*(1-.42*ru)],h,.5+.38*ru+.06*f,4)
# 8 grass ground
n=u(sp(1.2,80));f=u(sp(.3,81));bl=u(sp(.55,82,1,.35));d,e,v=vor(300,83);h=bl*.7+f*.35+n*.5;c=.34+.22*bl+.14*f+.12*n;dry=ss(.5,.75,u(sp(1.3,84)));out([c*(.92+.3*dry),c*(1.04),c*(.62+.05*dry)],h,.95,6)
# 9 sand and pebbles
d,e,v=vor(420,90,warp=.5);pe=ss(.5,.62,v)*ss(.0,.012,e)*ss(.03,.008,d);rp=np.sin((Y*22+sp(1.8,91)*.5)*2*np.pi*0+sp(1.5,92,.3,1)*1.4)*.5+.5;f=u(sp(.35,93));n=u(sp(1.3,94));h=pe*.8+rp*.25+f*.12+n*.4;c=.52+.1*f+.1*n+pe*(v-.75)*.9;out([c*1.08,c*.98,c*(.82+.12*pe)],h,.88-.25*pe-.15*ss(.55,.8,n),5)
# 10 cobbles
d,e,v=vor(110,100,warp=.5);t=ss(.0,.022,e);n=u(sp(1.1,101));f=u(sp(.4,102));h=t*.7+np.clip(.08-d,0,1)*3+n*.2+f*.07;c=(.42+.2*v+.12*f)*(.4+.6*t);out([c,c*1.0,c*.97],h,.82-.18*t*v+.05*f,5)
# 11 water ripples
h=sp(1.5,110)*.5+sp(1.15,111)*.22;out(g(np.full((N,N),.5)),h,.1,1.6)
Image.fromarray(np.concatenate(A).astype('uint8')).save('src/tex-color.jpg',quality=88,subsampling=0)
Image.fromarray(np.concatenate(B).astype('uint8')).save('src/tex-normal.jpg',quality=90,subsampling=0)
Image.fromarray(np.concatenate([np.concatenate(A[i*4:i*4+4],1) for i in range(3)]).astype('uint8')).resize((1200,900)).save('t.jpg')
