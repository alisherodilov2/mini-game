# Sculpts every character part as a solid (signed distance field), then turns it into a detailed mesh.
import numpy as np,sys,json,struct
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates,gaussian_filter
import fast_simplification as fs
F=np.float32
KEYS=['steel','lite','dark','trim','bone','suit','leather','cloth','iron','glow','skin']
K={k:i for i,k in enumerate(KEYS)}
smin=lambda a,b,k:(lambda h:np.minimum(a,b)-h*h*h*k/6)(np.maximum(k-np.abs(a-b),0)/k)
smax=lambda a,b,k:-smin(-a,-b,k)
def U(*a,k=.03):
    r=a[0]
    for b in a[1:]:r=smin(r,b,k)
    return r
class G:
    def __init__(s,lo,hi,h):
        s.h=h;s.lo=np.array(lo,F);n=np.ceil((np.array(hi)-lo)/h).astype(int)+1;s.n=n
        s.x=(lo[0]+np.arange(n[0])*h).astype(F)[:,None,None];s.y=(lo[1]+np.arange(n[1])*h).astype(F)[None,:,None];s.z=(lo[2]+np.arange(n[2])*h).astype(F)[None,None,:];s.p=[]
    def ell(s,c,r):
        x,y,z=(s.x-c[0])/r[0],(s.y-c[1])/r[1],(s.z-c[2])/r[2];k=np.sqrt(x*x+y*y+z*z);g=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2)+1e-6;return k*(k-1)/g
    def box(s,c,b,r=.01,ry=0,rx=0,rz=0):
        x,y,z=s.x-c[0],s.y-c[1],s.z-c[2]
        if ry:a,b_=np.cos(ry),np.sin(ry);x,z=a*x-b_*z,b_*x+a*z
        if rx:a,b_=np.cos(rx),np.sin(rx);y,z=a*y+b_*z,-b_*y+a*z
        if rz:a,b_=np.cos(rz),np.sin(rz);x,y=a*x+b_*y,-b_*x+a*y
        qx,qy,qz=np.abs(x)-b[0]+r,np.abs(y)-b[1]+r,np.abs(z)-b[2]+r
        return np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qx,np.maximum(qy,qz)),0)-r
    def cap(s,a,b,r0,r1=None):
        r1=r0 if r1 is None else r1;a=np.array(a,F);d=np.array(b,F)-a;x,y,z=s.x-a[0],s.y-a[1],s.z-a[2];t=np.clip((x*d[0]+y*d[1]+z*d[2])/(d@d),0,1);return np.sqrt((x-t*d[0])**2+(y-t*d[1])**2+(z-t*d[2])**2)-(r0+(r1-r0)*t)
    def cyl(s,a,b,r,rd=.006):
        a=np.array(a,F);d=np.array(b,F)-a;l=np.sqrt(d@d);d/=l;x,y,z=s.x-a[0],s.y-a[1],s.z-a[2];t=x*d[0]+y*d[1]+z*d[2];q=np.sqrt(np.maximum((x-t*d[0])**2+(y-t*d[1])**2+(z-t*d[2])**2,1e-9))
        return smax(q-r,np.abs(t-l/2)-l/2,rd)
    def tor(s,c,R,r,ax=1):
        v=[s.x-c[0],s.y-c[1],s.z-c[2]];w=v.pop(ax);return np.sqrt((np.sqrt(v[0]**2+v[1]**2)-R)**2+w*w)-r
    def add(s,d,m):s.p.append((np.broadcast_to(d,s.n).astype(F),K[m]))
    def rivets(s,pts,r=.008,m='trim'):
        for p in pts:s.add(np.sqrt((s.x-p[0])**2+(s.y-p[1])**2+(s.z-p[2])**2)-r,m)
    def mesh(s,tris):
        D=s.p[0][0].copy()
        for d,_ in s.p[1:]:np.minimum(D,d,out=D)
        D[0]=D[-1]=np.maximum(D[0],s.h);D[:,0]=np.maximum(D[:,0],s.h);D[:,-1]=np.maximum(D[:,-1],s.h);D[:,:,0]=np.maximum(D[:,:,0],s.h);D[:,:,-1]=np.maximum(D[:,:,-1],s.h);D[0]=np.maximum(D[0],s.h);D[-1]=np.maximum(D[-1],s.h)
        v,f,_,_=marching_cubes(D,0);t=max(0.,1-tris/len(f))
        if t>0:v,f=fs.simplify(v.astype(F),f.astype(np.int32),t,agg=7)
        S=lambda A,q,o=1:map_coordinates(A,q.T,order=o,mode='nearest')
        e=.8;n=np.stack([S(D,v+np.eye(3)[i]*e)-S(D,v-np.eye(3)[i]*e) for i in range(3)],-1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);
        if (fn*n[f[:,0]]).sum()<0:f=f[:,::-1]
        q=v+n*.4;ms=np.stack([S(d,q) for d,_ in s.p]);mi=np.array([m for _,m in s.p])[ms.argmin(0)]
        ao=np.zeros(len(v))
        for i,l in enumerate([.012,.03,.06,.1]):ao+=np.maximum(0,l-S(D,v+n*l/s.h))/l*[.3,.3,.25,.15][i]
        ao=np.clip(1-1.25*ao,.08,1)
        B=gaussian_filter(D,1.6)-D;c=S(B,v)/s.h;wear=np.clip(c*2.6,0,1)
        P=v*s.h+s.lo;return P,n,f,mi,ao,wear
OUT=[];BIN=bytearray()
def save(name,g,tris):
    P,n,f,m,ao,w=g.mesh(tris);lo=P.min(0);sz=(P.max(0)-lo).max();q=np.round((P-lo)/sz*65535).astype('<u2');N=np.round(n*127).astype('i1')
    A=np.stack([m,np.round(ao*255),np.round(w*255),np.zeros(len(m))],-1).astype('u1')
    def put(b):
        while len(BIN)%4:BIN.append(0)
        o=len(BIN);BIN.extend(b);return o
    OUT.append(dict(n=name,v=len(P),i=len(f)*3,lo=[float(x) for x in lo],s=float(sz),p=put(np.concatenate([q,np.zeros((len(q),1),'<u2')],1).tobytes()),r=put(np.concatenate([N,np.zeros((len(N),1),'i1')],1).tobytes()),a=put(A.tobytes()),x=put(f.astype('<u2' if len(P)<65536 else '<u4').tobytes()),w=len(P)>=65536))
    print(name,len(P),len(f),flush=True)
g_=lambda v,w:np.exp(-(v/w)**2)
# ================= WARDENS. Metres, front is -Z, each part around its own joint.
T=dict(bulwark=dict(b=1.24,fl=1),breaker=dict(b=1.12,fl=0),shade=dict(b=.98,fl=0),mender=dict(b=1.16,fl=0))
def shell(body,off,th,*reg,r=.007):
    d=np.abs(body-off)-th
    for q in reg:d=smax(d,q,r)
    return d
