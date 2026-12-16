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
    # Ten offset rows wind around the husk, with individually rounded lozenges.
    lathe(Z,[(0,0),(.335,.003),(.45,.041),(.56,.177),(.608,.406),(.586,.988),(.49,1.248),(.31,1.408),(0,1.439)],'DF8625')
    rng=Random(87)
    for j,(r,z,tilt) in enumerate([(.424,.079,-.78),(.515,.193,-.44),(.567,.322,-.21),(.588,.462,-.04),(.59,.608,0),(.586,.755,.02),(.577,.901,.105),(.534,1.044,.284),(.49,1.18,.41),(.414,1.298,.694),(.296,1.39,.86)]):
        for a in angles(11):
            a+=j*pi/11
            with at(polar(a,r,z),(0,-tilt,a)):
                q=rng.choice(['FFB932','FFC83A','FFAF2E','FFCA44'] if j<9 else ['DBBA40','EFB733','BFC343'])
                def tri(v):return copysign(abs(v)**1.5,v)
                loft([[(x,k*r*.332*tri(cos(t)),k*.163*tri(sin(t))) for t in angles(12)] for x,k in [(-.05,.83),(.014,1),(.056,.845),(.077,.55),(.08,.196)]],q)
                bit((.079,0,-.006),(.034,.076,.054),'CE7226')
    for j,(n,r,z,h,w,d) in enumerate([(10,.123,1.27,.25,.271,.538),(8,.11,1.326,.484,.291,.437),(7,.08,1.358,.695,.245,.262),(5,.018,1.364,.906,.194,.15),(3,0,1.367,1.023,.157,.064)]):
        for a in angles(n):
            a+=j*.296
            leaf(polar(a,r,z),a,h*rng.uniform(.87,1.07),w,d,['288853','41924D','68AC42','98C13B','B2CC39'][j],bend=.19 if j<2 else .069)

def half(c,rim,inner,kind):
    # Cut side faces local +Z.
    lathe(Z,[(0,-.55),(.21,-.506),(.36,-.423),(.463,-.303),(.543,-.131),(.55,-.036),(.545,-.006),(.527,.006),(0,.005)],c)
    cyl((0,0,.006),.508,.018,rim,.008)
    if kind=='柚':
        for j in range(10):
            a=tau*j/10
            for k in range(5):
                t=a+(k-2)*.109
                bit(polar(t,.245,.019),(.345,.056,.037),('FDD891','FFCF70','FFE5A1')[j%3],(0,0,t),12)
        return
    cyl((0,0,.015),.456 if kind=='芭' else .484,.017,inner,.008)
    rng=Random(22)
    for j in range(41 if kind=='芭' else 122):
        a=j*2.39996
        r=.182+.077*sin(3*a)+rng.uniform(-.046,.048) if kind=='芭' else sqrt(j/122)*.459
        bit(polar(a,r,.023),(.035,.022,.017),'FFD39D' if kind=='芭' else '312638',(0,0,rng.random()*pi))

def m88():
    with at((-.389,.112,0),(0,-.131,0),1.07,True):
        rng=Random(28)
        profile=[(.195,.005),(.357,.049),(.503,.192),(.591,.368),(.598,.536),(.563,.709),(.476,.875),(.348,.998),(.27,1.077),(.118,1.106),(.025,1.074)]
        loft([[(r*(1+.019*sin(6*t)+.023*cos(3*t))*cos(t),r*(1+.019*sin(6*t)+.023*cos(3*t))*sin(t),z) for t in angles(48)] for r,z in profile],'9ACC46')
        for r,z in profile[2:8]:
            for j in range(14):
                t=rng.random()*tau
                bit(polar(t,r*(.992+.019*sin(6*t)+.023*cos(3*t)),z+rng.uniform(-.013,.013)),(.024,.031,.029),'BEE263')
        stem(1.064)
    with at((.593,-.368,.1),(1.035,0,.26),.956,True):
        half('8FC636','FFF2D8','FF7780','芭')
        cyl((0,0,.024),.101,.016,'FFA690',.008)

