# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Small harvests and market snacks from Taiwan. Each model has its own local scale."""
from toy import *
from contextlib import contextmanager
from random import Random

@contextmanager
def at(p,rot=Z,sc=1,floor=False):
    first=set(bpy.data.objects)
    yield
    obs=set(bpy.data.objects)-first
    M=Matrix.Translation(p)@Euler(rot).to_matrix().to_4x4()@Matrix.Scale(sc,4)
    for ob in obs:ob.matrix_basis=M@ob.matrix_basis
    if floor:
        low=min((ob.matrix_basis@v.co).z for ob in obs if ob.type=='MESH' for v in ob.data.vertices)
        for ob in obs:ob.location.z-=low

def angles(n):return [tau*i/n for i in range(n)]
def polar(a,r,z):return (r*cos(a),r*sin(a),z)
def loft(rows,c):
    n=len(rows[0])
    fs=[]
    for k in range(len(rows)-1):
        for j in range(n):
            a=k*n+j;b=k*n+(j+1)%n
            fs.append((a,b,b+n,a+n))
    fs+=[tuple(range(n-1,-1,-1)),tuple(range(n*(len(rows)-1),n*len(rows)))]
    return mesh([v for row in rows for v in row],fs,c)

def bit(p,sz,c,rot=Z,n=8):
    b=lathe(p,[(0,-1),(.73,-.7),(1,0),(.73,.7),(0,1)],c,rot,n)
    b.scale=tuple(v/2 for v in sz)
    return b

def leaf(p,a,h,w,reach,c,vein=None,bend=.12,tip=None):
    def path(t):return (.038*sin(pi*t),reach*t,.995*h*t+bend*sin(t*pi))
    def row(t):
        x,y,z=path(t)
        r=w*(sin(pi*(t*.84+.157))**.79)/2
        return [(x+r*cos(s),y-.1*r*sin(s),z+r*(.26*abs(cos(s))+.175*sin(s))) for s in angles(12)]
    with at(p,(0,0,a-pi/2)):
        bars=[row(i/15) for i in range(16)]
        if tip:loft(bars[:10],c);loft(bars[9:],tip)
        else:loft(bars,c)
        if vein:tube([(x,y,z+.07*w+.005) for t in [.025,.24,.5,.66,.82] for x,y,z in [path(t)]],.009,vein)

def stem(z,s=1):
    tube([(0,0,z-.035),(.025*s,-.005,z+.11*s),(-.06*s,.01,z+.245*s)],.047*s,'865631')
    ball((-.060*s,.01,z+.245*s),(.091*s,)*3,'9C7143')
    leaf((.016,0,z+.111*s),2.97,-.053*s,.345*s,.628*s,'30854B','97D56C',.145*s)
    leaf((.016,0,z+.111*s),.42,.124*s,.276*s,.493*s,'70B848','C2E589',.082*s)

def m87():
    # A single gold skin, with two sets of crossed shallow furrows.
    rng=Random(87)
    rows=[]
    for j in range(85):
        t=pi*(j+.05)/84.1
        z=.714*(1-cos(t))
        rad=.584*sin(t)**.63*(1+.06*cos(t))
        rows.append([polar(a,rad*(1+.026*cos(8*a+z*21)+.026*cos(8*a-z*21)),z) for a in angles(96)])
    skin=loft(rows,'FFBE36')
    for c in ['EE8A22','FFAB26','EAB734']:skin.data.materials.append(mat(c))
    for i,f in enumerate(skin.data.polygons):
        j,k=divmod(i,96)
        a=tau*(k+.5)/96; z=.714*(1-cos(pi*(j+.55)/84.1))
        q=min(cos(8*a+z*21),cos(8*a-z*21))
        f.material_index=3 if z>1.25 else 1 if q<-.86 else 2 if q<-.24 else 0
    for j,(n,r,z,h,w,d) in enumerate([(10,.123,1.27,.25,.271,.538),(8,.11,1.326,.484,.291,.437),(7,.08,1.358,.695,.245,.262),(5,.018,1.364,.906,.194,.15),(3,0,1.367,1.023,.157,.064)]):
        for a in angles(n):
            a+=j*.296
            leaf(polar(a,r,z),a,h*rng.uniform(.87,1.07),w,d,['288853','41924D','68AC42','98C13B','B2CC39'][j],bend=.19 if j<2 else .069)