def edge(body,off,th,bound,w=.011,h=.004):return smax(np.abs(body-off-h)-th,np.abs(bound+w)-w,.004)   # raised rim that follows a plate border
def torso(t,h=.0055):
    b=T[t]['b'];g=G([-.36*b,-.06,-.33],[.36*b,.66,.36],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x)
    m=U(g.ell((0,.35,.0),(.225*b,.25,.165)),g.ell((.1*b,.42,-.075),(.125*b,.1,.085)),g.ell((-.1*b,.42,-.075),(.125*b,.1,.085)),g.ell((0,.05,0),(.165*b,.2,.125)),g.cap((-.2*b,.5,.02),(.2*b,.5,.02),.085),g.cap((0,.52,.0),(0,.66,-.01),.075),k=.07)
    g.add(m+.0035*np.sin(y*230)*(y<.24)*g_(0*x,1),'suit')
    ang=np.arctan2(x,y-.02);front=z<.02
    # breastplate with a medial ridge; the Bulwark's is fluted
    body=m-.028*g_(x,.035)*g_(y-.36,.17)*np.clip(-z*12,0,1)
    if T[t]['fl']:body=body-.0045*np.cos(ang*22)*np.clip(-z*10,0,1)*g_(y-.3,.16)
    low=.135+.42*ax*(z<0)*(ax<.2)-y-.0*x;low=(.13+np.minimum(.36*ax,.07)) -y
    neck=.118-np.sqrt(x*x+(z+.0)**2*1.05);arm=.115-np.sqrt((y-.47)**2+(z-.005)**2)-.35*(.24*b-ax);arm=np.where(ax>.15*b,arm,-1.)
    reg=[low,neck-(y<.5)*1.,arm]
    win=np.maximum(np.maximum(ax-.05+np.maximum(0,(y-.41))*.75,.27-y),y-.475);hole=np.where(z<-.05,-win+.012,-1.)
    g.add(shell(body,.03,.0075,*reg,hole),'steel');g.add(edge(body,.03,.009,low),'trim');g.add(edge(body,.03,.009,arm),'trim')
    g.add(smax(smax(np.abs(body-.036)-.013,np.abs(win-.0)-.0085,.004),z+.06,.004),'trim')
    g.add(smax(np.abs(body-.013)-.007,win-.004,.003)+(z>-.06)*1.,'glow')
    for q in(-.018,.018):g.add(smax(np.abs(body-.034)-.006,np.maximum(np.abs(x-q)-.0035,win),.002)+(z>-.06)*1.,'iron')
    for q in(.33,.39,.44):g.add(smax(np.abs(body-.034)-.005,np.maximum(np.abs(y-q)-.0032,win),.002)+(z>-.06)*1.,'iron')
    # placard: second plate that rises to a point
    top=y-(.275-.62*ax);g.add(shell(body,.044,.006,top,-.004-y,z+.02,ax-.19*b),'lite');g.add(edge(body,.044,.0075,np.maximum(top,z+.02),w=.008),'trim')
    # belly lames
    for i in range(3):
        c=.0+i*.052;g.add(shell(m,.022-i*.002,.006,np.abs(y-c-.12*ax*(z<0))-.032,z-.05),'dark')
    # straps and buckles
    for s in(-1,1):
        st=np.abs(x*s-.15*b-(y-.5)*.1)-.016;g.add(shell(body,.045,.005,st,.45-y,neck-.0),'leather');g.add(shell(body,.053,.005,np.maximum(st-.006,np.abs(y-.505)-.018),z),'trim')
    # layered gorget
    for i in range(3):
        c=.545+i*.034;R=.125-.012*i+(y-c)*.55*(i==2)-.02*np.clip(z*4,0,1);q=np.sqrt(x*x+(z+.012)**2*1.02);tilt=c+z*-.12;g.add(smax(np.abs(q-R)-.006,np.abs(y-tilt)-.026,.006),['steel','lite','steel'][i])
        g.add(np.sqrt((q-R-.002)**2+(y-tilt-.026)**2)-.0055,'trim')
    # backplate rib lines are engraved by a second shell
    g.add(shell(m-.012*g_(x,.03)*np.clip(z*12,0,1),.044,.006,.2-y,y-.5,.06-z,ax-.13),'lite')
    # flight pack
    c=(0,.33,.235);pk=g.box(c,(.115,.145,.06),.03);pk=pk+.004*(np.abs(np.mod(y*1.,.05)-.025)<.0035);g.add(pk,'dark');g.add(g.box((0,.36,.29),(.045,.1,.02),.012),'trim')
    for s in(-1,1):
        w=.062 if t!='breaker' else .078;X=s*(.135 if t!='breaker' else .165);yy=y-.3;rad=np.sqrt((x-X)**2+(z-.265)**2);prof=w*(.72+.28*np.cos(np.clip((yy-.03)*9,-3.1,3.1)))+.02*np.clip(-yy*6-.4,0,1)
        n=smax(np.abs(rad-prof)-.008,np.abs(yy+.02)-.19,.006);g.add(n,'steel');g.add(np.sqrt((rad-prof-.002)**2+(yy+.205)**2)-.009,'iron');g.add(smax(rad-w*.62,np.abs(yy+.13)-.012,.004),'glow')
        for q in(.02,.1):g.add(np.sqrt((rad-w*1.02)**2+(yy-q)**2)-.0075,'trim')
        for a in range(6):aa=a*np.pi/6;g.add(np.maximum(np.abs((x-X)*np.cos(aa)+(z-.265)*np.sin(aa))-.0025,np.maximum(rad-w*.75,np.abs(yy-.155)-.012)),'iron')
        g.add(g.cap((s*.07,.42,.27),(s*.09,.5,.17),.013),'leather');g.add(g.cap((s*.09,.5,.17),(s*.12,.53,.06),.013),'leather')
    if t=='bulwark':
        for s in(-1,0,1):g.add(g.cyl((s*.05,.44,.245),(s*.065,.62-.05*abs(s),.275),.019),'iron');g.add(g.cyl((s*.0635,.6-.05*abs(s),.271),(s*.0655,.63-.05*abs(s),.277),.0245),'trim')
    if t=='shade':
        for i in range(3):g.add(g.box((-.15+i*.075,.03,-.17+.01*abs(i-1)),(.03,.038,.024),.01,ry=.25*(i-1)),'leather')
        g.add(shell(body,.05,.006,np.abs(x*.8+y*.62-.24)-.02,.05-y,neck),'leather')
    if t=='mender':
        for s in(-1,1):
            for i in range(3):g.add(g.cap((s*(.19+.012*i)*b,.2+i*.05,-.165+.012*i),(s*(.15+.01*i)*b,.2+i*.05,-.19),.011),['trim','iron','bone'][i])
    pts=[(np.sin(a)*.205*b,.215+.28*0,-np.cos(a)*.2) for a in()]
    save(t+'.torso',g,21000)
def pelvis(t,h=.005):
    b=T[t]['b'];g=G([-.3*b,-.36,-.27],[.3*b,.12,.27],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x)
    m=U(g.ell((0,.0,.0),(.178*b,.13,.135)),g.ell((.1,-.09,.03),(.1,.11,.115)),g.ell((-.1,-.09,.03),(.1,.11,.115)),k=.05);g.add(m+.002*np.sin(y*300),'suit')
    q=np.sqrt((x/(.2*b))**2+(z/.158)**2);r=(q-1)*.17
    g.add(smax(np.abs(r-.012)-.009,np.abs(y-.045)-.027,.005),'leather');g.add(g.box((0,.045,-.188),(.044,.036,.014),.009),'trim');g.add(g.box((0,.045,-.2),(.024,.018,.012),.006),'dark')
    an=np.arctan2(x,-z)
    n=9;st=np.pi*2/n
    for lay in range(1 if t=='shade' else 2):   # overlapping pointed skirt plates
        a=np.mod(an+st/2+lay*st/2,st)-st/2;L=(.17 if t!='bulwark' else .21)-.055*lay*0+.06*lay;w=np.abs(a)*.19;fl=.012+(-y)*(.3-.05*lay)+.012*(1-lay)
        tip=-(y+L)+w*1.05;g.add(smax(smax(np.abs(r-fl)-.0055,w-.058,.005),smax(tip*.7,y-.02,.005),.005)+(.0 if t!='shade' else (ax<.07)*.2),['steel','dark'][lay])
        g.add(smax(np.abs(r-fl-.004)-.006,np.maximum(np.abs(np.maximum(w-.058,tip*.7)+.006)-.0055,y-.02),.003)+(.0 if t!='shade' else (ax<.07)*.2),'trim')
    if t in('shade','mender'):
        cl=np.abs(z+.168+.05*np.clip(-y,0,1)+.006*np.sin(x*60))-.006 if t=='mender' else np.abs(r-.03-(-y)*.33-.007*np.sin(an*22)*np.clip(-y*6,0,1))-.005
        rg=np.maximum(ax-.085-.12*(-y)*.3,-(y+.33)) if t=='mender' else np.maximum(.09-ax,-(y+.33+.02*np.sin(an*13)));g.add(smax(cl,np.maximum(rg,y-.02),.004),'cloth')
    save(t+'.pelvis',g,11000)
def thigh(t,h=.0048):
    b=T[t]['b'];g=G([-.15,-.57,-.16],[.16,.1,.17],h);x,y,z=g.x,g.y,g.z
    m=U(g.cap((0,.0,0),(0,-.3,.0),.1*b,.085*b),g.cap((0,-.25,.0),(0,-.5,.005),.085*b,.066),g.ell((.01,-.15,-.03),(.09*b,.19,.085)),k=.05);g.add(m+.0022*np.sin(y*260)*(z>.0),'suit')
    body=m-.016*g_(x,.02)*np.clip(-z*14,0,1);
    if T[t]['fl']:body=body-.003*np.cos(np.arctan2(x,-z)*13)*np.clip(-z*14,0,1)
    top=y-(-.055-.35*np.abs(x));bot=-.43-y+.5*np.abs(x)*(z<0);bk=z-.045
    g.add(shell(body,.02,.007,top,bot,bk),'steel');g.add(edge(body,.02,.008,np.maximum(np.maximum(top,bot),bk)),'trim')
    for i in range(2):c=-.03-i*.045;g.add(shell(body,.03-.004*i,.006,np.abs(y-c+.3*np.abs(x))-.03,z-.03),'dark')
    for c in(-.2,-.34):g.add(shell(m,.012,.006,np.abs(y-c)-.012,.04-z),'leather')
    if t=='shade':g.add(g.box((.115,-.22,.0),(.022,.1,.032),.012),'leather');g.add(g.cap((.12,-.1,.0),(.12,-.17,.0),.014),'iron')
    save(t+'.thigh',g,9000)