def m89():
    lathe(Z,[(0,.005),(.13,0),(.28,.055),(.464,.237),(.637,.565),(.664,.773),(.638,.963),(.554,1.112),(.395,1.236),(.19,1.285),(0,1.291)],'598F35')
    rng=Random(89)
    for j,(n,r,z,t) in enumerate([(6,.215,.11,-.93),(9,.36,.214,-.64),(11,.485,.375,-.48),(12,.577,.564,-.278),(13,.606,.772,-.026),(12,.581,.973,.269),(11,.497,1.109,.676),(9,.354,1.204,1.066),(5,.169,1.246,1.302)]):
        for a in angles(n):
            a+=j*.271
            with at(polar(a,r,z+rng.uniform(-.013,.013)),(0,-t,a)):
                w=r*pi/n*1.101
                h=.127 if j in (0,7,8) else .162
                pts=[(-.058,.75),(.049,1),(.113,.861),(.15,.614),(.167,.28),(.169,.11)]
                def sq(v):return copysign(abs(v)**.765,v)
                loft([[(x,b*w*sq(cos(g)),b*h*sq(sin(g))+.17*(x-.118)) for g in angles(14)] for x,b in pts],rng.choice(['84BE4C','9ACB57','A7D360','92C24A','9FD160']))
    stem(1.315,1.035)

def m90():
    with at((-.435,.128,0),(0,-.113,-.16),1.,True):
        lathe(Z,[(0,.003),(.22,0),(.4,.037),(.563,.155),(.653,.315),(.69,.491),(.672,.663),(.593,.845),(.46,1.011),(.321,1.19),(.231,1.359),(.15,1.407),(.101,1.42),(0,1.386)],'CADF4D')
        stem(1.387,1.018)
    with at((.647,-.407,0),(1.023,0,.163),1.108,True):
        half('ABC849','FFFAE8','FFE09A','柚')

def m91():
    with at((-.347,.14,0),(0,-.247,.074),1.,True):
        lathe(Z,[(0,0),(.213,.003),(.365,.067),(.524,.249),(.589,.52),(.575,.787),(.473,1.07),(.321,1.251),(.146,1.345),(0,1.353)],'EE2369')
        for j,(r,z,w,h,n,d) in enumerate([(.339,.062,.389,.328,6,.339),(.501,.287,.405,.371,6,.242),(.504,.613,.414,.429,6,.193),(.377,.922,.394,.456,6,.189),(.147,1.172,.283,.47,5,.208),(.027,1.24,.208,.528,4,.096)]):
            for a in angles(n):
                a+=j*.493
                leaf(polar(a,r,z),a,h,w,d,'FA447D',bend=.01,tip='93C343' if j<4 else '79A63B')
    with at((.62,-.385,.02),(1.051,-.109,-.459),1.,True):
        half('FA2877','FFF1F3','FFF6EE','龍')
        for a in (-pi/2,-.48,.76,1.46,2.57,3.5):
            leaf(polar(a,.392,-.28),a,.24,.226,.319,'FC5187',bend=.035,tip='B5D13F')

def plate(rim):
    lathe(Z,[(0,0),(.613,0),(.671,.024),(.678,.081),(.8,.091),(.946,.143),(1.077,.213),(1.138,.247),(1.143,.287),(1.127,.301),(1.074,.301),(.978,.233),(.813,.169),(0,.152)],'FFF6DF')
    ring((0,0,.286),1.126,.026,rim)
    ring((0,0,.248),1.013,.012,rim)
    ring((0,0,.045),.666,.013,rim)

def sprig(p,a,s):
    with at(p,(0,0,a),s):
        tube([(-.17,-.225,.015),(-.063,-.055,.021),(.024,.075,.074),(.094,.166,.087)],.012,'75A13A')
        for j,(x,y,z,az) in enumerate([(0,.079,.071,1.19),(-.034,.006,.054,2.87),(-.094,-.114,.027,.39)]):
            for k in [-1,0,1]:
                t=az+.674*k
                bit((x+.117*cos(t),y+.117*sin(t),z+.018),(.264,.125,.067),'5EB346' if j else '5AA33C',(0,-.168,t),12)
            tube([(x,y,z+.021),(x+.154*cos(az),y+.154*sin(az),z+.068)],.009,'96CC50')