def half(c,rim,inner,kind):
    # Cut side faces local +Z.
    lathe(Z,[(0,-.55),(.21,-.506),(.36,-.423),(.463,-.303),(.543,-.131),(.55,-.036),(.545,-.006),(.527,.006),(0,.005)],c)
    cyl((0,0,.006),.508,.018,rim,.008)
    if kind=='柚':
        for j in range(9):
            a=tau*j/9
            wedge(.04,.421,a-.312,a+.312,.015,.035,('FFD698','FFE0AA','FFE7B7')[j%3],.014)
            for t in [a-.12,a+.12]:
                ball(polar(t,.259,.05),(.233,.024,.009),'FFF0C9',(0,0,t))
        cyl((0,0,.035),.065,.034,'FFF9EB',.012)
        return
    if kind=='芭':
        # The pink centre bulges in four gentle lobes.
        for z,radius,col in [(.018,.42,'FFB2A4'),(.03,.327,'FF7782')]:
            loft([[polar(a,radius*u*(1+.082*cos(4*a+.166)),z+h) for a in angles(60)]
                 for u,h in [(.92,-.009),(1,-.002),(.986,.008),(.91,.011)]],col)
        for j in range(10):
            a=j*2.39996
            ball(polar(a,.17+.07*sin(4*a),.041),(.054,.031,.006),'FFE5B6',(0,0,a+.2))
    else:
        # One thin flush speck per seed, leaving open white flesh.
        cyl((0,0,.015),.468,.017,inner,.008)
        for j in range(16):
            a=j*2.39996
            ball(polar(a,.43*sqrt((j+.5)/16),.0235),(.038,.024,.005),'43303C',(0,0,a))


def m88():
    with at((-.389,.112,0),(0,-.131,0),1.07,True):
        rng=Random(28)
        profile=[(.195,.005),(.357,.049),(.503,.192),(.591,.368),(.598,.536),(.563,.709),(.476,.875),(.348,.998),(.27,1.077),(.118,1.106),(.025,1.074)]
        loft([[(r*(1+.019*sin(6*t)+.023*cos(3*t))*cos(t),r*(1+.019*sin(6*t)+.023*cos(3*t))*sin(t),z) for t in angles(48)] for r,z in profile],'9ACC46')
        stem(1.064)
    with at((.593,-.368,.1),(1.035,0,.26),.956,True):
        half('8FC636','FFF2D8','FF7780','芭')
        ball((0,0,.043),(.161,.133,.006),'FF9A96')

