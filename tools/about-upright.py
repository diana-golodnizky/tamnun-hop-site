"""Upright version of the About film for phones: python3 bake.py SRC_DIR OUT_DIR [preview]
Every picture is re-framed around its subject; where the wide picture ends, the scene goes on."""
import sys,subprocess,os,cv2,numpy as np
SRC,OUT=sys.argv[1:3];W,H=810,1080
# clip: [(picture, zoom, centre x 0-1, top 0-1)], top fill, bottom fill
P={
'A':[(0,.46,.555,.13),(60,.46,.50,.13),(120,.46,.38,.13)],
'K':[(0,.46,.38,.13),(24,.52,.42,.11),(56,1,.47,0),(100,1,.46,0),(122,.288,.505,.30),(144,.288,.505,.30)],
'C':[(0,.288,.495,.30),(8,.288,.495,.30),(44,1,.5,0),(130,1,.5,0),(160,.58,.5,.42),(168,.58,.5,.42)],
'D':[(0,.58,.5,.42),(30,.9,.48,.1),(44,1,.47,0),(114,1,.41,0),(144,.58,.34,.38)],
'E':[(0,.58,.34,.38),(120,.58,.34,.38)],
'F':[(0,.58,.34,.38),(26,1,.42,0),(48,1,.5,0),(143,1,.5,0)],
'J':[(0,1,.5,0),(28,1,.5,0)],
'S':[(0,1,.5,0),(143,1,.5,0)],
'X':[(0,1,.5,0),(24,.94,.45,.03),(72,.88,.44,.06)],
'Y':[(0,.88,.44,.06),(50,.95,.47,.03),(84,1,.47,0),(143,1,.45,0)],
'W':[(0,1,.45,0),(70,.9,.70,0),(96,.9,.70,0),(150,1,.5,0),(180,1,.5,0)]}
FILL={'A':'sw','K':'sr','C':'br','D':'bm','E':'wm','F':'wm','W':'sm'}
def fill(name,f):
    if name=='K' and f<60:return 'sw'
    if name=='C' and f<60:return 'sr'
    if name=='D' and f>=60:return 'wm'
    return FILL.get(name,'ss')
# the stone wall as a plane: four courses of 200 by 400, corners in film pixels
M=cv2.getPerspectiveTransform(np.float32([[0,0],[400,0],[400,800],[0,800]]),np.float32([[1405,153],[1843,110],[1843,996],[1405,929]]))
# Above the picture the wall goes on as one plain sheet of the same stone, without joints: the words stand on it, straight.
def line(x,y):
    """height, in film pixels, of the wall's joint at plane height y, at film column x"""
    a,b=(cv2.perspectiveTransform(np.float32([[[u,y]]]),M)[0,0] for u in(0,400));return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
