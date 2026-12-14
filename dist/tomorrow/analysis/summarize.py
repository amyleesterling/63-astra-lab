"""Recompute the atlas, summaries and checksums. Requires Python 3 and NumPy."""
from pathlib import Path
import csv, hashlib, math
import numpy as np
root=Path(__file__).resolve().parents[1]/"data"
paths=[root/f"sea{i}.bin" for i in range(5)]
full=np.concatenate([np.fromfile(p,dtype='u1') for p in paths]).reshape(80,125,100,8)
extra=np.fromfile(root/'controls.bin',dtype='u1').reshape(3,4,10000,8)
def rates(a):
    assert a[...,0].max()<128 and a[...,1].max()<=48
    scores=(a[...,2::2].astype('i4')+256*a[...,3::2].astype('i4'))/512
    assert scores.max()<=1
    return a[...,0].astype('i4'),*np.moveaxis(scores,-1,0)
def fields(a,p,c):
    g,live,blank,full=rates(a)
    on=g>=64
    sign=np.isin(g,[81,87,98,107]).astype(int)-np.isin(g,[82,91,97,103]).astype(int)
    long_term=sign*((1-2*p)/(4*(1+p)))
    profitable=long_term>c+1e-12
    return [on,profitable,a[...,1]/48,live,blank,live-blank,live-.5-on*c,full]
def wilson(k,n):
    z=1.959963984540054
    mean=(k+z*z/2)/(n+z*z)
    half=z*math.sqrt(k*(n-k)/n+z*z/4)/(n+z*z)
    return [mean-half,mean+half]
def stats(a,p,c):
    screen=fields(a,p,c)
    return [v.mean() for v in screen]+list(wilson(screen[0].sum(),len(a)))+[screen[5].std(ddof=1)/np.sqrt(len(a))]
def fmt(l):return [round(float(v),8) for v in l]
names=['enabled_fraction','profitable_fraction','mean_enabled_in_final_generation','accuracy','clamped_accuracy','paired_advantage','net_above_half','two_bit_accuracy','enabled_wilson_low','enabled_wilson_high','advantage_se']
with (root/'atlas.csv').open('w',newline='') as f:
    w=csv.writer(f);w.writerow(['copy_probability','cost','n',*names])
    for j in range(80):
        for i in range(125):
            p=(4+8*i)/1000;c=35*j/10000
            w.writerow([p,c,100,*fmt(stats(full[j,i],p,c))])
with (root/'checks.csv').open('w',newline='') as f:
    w=csv.writer(f);w.writerow(['copy_probability','cost','condition','n',*names])
    for i,p in enumerate([.1,.5,.9]):
        for k,label in enumerate(['repeat','neutral','192_generations','512_turns']):
            s=fmt(stats(extra[i,k],p,.14))
            w.writerow([p,.14,label,10000,*s]);print(p,label,s)
with (root/'sha256.txt').open('w') as f:
    for path in sorted(root.iterdir()):
        if path.suffix in ['.csv','.bin']: print(hashlib.sha256(path.read_bytes()).hexdigest(),path.name,file=f)