def m89():
    # Shape all the broad scales on one heart-shaped surface. Neighbouring
    # cells share the same vertices and meet in a recessed, continuous seam.
    with at((-.356,.085,0),(.02,-.157,.18),1.,True):
        sites=[];rng=Random(89)
        for row,(n,angle) in enumerate([(4,.266),(8,.729),(11,1.165),(11,1.609),(9,2.041),(7,2.433),(3,2.895)]):
            for theta in angles(n):
                a=theta+.282*row+rng.uniform(-.048,.048)
                t=angle+rng.uniform(-.054,.054)
                sites.append((sin(t)*cos(a),sin(t)*sin(a),cos(t)))
        # Compute the spherical cell corners exactly. Every corner is the
        # outward normal of a supporting triangle on the sites' convex hull.
        from itertools import combinations
        axes=[Vector(s) for s in sites]
        cells=[[] for _ in sites]
        for i,j,k in combinations(range(len(sites)),3):
            a,b,c=axes[i],axes[j],axes[k]
            n=(b-a).cross(c-a).normalized()
            if n.dot(a)<0:n.negate()
            if any(p.dot(n)>a.dot(n)+.00001 for p in axes):continue
            for v in [i,j,k]:cells[v].append(n)
        positions=[];faces=[];seams={};indices=[]
        def point(v,h):
            v=v.normalized()
            r=.762*(1+.262*v.z)*h
            return (r*v.x,r*v.y,.796+.762*v.z*h)
        for axis,corners in zip(axes,cells):
            u=axis.cross(Vector((0,0,1))).normalized();v=axis.cross(u)
            corners.sort(key=lambda x:atan2(x.dot(v),x.dot(u)))
            # Smooth common edges and turn each scale in towards the skin.
            prev=[]
            base=1+rng.randrange(4)
            for f,h in [(1,.967),(.962,.972),(.923,1.),(.858,1.021),(.719,1.041),(.45,1.062),(.145,1.07)]:
                curr=[]
                for j,start in enumerate(corners):
                    end=corners[(j+1)%len(corners)]
                    for k in range(5):
                        q=start.lerp(end,k/5).normalized()
                        pos=point(axis.lerp(q,f),h)
                        key=tuple(round(t,5) for t in pos)
                        if f==1 and key in seams:
                            curr.append(seams[key])
                        else:
                            curr.append(len(positions))
                            if f==1:seams[key]=len(positions)
                            positions.append(pos)
                if prev:
                    for j in range(len(curr)):
                        faces.append((prev[j-1],prev[j],curr[j],curr[j-1]))
                        indices.append(0 if f>.95 else 5 if f>.9 else base)
                prev=curr
            faces.append(tuple(prev));indices.append(base)
        o=mesh(positions,faces,'758443')
        for color in ['AAC376','B7CC7E','B5CA75','B0C66F','DBE9A8']:
            o.data.materials.append(mat(color))
        for f,i in zip(o.data.polygons,indices):f.material_index=i
        tube([(0,0,1.532),(.01,0,1.702),(-.083,-.013,1.83)],.062,'78502C')
        ball((-.083,-.013,1.831),(.126,.127,.092),'A7854F')
        leaf((.01,0,1.694),2.992,-.106,.273,.634,'549B42','BDDB71',.162)
    # The open side has ivory segments around a slender core.
    with at((.667,-.453,0),(1.194,.016,.432),.758,True):
        profile=[(.055,-.642),(.316,-.549),(.541,-.33),(.633,-.115),(.654,-.038),(.636,.038),(.551,.044)]
        def outline(a):return 1+.035*cos(13*a)+.027*sin(7*a)
        loft([[(r*cos(a)*(1+.155*sin(a))*outline(a),1.094*r*sin(a)*outline(a),z) for a in angles(104)] for r,z in profile],'A7C451')
        loft([[(r*cos(a)*(1+.155*sin(a))*outline(a),1.094*r*sin(a)*outline(a),z) for a in angles(104)] for r,z in [(.596,.034),(.574,.06),(.52,.066)]],'FFF4CE')
        for k in (-1,1):
            for j in range(5):
                y=-.398+j*.196
                w=sqrt(1-(y/.628)**2)*.47*(1+y*.29)
                ball((k*.52*w,y,.068),(w,.236,.126),'FFFDF3',(0,0,k*y*.75))
            for j in ((1,3) if k<0 else (2,)):
                y=-.398+j*.196
                ball((k*(.245+.018*j),y,.128),(.175,.089,.047),'38261F',(0,-.012,k*y*1.3+.21))
        ball((0,.031,.092),(.127,.972,.12),'FFF4D9')

def m90():
    with at((-.435,.128,0),(0,-.113,-.16),1.,True):
        lathe(Z,[(0,.003),(.22,0),(.4,.037),(.563,.155),(.653,.315),(.69,.491),(.672,.663),(.593,.845),(.46,1.011),(.321,1.19),(.231,1.359),(.15,1.407),(.101,1.42),(0,1.386)],'C3D64B')
        stem(1.387,1.018)
    with at((.647,-.407,0),(1.023,0,.163),1.108,True):
        half('ABC849','FFFAE8','FFE09A','柚')