def shin(t,h=.0048):
    b=T[t]['b'];g=G([-.14,-.55,-.2],[.14,.16,.18],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x)
    m=U(g.cap((0,.0,.0),(0,-.2,.012),.066,.074*b),g.cap((0,-.18,.014),(0,-.47,.0),.072*b,.05),k=.04);g.add(m+.002*np.sin(y*260),'suit')
    kn=g.ell((0,.0,-.02),(.082,.095,.085));kr=kn-.02*g_(x,.016)*np.clip(-z*14,0,1);g.add(smax(shell(kr,.004,.008,z-.01),np.abs(y)-.085+.25*ax,.006),'lite');g.add(edge(kr,.004,.009,np.maximum(np.abs(y)-.085+.25*ax,z-.01),w=.008),'trim')
    for s in(-1,1):
        if t!='shade':
            f=np.sqrt((y-.005)**2*1.4+(z-.0)**2);wv=.004*np.cos(np.arctan2(y,z)*9);g.add(smax(np.abs(x-s*(.082+.1*np.clip(f-.03,0,1)))-.005,f-.085+wv,.004),'steel')
        g.add(g.cyl((s*.075,.0,.0),(s*.098,.0,.0),.021),'trim')
    for i,c in enumerate((-.085,)):g.add(shell(kr,.014,.006,np.abs(y+.075+.2*ax)-.03,z-.0),'dark')
    body=m-.02*g_(x,.016)*np.clip(-z*14,0,1)
    if T[t]['fl']:body=body-.0028*np.cos(np.arctan2(x,-z)*13)*np.clip(-z*14,0,1)
    top=y-(-.1+.35*ax*(z<0)*0-.12*ax);bot=-.455-y+.25*ax;g.add(shell(body,.02,.0075,top,bot),'steel');g.add(edge(body,.02,.0085,np.maximum(top,bot)),'trim');g.add(smax(shell(body,.028,.004,top+.02,bot+.02),np.abs(np.abs(x)-.04-.0*y)-.0035,.002)+(z>-.02)*1.,'trim')
    g.add(smax(np.abs(m-.022)-.009,np.abs(ax-.0)-.004,.003)+(z<.03)*1.-(z<.0)*0,'dark')
    for c in(-.17,-.36):g.add(shell(body,.03,.006,np.abs(y-c)-.013,-z+.0),'leather');g.add(g.box((.085*b,c,.055),(.013,.02,.016),.005,ry=-.6),'trim')
    save(t+'.shin',g,12000)
def foot(t,h=.0045):
    g=G([-.1,-.14,-.27],[.1,.09,.13],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x)
    m=U(g.ell((0,-.07,.035),(.062,.07,.08)),g.cap((0,-.05,.0),(0,-.095,-.17),.06,.045),g.cap((0,.05,.0),(0,-.04,.01),.052,.056),k=.04);m=smax(m,-(y+.118),.01);g.add(m,'suit')
    pt=ax*1.3+np.clip(-(z+.17),0,1)*.75-.085
    for i in range(6):
        c=.012-i*.042;tz=z-c-(y+.05)*.35;g.add(shell(m,.012+.0025*(i%2)+.001*(5-i)*0,.0055,np.abs(tz)-.029,-(y+.108)),['steel','lite'][i%2])
    g.add(smax(shell(m,.016,.006,z+.185,-(y+.108)),pt*.6,.006),'steel');g.add(g.cap((0,-.09,-.2),(0,-.1,-.245),.03,.008),'trim')
    g.add(smax(np.maximum(np.sqrt((x/.074)**2+((z+.055)/.2)**2)-1,0)*.09-.002,np.abs(y+.124)-.013,.005),'iron')
    for i in range(3):g.add(smax(np.abs(np.sqrt(x*x+z*z)-.066-.004*(i%2))-.006,np.abs(y-.045+i*.034-z*.12)-.024,.005),['steel','dark','steel'][i])
    g.add(shell(m,.018,.006,np.abs(y+.07-(z-.04)*.5)-.012,-z),'leather')
    save(t+'.foot',g,8000)
def upper(t,h=.0045):
    b=T[t]['b'];g=G([-.17,-.42,-.17],[.27,.26,.17],h);x,y,z=g.x,g.y,g.z   # right arm, mirrored for the left
    m=U(g.ell((0,-.01,0),(.088*b,.1,.088*b)),g.cap((0,-.05,0),(0,-.34,0),.068*b,.056),g.ell((0,-.17,-.02),(.066*b,.11,.066)),k=.05);g.add(m+.002*np.sin(y*260),'suit')
    # shoulder: overlapping lames running down the arm
    ns=dict(bulwark=5,breaker=4,shade=3,mender=4)[t];sh=g.ell((.02,.0,.0),(.118*b,.13,.13*b))
    rg=sh-.02*g_(z,.018)*np.clip(x*12,0,1)
    if T[t]['fl']:rg=rg-.003*np.cos(np.arctan2(z,x+.05)*12)
    for i in range(ns,-1,-1):
        u=(x*.42-y)*.92;c=-.07+i*.042;pt=.10*(1-np.clip(np.abs(z)/.13,0,1))*0
        band=np.abs(u-c-.0*pt)-.03;g.add(shell(rg,.018+.0035*(ns-i)*.8,.0058,band,-.05-x+.0*y),['steel','lite'][i%2]);g.add(smax(np.abs(rg-.023-.0035*(ns-i)*.8)-.005,np.abs(u-c-.026)-.0045,.003)+(x<-.05)*1.,'trim')
    cap=shell(rg,.044,.007,(x*.42-y)*.92+.045,-.055-x);g.add(cap,'steel');g.add(edge(rg,.044,.0085,np.maximum((x*.42-y)*.92+.045,-.055-x),w=.009),'trim')
    if t in('bulwark','breaker'):   # upright neck guard, or swept feather blades
        if t=='bulwark':pl=np.abs(x+.045+.25*(y-.12)-.8*z*z*4)-.0065;g.add(smax(pl,np.maximum(np.abs(z)-.115+.25*np.clip(y-.1,0,1),np.maximum(.03-y,y-.205+np.abs(z)*.35)),.006),'steel');g.add(np.sqrt((x+.045+.25*(y-.12)-3.2*z*z)**2+(y-.205+np.abs(z)*.35)**2)-.0075+(np.abs(z)>.112)*1.,'trim')
        else:
            for i in range(4):
                yy=y-.085+i*.052;xx=x-.07;tip=.15-.018*i;cu=yy-xx*.55+xx*xx*1.5;g.add(smax(smax(np.abs(z+.02-i*.004+xx*.1)-.0065-.012*np.clip(1-xx/tip,0,1),np.abs(cu)-.034*np.clip(1.15-xx/tip,0,1),.004),np.maximum(-xx,xx-tip),.004),['bone','steel'][i%2])
    if t=='mender':g.add(g.cyl((.05,.13,-.0),(.056,.185,-.0),.026),'glow');g.add(g.cyl((.049,.12,0),(.05,.14,0),.034),'trim');g.add(g.cap((.056,.185,0),(.058,.2,0),.03,.006),'trim')
    if t=='shade':g.add(g.tor((.02,.055,0),.105,.03+0*0,0)*1.+0*x if 0 else smax(np.abs(sh-.045-.012*np.sin(np.arctan2(z,x)*5+y*40))-.013,np.abs(y-.075+.4*x)-.032,.02),'cloth')
    body=m-.008*g_(x-.06,.02);g.add(shell(body,.017,.006,y+.17,-.285-y,-.03-x),'steel');g.add(edge(body,.017,.0075,np.maximum(y+.17,-.285-y),w=.008)+(x<-.03)*1.,'trim');g.add(shell(m,.012,.005,np.abs(y+.23)-.011,x+.01),'leather')
    save(t+'.upper',g,13000)
def fore(t,h=.0045):
    b=T[t]['b'];g=G([-.13,-.36,-.14],[.13,.12,.14],h);x,y,z=g.x,g.y,g.z
    m=U(g.cap((0,.0,0),(0,-.12,0),.058,.062*b),g.cap((0,-.1,0),(0,-.33,0),.062*b,.04),k=.04);g.add(m+.002*np.sin(y*260),'suit')
    el=g.ell((0,0,.012),(.075,.082,.078));er=el-.018*g_(x,.014)*np.clip(z*14,0,1);g.add(smax(shell(er,.004,.007,-z-.01),np.abs(y)-.07,.006),'lite');g.add(edge(er,.004,.008,np.maximum(np.abs(y)-.07,-z-.01),w=.008),'trim')
    f=np.sqrt(y*y+z*z);g.add(smax(np.abs(x-.078-.12*np.clip(f-.02,0,1))-.0045,f-.07+.005*np.cos(np.arctan2(y,z)*8),.004),'steel');g.add(g.cyl((.07,0,0),(.095,0,0),.017),'trim')
    body=m-.012*g_(x-.05,.018);fl=.016+.05*np.clip(-.24-y,0,1)*0+.028*np.clip((-.06-y)<0,0,1)*0
    bell=np.abs(np.sqrt(x*x+z*z)-(.074*b-.1*(-.11-y)))-.0065;g.add(smax(bell,np.maximum(y+.075-.5*np.clip(x,0,1)*.4,-.29-y),.006),'steel')
    top=y+.075-.2*np.clip(x,0,1);g.add(smax(np.abs(np.sqrt(x*x+z*z)-(.079*b-.1*(-.11-y)))-.0065,np.abs(top+.008)-.0085,.003),'trim');g.add(smax(np.abs(np.sqrt(x*x+z*z)-(.079*b-.1*(-.11-y)))-.006,np.abs(y+.28)-.009,.003),'trim')
    for i in range(3):g.add(smax(np.abs(np.sqrt(x*x+z*z)-(.081*b-.1*(-.11-y)))-.005,np.maximum(np.abs(y+.13+i*.045+.4*np.abs(z))-.006,-x+.0),.002),'trim')
    if t=='breaker':g.add(g.box((.085,-.17,.0),(.012,.08,.03),.008),'bone')
    if t=='mender':g.add(g.cap((.075,-.1,-.03),(.062,-.24,-.02),.014),'iron');g.add(g.cap((.08,-.1,.02),(.066,-.24,.018),.011),'trim')
    save(t+'.fore',g,9000)