def m92():
    rng=Random(92)
    for i,(x,y,z,h) in enumerate([(-.388,.183,.25,1.272),(.434,-.293,.51,1.035)]):
        with at((x,y,0),(.497 if i==0 else .81,.04,z),1.,True):
            lathe(Z,[(0,.0),(.268,.02),(.367,.105),(.432,.244),(.435,h-.08),(.403,h),(.274,h),(0,h-.05)],'592B56',n=32)
            # Individual purple rice grains spiral from the heel into the cut edge.
            for j in range(332):
                a=j*2.39996
                t=.073+(h-.122)*j/332
                r=.428-.076*max(0,(.236-t)/.163)**2
                bit(polar(a,r,t),(.095,.149,.109),rng.choice(['57244E','753B62','9F5272','422147','6C355E']),(rng.random()*pi,0,a),6)
            for j in range(24):
                a=tau*j/24+.04
                bit(polar(a,.381,h-.014),(.172,.135,.12),rng.choice(['5B2D5B','753B62','92476C','492047']),(0,0,a))
            cyl((0,0,h-.009),.32,.105,'B9652D',.02,n=24)
            for a in angles(18):
                bit(polar(a,.242,h+.045),(.166,.137,.108),'DB8837' if sin(a)<0 else 'B55F2A',(.2,.1,a))
            # A single torn cruller nestled between an omelette fold and pickle strips.
            bit((-.069,-.078,h+.077),(.445,.213,.145),'DA7E23',(0,.022,.814),16)
            bit((-.069,-.078,h+.136),(.317,.119,.038),'FFE8A9',(0,.015,.814),13)
            for j in range(3):
                box((-.165+.072*j,.056+.043*j,h+.091),(.109,.188,.168),['FDBC2C','FFE583','FFCB3F'][j],.031,(.02,.14,.65+.058*j))
            for j in range(6):
                x,y=[(.154,-.091),(.234,.017),(.177,-.006),(.071,-.207),(-.24,.062),(.235,-.071)][j]
                box((x,y,h+rng.uniform(.084,.122)),(.062,.127,.081),'6F9835' if j%2 else 'B9D546',.016,(0,0,rng.uniform(-.81,.26)))
            # Paper collar with a low fold.
            lathe(Z,[(0,.023),(.362,.028),(.478,.144),(.482,.382),(.477,.402),(.4,.395),(.346,.32),(0,.32)],'FFF7EA',n=36)
            ring((0,0,.335),.481,.014,'F27C62')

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
    for j in range(17):
        a=rng.uniform(3.997,5.91)
        z=rng.uniform(.337,.623)
        bit((.038+.385*cos(a),-.162+.385*sin(a),z),(.195,.176,.144),rng.choice(['9F4D30','D87537','BC5735']),(0,.174,a),10)
    for q in [(-.045,-.554,.458),(.037,-.614,.532),(.211,-.553,.404),(.24,-.493,.516),(.32,-.448,.357),(.012,-.591,.398)]:
        box(q,(.094,.108,.188),'FFD895',.021,(rng.random(),rng.uniform(-1.32,.35),.468))
    for t in [1.125,1.969,2.428,3.185,3.659,4.108,5.876,6.233]:
        tube([polar(t,r,z) for r,z in [(.316,.811),(.483,.772),(.68,.654),(.769,.504),(.813,.356 if t>2 else .293)]],.034,'E85A2F')
    sprig((-.053,.137,.826),.497,1.191)
    sprig((-.173,.052,.857),-.88,.734)

def m94():
    rng=Random(94)
    with at((0,0,0),(.112,-.138,.326),1,True):
        cyl((0,0,.643),.047,1.286,'EFC991',.018,n=24)
        box((0,0,1.571),(.783,.352,1.309),'522528',.064)
        box((0,0,1.584),(.832,.398,1.284),'D5883F',.058)
        for j in range(570):
            v=rng.random()
            if v<.672:
                x,y,z=rng.uniform(-.377,.377),rng.choice([-.196,.196]),rng.uniform(.985,2.18)
            elif v<.85:
                x,y,z=rng.choice([-.411,.411]),rng.uniform(-.161,.161),rng.uniform(.987,2.173)
            else:x,y,z=rng.uniform(-.386,.379),rng.uniform(-.162,.169),rng.choice([.946,2.223])
            s=rng.uniform(.033,.093)
            bit((x,y,z),(s,s*1.11,s*1.17),rng.choice(['FFD487','EDB861','DDA147','F7B84C','F4C970','A96028']),(rng.random(),rng.random(),rng.random()),6)
        for a,b,k,t in [(-.154,1.995,.924,1.45),(.22,1.789,.824,-1.024),(-.036,1.456,.82,.18),(-.254,1.187,.615,.844),(.191,1.196,.705,-.57)]:
            with at((a,-.223,b),(pi/2,0,0)):sprig(Z,t,k)
        sprig((.021,-.024,2.254),.023,.718)

