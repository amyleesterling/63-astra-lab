"""Build the travel edition in dist from the same pictures and words as the web reader.

Run python3 print/flightbook.py from a checkout with Node.js, Inkscape, ReportLab,
PyMuPDF, and pypdf. The default uses disposable intermediates. Optionally supply
an empty scratch directory as the first argument to inspect rendered scenes.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from pypdf import PdfReader
import fitz, subprocess, json, sys, random, re

here = Path(__file__).resolve().parent
dist = here.parent/'dist'
temp = TemporaryDirectory()
work = Path(sys.argv[1]) if len(sys.argv)>1 else Path(temp.name)
work.mkdir(parents=True,exist_ok=True)
final = dist/'Letters-From-the-Universe.pdf'
subprocess.run(['node',here/'letters.cjs',work],check=True)
with (work/'inkscape.log').open('w') as log:
    subprocess.run(['inkscape','--export-type=pdf','--export-area-page', *sorted(work.glob('*.svg'))],
                   check=True,stderr=log,stdout=log)
books = json.loads((work/'stories.json').read_text())
assert [b['slug'] for b in books]==['atom','yesterday','moon','water','eyes']
for short,face in [('Book','Fraunces_400Regular'),('Slant','Fraunces_400Regular_Italic'),
                   ('Sans','DMSans_400Regular'),('Bold','DMSans_700Bold')]:
    pdfmetrics.registerFont(TTFont(short, str(dist/'fonts'/(face+'.ttf'))))
W,H=480,790
base='#141A42'
cream='#FFF9EB'
gold='#FFD377'
night='#11153A'
ice='#BDEDF9'
cv=Canvas(str(work/'text.pdf'),pagesize=(W,H),pageCompression=1,invariant=1)
cv.setAuthor('Lumi’s Laboratory')
cv.setTitle('Letters From the Universe')
cv.setSubject('Five illustrated stories for Sophia and Cora')
figures=[]
pages={}
cheat=[]
tocnames=['The Atom Who Had Been\nAlmost Everything','Where Does Yesterday Go?',
          'The Moon Is Falling and Has\nBeen for Quite Some Time','A Brief History of the\nWater in Your Bathtub',
          'The Universe Grew Eyes So It\nCould Look at Itself']
titles=['The Atom Who\nHad Been Almost\nEverything','Where Does\nYesterday Go?',
'The Moon Is Falling\nand Has Been for\nQuite Some Time',
'A Brief History\nof the Water in\nYour Bathtub',
'The Universe Grew\nEyes So It Could\nLook at Itself']
assert all(' '.join(t.split())==b['title'] for t,b in zip(titles,books))
assert all(' '.join(t.split())==b['title'] for t,b in zip(tocnames,books))
starts = [3+sum(1+len(x['pages']) for x in books[:i]) for i in range(6)]

def color(hex): cv.setFillColor(HexColor(hex))
def width(s,font,sz): return pdfmetrics.stringWidth(s,font,sz)
def txt(x,y,s,font='Book',sz=23,c=base,align='l'):
    length=width(s,font,sz)
    x-=length*({'l':0,'c':.5,'r':1}[align])
    assert x>=-.01 and x+length<=W+.01 and y>=6 and y+sz<H+2,(x,y,s,sz,length)
    cv.setFont(font,sz);color(c);cv.drawString(x,y,s)
    return length
def area(x,y,w,h,c):
    color(c);cv.rect(x,y,w,h,stroke=0,fill=1)
def rule(x,y,x1,y1,c,sw=.7):
    cv.setStrokeColor(HexColor(c));cv.setLineWidth(sw);cv.line(x,y,x1,y1)
def sparkle(x,y,s,c=gold):
    cv.saveState();cv.translate(x,y);cv.scale(s,s)
    p=cv.beginPath();p.moveTo(0,1)
    p.curveTo(.1,.18,.16,.13,.82,0);p.curveTo(.16,-.13,.1,-.18,0,-1)
    p.curveTo(-.1,-.18,-.16,-.13,-.82,0);p.curveTo(-.16,.13,-.1,.18,0,1)
    p.close();color(c);cv.drawPath(p,stroke=0,fill=1);cv.restoreState()
def figure(scene,x=0,y=H-W,s=W):
    figures.append((cv.getPageNumber()-1,scene,fitz.Rect(x,H-y-s,x+s,H-y)))
def begin(c,id=None,title=None):
    area(0,0,W,H,c)
    if id:
        cv.bookmarkPage(id);cv.addOutlineEntry(title,id,level=0);pages[id]=cv.getPageNumber()
def link(id,x,y,w,h): cv.linkRect('',id,(x,y,x+w,y+h),relative=0,thickness=0)
def foot(c,label):
    rule(31,54,449,54,c,.8)
    for r in range(2):
        for col in range(2):
            area(32+col*7,23+7*r,5,5,c)
    txt(52,23,'Stories','Bold',14,c);link('contents',19,7,112,44)
    txt(240,23,label,'Sans',14,c,'c')
    txt(448,23,str(cv.getPageNumber()),'Bold',14,c,'r')
def starfield(seed,y0=0,y1=H,n=100):
    rng=random.Random(seed)
    for i in range(n):
        x=rng.randrange(1,W-1);y=rng.randrange(y0+2,y1-2)
        if 24<x<456 or y<55: continue
        if i%13==0:sparkle(x,y,rng.uniform(3,7),ice)
        else:
            color('#6689AD');cv.circle(x,y,rng.uniform(.3,1.3),stroke=0,fill=1)
def lines(s,font,size,maxw):
    # Balance each paragraph without breaking the author's intentional line breaks.
    words=s.strip().split()
    best=[None]*(len(words)+1);best[-1]=(0,[])
    for k in range(len(words)-1,-1,-1):
        opts=[]
        for j in range(k+1,len(words)+1):
            a=' '.join(words[k:j]);n=width(a,font,size)
            if n>maxw:break
            penalty=(maxw-n)**2
            if j==len(words) and k and j-k==1:penalty+=20000
            if j<len(words) and words[j-1] in ['the','a','an','of','to','and','my','your']:penalty+=1600
            if best[j] is not None:opts.append((penalty+best[j][0],[a]+best[j][1]))
        if opts:best[k]=min(opts,key=lambda x:x[0])
    return best[0][1]
def body(s,accent):
    for sz in [25.5,25,24.5,24,23.5,23,22.5,22,21.5,21,20.5,20,19.5,19]:
        blocks=[]
        for raw in s.splitlines():
            isletter=raw.startswith(('Dear ','Love,','Yours,','Respectfully,','P.S.'))
            face='Slant' if isletter else 'Book'
            blocks.append((lines(raw,face,sz,414),face))
        lead=1.275*sz
        gap=sz*.32
        h=(sum(len(b[0]) for b in blocks)-1)*lead+(len(blocks)-1)*gap+1.12*sz
        if h<=214:break
    assert h<=214,(s,h)
    y=182.0+h/2-sz*.835
    for block,face in blocks:
        for line in block:
            assert y>76,(s,y)
            txt(33,y,line,face,sz,accent if face=='Slant' else base);y-=lead
        y-=gap
    cheat.append((cv.getPageNumber(),s,sz))
def postmark(x,y,s,ink=gold):
    cv.saveState();cv.translate(x,y);cv.scale(s,s)
    cv.setLineWidth(1.7);cv.setStrokeColor(HexColor(ink))
    cv.roundRect(-21,-13,42,26,2,fill=0,stroke=1)
    rule(-21,12,0,-1,ink,1.7);rule(0,-1,21,12,ink,1.7)
    for d in [-1,1]:
        for j in range(3):
            rule(28*d,-6+6*j,(39 if j!=1 else 48)*d,-6+6*j,ink,1.6)
    sparkle(0,-2,7,ink);cv.restoreState()

# Front cover
begin(night,'cover','Letters From the Universe');figure('gaze');starfield(7,0,310,50)
rule(0,310,480,310,gold,2);postmark(240,272,.82)
txt(240,199,'Letters From','Book',54,cream,'c')
txt(240,135,'the Universe','Slant',59,ice,'c')
txt(240,82,'Five bedtime stories from a very large pen pal.','Sans',17,cream,'c')
txt(240,32,'L U M I ’ S   L A B O R A T O R Y','Bold',12,gold,'c')
link('contents',0,0,W,H);cv.showPage()

# Table of contents
begin(cream,'contents','Stories')
txt(32,713,'Five letters','Book',45,base);postmark(398,725,.96,'#5C4B9C')
txt(33,674,'For Sophia and Cora, wherever you land.','Slant',18,'#53418B')
for i,b in enumerate(books):
    y=548-i*105
    rule(32,y+94,448,y+94,'#D7D3CF')
    figure(b['cover'],32,y+8,76)
    nl=tocnames[i].splitlines()
    for k,line in enumerate(nl):
        assert width(line,'Book',19)<286
        txt(122,y+40+(len(nl)-1)*12-k*24,line,'Book',19,base)
    txt(446,y+40,str(starts[i]),'Bold',17,b['bg'],'r')
    link(b['slug'],25,y,430,94)
rule(32,116,448,116,'#D7D3CF')
txt(33,78,'Behind the letters','Book',21,base);txt(446,78,str(starts[-1]),'Bold',17,base,'r');link('notes',25,60,430,55)
txt(33,28,'Tap a title to open it. Tap Stories to come back.','Sans',15,'#53418B')
cv.showPage()

# The five books
for i,b in enumerate(books):
    c=b['bg']
    assert cv.getPageNumber()==starts[i]
    begin(c,b['slug'],b['title']);starfield(i+405,0,H,165)
    txt(240,742,'L E T T E R   '+['O N E','T W O','T H R E E','F O U R','F I V E'][i],'Bold',14,gold,'c')
    # A perforated postage stamp made entirely of vector shapes.
    area(57,337,366,366,cream)
    for j in range(24):
        n=7.5+j*15.25
        for x,y in ((57,337+n),(423,337+n),(57+n,337),(57+n,703)):
            color(c);cv.circle(x,y,3,fill=1,stroke=0)
    figure(b['cover'],69,349,342)
    title=titles[i].splitlines()
    sz=min(39,411/max(width(s,'Book',1) for s in title))
    leading=sz*1.11
    cy=212 if b.get('dedication') else 194
    for j,ln in enumerate(title):
        txt(240,cy+(len(title)-1)*leading/2-j*leading-sz*.29,ln,'Book',sz,cream,'c')
    if b.get('dedication'):
        for j,ln in enumerate(lines(b['dedication'],'Slant',17,392)):
            txt(240,104-j*21,ln,'Slant',17,ice,'c')
    foot(cream,'Lumi’s Laboratory')
    link(b['slug']+'_first',40,80,400,630)
    cv.showPage()
    for n,(scene,s) in enumerate(b['pages']):
        begin(cream)
        if not n:cv.bookmarkPage(b['slug']+'_first')
        figure(scene);area(0,306,W,4,c)
        body(s,c);foot(c,'Letter '+str(i+1)+' of 5')
        cv.showPage()

# Notes and linked references
groups=[[0,1,2],[3,4]]
for part,group in enumerate(groups):
    if part==0:begin(cream,'notes','Behind the letters')
    else:begin(cream)
    txt(32,730,'Behind the letters','Book',35,base)
    y=681
    for i in group:
        b=books[i]
        c=b['bg']
        txt(32,y,['A traveling atom','Footprints in time','Falling in circles','From sea to tub','A view from inside'][i],'Slant',22,c)
        link(b['slug'],32,y-4,300,29)
        y-=27
        for s in lines(b['note'],'Sans',16,415):
            txt(32,y,s,'Sans',16,base);y-=20
        y-=4
        for lbl,url in b['refs']:
            n=txt(32,y,lbl,'Bold',14,c)
            cv.linkURL(url,(30,y-4,32+n+3,y+15),relative=0,thickness=0)
            rule(32,y-2,32+n,y-2,c,.5)
            y-=21
        y-=27
    if part==1:
        postmark(240,132,.92,'#564A8D')
        txt(240,87,'P.S. It’s your turn to write back.','Slant',20,base,'c')
    assert y+48>65,(part,y)
    foot(base,'Lumi’s Laboratory')
    cv.showPage()

cv.save()
doc=fitz.open(work/'text.pdf')
drawn={}
for page,scene,rect in figures:
    if scene not in drawn:drawn[scene]=fitz.open(work/(scene+'.pdf'))
    doc[page].show_pdf_page(rect,drawn[scene],0)
doc.save(work/'collection.pdf',garbage=4,deflate=True)
doc.close()
pdf=fitz.open(work/'collection.pdf')
assert len(pdf)==starts[5]+1
flat=lambda s:re.sub(r'\s+','',s)
for pg,s,_ in cheat:assert flat(s) in flat(pdf[pg-1].get_text()),(pg,s)
assert flat(books[-1]['dedication']) in flat(pdf[starts[4]-1].get_text())
for page in pdf:
    for linkinfo in page.get_links():
        assert linkinfo['kind'] in (fitz.LINK_GOTO,fitz.LINK_URI,fitz.LINK_NAMED)
        if linkinfo['kind']==fitz.LINK_NAMED:assert 1<=int(linkinfo['page'])<=len(pdf)
        if linkinfo['kind']==fitz.LINK_GOTO:assert 0<=linkinfo['page']<len(pdf)
    for word in page.get_text('words'):
        assert page.rect.contains(fitz.Rect(word[:4])),(page.number,word)
assert len(PdfReader(work/'collection.pdf').pages)==len(pdf)
print(len(pdf),'pages,',len(cheat),'story pages, minimum body size',min(x[2] for x in cheat),'pt')
print('Contents',pages)
assert (work/'collection.pdf').stat().st_size<14_000_000
final.write_bytes((work/'collection.pdf').read_bytes())
print(final,final.stat().st_size)
