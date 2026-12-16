# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Everyday street objects: sections, laminated soles and cut patterns built in 3D."""
from toy import *
from contextlib import contextmanager
@contextmanager
def group(p=(0,0,0),rot=(0,0,0),name=None):
    start=set(bpy.data.objects)
    yield
    matx=Matrix.Translation(p)@Euler(rot).to_matrix().to_4x4()
    for ob in set(bpy.data.objects)-start:
        ob.matrix_basis=matx@ob.matrix_basis
        if name:ob['part']=name
def loft(rows,c,cap=True,bevel=0,closed=True):
    n=len(rows[0]);m=len(rows); fs=[]
    for i in range(m-1):
        for j in range(n if closed else n-1):
            a=i*n+j;b=i*n+(j+1)%n
            fs.append((a,b,b+n,a+n))
    if cap:
        fs.extend([tuple(range(n))[::-1],tuple(range(n*(m-1),n*m))])
    return mesh([v for row in rows for v in row],fs,c,bevel=bevel)
def curve(a,p):
    if a<=p[0][0]:return p[0][1]
    for j in range(len(p)-1):
        x,y=p[j];b,e=p[j+1]
        if a>b:continue
        l,h=p[max(j-1,0)];r,k=p[min(j+2,len(p)-1)]
        t=(a-x)/(b-x)
        return y+(e-y)*t*t*(3-2*t)+(b-x)*((e-h)/(b-l)*t*(1-t)**2-(k-y)/(r-x)*t*t*(1-t))
    return p[-1][1]
def m14():
    blue='#174B9C'; outsole='#113F7D'; rim='#164288'; pearl='#F4F5EA'
    # A 26.5 cm footbed with left and right insteps, a wide forefoot and rounded heel.
    for s in [-1,1]:
        with group((s*.579,-s*.051,0),(0,0,s*.044),'left' if s<0 else 'right'):
            def cut(y):
                a=curve(y,[(-1.34,.476),(-1.03,.485),(-.704,.498),(-.46,.491),(-.09,.452),(.32,.398),(.62,.389),(.91,.389),(1.34,.384)])
                if y<-.872:a*=sqrt(max(.0,1-((y+.872)/.463)**2))
                if y>.923:a*=sqrt(max(.0,1-((y-.923)/.412)**2))
                d=curve(y,[(-1.335,-.088),(-1.2,-.051),(-.955,-.016),(-.65,-.002),(-.2,.009),(.24,.038),(.585,.018),(1.335,-.022)])*s
                return a,d
            def up(y):
                return .052*(max(0,-.99-y)/.345)**2+.012*(max(0,y-.9)/.435)**2
            def outline(k,z):
                pts=[]
                for j in range(120):
                    t=tau*j/120;y=1.335*sin(t);a,d=cut(y)
                    pts.append((d+k*copysign(a,cos(t)),k*y,up(y)+z))
                return pts
            loft([outline(k,z) for k,z in [(.968,.019),(.987,.023),(.999,.035),(1,.078),(.992,.089)]],outsole,False)
            # Underside tread and the white foam are built from transverse sections, including toe spring.
            def section(y,z1,z2,scale=1):
                a,d=cut(y);a*=scale
                return [(d+a*u,y,up(y)+z) for u,z in ((-1,z1),(1,z1),(1,z2),(-1,z2))]
            ys=[1.3348*sin((i/88-.5)*pi) for i in range(89)]
            loft([section(y,.019,.064,.973) for y in ys],outsole)
            loft([section(y,.077,.178,.996) for y in ys],pearl,True,.004)
            # Dense softly ridged foam, horizontal underfoot. Fine channels are real geometry.
            for j in range(-34,35):
                y=.038*j
                rows=[]
                for dz in [-.017,.017]:
                    line=[]
                    for dx,dz1 in [(-.017,-.004),(-.015,.000),(-.011,.0035),(0,.0047),(.011,.0035),(.015,0),(.017,-.004)]:
                        a,d=cut(y+dx)
                        line.append((d+copysign(a*.991,dz),y+dx,up(y+dx)+.178+dz1))
                    rows.append(line+[(line[-1][0],y+.017,up(y+.017)+.164),(line[0][0],y-.017,up(y-.017)+.164)])
                loft(rows,'#F2F6F8')
            for j in range(-19,20):
                y=j*.065
                loft([section(y+q,z,.033,.919) for q,z in [(-.024,.015),(-.019,0),(.019,0),(.024,.015)]],outsole)
            # Pattern-cut front bridge and overlapping V-yoke. Both reach all the way into the midsole.
            def surf(t,v,part,off=0):
                u=abs(t);a=t*1.56
                if part==0:
                    front=-.824-.065*u**1.7
                    back=-.442-.077*u**1.25+.036*(1-u)**7
                    top=.435
                else:
                    front=-.664+.642*pow(u,1.11)+.017*sin(u*pi)
                    back=-.285+.695*(1-cos(1.63*u))
                    top=.476
                y=front+(back-front)*v
                width,center=cut(y)
                h=top+.039*v
                x=center+(width-.044+off)*sin(a)
                z=.129+(h+off)*cos(a)**.77
                return (x,y,z)
            for part in (0,1):
                rows=[]
                for j in range(65):
                    t=(j-32)/32
                    rows.append([surf(t,v,part,o) for v,o in [(0,-.011),(0,.010),(.01,.016),(.028,.019),(.25,.019),(.5,.019),(.75,.019),(.972,.019),(.99,.016),(1,.010),(1,-.011),(.977,-.019),(.75,-.019),(.5,-.019),(.25,-.019),(.023,-.019)]])
                loft(rows,blue)
                for v in (.026,.974):
                    tube([surf(j/32,v,part,.018) for j in range(-32,33)],.007,rim,False)
            for t in (-.174,0,.174):
                v=.272 if t else .187
                pos=surf(t,v,1,.019)
                with group(pos,(-.12,1.36*t,0)):
                    cyl((0,0,.003),.031,.014,'#133E87',.005,n=20)
                    cyl((0,0,.011),.022,.01,'#1D51A3',.004,n=20)