def m95():
    plate('299062')
    rng=Random(95)
    for i in range(8):
        a=i*pi/4-.379
        with at(polar(a,.193 if i==7 else .032,.051 if i==7 else 0),(0,0,a)):
            wedge(.024,.92,-.38,.38,.179,.079,'D88A36',.018)
            wedge(.028,.924,-.377,.377,.251,.043,'EDD070',.017)
            wedge(.027,.927,-.381,.381,.292,.087,'FFD688',.022)
            for j in range(18):
                t=rng.uniform(-.296,.296)
                r=sqrt(rng.uniform(.036,.732))
                bit(polar(t,r,.379),(rng.uniform(.063,.149),rng.uniform(.045,.094),rng.uniform(.012,.036)),rng.choice(['C27028','F6B152','EB8D30','F1A74B']),(0,0,rng.random()*tau))
            for j in range(10):
                r=rng.uniform(.235,.862)
                t=rng.uniform(-.312,.312)
                box(polar(t,r,.385),(.053,.113,.029),rng.choice(['85AF49','478841','638F34']),.009,(0,0,rng.random()*pi))
            for j in range(4):
                a=rng.uniform(-.316,.316)
                bit(polar(a,.92,.275),(.031,.093,.039),'679533',(0,0,a))

def m96():
    # Open, flared paper carton with candy stripes and a folded rim.
    def rect(s,z):return [(x*s,y*s,z) for x,y in [(-.895,-.676),(.895,-.676),(.895,.676),(-.895,.676)]]
    loft([rect(.828,0),rect(1,.858),rect(.953,.866),rect(.793,.056)],'FFEDC9')
    box((0,0,.863),(1.828,1.384,.053),'FFF7E9',.021)
    for s in (-1,1):
        for j in range(-5,6):
            box((j*.133,s*.621,.431),(.066,.019,.799),'E95841',.009,(-.137*s,0,0))
        for j in range(-3,4):
            box((s*.824,j*.154,.431),(.022,.075,.792),'E95841',.009,(0,.179*s,0))
    rng=Random(96)
    for k in range(3):
        n=10-4*k;r=(.723,.521,.216)[k]
        for a in angles(n):
            x,y,z=r*cos(a),.731*r*sin(a),.903+.23*k+rng.uniform(-.039,.032)
            with at((x,y,z),(rng.random(),rng.random(),a)):
                bit(Z,(.543,.491,.511),rng.choice(['C4732A','D88428','CB7222']),n=13)
                for j in range(40):
                    b=j*2.39996
                    c=acos(1-2*(j+.497)/40)
                    p=(.222*cos(b)*sin(c),.19*sin(b)*sin(c),.209*cos(c))
                    w=rng.uniform(.092,.173)
                    bit(p,(w,w*.959,w*1.031),rng.choice(['E79339','D67D26','F6A44E','CF7627','F9B75B']),(0,c,b),6)
    for j,a in enumerate(angles(8)):
        leaf(polar(a,.336,1.189+.035*(j%2)),a+.28,.202 if j%3 else -.103,.327,.561,'448835' if j%2 else '2F7342','A7AD46',.112)
    for j in range(6):
        a=j*tau/6
        bit(polar(a,.459,1.353),(.207,.138,.076),'FFF2BF',(0,.29,a),12)
    for a in [.237,.439]:
        cyl((.457+a*.56,.192,1.657),.019,1.203,'F2C174',.008,(0,a,0),20)