def hand(t,h=.0032):
    g=G([-.075,-.16,-.085],[.075,.04,.075],h);x,y,z=g.x,g.y,g.z   # closed around a grip along X at y=-.07
    g.add(g.cap((0,.02,0),(0,-.03,0),.036,.034),'suit');p=g.box((0,-.055,.018),(.045,.045,.018),.015);g.add(p,'suit')
    pl=smax(np.abs(p-.007)-.005,-(z-.02),.003);g.add(pl,'steel');g.add(smax(np.abs(p-.012)-.004,np.maximum(np.abs(y+.02)-.006,-(z-.02)),.002),'trim')
    for i in range(4):
        X=-.034+i*.0225;r=.0118;P=[(X,-.096,.018),(X,-.12,-.012),(X,-.1,-.042),(X,-.07,-.04)]
        for j in range(3):s=g.cap(P[j],P[j+1],r,r*.92);g.add(s,'suit');a=np.array(P[j]);c=np.array(P[j+1]);mm=(a+c)/2;g.add(smax(np.abs(s-.003)-.0035,g.ell(mm+(mm-np.array([X,-.075,-.012]))*.25,(.02,.017,.017)),.002),['steel','lite','steel'][j])
        g.add(g.ell((X,-.098,.03),(.011,.012,.011)),'trim')
    for a,c in(((.045,-.04,.0),(.05,-.075,-.03)),((.05,-.075,-.03),(.03,-.09,-.052))):g.add(g.cap(a,c,.0135,.012),'steel')
    g.add(smax(np.abs(np.sqrt(x*x+z*z)-.043)-.006,np.abs(y-.012)-.016,.004),'dark')
    save(t+'.hand',g,7000)
def head(t,h=.0036):
    g=G([-.19,-.12,-.22],[.19,.42 if t=='bulwark' else .36,.26],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x)
    if t=='bulwark':
        r=np.sqrt(x*x*1.12+(z*.86)**2);R=.118-.03*np.clip((y-.12)/.2,0,1)**2*1.;o=np.maximum(r,(ax*.75+np.abs(z)*.62)*1.06);b=smax(o-R,np.abs(y-.115)-.175,.03)-.02*g_(x,.014)*np.clip(-z*12,0,1)*(y<.3)
        g.add(b,'steel');sl=np.maximum(np.abs(ax-.036)-.03,np.abs(y-.155-.12*ax)-.0068);cut=np.maximum(sl,z+.06);g.p[-1]=(smax(b,-cut,.003).astype(F),K['steel']);g.add(np.maximum(b+.012,np.maximum(sl-.004,z+.05)),'glow')
        for i in range(4):
            for j in range(3):g.p[-2]=(smax(g.p[-2][0],-g.cyl((.03+.017*i,.06-.026*j,-.2),(.03+.017*i,.06-.026*j,-.05),.0042,.001),.002).astype(F),K['steel'])
        cr=np.minimum(np.abs(y-.155+.0)-.02,ax-.012);g.add(smax(np.abs(b-.004)-.005,np.maximum(np.minimum(np.abs(y-.187-.12*ax)-.0085,np.maximum(ax-.011,y-.2)),z+.02),.003),'trim')
        g.add(smax(np.abs(b-.004)-.0055,np.abs(y+.045)-.01,.003),'trim');g.add(smax(np.abs(b-.005)-.0065,np.abs(y-.245)-.0125,.003),'trim')
        for i in range(11):   # crown of branching black coral
            a=i/11*6.283+.2;s,c=np.sin(a),np.cos(a);H=.1+.045*((i*7)%3);p0=np.array((s*.092,.25,-c*.105));p1=np.array((s*.112,.25+H*.55,-c*.128));p2=np.array((s*(.115+.01*(i%2)),.25+H,-c*.13));g.add(U(g.cap(p0,p1,.0085,.0062),g.cap(p1,p2,.0062,.0022),g.cap(p1,p1+np.array((c*.03,.045,s*.03)),.005,.002),g.cap(p0*.4+p1*.6,p0*.4+p1*.6+np.array((-c*.024,.034,-s*.024)),.0048,.002),k=.008),'iron')
        g.rivets([(np.sin(a)*.124,-.045,-np.cos(a)*.14) for a in np.linspace(-2.6,2.6,11)],.0062)
    if t=='breaker':
        sk=U(g.ell((0,.13,.0),(.118,.15,.145)),g.ell((0,.05,.1),(.1,.05,.125)),k=.05);sk=sk-.02*g_(x,.014)*np.clip((y-.05)*9,0,1);front=np.maximum(z+.02,y-.105-.3*ax);
        g.add(smax(sk,-np.maximum(front+.0,-sk-.05),.004),'steel');bev=U(g.ell((0,.04,-.035),(.1,.12,.12)),g.cap((0,.05,-.1),(0,.0,-.155),.05,.012),k=.05);bev=smax(bev,y-.118-.3*ax+0*z,.005);g.add(smax(bev,-(y+.09),.01),'lite')
        ri=np.abs(y-.118-.3*ax);g.add(smax(np.abs(bev-.002)-.005,np.abs(y-.108-.3*ax)-.0065,.003)+(z>.03)*1.,'trim');vis=np.maximum(np.maximum(np.abs(y-.128-.3*ax)-.0068,ax-.095),z+.01);g.add(np.maximum(g.ell((0,.09,-.01),(.105,.13,.13)),vis),'glow')
        for s in(-1,1):
            for i in range(3):yy=y-.13-i*.028;zz=z-.0;L=.17-.03*i;cu=yy-(zz)*.75;g.add(smax(smax(np.abs(x-s*(.116-.0*i+.18*np.clip(zz,0,1)))-.0055,np.abs(cu)-.016*np.clip(1.1-zz/L,0,1),.003),np.maximum(-zz-.03,zz-L),.003),['bone','steel','bone'][i])
            g.add(g.cyl((s*.1,.1,-.01),(s*.128,.1,-.01),.021),'trim')
            for j in range(4):g.p[2]=(g.p[2][0],g.p[2][1]);pass
        g.add(smax(np.abs(sk-.004)-.005,np.maximum(ax-.012,.06-y),.003),'bone')
    if t=='shade':
        fa=U(g.ell((0,.1,.0),(.092,.135,.115)),g.ell((0,.02,-.05),(.062,.07,.065)),k=.04);g.add(fa-.009*g_(x,.012)*np.clip(-z*14,0,1),'dark');mk=smax(np.abs(fa-.005)-.005,np.maximum(np.maximum(y-.155,-.03-y),z+.045),.004);g.add(mk,'steel')
        g.add(g.cyl((.034,.105,-.05),(.036,.105,-.137),.0265),'iron');g.add(g.cyl((.036,.105,-.128),(.036,.105,-.146),.031),'trim');g.add(g.cyl((.036,.105,-.13),(.036,.105,-.142),.02),'glow');g.add(np.maximum(np.maximum(np.abs(y-.108)-.0045,np.abs(x+.036)-.021),np.abs(z+.112)-.012),'glow')
        g.add(g.cyl((0,-.005,-.06),(0,-.015,-.135),.03),'iron');g.add(g.cyl((0,-.014,-.126),(0,-.0165,-.142),.0335),'trim')
        for s in(-1,1):g.add(g.cap((s*.04,-.0,-.09),(s*.09,-.04,.0),.012),'leather')
        hd=U(g.ell((0,.135,.02),(.135,.165,.155)),g.ell((0,.0,.06),(.155,.11,.13)),g.cap((0,.27,.02),(0,.25,.12),.05,.02),k=.06);fo=.006*np.sin(np.arctan2(x,y-.05)*11+z*18)+.004*np.sin(z*70+x*30);hd=hd+fo;op=g.ell((0,.095,-.16),(.098,.148,.12));g.add(smax(np.abs(hd+.006)-.0062,-op,.012),'cloth');g.add(smax(np.abs(hd+.0)-.009,np.abs(op)-.011,.008),'cloth')
    if t=='mender':
        s0=g.ell((0,.12,.0),(.135,.14,.138));gl=np.sqrt(x*x+(y-.12)**2);g.add(smax(s0,-np.maximum(gl-.083,z+.03),.004),'steel');g.add(np.maximum(g.ell((0,.12,-.0),(.128,.132,.131)),np.maximum(gl-.084,z+.03)),'glow')
        rr=np.abs(gl-.09);g.add(smax(np.abs(s0-.004)-.013,rr-.012,.004)+(z>-.03)*1.,'trim')
        for q in(-.03,.03):g.add(np.maximum(np.abs(s0-.012)-.0035,np.maximum(np.abs(x-q)-.0032,gl-.086))+(z>-.03)*1.,'trim');g.add(np.maximum(np.abs(s0-.012)-.0035,np.maximum(np.abs(y-.12-q)-.0032,gl-.086))+(z>-.03)*1.,'trim')
        for a in np.arange(8)*np.pi/4+.39:g.rivets([(np.sin(a)*.09,.12+np.cos(a)*.09,-.118)],.0075)
        for s in(-1,1):g.add(g.cyl((s*.12,.12,.01),(s*.152,.12,.01),.034),'trim');g.add(g.cyl((s*.14,.12,.01),(s*.158,.12,.01),.022),'dark')
        q=np.sqrt(x*x+z*z);g.add(smax(np.abs(q-.118)-.014,np.abs(y+.015)-.022,.006),'trim');g.rivets([(np.sin(a)*.133,-.015,-np.cos(a)*.133) for a in np.arange(12)*.5236],.008,'iron');g.add(np.sqrt((np.sqrt(x*x+(y-.292)**2)-.022)**2+z*z)-.006,'trim');g.add(g.cyl((0,.245,0),(0,.275,0),.02),'trim');g.add(smax(np.abs(s0-.003)-.005,np.maximum(ax-.01,.15-y+(z<-.06)*.06),.003),'trim')
    save(t+'.head',g,17000)