def m91():
    with at((-.347,.14,0),(0,-.247,.074),1.,True):
        lathe(Z,[(0,0),(.213,.003),(.365,.067),(.524,.249),(.589,.52),(.575,.787),(.473,1.07),(.321,1.251),(.146,1.345),(0,1.353)],'E92354')
        for j,(r,z,w,h,n,d) in enumerate([(.339,.062,.389,.328,6,.339),(.501,.287,.405,.371,6,.242),(.504,.613,.414,.429,6,.193),(.377,.922,.394,.456,6,.189),(.147,1.172,.283,.47,5,.208),(.027,1.24,.168,.497,4,.16)]):
            for a in angles(n):
                a+=j*.493
                leaf(polar(a,r,z),a,h,w,d,'FF4773',bend=.053,tip='93C343' if j<4 else '79A63B')
    with at((.62,-.385,.02),(1.051,-.109,-.459),1.,True):
        half('FA2877','FFF1F3','FFF6EE','龍')
        for a in (-pi/2,-.48,.76,1.46,2.57,3.5):
            leaf(polar(a,.392,-.28),a,.24,.226,.319,'FC5187',bend=.035,tip='78B63F')

def plate(rim):
    lathe(Z,[(0,0),(.613,0),(.671,.024),(.678,.081),(.8,.091),(.946,.143),(1.077,.213),(1.138,.247),(1.143,.287),(1.127,.301),(1.074,.301),(.978,.233),(.813,.169),(0,.152)],'FFF6DF')
    ring((0,0,.286),1.126,.026,rim)
    ring((0,0,.248),1.013,.012,rim)
    ring((0,0,.045),.666,.013,rim)

def sprig(p,a,s):
    before=set(bpy.data.objects)
    with at(p,(0,0,a),s):
        tube([(-.17,-.225,.015),(-.063,-.055,.021),(.024,.075,.074),(.094,.166,.087)],.012,'75A13A')
        for j,(x,y,z,az) in enumerate([(0,.079,.071,1.19),(-.034,.006,.054,2.87),(-.094,-.114,.027,.39)]):
            for k in [-1,0,1]:
                t=az+.674*k
                bit((x+.117*cos(t),y+.117*sin(t),z+.018),(.264,.125,.067),'5EB346' if j else '5AA33C',(0,-.168,t),12)
            tube([(x,y,z+.021),(x+.154*cos(az),y+.154*sin(az),z+.068)],.009,'96CC50')

    for ob in set(bpy.data.objects)-before:
        ob.name='Cilantro'
        ob['part']='Cilantro'

def m92():
    # Hand-formed halves in folded white paper. The filling remains visible
    # from the front without individual grains or repetitive rice textures.
    for i,(x,y,a,h) in enumerate([(-.428,.129,.178,1.393),(.505,-.242,.521,1.062)]):
        with at((x,y,0),(.53 if not i else .754,.043,a),1.,True):
            rows=[]
            for r,z in [(.328,.008),(.433,.111),(.487,.332),(.508,.528),(.512,h-.246),(.506,h-.166),(.497,h-.072),(.483,h-.013),(.451,h+.005),(.358,h+.005),(.322,h),(.313,h-.034),(.307,h-.094),(.044,h-.101)]:
                rows.append([(r*cos(t)*(1+.047*cos(3*t+z)),.919*r*sin(t)*(1+.036*sin(2*t-z)),z+.014*sin(4*t)*r) for t in angles(56)])
            shell=loft(rows,'663562')
            shell.data.materials.append(mat('8A4B73'))
            shell.data.materials.append(mat('54284E'))
            for j,f in enumerate(shell.data.polygons):
                if 7<=j//56<=10:f.material_index=1
                elif j//56==11:f.material_index=2
            cyl((0,0,h-.04),.329,.068,'9B4F29',.025)
            with at((-.004,.004,h-.008),(0,0,.863-i*1.57)):
                # A golden, open fold of youtiao beside a wedge of egg.
                rows=[]
                for r,z in [(.975,-.047),(1,.01),(.967,.044),(.853,.061),(.517,.053),(.43,.033),(.344,.006)]:
                    rows.append([(.016+.244*cos(t)*r,-.066+.131*sin(t)*r+.03*cos(2*t),z) for t in angles(40)])
                fritter=loft(rows,'D17A24')
                fritter.data.materials.append(mat('FFCF6A'))
                for f in fritter.data.polygons:
                    if f.center.z>.046:f.material_index=1
                box((-.053,.14,.022),(.322,.124,.108),'FFC221',.043,(.18,.071,.18))
                tube([(-.233,.064,.042),(-.096,.102,.082),(.056,.127,.073)],.03,'FFEA93')
                for j in range(3):
                    box((.131+.042*j,.147-.033*j,.038),(.065,.126,.083),
                        ['AFC550','6C9B36','94B244'][j],.023,(.072,.288,.5))
                ball((-.171,-.153,.019),(.154,.089,.053),'E7A360',(0,0,-.707))
                ball((-.104,-.201,.013),(.138,.077,.043),'E29B40',(0,0,-.537))
            loft([[(r*cos(t),r*sin(t),z+f*.084*sin(t+.576*i)+.023*f*sin(4*t)) for t in angles(48)]
                 for r,z,f in [(.21,.004,0),(.421,.08,0),(.478,.142,0),(.512,.389,.13),(.518,.479,.72),(.529,.537,1),(.52,.562,1),(.469,.561,1),(.354,.14,.1)]],'FFFAEE')
            for z in (.297,.366):ring((0,0,z),.484+.122*(z-.236),.012,'E3634D')

