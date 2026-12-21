"""Regenerate Isla Cero's original looping GIFs and Three.js frame atlas (Pillow)."""
from pathlib import Path
from math import sin, cos, tau
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1] / 'assets' / 'screen-media'
ROOT.mkdir(parents=True, exist_ok=True)
N, W, H = 32, 160, 90
KINDS = ('cine-barrio', 'diario-cero', 'deportes-isla', 'novela-caribe', 'clima-cero')
atlas = Image.new('RGB', (W*8, H*(N//8)*len(KINDS)))
font = ImageFont.load_default(size=9)
def frame(kind,i):
    a=i*tau/N
    sky=['#202044','#162039','#283f58','#623952','#243e68'][kind]
    im=Image.new('RGB',(W,H),sky)
    d=ImageDraw.Draw(im)
    def box(coords,c): d.rectangle(coords,fill=c)
    def label(x,y,s,c='#ffffff'): d.text((x,y),s,fill=c,font=font)
    def person(x,y,c,look=1):
        d.ellipse((x-9,y-9,x+9,y+9), fill='#b97652',outline='#1f1629',width=2)
        d.pieslice((x-10,y-11,x+10,y+4),180,360,fill='#25182c')
        d.ellipse((x+look*4-1,y-2,x+look*4+1,y),fill='#201827')
        d.rounded_rectangle((x-11,y+8,x+11,y+27),radius=5,fill=c,outline='#1f1629',width=2)
    def cloud(x,y,c):
        for dx,dy,r in ((0,0,6),(8,-3,8),(17,0,5)): d.ellipse((x+dx-r,y+dy-r,x+dx+r,y+dy+r),fill=c)
    if kind==0:
        d.ellipse((111,15,137,41),fill='#ffe3a1')
        for j in range(11):
            x=(j*29-7)%175-9; y=39+(j*7)%17
            box((x,y,x+21,72),['#392344','#46314b','#564258'][j%3])
            box((x+2,y+6,x+5,y+10),'#f3b076')
        box((0,66,159,89),'#392638')
        for x in range(2,160,19): box((x,74,x+9,75),'#775365')
        box((11,37,60,68),'#d08061'); box((8,42,62,50),'#204e50')
        label(12,42,'COLMADO','#ffdc9e')
        box((23,51,47,65),'#f3b360')
        x=86+int(26*sin(a))
        person(x,53+int(abs(sin(a*3))*3),'#db865c',1 if cos(a)>=0 else -1)
        box((0,0,159,8),'#100d1b');box((0,81,159,89),'#100d1b')
        label(5,2,'LA ISLA DESPUES DE LAS SEIS','#f7d7aa')
    elif kind==1:
        box((6,10,154,63),'#283f65'); box((89,15,145,49),'#416b91')
        for j in range(6): box((94+j*8,36+j%3*3,99+j*8,44),'#80a2bc')
        person(52,31+int(sin(a)*2),'#3450ad')
        box((20,54,87,63),'#7797b1')
        box((0,65,159,77),'#b13943');label(8,66,'DIARIO CERO   |   EN VIVO')
        label(8,79,'EDICION DE LA TARDE','#e7edf6')
        box((105+i,82,111+i,83),'#72c5de')
    elif kind==2:
        box((0,28,159,89),'#246c58')
        for j in range(0,160,24):box((j,28,j+10,89),'#297960')
        d.line((80,29,80,86),fill='#e3eed4')
        d.ellipse((61,40,99,74),outline='#e3eed4')
        for x,y,c in ((48+int(13*sin(a)),53,'#df654e'),(107+int(12*cos(a)),47,'#4c91dc')):
            d.ellipse((x-4,y-4,x+4,y+4),fill=c,outline='white')
        x=80+int(34*sin(a));y=60-int(19*cos(a))
        d.ellipse((x-2,y-2,x+2,y+2),fill='white')
        label(7,6,'DEPORTES ISLA');label(113,6,'1  :  1')
    elif kind==3:
        box((0,16,159,69),'#996060');box((51,20,109,54),'#f2ad81')
        d.line((80,20,80,54),fill='#8a4856',width=3)
        person(48+int(6*sin(a)),45,'#e4a65a')
        person(111+int(4*cos(a)),45,'#5c4d91',-1)
        box((0,73,159,89),'#40243f'); label(7,76,'NOVELA CARIBE  |  EL REGRESO','#ffe0b9')
    else:
        box((5,17,154,66),'#3d6592')
        d.ellipse((92,23,112,43),fill='#f6ca76')
        cloud(88+int(10*sin(a)),42,'#e0eef7')
        d.polygon([(16,47),(25,35),(46,30),(51,36),(73,34),(79,43),(62,51),(38,51),(26,56)],fill='#83c4ad')
        label(7,4,'CLIMA CERO')
        label(105,50,'29 C')
        label(7,73,'NUBES SOBRE EL DISTRITO')
    return im
for k,name in enumerate(KINDS):
    frames=[frame(k,i) for i in range(N)]
    frames[0].save(ROOT/(name+'.gif'),save_all=True,append_images=frames[1:],duration=[120,130]*(N//2),loop=0,optimize=True)
    for i,im in enumerate(frames):
        atlas.paste(im,((i%8)*W,(k*(N//8)+i//8)*H))
atlas.save(ROOT/'atlas.webp', 'WEBP', quality=87, method=6)