def m15():
    gold='#FBC322'; yolk='#F1A115'; light='#FFD641'; navy='#1B4761'; ocean='#116570'; sea='#289791'
    reflective='#F3F5E5'; shade='#153544'; red='#EA5536'
    def oval(x,y,z,a,b,n=64,powr=1,wrinkle=0):
        def sq(t):return copysign(abs(t)**powr,t)
        pts=[]
        for i in range(n):
            t=tau*i/n
            rad=1+wrinkle*(sin(9*t+.4)+.47*cos(13*t+1.1))
            pts.append((x+rad*a*sq(cos(t)),y+rad*b*sq(sin(t)),z))
        return pts
    def stack(seq,c,powr=1,n=64,cap=True):
        return loft([oval(0,y,z,a,b,n,powr,w) for z,a,b,y,w in seq],c,cap)
    def seam(pts,t,col):
        tube(pts,t,col,False,True)
    def snap(p,r,col):
        x,y,z=p
        cyl(p,r,.02,col,.007,(pi/2,0,0),24)
        cyl((x,y-.01,z),r*.66,.01,'#F9F4D8',.003,(pi/2,0,0),24)
    def boot(side,x,y,az):
        with group((x,y,0),(0,0,az),'boot_L' if side<0 else 'boot_R'):
            # The shaft rises from a low toe box. Inset lining and raised beads are continuous.
            def foot(seq,c,cap=True):
                return stack([(z,a,b,y,0) for z,a,b,y in seq],c,.80,48,cap)
            foot([(.032,.202,.365,-.128),(.048,.216,.391,-.134),(.073,.215,.389,-.134),(.106,.211,.38,-.134)],navy)
            for j in range(11):
                z=.014*(1 if j in [4,5,6] else 0)
                v=(j-5)/5
                w=.393*sqrt(1-(abs(v)*.894)**2.6)
                box((0,-.132+.069*j-.345,.031+z),(w,.044,.061),navy,.013)
            foot([(.072,.216,.389,-.134),(.088,.221,.39,-.134),(.128,.218,.385,-.134),(.137,.204,.376,-.134)],reflective)
            foot([(.107,.215,.386,-.134),(.118,.222,.392,-.134),(.144,.218,.387,-.134),(.155,.209,.381,-.134)],ocean)
            foot([(.141,.21,.384,-.131),(.188,.215,.385,-.131),(.239,.209,.367,-.12),
                  (.277,.195,.326,-.094),(.307,.181,.275,-.054),(.346,.172,.219,-.004),
                  (.413,.169,.197,.016),(.474,.177,.201,.02),(.783,.208,.228,.031),(.825,.214,.234,.031),
                  (.872,.211,.234,.031),(.887,.186,.21,.031),(.84,.174,.197,.031),(.427,.15,.16,.024)],gold,False)
            foot([(.36,.139,.142,.02),(.863,.186,.213,.031),(.892,.183,.208,.031),(.875,.168,.197,.031),(.413,.137,.146,.022)],navy,False)
            for z0,z1,col in [(.751,.77,navy),(.77,.8,reflective),(.8,.82,navy),(.865,.884,ocean)]:
                foot([(z0,.215,.239,.031),(z1,.215,.239,.031)],col,False)
            for z,a,b in [(.397,.17,.194),(.430,.172,.199)]:seam(oval(0,.016,z,a,b,48,.8),.009,yolk)
            # Spring tension tab behind the cuff, capped with a brass rivet.
            box((0,.266,.849),(.089,.024,.227),red,.011)
            tube([(0,.266,.874),(0,.262,.955),(0,.233,.967),(0,.22,.865)],.029,red)
            with group((.208*side,.034,.636),(0,0,side*pi/2)):
                cyl((0,0,0),.068,.028,navy,.01,(pi/2,0,0),36)
                # Rain-diamond patch
                box((0,-.017,.002),(.059,.015,.059),reflective,.007,(0,pi/4,0))
    with group((-.382,.115,0),(0,0,.077),'raincoat'):
        # Flared rain shell, fine tapering ripples at the hem, and storm yoke above the chest.
        prof=[(.273,.714,.34,.012,.036),(.282,.736,.36,.011,.036),(.321,.743,.36,.011,.036),
            (.422,.729,.356,.011,.032),(.611,.699,.351,.007,.024),(.908,.641,.333,.003,.016),
            (1.154,.596,.324,.001,.012),(1.425,.591,.32,0,.008),(1.681,.579,.303,0,.007),
            (1.797,.492,.273,0,.005),(1.888,.329,.212,0,0),(1.901,.253,.207,0,0)]
        stack(prof,gold,.80,96,False)
        stack([(.273,.714,.34,.012,.036),(.279,.696,.332,.012,.036),(.907,.622,.316,.003,.016),(1.86,.28,.178,0,0)],'#DEA128',.80,96,False)
        for z,a,b,y,w in [(.299,.738,.36,.011,.036),(.365,.738,.36,.011,.034)]:
            seam(oval(0,y,z,a,b,96,.8,w),.011 if z<.32 else .005,yolk)
        # Concealed backpack gusset, with a reflective bar.
        box((0,.308,1.166),(.913,.395,1.015),yolk,.169)
        box((0,.34,1.18),(.904,.394,.992),gold,.168)
        box((0,.537,1.382),(.718,.023,.076),reflective,.011)
        tube([(-.388,.489,1.499),(-.337,.537,1.535),(0,.537,1.552),(.337,.537,1.535),(.388,.489,1.499)],.013,yolk)
        for s in (-1,1):
            # Raglan sleeves have a few compressed folds near gathered cuffs.
            with group((s*.706,.002,1.339),(0,-s*.432,0)):
                stack([(-.53,.173,.185,0,.02),(-.478,.163,.187,0,.047),(-.431,.166,.189,0,.06),
                     (-.399,.203,.215,.002,.04),(-.325,.226,.249,.01,.031),(-.269,.209,.235,.015,.024),
                     (-.206,.219,.245,.024,.013),(.295,.24,.247,0,.009),(.393,.236,.233,0,.004),
                     (.464,.192,.21,0,0),(.514,.121,.152,0,0),(.541,.045,.077,0,0)],gold,.97)
                stack([(-.551,.154,.166,0,.035),(-.551,.18,.2,0,.035),(-.505,.18,.2,0,.035)],yolk,.97)
                stack([(-.551,.146,.158,0,.03),(-.563,.157,.171,0,.035),(-.538,.182,.2,0,.035)],navy,.97)
                for z0,z1,col in [(-.185,-.161,ocean),(-.161,-.089,reflective),(-.089,-.073,ocean)]:
                    stack([(z0,.23,.252,.019,.012),(z1,.232,.255,.016,.012)],col)
        stack([(1.391,.603,.339,0,.009),(1.414,.612,.352,0,.01),(1.629,.613,.339,0,.01),
               (1.737,.612,.311,0,.01),(1.827,.478,.285,0,.01),(1.912,.315,.244,0,0)],light,.82)
        for z0,z1,col in [(1.405,1.427,ocean),(1.427,1.49,reflective),(1.49,1.51,ocean)]:
            stack([(z0,.615,.356,0,.009),(z1,.616,.355,0,.009)],col,.82)
        # Front storm flap, press studs and bellows pockets.
        flap=[(.289,-.364),(.394,-.365),(.86,-.35),(1.22,-.338),(1.38,-.364),(1.565,-.362),(1.835,-.303)]
        for offset,depth,col,width in [(0,.018,yolk,.148),(-.014,.02,light,.128)]:
            loft([[(x,y+offset+t,z) for x,t in [(-width*.5,0),(-width*.5,-depth),(width*.5,-depth),(width*.5,0)]] for z,y in flap],col,True,.006)
        for z in [.432,.663,.894,1.125,1.349,1.57,1.779]:
            snap((0,curve(z,flap)-.042,z),.034,navy)
        for s in [-1,1]:
            with group((s*.365,-.293,.811),(0,-s*.065,s*.283)):
                box((0,0,0),(.37,.122,.399),yolk,.06)
                box((0,-.027,0),(.362,.12,.38),light,.059)
                box((0,-.083,.128),(.389,.053,.14),gold,.026)
                box((0,-.11,.084),(.363,.018,.022),ocean,.008)
                snap((0,-.121,.122),.026,'steel')
        # Class number 3-2, drawn as molded strokes on an ivory cloth patch.
        with group((.306,-.306,1.627),(0,0,.262)):
            box((0,0,0),(.297,.037,.153),ocean,.018)
            box((0,-.016,0),(.278,.025,.131),reflective,.012)
            for path in [[(-.1,.033),(-.052,.033),(-.052,0),(-.09,0),(-.052,0),(-.052,-.033),(-.1,-.033)],[(-.014,0),(.014,0)],[(.05,.033),(.099,.033),(.099,0),(.05,0),(.05,-.033),(.099,-.033)]]:
                tube([(x,-.031,z) for x,z in path],.008,navy,False)
        # Genuine empty hood. The front opening wraps around the dark inner lining.
        def hoodloop(y,z,w,h,tilt=0):
            return [(w*cos(tau*k/72),y-tilt*sin(tau*k/72),z+h*sin(tau*k/72)) for k in range(72)]
        hood=[(.446,2.202,.031,.031,0),(.417,2.204,.234,.225,0),(.316,2.203,.393,.373,.018),
              (.184,2.206,.463,.461,.034),(-.015,2.209,.49,.493,.04),(-.172,2.212,.477,.479,.055),(-.304,2.206,.429,.421,.057),
              (-.367,2.178,.386,.354,.054),(-.39,2.177,.361,.324,.05)]
        loft([hoodloop(*r) for r in hood],gold,False)
        loft([hoodloop(*r) for r in [hood[-1],(-.356,2.179,.35,.305,.05),(-.18,2.189,.424,.385,.05),(.052,2.196,.397,.379,0),(.231,2.187,.322,.25,0),(.322,2.164,.112,.099,0),(.335,2.164,.004,.004,0)]],navy,False)
        seam(hoodloop(*hood[-1]),.024,ocean)
        seam(hoodloop(*hood[-2]),.012,yolk)
        for s in (-1,1):
            tube([(s*w*.37,y-tilt*.926,z+h*.926) for y,z,w,h,tilt in hood[1:8]],.008,yolk)
        ball((0,.441,2.207),(.107,.026,.116),gold)
        # Curved bill, flat piping and fabric tabs at the base.
        rows=[]
        for i in range(45):
            t=i/22-1;a=t*1.26
            x=.427*sin(a)
            y=-.325+.068*t*t
            z=2.23+.365*cos(a)
            f=y-.283*max(0,1-t*t)**.61-.022
            rows.append([(x,y+.061,z-.035),(x,f,z-.071),(x,f-.009,z-.055),(x,f,z-.035),(x,y+.061,z+.009)])
        loft(rows,light)
        tube([r[2] for r in rows],.012,navy,False)
        for s in (-1,1):
            box((s*.154,-.312,1.858),(.347,.172,.17),gold,.073,(0,-s*.176,0))
            cyl((s*.203,-.402,1.858),.035,.022,'steel',.009,(pi/2,0,0),24)
            tube([(s*.203,-.416,1.858),(s*.171,-.44,1.751),(s*.197,-.428,1.632)],.013,reflective)
            ball((s*.198,-.43,1.611),(.052,.049,.091),red)
        # Facing below the neckline.
        ball((0,-.025,1.912),(.665,.538,.048),shade)
        # Inner row of piping runs around the opening.
        seam(hoodloop(-.352,2.18,.355,.311,.05),.01,'#2F7476')
        # A small steel hanging hook makes the empty, hanging garment legible.
        tube([(0,.111,2.587),(0,.101,2.754),(.082,.098,2.834),(.085,.098,2.913),(.016,.101,2.957),(-.069,.098,2.929),(-.093,.097,2.874)],.018,'#809DA1')
        ball((-.094,.097,2.873),(.044,)*3,'#809DA1')
    boot(-1,.514,-.488,-.484)
    boot(1,1.082,-.335,.056)