def wedge(r1,r2,t1,t2,z,h,c,bevel=.02):
    n=14
    poly=[(r*cos(t),r*sin(t)) for r,idx in [(r1,range(n,-1,-1)),(r2,range(n+1))] for i in idx for t in [t1+(t2-t1)*i/n]]
    n=len(poly)
    return mesh([(x,y,q) for q in (z,z+h) for x,y in poly],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n)),tuple(range(n,2*n))],c,bevel)

def m93():
    plate('268FA9')
    cyl((0,0,.193),.899,.048,'CB6030',.023)
    start=-.693;end=4.28
    def cap(prof,c):
        rings=[]
        for r,z in prof:
            rings.append([polar(start+(end-start)*i/57,r,z) for i in range(58)]+[(0,0,z)])
        return loft(rings,c)
    # A broad cut exposes the meatball and bamboo shoot under its dumpling skin.
    cap([(.617,.219),(.778,.278),(.813,.393),(.755,.547),(.635,.675),(.457,.768),(.326,.805),(.177,.832),(.042,.835)],'FFE3BD')
    cap([(.762,.516),(.718,.611),(.648,.681),(.485,.772),(.358,.809),(.229,.835),(.047,.849)],'F48E53')
    with at((.066,-.189,.044),(.012,.055,.06)):
        wedge(.057,.755,end+.046,tau+start-.058,.185,.159,'F8C190',.052)
        wedge(.051,.711,end+.055,tau+start-.068,.332,.067,'FFE6C2',.016)
    ball((.035,-.201,.428),(.893,.873,.593),'AB4D27')
    rng=Random(93)
    for q in [(-.095,-.56,.454),(.056,-.604,.508),(.242,-.522,.389),(.258,-.457,.57)]:
        box(q,(.126,.14,.192),'FFD895',.034,(rng.random(),rng.uniform(-1.32,.35),.468))
    # Orange sauce in two broad, asymmetric runs.
    for t in [3.353,3.93,5.861]:
        tube([polar(t-.065*sin(4*z),r,z) for r,z in [(.316,.811),(.483,.772),(.68,.654),(.769,.504),(.813,.399)]],.042,'D4512F')
        ball(polar(t-.064,.809,.399),(.096,.092,.121),'D4512F')
    sprig((-.053,.137,.826),.497,1.191)
    sprig((-.173,.052,.857),-.88,.734)