def m97():
    plate('51A690')
    cyl((0,0,.193),.863,.047,'B85625',.02)
    ring((0,0,.219),.798,.013,'E1842D')
    lathe(Z,[(0,.204),(.604,.204),(.663,.214),(.713,.249),(.722,.319),(.599,.858),(.564,.903),(.508,.927),(0,.929)],'FFDE7A')
    # The syrup has an uneven scalloped edge, with one long drip at the front.
    def run(a):
        return .019*cos(6*a-.1)+.018*sin(3*a+.24)-sum(deep*exp(-((a-mid)/sw)**2) for mid,sw,deep in [(5.45,.119,.209),(3.965,.202,.113),(2.131,.161,.17),(5.864,.081,.102)])
    def row(r,z,k):
        return [polar(a,r-.213*run(a)*k,z+run(a)*k) for a in angles(128)]
    loft([row(.532,.782,.958),row(.599,.79,1.),row(.625,.807,.995),row(.617,.856,.4),row(.586,.909,0),row(.544,.946,0),row(.483,.951,0),row(.043,.951,0)],'AB421C')
    for i,a in enumerate([2.497,.916]):
        leaf((-.161,.049,.948),a,.058,.261,.412,'51AF47' if not i else '71B947','BCDC5C',.087)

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
    for j in range(61):
        a=j*2.39996
        r=sqrt((j+.4)/61)
        p=(.495+.321*r*cos(a),.065+.649*r*sin(a),.747+.191*(1-r*r)+rng.uniform(-.04,.038))
        bit(p,(.192,.14,.134),rng.choice(['8B3431','732526','AA4540','88302C']),(.286,.081,rng.random()*pi),12)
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
                a=t*tau*9.35+k*pi
                pts.append(polar(a,.666*sin(q),.365+.599*cos(q)))
            tube(pts,.022 if k else .026,'F6D8ED' if k else 'D5ABDB',False)
    with at((.593,-.327,0),(1.135,.032,.239),.861,True):
        # A dome cut across its middle and stood up on its flat bottom.
        lathe(Z,[(0,-.547),(.23,-.502),(.408,-.419),(.536,-.304),(.61,-.165),(.63,-.053),(.619,.001),(0,.008)],'D8A2D7')
        for j in range(6):
            ring((0,0,.011),.606-.022*j,.014,'F4DAF0' if j%2 else 'BB82C6')
        cyl((0,0,.013),.492,.021,'B37EBB',.01,n=64)
        cyl((0,0,.028),.464,.031,'D7A9CD',.012)
        for j in range(7):
            a=tau*j/7
            bit(polar(a,.354,.044),(.049,.024,.009),'BA8DB4',(0,0,a))

def m100():
    rng=Random(100)
    for j,(x,y,z,b,s) in enumerate([(-.42,.12,0,0,.978),(.537,-.328,0,0,.955),(-.328,.101,.613,.114,1.04)]):
        with at((x,y,z),(.017 if j==2 else 0,b,.094*j),s):
            for k in (-1,1):
                with at((0,0,.361),((pi if k<0 else 0),0,0)):
                    lathe(Z,[(0,.036),(.389,.046),(.502,.064),(.537,.098),(.53,.168),(.488,.241),(.4,.298),(.254,.338),(.108,.353),(0,.354)],'F1B76A' if k<0 else 'F3C379')
                    ring((0,0,.102),.521,.019,'D6994E')
                    ring((0,0,.072),.503,.014,'FEDB96')
            cyl((0,0,.359),.484,.133,'FFF1CF' if j!=1 else 'FFB3AD',.049)
            cream=[(0,.354),(.1,.358),(.219,.351),(.289,.337),(.337,.324),(.387,.307),(.432,.285),(.474,.253)]
            for i in range(122):
                a=2.4*i
                r=sqrt(rng.random())*.468
                h=.365+next(z0+(z1-z0)*(r-r0)/(r1-r0) for (r0,z0),(r1,z1) in zip(cream,cream[1:]) if r0<=r<=r1)
                w=rng.uniform(.016,.057)
                bit(polar(a,r,h), (w,w,.021),'FFFEF7',(0,r*1.853,a),6)
            lathe((0,0,.361),[(0,.354),(.1,.358),(.219,.351),(.289,.337),(.337,.324),(.387,.307),(.432,.285),(.474,.253),(.455,.241),(.346,.24),(0,.241)],'FBD693')