# ================= MACHINES
def machines():
    g=G([-.85,.1,-1.45],[.85,1.35,1.0],.013);x,y,z=g.x,g.y,g.z;ax=np.abs(x)
    b=U(g.ell((0,.7,.1),(.62,.34,.75)),g.ell((0,.66,-.5),(.36,.24,.36)),k=.16)
    for i in range(6):c=-.45+i*.24;g.add(smax(np.abs(b-.012*(i%2)+.05*g_(x,.05)*0)-.028-.0*x,np.maximum(np.abs(z-c+.35*ax*ax)-.135,.62-y),.02)-.012*g_(x,.05),['steel','lite'][i%2]);g.add(smax(np.abs(b-.034)-.014,np.maximum(np.abs(z-c-.118+.35*ax*ax)-.014,.62-y),.008),'iron')
    g.add(smax(b+.02,y-.75,.03)+.012*np.sin(z*38)*(y<.62),'dark');g.add(g.ell((0,.78,-.78),(.13,.11,.1)),'glow');g.add(g.tor((0,.78,-.83),.135,.032,2),'iron')
    for s in(-1,1):
        g.add(U(g.cap((s*.24,.58,-.72),(s*.36,.5,-1.05),.075,.055),g.cap((s*.36,.5,-1.05),(s*.1,.46,-1.36),.055,.014),k=.05),'bone')
        for i in range(4):g.add(g.cap((s*(.33-.065*i),.5,-1.1-i*.06),(s*(.24-.06*i),.49,-1.09-i*.05),.022,.004),'iron')
        g.add(g.cyl((s*.2,.95,.35),(s*.24,1.27,.5),.075,.02),'iron');g.add(g.cyl((s*.238,1.24,.485),(s*.241,1.29,.51),.05),'glow')
        for i in range(3):g.add(g.ell((s*(.55-.02*i),.56,-.3+i*.42),(.13,.13,.13)),'iron')
    g.rivets([(s*(.5-.12*abs(c-.1)),.86-.1*abs(c-.1),c) for s in(-1,1) for c in np.linspace(-.3,.6,8)],.022,'trim');save('crab.body',g,12000)
    def legs(n,L1,L2,r,fin):
        g=G([-.24*r*5,-L1-.1,-.24*r*5],[.24*r*5,.15,.24*r*5],L1/70);x,y,z=g.x,g.y,g.z;c=g.cap((0,0,0),(0,-L1,0),r*.75,r*.6);g.add(c,'dark');pl=g.cap((0,-L1*.12,-r*.5),(0,-L1*.85,-r*.3),r*1.15,r*.8);g.add(smax(np.abs(pl)-r*.16,z-r*.1,.01)-r*.15*g_(x,r*.3),'steel');g.add(g.cyl((-r*1.3,0,0),(r*1.3,0,0),r*.95,.01),'iron');g.add(g.cyl((-r*1.5,-L1,0),(r*1.5,-L1,0),r*.75,.01),'trim')
        for s in(-1,1):g.add(g.cap((s*r*.8,-L1*.15,r*.5),(s*r*.6,-L1*.8,r*.5),r*.2),'lite')
        save(n+'.leg1',g,2600)
        g=G([-r*2.6,-L2-.12,-r*3],[r*2.6,.16,r*2.6],L2/80);x,y,z=g.x,g.y,g.z;g.add(g.cap((0,0,0),(0,-L2*.9,0),r*.8,r*.32),'dark');pl=g.cap((0,-L2*.05,-r*.35),(0,-L2*.8,-r*.1),r*1.1,r*.45);g.add(smax(np.abs(pl)-r*.15,z-r*.05,.01)-r*.2*g_(x,r*.25),'steel');g.add(g.cyl((-r*1.1,0,0),(r*1.1,0,0),r*.9,.01),'iron')
        if fin:g.add(g.box((0,-L2+.02,-.05),(r*1.6,.05,r*2.1),.03),'iron');g.add(g.cap((0,-L2*.8,0),(0,-L2,0),r*.5,r*.9),'lite')
        else:g.add(g.cap((0,-L2*.8,0),(0,-L2-.05,0),r*.4,.008),'bone')
        save(n+'.leg2',g,2600)
    legs('crab',.62,.95,.075,False);legs('walk',1.15,1.55,.13,True)
    g=G([-1.15,-.75,-1.3],[1.15,1.35,1.05],.017);x,y,z=g.x,g.y,g.z;ax=np.abs(x);r=np.sqrt(x*x+z*z)
    b=smax(r-.62-.1*np.cos(np.clip(y*1.7,-1.5,1.5)),np.abs(y-.1)-.62,.12);g.add(b+.008*np.cos(np.arctan2(x,z)*16)*(np.abs(y-.1)<.4),'steel');g.add(smax(g.ell((0,.72,0),(.6,.42,.6)),.68-y,.02),'lite')
    for c in(-.42,.1,.62):g.add(np.sqrt((r-.7+.04*abs(c-.1))**2+(y-c)**2*1.)-.045,'iron')
    g.rivets([(np.sin(a)*.72,c,np.cos(a)*.72) for c in(-.42,.1,.62) for a in np.arange(18)*.349],.026,'trim')
    v=np.maximum(np.maximum(np.abs(y-.32)-.055,ax-.33),z+.4);g.add(smax(g.box((0,.32,-.62),(.42,.15,.16),.04),-np.maximum(np.abs(y-.32)-.06,ax-.34),.01),'dark');g.add(g.box((0,.32,-.66),(.33,.052,.08),.01),'glow')
    for i in range(7):g.add(g.cap((-.27+i*.09,.05,-.7),(-.25+i*.083,-.24,-.62),.026,.016),'bone')
    g.add(g.box((.86,.08,-.02),(.17,.23,.36),.05),'dark');g.add(g.cyl((.86,.08,-.3),(.86,.08,-1.2),.1,.01),'iron')
    for c in(-.5,-.72,-.94):g.add(g.cyl((.86,.08,c),(.86,.08,c-.08),.135,.01),'lite')
    g.p[-4]=(smax(g.p[-4][0],-g.cyl((.86,.08,-1.0),(.86,.08,-1.3),.062),.005).astype(F),K['iron']);g.add(g.cyl((.86,.08,-1.08),(.86,.08,-1.1),.062),'glow')
    g.add(U(g.cap((-.7,.15,0),(-.95,-.05,-.2),.13,.1),g.cap((-.95,-.05,-.2),(-.85,-.4,-.75),.1,.09),k=.05),'dark')
    for i in(-1,0,1):g.add(g.cap((-.85+i*.07,-.4,-.75),(-.85+i*.1,-.52,-1.08),.045,.01),'bone')
    for s in(-1,1):g.add(g.cyl((s*.27,.9,.38),(s*.3,1.3,.5),.095,.02),'iron');g.add(g.cyl((s*.297,1.26,.485),(s*.3,1.31,.505),.065),'glow');g.add(g.box((s*.28,.1,.68),(.2,.36,.1),.04),'dark')
    g.add(g.cyl((0,-.72,0),(0,-.45,0),.3,.04),'iron');save('walk.body',g,16000)
    g=G([-.6,-.75,-.75],[.6,.5,.6],.01);x,y,z=g.x,g.y,g.z;ax=np.abs(x);b=g.ell((0,0,0),(.4,.3,.48));g.add(smax(b,-np.maximum(np.sqrt(x*x+y*y)-.19,z+.2),.01),'steel')
    g.add(g.cyl((0,0,-.2),(0,0,-.47),.17,.03),'dark');g.add(g.tor((0,0,-.45),.15,.035,2),'iron');g.add(g.ell((0,0,-.42),(.12,.12,.08)),'glow');g.add(smax(np.abs(b-.01)-.018,np.maximum(np.abs(np.abs(z-.1)-.17)-.03,-y-.02),.01),'lite')
    for s in(-1,1):
        g.add(g.cap((s*.3,.0,.05),(s*.44,.05,.1),.09,.07),'iron');g.add(g.cyl((s*.2,-.2,-.1),(s*.2,-.2,-.62),.045),'iron');g.add(g.cyl((s*.2,-.2,-.5),(s*.2,-.2,-.6),.06),'trim')
        for i in range(2):g.add(U(g.cap((s*.12,-.24,.05+i*.2),(s*.24,-.45,.05+i*.22),.04,.03),g.cap((s*.24,-.45,.05+i*.22),(s*.13,-.68,-.02+i*.22),.03,.008),k=.02),'bone')
    g.add(g.cyl((0,.2,.05),(0,.42,.05),.07),'iron');save('drone.body',g,9000)