def m94():
    rng=Random(94)
    with at((0,0,0),(.112,-.138,.326),1,True):
        cyl((0,0,.643),.047,1.286,'EFC991',.018,n=24)
        # Show one edge of the dark rice cake under a soft peanut coating.
        box((0,0,1.562),(.803,.371,1.304),'4E2527',.076)
        box((0,0,1.526),(.834,.399,1.235),'BC6E37',.077)
        box((0,0,1.483),(.85,.413,1.162),'DB984C',.07)
        for side in (-1,1):
            with at((0,side*.205,1.457),(pi/2,0,0)):
                loft([[(r*.383*cos(a)*(1+.063*sin(5*a)),.532*r*sin(a)*(1+.053*cos(4*a)),h) for a in angles(50)]
                    for r,h in [(.89,-.015),(1,0),(.947,.009),(.744,.014),(.103,.02)]],'F2BA68')
        for a,b,k,t in [(-.139,1.893,1.166,1.35),(.155,1.62,.969,-.923),(-.184,1.249,.893,.637)]:
            with at((a,-.222,b),(pi/2,0,0)):sprig(Z,t,k)
        sprig((.021,-.024,2.206),.023,.738)

def m95():
    plate('299062')
    rng=Random(95)
    for i in range(8):
        a=i*pi/4-.379
        with at(polar(a,.193 if i==6 else .032,.051 if i==6 else 0),(0,0,a)):
            wedge(.024,.92,-.38,.38,.179,.079,'CE7929',.022)
            wedge(.028,.924,-.377,.377,.251,.043,'EDD070',.017)
            wedge(.027,.927,-.381,.381,.292,.087,'FFD688',.022)
            for j in range(4):
                t=rng.uniform(-.272,.272)
                r=sqrt(rng.uniform(.036,.732))
                bit(polar(t,r,.379),(rng.uniform(.14,.232),rng.uniform(.066,.149),.015),rng.choice(['C27028','F6B152','EB8D30','F1A74B']),(0,0,rng.random()*tau))
            for j in range(4):
                r=rng.uniform(.254,.854)
                t=rng.uniform(-.312,.312)
                box(polar(t,r,.385),(.061,.146,.021),rng.choice(['85AF49','478841','638F34']),.009,(0,0,rng.random()*pi))
            for j in range(1):
                a=rng.uniform(-.316,.316)
                bit(polar(a,.92,.275),(.031,.093,.039),'679533',(0,0,a))

def m96():
    # Open, flared paper carton with candy stripes and a folded rim.
    def rect(s,z):return [(x*s,y*s,z) for x,y in [(-.895,-.676),(.895,-.676),(.895,.676),(-.895,.676)]]
    loft([rect(.828,0),rect(1,.858),rect(.953,.866),rect(.793,.056)],'FFEDC9')
    box((0,0,.763),(1.716,1.256,.068),'A65321',.022)
    for sign in (-1,1):
        box((sign*.878,0,.868),(.079,1.388,.062),'FFF7E9',.028)
        box((0,sign*.661,.868),(1.789,.079,.062),'FFF7E9',.028)
    for s in (-1,1):
        for j in range(-5,6):
            box((j*.133,s*.621,.431),(.066,.019,.799),'E95841',.009,(-.137*s,0,0))
        for j in range(-3,4):
            box((s*.824,j*.154,.431),(.022,.075,.792),'E95841',.009,(0,.179*s,0))
    rng=Random(96)
    for k in range(3):
        n=10-4*k;r=(.674,.496,.216)[k]
        for a in angles(n):
            x,y,z=r*cos(a),.685*r*sin(a),.977+.23*k+rng.uniform(-.039,.032)
            with at((x,y,z),(rng.random(),rng.random(),a)):
                # A whole fried piece has ridges along its own natural folds.
                rows=[]
                for j in range(15):
                    q=-pi/2+.053+(pi-.106)*j/14
                    band=cos(q)**.718
                    row=[]
                    for t in angles(24):
                        l=band*(1+.088*cos(5*t+.276*j)+.036*sin(3*t-.732*j))
                        row.append((.278*l*cos(t),.262*l*sin(t),.238*sin(q)+.04*band*cos(4*t+.363*j)))
                    rows.append(row)
                loft(rows,rng.choice(['D98234','E99539','DD812B','C87328','F1A145']))
    for j,a in enumerate(angles(8)):
        leaf(polar(a,.336,1.189+.035*(j%2)),a+.28,.202 if j%3 else -.103,.327,.561,'448835' if j%2 else '2F7342','A7AD46',.112)
    for j in range(5):
        a=j*tau/5
        bit(polar(a,.459,1.353),(.279,.126,.064),'FFF2BF',(0,.29,a),12)
    for a in [.237,.439]:
        cyl((.357+a*.56,.192,1.597),.019,1.203,'F2C174',.008,(0,a,0),20)

