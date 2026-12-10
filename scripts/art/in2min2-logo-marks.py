# in2min2 logo marks, drawn in code (8 Dec 2026). The two people are smoothed from a Recraft
# vector draft (API units, commercial use; see docs/ART-SOP.md); the envelope, heart and
# swoosh are geometry. Run:  python3 scripts/art/in2min2-logo-marks.py <output folder> [path to Bricolage Grotesque variable .ttf]
import re, math, sys, os
NAVY_P='M 913.647 382.736 C 914.561 383.049 915.471 383.377 916.375 383.719 C 949.821 396.478 982.26 451.889 996.2 484.186 C 1018.59 536.052 1038.21 594.568 1049.77 649.989 C 1054.2 671.227 1056.94 696.511 1060.01 717.801 C 1075.48 824.933 1076.37 930.425 1050.77 1036.1 C 1043.99 1064.1 1035.63 1098.29 1025.57 1125.47 C 944.321 1149.95 873.162 1167.93 789.505 1182.4 C 820.358 1116.48 804.805 1058.28 764.806 999.267 C 752.281 980.788 736.641 963.573 723.076 945.691 C 704.363 920.838 686.895 895.073 670.738 868.488 C 638.841 810.849 599.78 762.076 574.715 700.433 C 564.407 675.083 555.363 654.72 549.193 628 C 539.052 584.085 545.67 549.014 585.087 601.117 C 603.596 625.634 614.107 650.578 629.21 676.521 C 657.636 725.485 692.092 770.689 731.771 811.076 C 775.617 855.126 845.494 892.012 904.949 855.781 C 979.906 810.104 974.49 692.334 965.861 615.929 C 957.371 540.747 920.734 470.824 908.087 396.945 C 907.18 391.659 910.032 386.257 913.647 382.736 z'
NAVYHEAD_P='M 818.427 636.389 C 870.506 628.118 919.43 663.628 927.707 715.706 C 935.983 767.784 900.477 816.711 848.4 824.992 C 796.316 833.274 747.381 797.763 739.104 745.678 C 730.826 693.594 766.342 644.662 818.427 636.389 z'
GOLD_P='M 1253.53 383.958 C 1287.56 387.199 1234.95 482.885 1228.53 499.578 C 1202.21 568.061 1164.63 659.176 1186.47 732.763 C 1193.22 755.529 1224.25 796.193 1248.58 805.415 C 1339.3 834.178 1432.09 741.36 1490.4 683.356 C 1503.18 670.637 1549.75 611.247 1565.13 617.961 C 1572.36 626.295 1561.78 650.773 1557.77 659.58 C 1528.63 723.635 1479.98 776.869 1428.73 823.874 C 1352.46 896.558 1266.92 920.531 1244.37 1040.09 C 1218.7 1054.57 1162.98 1072.91 1134.16 1084.28 C 1087.96 954.452 1081.88 836.363 1107.92 700.855 C 1117.66 650.171 1129.36 590.209 1151.7 543.655 C 1169.95 505.633 1215.54 399.133 1253.53 383.958 z'
GOLDHEAD_P='M 1291.32 610.325 C 1337.2 606.664 1377.43 640.76 1381.33 686.626 C 1385.23 732.492 1351.35 772.896 1305.51 777.044 C 1259.32 781.224 1218.54 747.031 1214.61 700.819 C 1210.67 654.606 1245.08 614.013 1291.32 610.325 z'
GOLDLEG_P="M1166,1110 L1322,1070 L1352,1280 L1250,1310Z"
B=dict(navy="#0F2A52", teal="#14A9AC", dteal="#0B8387", gold="#E4A52C", cream="#F6F1E4", white="#FFFFFF", rose="#E0405E")