def plate():
    v=cv2.VideoCapture(f'{SRC}/l-E.mp4');_,img=v.read();img=cv2.resize(img,(1920,1080),interpolation=cv2.INTER_AREA)
    U0,UW=-1900,2500;R=cv2.warpPerspective(img,np.array([[1,0,-U0],[0,1,0],[0,0,1]],float)@np.linalg.inv(M),(UW,400),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    C=R.copy()
    for r in(0,1): # the upright joints of the two courses are covered with the stone beside them
        for u in((-1510,-1142,-768,-383,0,400),(-1700,-1335,-960,-580,-197,198))[r]:
            c=u-U0
            if 60<c<UW-60:
                a=np.clip(np.minimum(np.arange(44),np.arange(44)[::-1])/10,0,1)[None,:,None];q=slice(200*r,200*r+200);C[q,c-22:c+22]=C[q,c-22:c+22]*(1-a)+R[q,c+24:c+68]*a
    X=np.arange(1920,dtype=np.float32);top=line(X,0);up=1000;N=up+300;Y=np.arange(-up,300,dtype=np.float32)[:,None]
    # its light: that of the top course, column by column, a little deeper upwards; its grain: pieces of the real stones, melted together
    under=img[np.clip(top+60,0,1079).astype(int),np.arange(1920)].astype(np.float32);under[:360]=under[360:420].mean(0)
    base=cv2.GaussianBlur(np.stack([img[int(t)+20:int(t)+150,x].mean(0) if x>=350 else under[0] for x,t in enumerate(top)]).astype(np.float32)[None],(0,0),sigmaX=90,sigmaY=.1)
    E=np.repeat(base,N,0)*np.interp(Y[:,0],[-1000,200],[.95,1]).astype(np.float32)[:,None,None]
    flat=np.stack([C[12:188,500:2290],C[212:388,500:2290]]);fine=np.stack([q-cv2.GaussianBlur(q,(0,0),24) for q in flat]);g=np.random.default_rng(7)
    ph,pw=176,300;win=(np.sin(np.linspace(0,np.pi,ph))[:,None]*np.sin(np.linspace(0,np.pi,pw))[None]).astype(np.float32)[...,None];sumv=np.zeros((N+2*ph,1920+2*pw,3),np.float32);sumw=np.full((N+2*ph,1920+2*pw,1),1e-3,np.float32)
    for y in range(0,N+ph,ph//2):
        for x in range(0,1920+pw,pw//2):
            q=fine[g.integers(2)];a=g.integers(0,q.shape[1]-pw);t=q[:,a:a+pw][:,::g.choice([-1,1])][::g.choice([-1,1])];sumv[y:y+ph,x:x+pw]+=t*win;sumw[y:y+ph,x:x+pw]+=win**2
    E+=(sumv/np.sqrt(sumw))[ph:ph+N,pw:pw+1920]*.8
    # the balcony door, left of column 343, keeps its frame; the stone over it is lit like the rest
    low=np.where(X<343,64-(X-200)*.19,top);return E,np.clip((low[None]-Y)/np.where(X<343,3,8)[None],0,1)[...,None],up
PLATE=None
def wall(img,n):
    """n film lines of wall above the picture, and the picture with its own top course replaced"""
    global PLATE
    if PLATE is None:PLATE=plate()
    E,a,up=PLATE;h,w=img.shape[:2];img=cv2.resize(img,(1920,1080),interpolation=cv2.INTER_AREA).astype(np.float32)
    big=np.vstack([np.repeat(cv2.GaussianBlur(img[:12].mean(0)[None],(0,0),sigmaX=2,sigmaY=.1),n,0),img]);b=a[up-n:];m=len(b);big[:m]=big[:m]*(1-b)+E[up-n:]*b
    return big
WAVE=sum(cv2.GaussianBlur(np.random.default_rng(q).normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy)*g for q,sx,sy,g in((1,26,1.6,26),(2,60,4,60),(5,9,.9,9)))[:,:,None]
def at(keys,f):
    for a,b in zip(keys,keys[1:]):
        if f<=b[0]:
            t=max(0,(f-a[0])/(b[0]-a[0]));t=t*t*(3-2*t)
            # zoom in equal ratios, so the move feels even
            z=a[1]*(b[1]/a[1])**t;return z,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t
    return keys[-1][1:]
def smooth(row,n,up):
    """The sky, or the sea, goes on: the outermost pictures lines, softened, with a little grain."""
    base=cv2.GaussianBlur(row.mean(0,keepdims=True).astype(np.float32),(0,0),sigmaX=22,sigmaY=.1)
    return np.repeat(base,n,0)
def wide(row,n):
    line=np.median(row,0).astype(np.float32);lo=cv2.GaussianBlur(np.median(np.lib.stride_tricks.sliding_window_view(np.pad(line,((150,150),(0,0)),'edge'),301,0),-1)[None],(0,0),sigmaX=60,sigmaY=.1)
    return np.repeat(lo,n,0)
rng=np.random.default_rng(3);GRAIN=cv2.GaussianBlur(rng.normal(0,1,(H,W,1)).astype(np.float32),(0,0),.8)[...,None]*2.2
def frame(img,name,f):
    z,cx,top=at(P[name],f);t,b=fill(name,f);h,w=img.shape[:2];ext=None
    if t=='w' and top>0:
        n=int(np.ceil(top*H/z))+1;big=wall(img,n);k=1-max(0,min(1,(z-.58)/.12)) if name!='E' else 1;ext=big[:n];k=np.maximum(k,np.clip(1-np.arange(h)/(h*.12),0,1))[:,None,None];img=(img*(1-k)+cv2.resize(big[n:],(w,h))*k).astype(np.uint8)
    s=H*z/h;tw=round(w*s);th=max(1,round(H*z))
    im=cv2.resize(img,(tw,th),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC).astype(np.float32)
    x=round(cx*tw-W/2);x=min(max(x,0),tw-W) if tw>=W else round((tw-W)/2)
    l,r=max(0,-x),max(0,x+W-tw);im=im[:,max(0,x):x+W]
    if l or r:
        im=cv2.copyMakeBorder(im,0,0,l,r,cv2.BORDER_REPLICATE)
        soft=cv2.GaussianBlur(im,(0,0),12)
        m=np.zeros(W,np.float32);
        if l:m[:l]=1
        if r:m[W-r:]=1
        m=cv2.GaussianBlur(m[None],(0,0),6)[0][None,:,None];im=im*(1-m)+soft*m
    y=round(top*H);out=np.zeros((H,W,3),np.float32);y1=min(H,y+th);out[y:y1]=im[:y1-y]
    n=y
    if n>0:
        if t=='w':
            e=cv2.resize(ext,(tw,round(len(ext)*z)),interpolation=cv2.INTER_AREA)
            e=e[-n:,max(0,x):max(0,x)+W];out[:n]=cv2.copyMakeBorder(e,0,0,l,max(0,W-l-e.shape[1]),cv2.BORDER_REPLICATE)
        elif t=='b':
            top=im[:max(8,th//9)];sky=(top[...,0]>top[...,2]+38)&(top[...,0]>120);c=np.median(top[sky],0) if sky.sum()>200 else np.array([200,150,95],np.float32)
            v=np.linspace(.86,1,n,dtype=np.float32)[:,None,None];out[:n]=c*v+GRAIN[:n]
            k=min(120,th//3);z1=im[:k];m=((z1[...,0]>z1[...,2]+12)&(z1[...,0]>105)).astype(np.float32);m=cv2.GaussianBlur(cv2.erode(m,np.ones((5,5))),(0,0),2)[...,None]
            a=np.linspace(1,0,k,dtype=np.float32)[:,None,None]**1.3*m;out[n:n+k]=out[n:n+k]*(1-a)+c*a
        elif t=='m':
            out[:n]=cv2.copyMakeBorder(im,n,0,0,0,cv2.BORDER_REFLECT_101)[:n] if n<th else 0
        else:
            e=smooth(im[:6],n,True) if name in 'XY' else wide(im[:6],n);out[:n]=e+GRAIN[:n];k=min(40,th//4);a=np.linspace(1,0,k,dtype=np.float32)[:,None,None];out[n:n+k]=out[n:n+k]*(1-a)+(e[:1]+0)*a
            if name in'KC' and z<.6: # the hall gets darker upwards
                g=np.linspace(.25,1,n,dtype=np.float32)[:,None,None];out[:n]*=1-(1-g)*min(1,(.6-z)/.2)
    n=H-y1
    if n>0:
        if b=='s':
            e=smooth(im[-6:],n,False);out[y1:]=e+GRAIN[:n];k=min(40,th//4);a=np.linspace(0,1,k,dtype=np.float32)[:,None,None];out[y1-k:y1]=out[y1-k:y1]*(1-a)+e[:1]*a
        elif b=='w': # the sea comes nearer: darker, with long soft waves
            e=wide(im[-6:],n);d=np.linspace(0,1,n,dtype=np.float32)[:,None,None];deep=np.array([58,42,30],np.float32)
            e=e*(1-d**.8*.8)+deep*(d**.8*.8);out[y1:]=e+WAVE[:n]*(.35+.65*d)*.55+GRAIN[:n]
            k=min(26,th//4);a=np.linspace(0,1,k,dtype=np.float32)[:,None,None];out[y1-k:y1]=out[y1-k:y1]*(1-a)+e[:1]*a
        elif b=='m':out[y1:]=cv2.copyMakeBorder(im,0,min(n,th-1),0,0,cv2.BORDER_REFLECT_101)[th:th+n]
        else: # polished floor: the number is mirrored in it, softer and darker with distance
            m=cv2.copyMakeBorder(im,0,min(n,th-1),0,0,cv2.BORDER_REFLECT_101)[th:];m=np.vstack([m,np.repeat(m[-1:],n-len(m),0)]) if len(m)<n else m[:n]
            s1=cv2.GaussianBlur(m,(0,0),sigmaX=9,sigmaY=16);g=np.clip(1-np.linspace(0,1.15,n,dtype=np.float32),0,1)[:,None,None]
            q=np.array([22,15,8],np.float32);out[y1:]=(m*.3+s1*.7)*g*.62+q*(1-g*.62) if False else s1*(.5*g+.08)+q*(.9-.5*g)
            k=min(30,th//4);a=np.linspace(0,1,k,dtype=np.float32)[:,None,None];out[y1-k:y1]=out[y1-k:y1]*(1-a)+out[y1:y1+1]*a
    return np.clip(out,0,255).astype(np.uint8)
def run(name):
    v=cv2.VideoCapture(f'{SRC}/l-{name}.mp4');n=min(int(v.get(7)),72 if name=='F' else 999);prev=len(sys.argv)>3
    pick=set(np.linspace(0,n-1,9).astype(int));tiles=[];enc=None
    if not prev:
        enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-an','-c:v','libx264','-preset','slow','-crf','22','-profile:v','high','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-bf','0','-g','12','-keyint_min','12','-sc_threshold','0','-threads','2','-movflags','+faststart',f'{OUT}/v-{name}.mp4'],stdin=subprocess.PIPE)
    for f in range(n):
        ok,img=v.read()
        if not ok:break
        if prev:
            if f in pick:
                o=frame(img,name,f);a=round((W-H*.46)/2);b=round((W-H*.587)/2)
                for c,q in((a,(0,0,255)),(b,(0,255,255))):cv2.line(o,(c,0),(c,25),q,4);cv2.line(o,(W-c,0),(W-c,25),q,4)
                cv2.putText(o,f'{name}{f}',(330,60),0,1.4,(0,0,255),3);tiles.append(cv2.resize(o,(216,288),interpolation=cv2.INTER_AREA))
        else:enc.stdin.write(frame(img,name,f).tobytes())
    if prev:cv2.imwrite(f'{OUT}/prev-{name}.png',np.hstack(tiles))
    else:enc.stdin.close();enc.wait()
if __name__=='__main__':
    from multiprocessing import Pool
    os.makedirs(OUT,exist_ok=True)
    with Pool(os.cpu_count()) as p:p.map(run,list('WYCDESAKFXJ'),chunksize=1)