def m97():
    plate('51A690')
    cyl((0,0,.193),.863,.047,'B85625',.02)
    ring((0,0,.219),.798,.013,'E1842D')
    lathe(Z,[(0,.204),(.604,.204),(.663,.214),(.713,.249),(.722,.319),(.599,.858),(.564,.903),(.508,.927),(0,.929)],'FFE69C')
    # The syrup has an uneven scalloped edge, with one long drip at the front.
    def run(a):
        return .019*cos(6*a-.1)+.018*sin(3*a+.24)-sum(deep*exp(-((a-mid)/sw)**2) for mid,sw,deep in [(5.45,.119,.209),(3.965,.202,.113),(2.131,.161,.17),(5.864,.081,.102)])
    def row(r,z,k):
        return [polar(a,r-.213*run(a)*k,z+run(a)*k) for a in angles(128)]
    loft([row(.532,.782,.958),row(.599,.79,1.),row(.625,.807,.995),row(.617,.856,.4),row(.586,.909,0),row(.544,.946,0),row(.483,.951,0),row(.043,.951,0)],'923B1E')
    tube([polar(a,.449,.952) for a in (3.646,3.97,4.234,4.403)],.012,'FFA347')
    ball(polar(4.541,.451,.954),(.06,.028,.017),'FCC267',(0,0,-.164))
    for i,a in enumerate([2.834,1.494]):
        leaf((-.237,.194,.943),a,.064,.214,.311,'479842' if not i else '7DB957','BBDA6D',.058)

def m98():
    lathe(Z,[(0,0),(.397,0),(.453,.032),(.468,.114),(.629,.172),(.766,.259),(.925,.394),(1.025,.581),(1.086,.739),(1.074,.773),(1.031,.779),(.981,.651),(.803,.499),(0,.375)],'FAF8E8')
    for r,z,t in [(.46,.073,.024),(.932,.426,.012),(1.06,.752,.034),(1.047,.652,.016)]:
        ring((0,0,z),r,t,'2867AA')
    for i in range(18):
        a=tau*i/18
        tube([polar(a+t*.293,.988+.044*sin(pi*t),.504+.103*sin(pi*t)) for t in [0,.21,.5,.79,1]],.015,'3288BF')
    cyl((0,0,.588),1.,.149,'BE6B31',.043)
    rng=Random(98)
    for j,(x,y,t) in enumerate([(-.368,.387,-.288),(-.239,.156,.037),(-.272,-.102,.182),(-.197,-.393,.316),(-.26,-.611,.286)]):
        with at((x,y,.688+j*.023),(-.26,.12*sin(j),t)):
            w=.588-.043*abs(j-2)
            rows=[]
            for r,h in [(.812,-.113),(.986,-.072),(1,-.031),(.943,.024),(.764,.055),(.448,.069),(.104,.075)]:
                rows.append([(w*r*cos(a),r*.258*sin(a),h+r*(.035*cos(3*a+j)+.044*cos(2*a-.74))) for a in angles(32)])
            loft(rows,'FFEECA' if j%2 else 'FFFFEA')
    # A soft spoonful of red-bean paste and just five cooked beans.
    with at((.427,.021,.658),(.026,.018,-.183)):
        rows=[]
        for r,z in [(.686,-.097),(.979,-.046),(1,.023),(.933,.103),(.743,.156),(.382,.194),(.067,.21)]:
            row=[]
            for t in angles(52):
                d=r*(1+.091*sin(5*t)+.049*cos(3*t))
                row.append((d*.371*cos(t),d*.663*sin(t),z+r*.019*sin(4*t)))
            rows.append(row)
        loft(rows,'903637')
        for k,(x,y,a) in enumerate([(-.129,-.384,.042),(-.184,-.048,.791),(.048,-.181,-.773),(.174,.16,.41),(-.103,.305,-.257)]):
            z=.211-.135*((x/.369)**2+(y/.651)**2)
            ball((x,y,z),(.206,.124,.097),'732329' if k%2 else 'A7433E',(-y*.666,x*1.45,a))
    with at((.344,.569,.806),(.754,.079,-.577)):
        ball((0,0,0),(.448,.567,.115),'F8E9CA')
        box((0,.513,.042),(.173,.88,.092),'FFF3D2',.045)
        ball((0,.952,.044),(.178,.172,.091),'74CDC7')
        box((0,.61,.092),(.064,.561,.012),'74CDC7',.006)