def ring_full(wmax, floor, pw=3.2):
    C=(1040,930); a=725; ang=math.radians(-19.4)
    u=(math.cos(ang),math.sin(ang)); n=(-u[1],u[0])
    bf,bb=230,320
    def P(t):
        s=math.sin(t); b=bf if s>=0 else bb
        x=a*math.cos(t); y=b*s
        return (C[0]+u[0]*x+n[0]*y, C[1]+u[1]*x+n[1]*y)
    def N(t):
        s=math.sin(t); b=bf if s>=0 else bb
        lx=math.cos(t)/a; ly=math.sin(t)/b
        l=math.hypot(lx,ly); lx/=l; ly/=l
        return (u[0]*lx+n[0]*ly, u[1]*lx+n[1]*ly)
    outer=[];inner=[]
    N_=72
    for k in range(N_):
        t=2*math.pi*k/N_
        p=P(t); nn=N(t)
        if math.sin(t)>=0: w=floor+(wmax-floor)*abs(math.cos(t))**pw
        else: w=wmax*abs(math.cos(t))**7
        outer.append((p[0]+nn[0]*w/2,p[1]+nn[1]*w/2))
        inner.append((p[0]-nn[0]*w/2,p[1]-nn[1]*w/2))
    half=f"M{C[0]-u[0]*2200-n[0]*0},{C[1]-u[1]*2200} L{C[0]+u[0]*2200},{C[1]+u[1]*2200} L{C[0]+u[0]*2200+n[0]*2200},{C[1]+u[1]*2200+n[1]*2200} L{C[0]-u[0]*2200+n[0]*2200},{C[1]-u[1]*2200+n[1]*2200}Z"
    return smooth(outer)+smooth(inner[::-1]), half
def smooth(pts):
    # closed Catmull-Rom -> cubic bezier
    n=len(pts); d=f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(n):
        p0=pts[(i-1)%n];p1=pts[i];p2=pts[(i+1)%n];p3=pts[(i+2)%n]
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6)
        c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d+"Z"
def star(cx,cy,r,c):
    k=r*0.16
    return f'<path fill="{c}" d="M{cx},{cy-r} Q{cx+k},{cy-k} {cx+r},{cy} Q{cx+k},{cy+k} {cx},{cy+r} Q{cx-k},{cy+k} {cx-r},{cy} Q{cx-k},{cy-k} {cx},{cy-r}Z"/>'
HEART="M0,95 C-40,60 -150,5 -150,-55 C-150,-105 -115,-135 -72,-135 C-40,-135 -12,-118 0,-90 C12,-118 40,-135 72,-135 C115,-135 150,-105 150,-55 C150,5 40,60 0,95Z"

