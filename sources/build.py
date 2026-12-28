import base64,json,random,re
from urllib.parse import quote
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
S=json.load(open('img/sizes.json'))
def svg(w,h,body): return 'url("data:image/svg+xml,'+quote(f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}'>{body}</svg>",safe=" ='/:,;()")+'")'
def drip(col,hi,seed):
    r=random.Random(seed);W=1360;y=14;d=f"M0 0V{y}";g="";x=30
    while x<W-70:
        w=r.choice([12,16,20,26]);l=r.choice([12,20,30,46,64,86]);f=r.randint(8,16);R=w/2;B=R*1.22
        d+=f"H{x-f}Q{x} {y} {x} {y+f}V{y+l}C{x-(B-R)} {y+l+R} {x-(B-R)} {y+l+R+B*1.3} {x+R} {y+l+R+B*1.3}S{x+w+(B-R)} {y+l+R} {x+w} {y+l}V{y+f}Q{x+w} {y} {x+w+f} {y}"
        if l>25:g+=f"<path d='M{x+w*.3:.1f} {y+l*.45:.0f}V{y+l+R*.6:.0f}' stroke='{hi}' stroke-width='{max(2,w*.15):.1f}' stroke-linecap='round'/>"
        x+=w+r.randint(36,120)
    return svg(W,150,f"<path d='{d}H{W}V0Z' fill='{col}'/>{g}")
def torn(col,under,seed):
    r=random.Random(seed);W=1200
    def p(b0,a):
        pts=[];x=0
        while x<W: pts.append((x,b0+r.uniform(-a,a)+7*((x//150)%3-1)));x+=r.randint(6,22)
        return "M0 0L"+" ".join(f"{x} {y:.1f}" for x,y in pts)+f" {W} {pts[0][1]:.1f}V0Z"
    return svg(W,46,(f"<path d='{p(30,5)}' fill='{under}'/>" if under else '')+f"<path d='{p(20,4)}' fill='{col}'/>")
css=open('style.css').read()
F=[('Barlow Condensed','barlow-condensed-latin-900-normal',900,'normal'),('Barlow Condensed','barlow-condensed-latin-900-italic',900,'italic'),('Space Grotesk','space-grotesk-latin-700-normal',700,'normal'),('Manrope','manrope-latin-wght-normal','200 800','normal')]
pre=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};font-style:{s};font-display:swap;src:url(data:font/woff2;base64,{b('fonts/'+f+'.woff2')}) format('woff2')}}\n" for n,f,w,s in F)
u=lambda k:f"url(data:image/webp;base64,{b(f'img/{k}.webp')})"
for k,(w,h) in S.items():
    if k!='mur': pre+=f".a-{k}{{background-image:{u(k)};aspect-ratio:{w}/{h}}}\n"
for k in ('fleurs','resines','huiles','infusions'): pre+=f".m-{k}{{background-image:{u('p-'+k)}}}\n"
css=css.replace('var(--tex)',u('texture')).replace('var(--mur)',u('mur')) if css.count('var(--tex)')==1 else css.replace('var(--mur)',u('mur')).replace(':root{',':root{--tex:'+u('texture')+';',1)
css=css.replace('var(--torn-black)',torn('#100b13','#3a2232',5))
css+=f"\n.drip-black{{background-image:{drip('#100b13','#6b3654',8)}}}.drip-pale{{background-image:{drip('#fce4f0','#ffffff',11)}}}.torn{{background-image:{torn('#f6f4f7','#b9a6b3',2)}}}"
open('../index.html','w').write(f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#f6f4f7"><meta name="description" content="Maquette privée de Prix d'Ami CBD : rayons, tarifs lisibles, boutiques et Journal des Amis."><title>Prix d'Ami CBD : maquette DOERZ</title>
<style>
{pre}{css}
</style></head><body>
{open('index.src.html').read()}
<script>
{open('app.js').read()}
</script></body></html>""")
