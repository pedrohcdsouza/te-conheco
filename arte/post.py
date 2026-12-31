import sys,numpy as np,cv2
a=cv2.imread(sys.argv[1]).astype(np.float32)/255; h,w=a.shape[:2]
br=np.clip(a-.62,0,1); bl=sum(cv2.GaussianBlur(br,(0,0),s)*k for s,k in((6,.5),(22,.7),(70,.8)))
a=1-(1-a)*(1-np.clip(bl*.9,0,1))
a=np.clip((a-.035)*1.06,0,1); a=a*a*(3-2*a)*.45+a*.55
l=a.mean(2,keepdims=True); a=l+(a-l)*1.22
sh=(1-l)**3*.035; a+=sh*np.array([1.0,.55,-.6])
y,x=np.mgrid[0:h,0:w]; v=1-.33*(((x/w-.5)*1.7)**2+((y/h-.48)*1.5)**2)[...,None]; a*=np.clip(v,0,1)
s=cv2.GaussianBlur(a,(0,0),1.4); a=a+(a-s)*.45
n=np.random.default_rng(1).normal(0,.017,(h,w,1)).astype(np.float32); a=np.clip(a+n,0,1)
cv2.imwrite(sys.argv[2],(a*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