# ================= WEAPONS. Grip near (0,-.26,.2), muzzle toward -Z. Blades hang down -Y from the hand.
def cutc(g,a,b,r):  # drill a hole through everything so far
    c=g.cyl(a,b,r,.001);g.p=[(np.maximum(d,-c),m) for d,m in g.p]
def grip(g,x,y,z,m='leather'):
    ax=np.abs(x);u=y+.02;gz=z-.2-(-u)*.28;h=smax(smax(np.sqrt((x/.032)**2+(gz/.05)**2)*.034-.034,np.abs(y+.2)-.15,.012),-9,.001);g.add(h+.0018*np.sin((y*1.+gz*.6)*210),m)
    g.add(smax(np.sqrt((x/.036)**2+((z-.2-.33*.28-.012)/.054)**2)*.036-.036,np.abs(y+.352)-.012,.004),'steel')
    g.add(smax(np.abs(np.sqrt((y+.145)**2+(z-.085)**2*.8)-.062)-.0055,ax-.013,.003),'iron');g.add(g.cap((0,-.1,.09),(0,-.17,.075),.008,.006),'steel')
def screws(g,pts):
    for p,q in pts:
        d=1 if p[0]>0 else -1;g.add(g.cyl(p,(p[0]+d*.009,p[1],p[2]),q,.002),'trim');c=g.box((p[0]+d*.01,p[1],p[2]),(.004,q*.8,.0016),.0005,rx=p[2]*9);i=len(g.p)-1;g.p[i]=(np.maximum(g.p[i][0],-c),g.p[i][1])
def gun(t,h=.0058):
    L=dict(bulwark=-1.62,breaker=-1.2,shade=-2.02,mender=-1.42)[t];g=G([-.21,-.5,L],[.21,.42,.82],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x);grip(g,x,y,z)
    if t=='bulwark':
        b=g.box((0,.0,-.12),(.1,.125,.36),.03);b=b+.005*((np.abs(y-.045)<.004)|(np.abs(z+.2)<.004)|(np.abs(z-.06)<.004))*(ax>.06);b=smax(b,-g.box((0,.02,-.02),(.2,.03,.09),.01)+(-1)*(ax<.088),.004);g.add(b,'steel')
        g.add(g.box((0,.02,-.02),(.09,.028,.086),.008),'iron');g.add(g.box((0,.135,-.12),(.062,.03,.33),.014),'dark')
        for i in range(12):g.p[-1]=(np.maximum(g.p[-1][0],-g.box((0,.168,-.42+i*.05),(.1,.012,.012),.002)),g.p[-1][1])
        for i in range(3):
            a=i*2.094+.52;c=(np.sin(a)*.058,.02+np.cos(a)*.058);g.add(g.cyl((*c,-.42),(*c,-1.5),.031,.004),'iron')
        sh=np.abs(np.sqrt(x*x+(y-.02)**2)-.112)-.0085;an=np.arctan2(x,y-.02);sl=np.maximum(np.abs(np.mod(an+.26,.5236)-.2618)*.112-.016,np.abs(np.mod(z+.6,.17)-.085)-.052);g.add(smax(smax(sh,np.abs(z+.8)-.32,.006),-np.maximum(sl,np.abs(z+.8)-.28),.004),'steel')
        for c in(-.49,-.8,-1.12):g.add(smax(np.abs(np.sqrt(x*x+(y-.02)**2)-.122)-.008,np.abs(z-c)-.022,.004),'trim')
        g.add(smax(np.sqrt(x*x+(y-.02)**2)-.108,np.abs(z+1.44)-.045,.01),'dark');g.add(np.sqrt((np.sqrt(x*x+(y-.02)**2)-.104)**2+(z+1.485)**2)-.011,'trim')
        for i in range(3):a=i*2.094+.52;cutc(g,(np.sin(a)*.058,.02+np.cos(a)*.058,-1.3),(np.sin(a)*.058,.02+np.cos(a)*.058,-1.7),.021)
        dr=np.sqrt((y+.2)**2+(z+.24)**2);g.add(smax(dr-.15-.004*np.cos(np.arctan2(y+.2,z+.24)*18),ax-.082,.012),'dark');g.add(smax(np.abs(dr-.1)-.008,ax-.088,.003),'trim');g.add(smax(dr-.045,ax-.093,.006),'steel');g.add(smax(np.abs(np.abs(x)-.088)-.004,np.maximum(np.abs(dr-.07)-.006,-(y+.2)),.002),'glow')
        g.add(U(g.box((0,-.0,.42),(.058,.085,.16),.03),g.box((0,-.045,.62),(.05,.13,.05),.025),k=.04),'dark');g.add(g.box((0,-.045,.672),(.047,.125,.012),.01),'leather');g.add(g.cap((.115,.06,-.3),(.165,.06,-.3),.011),'trim');g.add(g.ell((.17,.06,-.3),(.02,.02,.02)),'iron')
        g.add(U(g.cap((0,.16,.1),(0,.225,.1),.012),g.tor((0,.25,.1),.03,.006,2),k=.01),'iron');g.add(g.cap((0,.12,-1.36),(0,.19,-1.36),.007,.004),'trim');g.add(U(g.cap((-.05,.16,-.34),(-.05,.24,-.34),.012),g.cap((.05,.16,-.34),(.05,.24,-.34),.012),g.cap((-.05,.24,-.34),(.05,.24,-.34),.016),k=.02),'leather')
        screws(g,[((s*.1,yy,zz),.012) for s in(-1,1) for yy,zz in((.085,-.4),(.085,.16),(-.08,.16),(-.08,-.42))])
    if t=='breaker':
        b=U(g.box((0,.0,-.12),(.085,.105,.24),.045),g.ell((0,.04,-.05),(.075,.1,.3)),k=.05);b=b+.004*((np.abs(z+.02)<.0035)|(np.abs(y-.02-.12*z)<.0035))*(ax>.05);g.add(b,'steel')
        for s in(-1,1):
            g.add(g.cyl((s*.048,.02,-.28),(s*.048,.02,-1.0),.026,.004),'iron')
            for i in range(9):g.add(g.cyl((s*.048,.02,-.4-i*.034),(s*.048,.02,-.416-i*.034),.04,.004),'dark')
            g.add(g.cyl((s*.048,.02,-.93),(s*.048,.02,-1.1),.036,.008),'steel');cutc(g,(s*.048,.02,-1.02),(s*.048,.02,-1.3),.019)
            for i in range(3):g.p=[(np.maximum(d,-g.box((s*.048,.055,-.965-i*.04),(.012,.03,.01),.003)),m) if m==K['steel'] else (d,m) for d,m in g.p]
            m_=g.box((s*.075,-.2,-.2),(.026,.15,.05),.014,rz=s*.24,rx=.1);g.add(m_+.003*(np.abs(np.mod(y,.04)-.02)<.004),'dark');g.add(g.box((s*.11,-.335,-.215),(.03,.014,.054),.008,rz=s*.24),'trim')
        w=y-.12-(z+.32)*-.34;g.add(smax(smax(ax-.012-.02*np.clip(-(z+.3),0,1),np.abs(w-.02)-.032*np.clip(1.2+(z)*1.6,0,1),.006),np.abs(z-.02)-.36,.01),'trim')
        g.add(g.box((0,.02,-.66),(.012,.02,.3),.006),'steel');g.add(U(g.box((0,-.015,.3),(.04,.06,.15),.03),g.box((0,-.05,.46),(.036,.105,.03),.02),k=.04),'dark');g.add(g.box((0,-.05,.492),(.033,.1,.01),.008),'leather')
        g.add(smax(np.abs(np.abs(x)-.083)-.004,np.maximum(np.abs(y-.045)-.007,np.abs(z+.14)-.09),.002),'glow');screws(g,[((s*.083,-.05,zz),.011) for s in(-1,1) for zz in(-.28,.03)])
    if t=='shade':
        b=g.box((0,.01,-.1),(.05,.075,.38),.022);b=b+.0035*((np.abs(y-.0)<.003)|(np.abs(z+.1)<.003))*(ax>.03);g.add(b,'dark');g.add(g.box((.045,.03,-.08),(.012,.02,.09),.005),'steel');g.add(U(g.cap((.05,.03,.02),(.1,.0,.04),.0075),g.ell((.108,-.004,.042),(.016,.016,.016)),k=.01),'steel')
        g.add(g.cyl((0,.03,-.4),(0,.03,-1.15),.024,.003),'iron')
        for i in range(8):a=i*.785;g.p[-1]=(np.maximum(g.p[-1][0],-g.cyl((np.sin(a)*.028,.03+np.cos(a)*.028,-.5),(np.sin(a)*.028,.03+np.cos(a)*.028,-1.1),.0062,.001)),g.p[-1][1])
        r=np.sqrt(x*x+(y-.03)**2);g.add(smax(r-.058-.0025*np.cos(z*150),np.abs(z+1.5)-.42,.012),'steel')
        for c in(-1.09,-1.5,-1.91):g.add(smax(r-.064,np.abs(z-c)-.017,.004),'trim')
        cutc(g,(0,.03,-1.8),(0,.03,-2.2),.022);fo=g.box((0,-.02,-.62),(.036,.036,.22),.022);g.add(fo+.0018*np.sin((z+y*.5)*160),'cloth')
        for c in(-.5,-.74):g.add(smax(np.abs(np.sqrt(x*x+(y+.0)**2)-.058)-.006,np.abs(z-c)-.012,.003),'leather')
        sr=np.sqrt(x*x+(y-.165)**2);sc=np.minimum(np.minimum(smax(sr-.034,np.abs(z+.1)-.2,.006),smax(sr-.034-.16*np.clip(-(z+.24),0,.09),np.abs(z+.3)-.05,.006)),smax(sr-.042,np.abs(z-.09)-.035,.008));g.add(sc,'iron');cutc(g,(0,.165,-.3),(0,.165,-.5),.036);cutc(g,(0,.165,.1),(0,.165,.3),.031);g.add(g.cyl((0,.165,-.315),(0,.165,-.33),.038,.002),'glow');g.add(g.cyl((0,.165,.09),(0,.165,.105),.033,.002),'glow')
        g.add(g.cyl((0,.165,-.1),(0,.225,-.1),.017),'trim');g.add(g.cyl((0,.165,-.1),(.055,.165,-.1),.017),'trim')
        for c in(-.2,.02):g.add(smax(np.abs(sr-.036)-.007,np.abs(z-c)-.013,.003),'steel');g.add(g.box((0,.105,c),(.016,.03,.013),.004),'steel')
        g.add(g.box((0,-.13,-.12),(.022,.09,.05),.008,rx=.08),'steel');st=U(g.cap((0,-.01,.26),(0,-.02,.7),.036,.034),g.box((0,-.07,.62),(.026,.085,.11),.022),k=.04);st=smax(st,-g.ell((0,-.095,.42),(.2,.05,.11)),.015);g.add(st,'leather');g.add(g.box((0,-.06,.742),(.028,.095,.012),.008),'iron');g.add(g.box((0,.045,.5),(.026,.016,.1),.012),'cloth')
        for s in(-1,1):g.add(U(g.cap((s*.03,-.02,-.86),(s*.045,-.05,-1.25),.0085),g.ell((s*.046,-.052,-1.27),(.014,.012,.02)),k=.008),'iron')
    if t=='mender':
        r=np.sqrt(x*x+y*y);g.add(smax(r-.1,np.abs(z+.06)-.27,.03),'steel')
        for c in(-.3,-.14,.02,.17):g.add(np.sqrt((r-.1)**2+(z-c)**2)-.014,'trim')
        g.rivets([(np.sin(a)*.103,np.cos(a)*.103,c) for a in np.arange(10)*.628 for c in(-.22,-.06,.1)],.0085)
        g.add(smax(r-.066,np.abs(z+.45)-.1,.01),'glow')
        for i in range(8):a=i*.785;g.add(g.cap((np.sin(a)*.082,np.cos(a)*.082,-.33),(np.sin(a)*.082,np.cos(a)*.082,-.57),.0075),'trim')
        g.add(smax(r-.094,np.abs(z+.59)-.026,.01),'trim');q=np.clip((-z-.6)/.6,0,1);g.add(smax(r-(.085-.055*q**.6),np.abs(z+.92)-.32,.008)+.003*np.cos(z*120)*(z<-.95),'dark')
        for i in range(3):a=i*2.094;g.add(U(g.cap((np.sin(a)*.05,np.cos(a)*.05,-.95),(np.sin(a)*.085,np.cos(a)*.085,-1.18),.012,.009),g.cap((np.sin(a)*.085,np.cos(a)*.085,-1.18),(np.sin(a)*.03,np.cos(a)*.03,-1.36),.009,.004),k=.015),'steel')
        cutc(g,(0,0,-1.1),(0,0,-1.4),.018);g.add(g.ell((0,0,-1.25),(.02,.02,.03)),'glow')
        g.add(g.cap((.0,.15,-.2),(0,.15,.12),.045),'trim');g.add(np.sqrt((np.sqrt(x*x+(y-.15)**2)-.045)**2+(z+.04)**2)-.006,'steel');g.add(g.cyl((0,.18,.03),(0,.235,.03),.022),'steel');g.add(g.tor((0,.24,.03),.03,.006,1),'trim')
        g.add(U(g.cap((-.05,.13,-.15),(-.12,.02,-.35),.015),g.cap((-.12,.02,-.35),(-.05,-.03,-.62),.015),k=.03),'leather');g.add(U(g.cap((.05,.13,.05),(.13,.0,-.1),.012),g.cap((.13,.0,-.1),(.04,-.06,-.6),.012),k=.03),'leather')
        g.add(U(g.box((0,-.02,.34),(.038,.05,.15),.028),g.box((0,-.05,.48),(.034,.1,.03),.02),k=.04),'leather');g.add(g.cyl((.1,.03,.05),(.125,.03,.05),.035,.004),'iron');g.add(g.cyl((.12,.03,.05),(.128,.03,.05),.028,.002),'bone');g.add(U(g.cap((-.03,-.09,-.24),(-.03,-.2,-.24),.013),g.cap((.03,-.09,-.24),(.03,-.2,-.24),.013),g.cap((-.03,-.2,-.24),(.03,-.2,-.24),.017),k=.02),'leather')
    save(t+'.gun',g,24000)
