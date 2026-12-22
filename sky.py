import numpy as np
from PIL import Image
rng=np.random.default_rng(91)
w,h=1920,1200
y,x=np.mgrid[:h,:w].astype('f')
y/=h
x/=w
def noise(a,b):
 return np.array(Image.fromarray(rng.normal(size=(b,a)).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
def mix(a,b,t):
 return a+(np.asarray(b)-a)*np.clip(t,0,1)[:,:,None]
Y=y+.09*x
sky=mix(np.array([14,63,119]),[117,181,223],Y*1.36)
sky=mix(sky,[255,224,192],(Y-.44)*2.3)
for i in range(3):
 n=sum(noise(5*2**j, (10 if i else 26)*2**j)*.55**j for j in range(8))
 height=Y-(.57+i*.134)+n*.046
 edge=np.clip(height*31,0,1)
 lit=np.clip((np.roll(height,18,axis=1)-height)*13+(.06-height)*7+.27,0,1)
 cloud=mix(np.array([82,121,165])+i*-13,[255,249,232],lit)
 sky=mix(sky,cloud,edge*(.42+i*.21))
sky=mix(sky,[13,35,66],(y-.64)*2.6)
sky+=rng.normal(size=(h,w,1))*1.35
Image.fromarray(sky.clip(0,255).astype('uint8')).save('sky.webp',quality=88)