def build(kind="seal", theme="light"):
    mono = theme in("mono-navy","mono-white")
    dark = theme=="dark"
    if mono:
        m = B["navy"] if theme=="mono-navy" else B["white"]
        navy=teal=dteal=gold=m
    elif dark:
        navy=B["cream"]; teal=B["teal"]; dteal=B["dteal"]; gold=B["gold"]
    else:
        navy=B["navy"]; teal=B["teal"]; dteal=B["dteal"]; gold=B["gold"]
    mini = kind=="mini"
    contour = kind in("contour","mini")
    vb = "380 330 1330 1330" if mini else "210 165 1700 1700"
    wmax,floor = (200,9)
    outline = 64 if contour else 52
    heart_s = 1.12 if mini else 1.0
    ringd,halfd=ring_full(wmax,floor); front=ringd; back=ringd
    if mini: front=back="M0,0"
    # envelope geometry
    L,R,T,Bt=545,1515,1085,1655
    apex=(1030,1280)
    flap=f"M{L+45},{T+55} L1030,760 L{R-45},{T+55}Z"
    body=f'<rect x="{L}" y="{T}" width="{R-L}" height="{Bt-T}" rx="105"/>'
    pocket=f"M{L+30},{T+30} L{apex[0]},{apex[1]} L{R-30},{T+30} L{R-30},{Bt-60} Q{R-30},{Bt-30} {R-60},{Bt-30} L{L+60},{Bt-30} Q{L+30},{Bt-30} {L+30},{Bt-60}Z"
    pocketfill = "none" if mono else teal
    envfill = "none" if mono else dteal
    # swoosh gradient
    grad=f'<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="286" y1="1198" x2="1760" y2="678"><stop offset="0" stop-color="{teal}"/><stop offset=".42" stop-color="{teal}"/><stop offset=".68" stop-color="{gold}"/><stop offset="1" stop-color="{gold}"/></linearGradient>'
    sw = "url(#g)" if not mono else navy
    hs=heart_s
    heartpath=f'<path transform="translate(1035,1385) scale({hs})" d="{HEART}"/>'
    figs0=(f'<path fill="{navy}" d="{NAVY_P}"/><path fill="{navy}" d="{NAVYHEAD_P}"/>'
          f'<path fill="{gold}" d="{GOLD_P}"/><path fill="{gold}" d="{GOLDHEAD_P}"/>'
          f'<path fill="{gold}" d="{GOLDLEG_P}"/>')
    figs='<g clip-path="url(#cu)">'+figs0+'</g>'
    clipenv=f'<clipPath id="ce"><path d="{flap}"/>{body}</clipPath>'
    gap=14 if not contour else 18
    ko=(f'<mask id="ko" maskUnits="userSpaceOnUse" x="0" y="0" width="2048" height="2048"><rect width="2048" height="2048" fill="#fff"/>'
        f'<g clip-path="url(#cf)"><path d="{front}" fill="#000" stroke="#000" stroke-width="{gap*2+8}" stroke-linejoin="round"/></g></mask>')
    kopocket=(f'<mask id="kp" maskUnits="userSpaceOnUse" x="0" y="0" width="2048" height="2048"><rect width="2048" height="2048" fill="#fff"/>'
        f'<g transform="translate(1035,1385) scale({hs})"><path d="{HEART}" fill="#000" stroke="#000" stroke-width="64" stroke-linejoin="round"/></g></mask>')
    # heart fused into the joint: the four lines run into it, its outline is the same weight
    hc=(1030,1318)
    hfill=gold if mono else B["rose"]
    houtline=navy
    heart_el=f'<g transform="translate({hc[0]},{hc[1]}) scale({hs})"><path d="{HEART}" fill="{hfill}" stroke="{houtline}" stroke-width="{outline*1.05/hs:.0f}" stroke-linejoin="round"/></g>'
    sparkles = (star(1090,447,64,gold)+star(498,803,56,gold)) if kind=="celebrate" else ""
    kb=('<mask id="kb" maskUnits="userSpaceOnUse" x="0" y="0" width="2048" height="2048"><rect width="2048" height="2048" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="'+str(gap*2+8)+'" stroke-linejoin="round">'
        '<path d="'+NAVY_P+'"/><path d="'+NAVYHEAD_P+'"/><path d="'+GOLD_P+'"/><path d="'+GOLDHEAD_P+'"/></g></mask>')
    keyline = dteal if not mono else "#000"
    rectstroke=('stroke="'+navy+'" stroke-width="'+str(outline)+'"') if mono else ''
    emask='mask="url(#kb)"' if mono else ''
    pmask=''
    kf=figs.replace('fill="'+navy+'"','fill="'+keyline+'"').replace('fill="'+gold+'"','fill="'+keyline+'"')
    keyfigs="" if mono else '<g clip-path="url(#ce)"><g stroke="'+keyline+'" stroke-width="30" stroke-linejoin="round">'+kf+'</g></g>'
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="780" height="780">
<defs>{grad}{clipenv}<clipPath id="cu"><path d="M0,0 L2048,0 L2048,{T+30} L{R-30},{T+30} L{apex[0]},{apex[1]} L{L+30},{T+30} L0,{T+30}Z"/></clipPath><clipPath id="cf"><path d="{halfd}"/></clipPath>{ko}{kopocket}{kb}</defs>
<path d="{back}" fill="{sw}" mask="url(#kb)"/>
<g mask="url(#ko)">
<g {emask}>
<path d="{flap}" fill="{envfill}" stroke="{navy}" stroke-width="{outline}" stroke-linejoin="round"/>
<rect x="{L}" y="{T}" width="{R-L}" height="{Bt-T}" rx="105" fill="{envfill}" {rectstroke}/>
{keyfigs}
</g>
{figs}
<g {pmask}><path d="{pocket}" fill="{pocketfill}" stroke="{navy}" stroke-width="{outline}" stroke-linejoin="round"/>
<path d="M{L+40},{Bt-45} L{apex[0]},{apex[1]} L{R-40},{Bt-45}" fill="none" stroke="{navy}" stroke-width="{outline-8}" stroke-linecap="round" stroke-linejoin="round"/></g>
{heart_el}
</g>
<path d="{front}" fill="{sw}" clip-path="url(#cf)"/>
{sparkles}
</svg>'''
    return svg
if False:
    for k in ("seal","contour","celebrate"):
        open(f"{k}-light.svg","w").write(build(k,"light"))

# ---------- finishing: unique ids, title, lockup with outlined text ----------
IDS=["g","ce","cf","ko","kp","kb","cu"]
def finish(svg, prefix, title, size=512):
    for i in IDS:
        svg=svg.replace(f'id="{i}"',f'id="{prefix}-{i}"').replace(f'url(#{i})',f'url(#{prefix}-{i})')
    svg=svg.replace('width="780" height="780"',f'width="{size}" height="{size}" role="img" aria-label="{title}"')
    svg=svg.replace('<defs>',f'<title>{title}</title><defs>',1)
    return svg

def text_paths(ttf, text, size, tracking_em, wght, x0, baseline, colours):
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f=TTFont(ttf); f=instantiateVariableFont(f,{"wght":wght,"wdth":100,"opsz":96},inplace=False)
    gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f["head"].unitsPerEm; sc=size/upm
    x=x0; out=[]
    for i,ch in enumerate(text):
        gn=cmap[ord(ch)]; g=gs[gn]
        pen=SVGPathPen(gs); tp=TransformPen(pen,(sc,0,0,-sc,x,baseline)); g.draw(tp)
        d=pen.getCommands()
        if d: out.append(f'<path fill="{colours[i]}" d="{d}"/>')
        x+=g.width*sc + tracking_em*size
    return "".join(out), x-tracking_em*size

def lockup(ttf, theme):
    dark = theme=="dark"
    ink = B["white"] if dark else B["navy"]
    mark = build("seal", "dark" if dark else "light")
    inner = mark[mark.index("<defs>"):mark.rindex("</svg>")]
    # mark viewBox is 210 165 1700 1700; place it left, scaled to 560 units high
    ms=560/1700
    word="in2min2"; cols=[ink,ink,B["teal"],ink,ink,ink,"#F47B20"]
    wsize=330; wd,wend=text_paths(ttf,word,wsize,-0.02,800,0,0,cols)
    tag="CREATE · INVITE · CELEBRATE"; tsize=64
    # fit tagline to the wordmark's width with tracking
    _,tw0=text_paths(ttf,tag,tsize,0,600,0,0,[ink]*len(tag))
    tr=(wend-tw0)/(len(tag)-1)/tsize
    td,_=text_paths(ttf,tag,tsize,tr,600,0,0,[ink]*len(tag))
    gap=40; tx=560+gap
    H=620; wb=250; tb=wb+130
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {tx+wend+30:.0f} {H}" role="img" aria-label="in2min2 — create, invite, celebrate">'
         f'<title>in2min2 — create, invite, celebrate</title>'
         f'<g transform="translate(15,30) scale({ms:.5f}) translate(-210,-165)">{inner}</g>'
         f'<g transform="translate({tx},{H/2+wb-110:.0f})">{wd}</g>'
         f'<g transform="translate({tx},{H/2+wb-110+120:.0f})">{td}</g></svg>')
    # unique ids
    for i in IDS:
        svg=svg.replace(f'id="{i}"',f'id="lk-{theme}-{i}"').replace(f'url(#{i})',f'url(#lk-{theme}-{i})')
    return svg

FILES=[
 ("in2min2-mark.svg","seal","light","in2min2 mark"),
 ("in2min2-mark-dark.svg","seal","dark","in2min2 mark, for dark backgrounds"),
 ("in2min2-mark-mini.svg","mini","light","in2min2 mini mark"),
 ("in2min2-mark-mini-dark.svg","mini","dark","in2min2 mini mark, for dark backgrounds"),
 ("in2min2-mark-mini-navy.svg","mini","mono-navy","in2min2 mini mark, one colour navy"),
 ("in2min2-mark-mini-white.svg","mini","mono-white","in2min2 mini mark, one colour white"),
 ("in2min2-mark-celebrate.svg","celebrate","light","in2min2 mark with sparkles"),
 ("in2min2-mark-celebrate-dark.svg","celebrate","dark","in2min2 mark with sparkles, for dark backgrounds"),
]
if __name__=="__main__":
    out=sys.argv[1]; ttf=sys.argv[2] if len(sys.argv)>2 else None
    os.makedirs(out,exist_ok=True)
    for fn,k,t,ti in FILES:
        open(os.path.join(out,fn),"w").write(finish(build(k,t),fn[:-4],ti))
    if ttf:
        for th,fn in (("light","in2min2-logo-lockup.svg"),("dark","in2min2-logo-lockup-dark.svg")):
            open(os.path.join(out,fn),"w").write(lockup(ttf,th))