def harp(t,h=.006):
    g=G([-.17,-.46,-2.1],[.17,.3,.62],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x);grip(g,x,y,z);r=np.sqrt(x*x+y*y);g.add(smax(r-.072-.003*np.cos(np.arctan2(x,y)*8),np.abs(z+.2)-.42,.012),'dark')
    for c in(-.6,-.32,-.04,.2):g.add(smax(r-.084,np.abs(z-c)-.022,.005),'trim')
    cutc(g,(0,0,-.5),(0,0,-.8),.04);g.add(g.cyl((0,0,-.4),(0,0,-1.72),.0165,.002),'steel')
    q=np.clip((-1.62-z)/.34,0,1);g.add(np.maximum((ax/ .055+np.abs(y)/.02-1+q*1.0)*.018,np.abs(z+1.79)-.19),'lite')
    for s in(-1,1):g.add(g.cap((s*.03,0,-1.74),(s*.085,0,-1.56),.012,.004),'lite');g.add(g.cap((s*.05,-.0,-.55),(s*.1,.0,-.35),.012),'steel')
    g.add(smax(np.sqrt((y+.12)**2+(z+.18)**2)-.075,ax-.05,.012),'steel');rp=np.abs(np.sqrt((y+.12)**2+(z+.18)**2)-.07)-.018+.004*np.sin(x*260);g.add(smax(rp,ax-.036,.006),'cloth')
    g.add(U(g.cap((0,-.07,.2),(0,-.05,.5),.03),g.box((0,-.06,.52),(.03,.08,.03),.02),k=.04),'leather');g.add(g.cap((0,.08,.12),(0,.13,.12),.008),'iron');g.add(g.ell((0,.145,.12),(.012,.012,.012)),'glow')
    screws(g,[((s*.05,-.12,-.18),.022) for s in(-1,1)]);save(t+'.harp',g,11000)
def hilt(g,x,y,z,top,bot):
    r=np.sqrt(x*x+z*z*1.3);g.add(smax(r-.021-.003*np.sin(y*150+np.arctan2(x,z)*2),np.abs(y-(top+bot)/2)-(top-bot)/2,.005),'leather')