def m99():
    # Two interlaced spiral strips over a softly flattened pastry.
    with at((-.362,.161,0),(0,-.17,-.066),1.,True):
        lathe(Z,[(0,0),(.395,.012),(.534,.06)]+[(.663*sin(t*.024),.365+.599*cos(t*.024)) for t in range(87,-1,-1)],'BB8AC9')
        for k in range(2):
            pts=[]
            for j in range(395):
                t=(j+.15)/395
                q=t*2.105
                a=t*tau*6.3+k*pi
                pts.append(polar(a,.666*sin(q),.365+.599*cos(q)))
            tube(pts,.019 if k else .027,'F0D9E8' if k else 'C89DCC',False)
    with at((.593,-.327,0),(1.135,.032,.239),.861,True):
        # A dome cut across its middle and stood up on its flat bottom.
        lathe(Z,[(0,-.547),(.23,-.502),(.408,-.419),(.536,-.304),(.61,-.165),(.63,-.053),(.619,.001),(0,.008)],'D8A2D7')
        for j in range(4):
            ring((0,0,.011),.606-.033*j,.019,'F4DAF0' if j%2 else 'BB82C6')
        cyl((0,0,.013),.492,.021,'B37EBB',.01,n=64)
        cyl((0,0,.028),.464,.031,'D7A9CD',.012)
        # A folded edge to the light mauve taro paste inside the crust.
        tube([polar(a,.391,.045) for a in (.17,.62,1.274,1.764,2.31)],.009,'E8C6DF')

def m100():
    rng=Random(100)
    for j,(x,y,z,b,s) in enumerate([(-.42,.12,0,0,.978),(.557,-.328,0,.103,.955),(-.338,.101,.704,.05,1.)]):
        with at((x,y,z),(.017 if j==2 else 0,b,.094*j),s):
            for k in (-1,1):
                with at((0,0,.361),((pi if k<0 else 0),0,0)):
                    lathe(Z,[(0,.036),(.389,.046),(.502,.064),(.537,.098),(.53,.168),(.488,.241),(.4,.298),(.254,.338),(.108,.353),(0,.354)],'F1B76A' if k<0 else 'F3C379')
                    ring((0,0,.102),.521,.019,'D6994E')
                    ring((0,0,.072),.503,.014,'FEDB96')
            cyl((0,0,.359),.484,.133,'FFF3D7' if j!=1 else '603223',.049)
            # A veil of sugar follows the crown of the biscuit.
            profile=[(.498,.226),(.458,.276),(.418,.299),(.39,.308),(.322,.328),(.264,.343),(.153,.354),(.064,.36),(.02,.36)]
            icing=loft([[polar(a,r*(1+.012*cos(5*a+j)),.361+z) for a in angles(48)] for r,z in profile],'F8CE8C')
            for c in ['FFE0A7','FFEABF','FFF8E1']:icing.data.materials.append(mat(c))
            for f in icing.data.polygons:
                f.material_index=sum(f.center.z>z for z in (.642,.681,.704))