def blade(t,h=.0052):
    if t=='bulwark':
        g=G([-.42,-1.78,-.075],[.42,.46,.075],h);x,y,z=g.x,g.y,g.z;ax=np.abs(x);hilt(g,x,y,z,.3,-.12)
        W=.088-.02*np.clip((-y-.3)/1.3,0,1)-.09*np.clip((-y-1.5)/.24,0,1)-.004*np.abs(np.sin(y*31))*(np.sin(y*7.3)>.55);b=(ax/np.maximum(W,.004)+np.abs(z)/.0235-1)*.019;b=smax(b,np.maximum(y+.16,-(y+1.74)),.004);b=b+.007*(ax<.017)*((-y)<1.35)*((-y)>.22);g.add(b,'lite')
        arm=U(g.cap((0,-.15,0),(.16,-.17,0),.034,.03),g.cap((.16,-.17,0),(.29,-.1,0),.03,.026),g.cap((.29,-.1,0),(.33,.05,0),.026,.02),k=.03);arm2=U(g.cap((0,-.15,0),(-.16,-.17,0),.034,.03),g.cap((-.16,-.17,0),(-.29,-.1,0),.03,.026),g.cap((-.29,-.1,0),(-.33,.05,0),.026,.02),k=.03);g.add(np.minimum(arm,arm2),'steel')
        for s in(-1,1):X=x*s-.33;g.add(np.maximum(smax(np.abs(X+.01)*1.0-.055+np.clip(y-.05,0,1)*.42,-(y-.02),.004),np.abs(z)-.02+np.clip(y-.05,0,1)*.1),'trim')
        g.add(g.box((0,-.15,0),(.06,.05,.045),.015),'trim');g.add(np.maximum(np.sqrt(x*x+(y+.15)**2)-.024,np.abs(z)-.05),'glow');g.add(g.tor((0,.36,0),.055,.017,2),'steel');g.add(g.ell((0,.3,0),(.03,.022,.03)),'trim')
    if t=='breaker':
        g=G([-.36,-1.62,-.09],[.52,.52,.09],h);x,y,z=g.x,g.y,g.z;r=np.sqrt(x*x+z*z);g.add(smax(r-.026-.0015*np.sin(y*37),np.abs(y+.48)-.92,.008),'leather')
        for c in(.42,.2,-.05,-.3,-.75):g.add(smax(r-.033,np.abs(y-c)-.013,.003),'trim')
        yy=y+1.16;cur=x-.34+.75*yy*yy;hd=smax(smax(cur,-(x+.02),.01),np.abs(yy)-.07-.62*np.clip(x-.02,0,.36)**1.15,.008);th=np.abs(z)-.036*np.clip((.36-x-.75*yy*yy)/.3,.05,1);bl=smax(hd,th,.004);bl=bl+.006*(np.abs(cur+.09)<.004)+.005*(np.abs(np.sqrt((x-.13)**2+yy**2)-.045)<.004);g.add(bl,'lite')
        g.add(smax(smax(-x-.25-0*yy,x-.0,.005),np.maximum(np.abs(yy)-.012-.22*np.clip(x+.25,0,1),np.abs(z)-.01-.1*np.clip(x+.25,0,1)),.004),'steel');g.add(g.box((0,-1.16,0),(.05,.12,.045),.015),'dark');g.add(np.maximum(np.abs(x)+np.abs(yy)*.8-.035,np.abs(z)-.05),'glow');g.add(g.cap((0,-1.3,0),(0,-1.56,0),.026,.004),'steel');g.add(g.ell((0,.46,0),(.04,.045,.04)),'steel')
    if t=='shade':
        g=G([-.2,-1.62,-.05],[.36,.44,.05],.0046);x,y,z=g.x,g.y,g.z;hilt(g,x,y,z,.33,-.08);u=np.clip((-y-.12)/1.42,0,1.05);cx=.26*u**2.1;W=.036-.03*np.clip((u-.86)/.16,0,1);X=x-cx;b=np.maximum(np.maximum(-X-W,X-W),0);e=(np.clip((X+W)/(2*np.maximum(W,.003)),0,1));b=np.maximum(np.maximum(np.abs(X)-W,np.maximum(y+.1,-(y+1.56))),np.abs(z)-.0125*(1-e)-.0012);b=b+.003*(np.abs(X+W*.35)<.0035);g.add(b*.8,'steel')
        g.add(smax(np.sqrt((x/.075)**2+(z/.042)**2)*.05-.05,np.abs(y+.095)-.012,.005),'iron');g.add(smax(np.sqrt((x/.05)**2+(z/.03)**2)*.036-.036,np.abs(y+.115)-.02,.004),'trim');g.add(g.box((0,.35,0),(.026,.022,.026),.008),'iron')
        for i in range(5):g.add(np.maximum(np.maximum(np.abs(np.abs(x)+np.abs(y-.02-i*.06)*.8-.018)-.003,np.abs(z)-.026),np.abs(x)-.022),'trim')
        g.add(U(g.cap((0,.36,0),(.05,.28,.0),.008),g.cap((.05,.28,0),(.07,.12,.01),.008,.006),k=.01),'cloth')
    if t=='mender':
        g=G([-.34,-1.42,-.16],[.34,.46,.16],.0058);x,y,z=g.x,g.y,g.z;r=np.sqrt(x*x+z*z);g.add(smax(r-.027,np.abs(y+.36)-.78,.006),'leather')
        for c in(.38,.12,-.2,-.62,-.9):g.add(smax(r-.036,np.abs(y-c)-.014,.004),'trim')
        yy=y+1.16;R=np.sqrt(yy*yy+z*z);
        for s in(-1,1):
            g.add(smax(R-.115-.012*np.cos(np.arctan2(yy,z)*8),np.abs(x*s-.235)-.055,.012),'steel');g.add(smax(R-.128,np.abs(x*s-.185)-.014,.004),'trim');g.add(smax(R-.09,np.abs(x*s-.15)-.04,.008),'dark');g.add(smax(np.abs(R-.06)-.008,np.abs(x*s-.291)-.006,.002),'trim')
        g.add(smax(R-.075,np.abs(x)-.13,.008),'glow')
        for i in range(8):a=i*.785;g.add(g.cap((-.13,-1.16+np.cos(a)*.09,np.sin(a)*.09),(.13,-1.16+np.cos(a)*.09,np.sin(a)*.09),.009),'trim')
        g.add(g.cap((0,-1.26,0),(0,-1.38,0),.03,.01),'trim');g.add(g.ell((0,.42,0),(.038,.035,.038)),'trim')
    save(t+'.blade',g,13000)
def demon():
    g=G([-.95,-1.1,-1.75],[.95,.95,2.4],.02);x,y,z=g.x,g.y,g.z;ax=np.abs(x);sw=lambda q:np.sin(q*2.2)*.12
    b=U(g.cap((0,.0,-.7),(0,.1,.2),.42,.36),g.cap((0,.1,.2),(0,.0,1.1),.34,.18),g.cap((0,.0,1.1),(0,-.15,2.3),.18,.03),g.ell((0,.12,-1.0),(.5,.44,.55)),k=.2);b=b+.02*np.sin(z*17)*np.clip(z+.4,0,1)+.012*np.sin(x*23+y*19+z*13)
    mo=g.ell((0,-.12,-1.62),(.36,.3,.6));b=smax(b,-mo,.05);g.add(b,'suit');g.add(np.maximum(g.ell((0,-.1,-1.05),(.3,.25,.3)),mo-.03),'glow')
    for i in range(9):
        a=(i-4)*.17;X=np.sin(a)*.42
        g.add(g.cap((X,.17-.1*abs(a),-1.38+.25*abs(a)),(X*.85,-.1,-1.5+.22*abs(a)),.035,.004),'bone');g.add(g.cap((X*.9,-.42+.1*abs(a),-1.3+.25*abs(a)),(X*.8,-.17,-1.48+.2*abs(a)),.032,.004),'bone')
    for s in(-1,1):
        for q in((.27,.33,-1.18,.075),(.38,.2,-1.0,.055),(.16,.44,-1.02,.05)):g.add(g.ell((s*q[0],q[1],q[2]),(q[3],)*3),'glow')
        g.add(U(g.cap((s*.24,.42,-.8),(s*.5,.72,-.5),.09,.055),g.cap((s*.5,.72,-.5),(s*.56,.9,-.95),.055,.008),k=.05),'bone')
        for i in range(4):g.add(U(g.cap((s*.3,-.1,-.45+i*.38),(s*.62,-.45,-.6+i*.38),.06,.04),g.cap((s*.62,-.45,-.6+i*.38),(s*.4,-1.0,-.85+i*.38),.04,.006),k=.05),'bone')
    for i in range(10):g.add(g.cap((0,.42-.035*i,-.55+i*.27),(0,.66-.05*i,-.38+i*.27),.05-.004*i,.006),'bone')
    save('demon.body',g,11000)
    g=G([-.1,-.12,-.9],[2.5,.35,1.2],.02);x,y,z=g.x,g.y,g.z;u=np.clip(x/2.4,0,1);tr=np.maximum(z-(.95-.9*u-.16*np.abs(np.sin(x*4.2))),-(z+.35+.35*np.sin(u*3.1)));me=np.maximum(np.maximum(np.abs(y-.12*np.sin(u*3.)-.012*np.sin(z*20))-.013,tr),-x);g.add(me,'cloth')
    g.add(U(g.cap((0,0,-.2),(1.1,.13,-.6),.07,.05),g.cap((1.1,.13,-.6),(2.4,.0,-.1),.05,.012),k=.05),'suit')
    for q in((.95,.75),(1.5,.45),(2.0,.15)):g.add(g.cap((1.1,.13,-.6),(q[0],.09,q[1]),.03,.008),'bone')
    g.add(g.cap((1.1,.13,-.6),(1.15,.2,-.88),.04,.005),'bone');save('demon.wing',g,2600)
if __name__=='__main__':
    w=sys.argv[1]
    if w=='machines':machines();demon()
    else:
        for f in(torso,pelvis,thigh,shin,foot,upper,fore,hand,head,gun,harp,blade):f(w)
    hd=json.dumps(OUT).encode();hd+=b' '*(-len(hd)%4);import base64;json.dump({'format':'lantern-mesh-1','data':base64.b64encode(struct.pack('<I',len(hd))+hd+bytes(BIN)).decode()},open(f'src/mesh-{w}.json','w'))
