# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Taiwanese classroom toys, laundry day and home. Geometry is Z-up."""
from toy import *
import random
F=(pi/2,0,0)
X=(0,pi/2,0)
ink='214057'
ivory='FFF4CF'
orange='FF973F'
coral='F14C45'
teal='25B4A4'
gold='FFCD39'
honey='EFA553'
caramel='BE6E35'
brown='8C4626'
duck='4FBCD8'

def stick(p,q,r,c,b=.01,n=20):
    a=Vector(p);d=Vector(q)-a
    return cyl(a+d/2,r,d.length,c,b,d.to_track_quat('Z','Y').to_euler(),n)
def frame(x,y,z,w,h,r,a,c):
    points=[]
    for sx,sz,base in [(1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)]:
        for j in range(7):
            u=(base+j/6)*pi/2
            points.append((x+sx*(w/2-r)+r*cos(u),y,z+sz*(h/2-r)+r*sin(u)))
    tube(points,a,c,False,True)
def star(x,y,z,r,c):
    pts=[(r*(1 if i%2==0 else .46)*sin(i*pi/5),r*(1 if i%2==0 else .46)*cos(i*pi/5)) for i in range(10)]
    mesh([(x+xx,y+yy,z+zz) for yy in (-.01,.01) for xx,zz in pts], [tuple(range(10)),tuple(range(10,20))]+[(i,(i+1)%10,(i+1)%10+10,10+i) for i in range(10)],c,.005)
def m74():
    # Side-by-side desk and chair. Open cubby and tenon rails.
    x=-.345;y=.12
    wood='D98B49';warm='FFC374'
    box((x,y,1.11),(1.105,.839,.11),warm,.044)
    for s in (-1,1):
        for k in (-1,1):
            box((x+s*.449,y+k*.306,.538),(.099,.095,1.067),wood,.018)
            box((x+s*.449,y+k*.306,.027),(.108,.104,.054),brown,.013)
        box((x+s*.449,y,.275),(.079,.61,.095),caramel,.018)
        box((x+s*.449,y,.944),(.072,.61,.236),wood,.012)
    box((x,y,.809),(1.004,.745,.063),honey,.018)
    box((x,y+.31,.934),(.86,.07,.25),caramel,.016)
    box((x,y+.26,.26),(.902,.093,.098),wood,.013)
    for i,c in enumerate([teal,coral]):
        box((x-.09+i*.021,y-.14,.864+i*.058),(.56,.439,.051),c,.012)
        box((x-.09+i*.021,y-.358,.864+i*.058),(.499,.015,.033),ivory,.004)
    for z,d,c in [(1.17,.012,'238A7D'),(1.202,.061,'FFFAE6'),(1.235,.012,'69D1BF')]:
        box((x-.126,y,z),(.452,.59,d),c,.006)
    box((x-.329,y,1.241),(.042,.58,.009),'20766B',.004)
    box((x-.104,y+.089,1.246),(.239,.151,.008),ivory,.003)
    for j in range(2):box((x-.104,y+.055+j*.06,1.251),(.161,.009,.008),ink,.003)
    stick((x+.27,y-.225,1.193),(x+.27,y+.201,1.193),.025,gold)
    cone((x+.27,y-.26,1.193),.004,.025,.079,ivory,.002,(-pi/2,0,0),16)
    stick((x+.27,y+.20,1.193),(x+.27,y+.259,1.193),.026,coral)
    cx=.574;cy=-.362
    for s in (-1,1):
        for k in (-1,1):
            h=1.096 if k>0 else .644
            box((cx+.241*s,cy+.246*k,h/2),(.078,.08,h),wood,.016)
            box((cx+.241*s,cy+.246*k,.027),(.082,.087,.054),teal,.013)
        box((cx+.24*s,cy,.216),(.061,.52,.068),caramel,.011)
        box((cx,cy+.245*s,.539),(.496,.063,.086),wood,.012)
    box((cx,cy,.297),(.481,.067,.07),wood,.012)
    box((cx,cy-.057,.62),(.61,.56,.086),warm,.036)
    box((cx,cy+.201,1.017),(.622,.088,.227),warm,.042)
    for i in range(3):
        yb=cy+.156
        xs=[-.217,.072,-.119][i]
        zc=[1.057,.988,1.029][i]
        tube([(cx+xs,yb,zc),(cx+.065+xs,yb,zc+.005),(cx+.113+xs,yb,zc)],.005,'EBA765')
def m75():
    ochre='DB7F24'
    box((0,0,.61),(1.71,.57,1.22),'EDA32A',.144)
    box((0,-.224,.574),(1.63,.276,1.033),'FFBB36',.105)
    frame(0,-.346,.586,1.559,.991,.118,.019,ochre)
    box((0,-.338,.805),(1.702,.15,.848),'FFD650',.073)
    box((0,-.185,1.186),(1.623,.36,.146),'FFD650',.072)
    frame(0,-.41,.805,1.57,.71,.081,.014,ochre)
    # One embroidered paper badge off-centre, no paired dots.
    box((-.274,-.414,.925),(.406,.028,.209),ivory,.011)
    for j,c in enumerate((teal,coral,teal)):
        box((-.319+.023*j,-.432,.878+j*.049),(.217+j*.041,.016,.019),c,.005)
    for s in (-1,1):
        x=.559*s
        box((x,-.408,.494),(.137,.064,.468),brown,.03)
        box((x,-.448,.471),(.174,.039,.156),'steel',.018)
        box((x,-.473,.485),(.109,.028,.099),caramel,.012)
        box((x,-.488,.509),(.081,.014,.018),ivory,.005)
        box((s*.852,.015,.868),(.077,.21,.449),brown,.029)
        ring((s*.887,.014,1.112),.09,.02,'steel',X)
    path=[(-.887,1.154),(-.945,1.383),(-.754,1.795),(-.406,1.984),(.006,2.018),(.394,1.962),(.773,1.708),(.918,1.385),(.888,1.154)]
    for k in (-1,0,1):
        tube([(x,.044*k+.058,z) for x,z in path],.04,ochre if k else honey)
    for s in (-1,1):box((s*.912,.052,1.253),(.087,.178,.126),brown,.022)
def m76():
    wood='CD813A'
    box((0,0,.776),(2.62,.164,1.398),wood,.078)
    box((0,-.088,.785),(2.473,.071,1.237),'224E41',.035)
    frame(0,-.12,.785,2.478,1.253,.042,.014,honey)
    box((0,-.172,.129),(2.71,.391,.087),honey,.028)
    box((0,-.343,.178),(2.658,.069,.059),caramel,.026)
    box((.789,-.216,.213),(.459,.159,.102),ink,.032)
    box((.789,-.216,.294),(.49,.175,.071),orange,.031)
    for i,c in enumerate([ivory,'pink',gold]):
        cyl((-1.014+.361*i,-.24,.204),.029,.231+.02*i,c,.012,X,16)
    def chalk(pts,c=ivory,smooth=False,r=.018):
        tube([(x,-.137,z) for x,z in pts],r,c,smooth)
    for pp in [[(-1.069,.944),(-.975,1.03),(-.975,.653)],[(-1.067,.653),(-.88,.653)],[(-.774,.83),(-.551,.83)],[(-.658,.948),(-.658,.701)],[(-.077,.886),(.155,.886)],[(-.077,.765),(.155,.765)]]:chalk(pp)
    chalk([(-.432,.946),(-.31,1.028),(-.206,.949),(-.256,.848),(-.448,.664)],ivory,True)
    chalk([(-.456,.656),(-.192,.656)])
    chalk([(.269,.981),(.401,1.037),(.502,.964),(.363,.861),(.534,.777),(.432,.656),(.27,.697)],gold,True)
    chalk([(.615,.492),(.865,.881),(1.147,.492),(.63,.492)],'8FD8CC')
    chalk([(.432,.491),(.596,.715),(.687,.611)],'8FD8CC')
    ring((.868,-.137,1.142),.087,.013,gold,F)
    for j in range(8):
        a=pi*j/4
        chalk([(.868+r*cos(a),1.142+r*sin(a)) for r in (.125,.182)],gold,False,.01)
    for i,c in enumerate((coral,duck,gold)):
        cyl((-1.072+i*.12,-.14,1.25),.044,.041,c,.012,F,20)
    for j in range(2):chalk([(-1.092,.472-.061*j),(-.18+j*.193,.472-.061*j)],'72B0AD',False,.007)

def m77():
    # Turned hardwood shoulders and a shallow recess above the tapered belly.
    x=-.165
    lathe((x,0,0),[(0,.125),(.06,.123),(.11,.16),(.214,.258),(.318,.392),(.424,.558),(.485,.689),(.493,.737),(.501,.782),(.539,.819),(.591,.945),(.626,1.101),(.62,1.174),(.6,1.2),(.511,1.219),(.374,1.252),(.203,1.309),(.082,1.389),(.023,1.405),(0,1.402)],'CD7137')
    lathe((x,0,0),[(0,.002),(.017,.006),(.046,.04),(.063,.161),(.034,.202),(0,.206)],'steel',n=24)
    ring((x,0,.173),.103,.021,brown)
    for c,z,r,w in [(coral,1.094,.62,.038),(gold,1.015,.609,.015),(teal,.944,.58,.031),('71341E',.804,.523,.012),(gold,1.246,.396,.014),(coral,1.313,.206,.021)]:
        ring((x,0,z),r,w,c)
    def coil(i):
        u=i/192
        a=-tau*6*u
        z=.703-.441*u
        r=.519-.298*u+.021*sin(u*pi)
        return (x+r*cos(a),r*sin(a),z)
    tube([coil(i) for i in range(193)],.036,'FDE7B2',False)
    tube([coil(192),(.034,-.276,.126),(.089,-.593,.041),(.526,-.695,.038),(.923,-.52,.038),(.819,-.226,.038),(.529,-.302,.038),(.682,-.479,.038),(.936,-.694,.04)],.036,'FDE7B2')
    stick((.916,-.676,.042),(1.013,-.784,.042),.043,teal)
def m78():
    # Opposing hollow cups suspended on a string.
    z=.642
    for s,c in [(-1,'E93D5B'),(1,'17AFA6')]:
        ang=(0,s*pi/2,0)
        lathe((0,0,z),[(0,.129),(.184,.129),(.26,.161),(.358,.212),(.475,.31),(.557,.437),(.602,.54),(.624,.653),(.627,.709),(.62,.736),(.587,.748),(.565,.719),(.546,.572),(.496,.459),(.418,.349),(.317,.261),(.231,.214),(.13,.198),(0,.198)],c,ang)
        ring((s*.704,0,z),.608,.03,gold,ang)
        ring((s*.308,0,z),.464,.018,ivory,ang)
        cyl((s*.176,0,z),.171,.136,'steel',.024,ang,36)
        cyl((s*.251,0,z),.079,.061,ink,.01,ang,8)
        cyl((s*.108,0,z),.146,.044,gold,.015,ang,32)
    cyl((0,0,z),.084,.226,ink,.026,X)
    # The contact points wrap beneath the hub, taut to the rods.
    wrap=[(0,.094*cos(a*pi/16),z-.094*sin(a*pi/16)) for a in range(17)]
    tube([(-.438,.289,1.854)]+wrap+[(.373,-.509,1.686)],.014,'EDAE2F',False)
    for s,y,h,c in [(-1,.289,1.854,teal),(1,-.509,1.686,coral)]:
        a=Vector((s*(.438 if s<0 else .373),y,h))
        b=Vector((s*1.332,y-.147,.036))
        d=b-a
        stick(a,b,.037,'F7C37F')
        stick(a+d*.63,b,.073,c,.019)
        for i in range(4):stick(a+d*(.674+i*.03),a+d*(.687+i*.03),.074,ivory,.003)
        ball(a,(.086,.086,.086),brown)
def m79():
    lathe(Z,[(0,.019),(.277,.019),(.338,.047),(.362,.091),(.343,.138),(.241,.195),(.139,.236),(.083,.264),(0,.264)],'265695')
    ring((0,0,.088),.347,.019,gold)
    for i in range(12):
        a=pi*i/6
        tube([(r*cos(a),r*sin(a),h) for r,h in [(.349,.126),(.258,.186),(.137,.235),(.087,.266)]],.011,ivory if i%2 else duck,True)
    cyl((0,0,.282),.122,.12,coral,.028)
    cyl((0,0,.389),.085,.161,honey,.02)
    for i in range(4):ring((0,0,.349+i*.034),.081,.012,gold if i%2 else coral)
    for j,(dy,dx,h,w,c) in enumerate([(.21,-.75,1.69,.136,teal),(.29,.42,1.981,.155,coral),(.16,-.255,2.114,.149,'FFB723'),(.07,.824,1.474,.147,'34B66C'),(-.135,.051,1.743,.172,'4A9DE2'),(-.203,-.53,1.327,.127,'FF6589'),(-.196,.495,1.215,.125,gold)]):
        def center(t):
            return Vector((dx*(.38*t+.62*t*t),dy*t,.418+(h-.418)*t))
        tube([center(i/16) for i in range(17)],.014,'FFF6DC',False)
        for s in [-1,1]:
            verts=[];cells=[]
            for i in range(33):
                u=i/32;t=.144+.856*u
                p=center(t)
                side=Vector((1,0,-dx*(.38+1.24*t)/(h-.418))).normalized()
                wide=w*(.028+.97*sin(pi*u)**.618)*(.586 if i in ((6,16,21) if s>0 else (10,13,26)) else 1.)
                r=p+s*wide*side+Vector((0,.024,.063*sin(pi*u)))
                verts.extend([p+Vector((0,.008,0)),r,r+Vector((0,.023,0)),p+Vector((0,.03,0))])
                if i:
                    n=i*4
                    for k in range(4):
                        k2=(k+1)%4
                        cells.append((n-4+k,n-4+k2,n+k2,n+k))
            cells.extend([(0,1,2,3),(128,129,130,131)])
            mesh(verts,cells,c)
            for t in [.41,.64,.75]:
                p=center(t)
                side=Vector((1,0,-dx*(.38+1.24*t)/(h-.418))).normalized()
                tube([p+Vector((0,.001,0)),p+side*s*w*.67+Vector((0,.021,.056))],.006,ivory,False)

def m80():
    # Inclined pin board. No physical glass over the field.
    a=.247
    def p(x,y,z):
        return (x,y*cos(a)-z*sin(a),.487+y*sin(a)+z*cos(a))
    def deck(x,y,z,w,d,h,c,r=.018):
        box(p(x,y,z),(w,d,h),c,r,(a,0,0))
    deck(0,0,-.092,1.677,2.292,.215,'BB3535',.067)
    deck(0,0,.018,1.598,2.209,.057,'248DA5')
    for s in [-1,1]:
        box((s*.688,.812,.305),(.13,.159,.608),caramel,.018)
        box((s*.688,-.858,.07),(.13,.159,.14),caramel,.018)
        deck(s*.792,0,.073,.101,2.283,.184,coral,.038)
        deck(s*.792,0,.16,.071,2.185,.027,gold)
        deck(0,1.093*s,.07,1.514,.103,.169,coral,.024)
    deck(-.067,-.701,.054,1.321,.409,.024,'1F4F75')
    deck(.586,-.275,.091,.044,1.591,.102,honey)
    deck(.673,-.591,.064,.102,.522,.033,ink)
    rail=[p(.672*cos(pi*i/42),.406+.572*sin(pi*i/42),.137) for i in range(43)]
    tube(rail,.048,ivory,False)
    for j in range(4):
        for i in range(7-(j%2)):
            x=-.634+j%2*.089+i*.181
            y=.392-.225*j
            cyl(p(x,y,.112),.022,.135,honey,.008,(a,0,0),10)
            ball(p(x,y,.171),(.074,.074,.048),gold,(a,0,0))
    for j in range(7):
        x=-.623+.183*j
        deck(x,-.639,.062,.144,.203,.02,[coral,teal,gold][j%3])
        deck(x-.089,-.59,.112,.032,.292,.14,ivory)
        cyl(p(x,-.812,.07),.07,.027,ink,.009,(a,0,0),20)
        cyl(p(x,-.812,.082),.054,.012,'112643',.002,(a,0,0),20)
    for x,y in [(-.259,.729),(-.341,.047),(.673,-.312),(.069,-.511),(-.663,-.972),(-.513,-.972),(-.363,-.972)]:
        ball(p(x,y,.109),(.132,.132,.132),'steel')
    for s in [-1,1]:
        for i in range(3):
            deck(s*(.123+i*.125)-.047,.668,.063,.077,.092,.025,(coral,ivory,gold)[i])
    tube([p(.671,-.46,.09),p(.671,-1.307,.09)],.032,'steel',False)
    ball(p(.671,-1.344,.09),(.141,.217,.14),coral,(a,0,0))
    # Small wooden score marquee with three painted stars.
    box((0,.974,.992),(1.586,.11,.491),coral,.047)
    box((0,.913,1.003),(1.464,.042,.386),ink,.02)
    for i in range(-2,3):
        star(.232*i,.877,1.018,.124-.018*abs(i),gold if i==0 else ivory if abs(i)==1 else coral)
    for i in range(9):
        cyl(((i-4)*.152,.921,1.203),.029,.065,gold if i%2 else ivory,.015,F,12)
def m81():
    # Two polished lanes with rounded transitions and confetti aggregate in the cheeks.
    stone='FFE9CA';trim='FF7747';lo='3AA89E'
    track=[(-1.471,.164),(-1.403,.175),(-1.246,.182),(-1.117,.205),(-1.038,.228),(-.916,.279),(-.799,.338),(.173,.986),(.26,1.033),(.369,1.072),(.462,1.09),(.558,1.097),(.797,1.097)]
    def run(x,width,dy,fill,c,b=.021):
        v=[];f=[]
        for j,(y,z) in enumerate(track):
            if j==0 and x==0: y+=.006 if dy==0 else .015
            if j==len(track)-1 and x==0: y-=.006 if dy==0 else .015
            v.extend([(x-width/2,y,z+dy),(x+width/2,y,z+dy),(x+width/2,y,max(0,z-fill)),(x-width/2,y,max(0,z-fill))])
            if j:
                i=4*j
                for s in range(4):
                    t=(s+1)%4
                    f.append((i-4+s,i+s,i+t,i-4+t))
        i=len(v)-4
        f.extend([(0,1,2,3),(i,i+1,i+2,i+3)])
        mesh(v,f,c,b)
    run(0,1.39,0,.16,stone)
    run(0,.119,.099,.041,lo)
    for s in [-1,1]:
        x=s*.729
        run(x,.147,.168,2,'F6CF90')
        tube([(x,y,z+.162) for y,z in track],.067,trim,False)
        for y,z in [(-1.464,.326),(.785,1.259)]:
            ball((x,y,z),(.137,.137,.137),trim)
        box((s*.408,.631,.516),(.206,.293,1.02),lo,.039)
        tube([(x,.346,1.227),(x,.366,1.646),(x,.679,1.71),(x,.85,1.637),(x,1.483,.678),(x,1.586,.512),(x,1.577,.101)],.04,lo)
        for y,top in [(.657,1.713),(.920,1.559),(1.181,1.127),(1.445,.742)]:
            stick((x,y,.014),(x,y,top),.026,lo)
        rnd=random.Random(1524)
        for i in range(64):
            y=rnd.uniform(-1.423,.757)
            h=max(.218,min(.802,.641+y*.653))
            z=rnd.uniform(.059,h)
            ball((s*.802,y,z),(.008,rnd.uniform(.019,.047),rnd.uniform(.016,.043)),rnd.choice(['DC9058','FFF2D2','6EBAAD','F07550']),(rnd.random()*pi,0,0))
    for j in range(7):
        h=1.097*(7-j)/8
        y=.867+.129*j
        box((0,y,h*.5),(1.46,.156,h),'75CDC0',.017)
        box((0,y,h), (1.502,.157,.043),stone,.015)
def m82():
    # Relief cutaways keep the sweets visible in viewers without transparency.
    rnd=random.Random(47)
    for j,(x,y,h,c,sweet) in enumerate([(-.539,.123,1.215,'88C7C4',['FF6D95','FFE8EC','FFB7BF']),(.449,-.09,1.041,'9FD8D3',['FF9835','FFB634','FFE880'])]):
        # Open front wall. Side and rear made of aqua 'glass'.
        n=36;verts=[];fs=[]
        for i in range(n+1):
            a=(-.069+i*1.138/n)*pi
            for r,z in [(.416,.06),(.449,.084),(.449,h-.035),(.433,h),(.415,h),(.406,h-.033),(.406,.071)]:
                verts.append((x+r*cos(a),y+r*sin(a),z))
            if i:
                k=7*i
                for b in range(7):
                    l=(b+1)%7
                    fs.append((k-7+b,k+b,k+l,k-7+l))
        fs.extend([tuple(range(7)),tuple(range(n*7,n*7+7))])
        # Keep the whole frontal band open and mark both sides with painterly reflections.
        # Angles leave a cut at the front.
        mesh(verts,fs,c)
        cyl((x,y,.061),.449,.092,c,.029,n=32)
        ring((x,y,.093),.415,.017,'E8FFFA')
        cyl((x,y,h+.028),.469,.091,'C1E6DA',.033,n=32)
        ring((x,y,h-.022),.441,.022,c)
        ring((x,y,h+.044),.428,.022,'EFFBE7')
        cyl((x,y,h+.101),.068,.079,c,.015,n=24)
        ball((x,y,h+.159),(.222,.221,.134),'E5FAF0')
        for i in range(4):
            for a in [-pi/2+k*.65+.065*(i%2) for k in range(-2,3)]:
                p=(x+.303*cos(a),y+.303*sin(a),.181+.167*i+rnd.uniform(-.014,.014))
                ball(p,(.201,.193,.149),rnd.choice(sweet),(.15,rnd.uniform(-.38,.38),a))
        for i in range(5):
            a=i*tau/5
            ball((x+.171*cos(a),y+.171*sin(a),.781-.041*j),(.235,.212,.169),rnd.choice(sweet),(.17,.1,a))
        for i in range(4):
            ball((x+.016,y-.025,.19+.171*i),(.408,.36,.183),rnd.choice(sweet))
        for off in [-1.03,.975]:
            a=-pi/2+off
            tube([(x+.435*cos(a),y+.435*sin(a),z) for z in [.073,h-.016]],.014,'ECFFFA',False)
        tube([(x+.426*cos(pi*j/48),y+.426*sin(pi*j/48),.11) for j in range(48,97)],.011,'DAFAF7',False)
    for i in range(3):
        ball((-.827+.261*i,-.524-.044*i,.086),(.214,.193,.162),['FFBA4C','F76277','7AD5BA'][i])
def m83():
    # Slightly sloped hand-washing board
    a=.318
    def p(x,y,z):
        return (x,y*cos(a)-z*sin(a),.406+y*sin(a)+z*cos(a))
    def part(x,y,z,w,d,h,c,r):
        box(p(x,y,z),(w,d,h),c,r,(a,0,0))
    red='D93642';lip='FF5E55'
    part(0,0,0,1.155,2.18,.127,red,.061)
    for s in (-1,1):
        part(s*.531,0,.063,.092,2.073,.098,lip,.044)
        part(0,s*1.02,.063,1.065,.095,.098,lip,.041)
    box((0,.912,.314),(1.065,.114,.63),red,.048)
    for i in range(14):
        tube([p(x*.104,-.783+.093*i+.094*(1-(x/5)**2),.068) for x in range(-5,6)],.035,lip,False)
    part(0,.576,.069,1.041,.061,.093,lip,.03)
    # Soap, a three-groove brush, suds.
    part(-.116,.763,.161,.495,.303,.175,'FFD053',.085)
    part(-.121,.764,.244,.268,.148,.021,'FFE681',.009)
    for x,y,w in [(.144,.695,.162),(.288,.766,.139),(.388,.703,.196),(.327,.855,.084),(.284,.541,.114),(.329,.38,.083),(.406,.238,.118),(-.381,.888,.127)]:
        ball(p(x,y,.114), (w,w,w),'DCF9F8')
    part(-.116,-.048,.141,.426,.234,.147,ivory,.028)
    part(-.116,-.048,.238,.449,.251,.089,teal,.041)
    for j in range(3):
        part(-.116,-.119+j*.068,.281,.269,.026,.018,'74E0C6',.008)

def m84():
    pearl='A4E7E4';aqua='30B4BC'
    # Curved hook, a little safety latch and four chains.
    tube([(0,0,1.529),(0,0,1.829),(.169,0,2.087),(.067,0,2.211),(-.14,0,2.146),(-.189,0,1.994)],.045,aqua)
    tube([(-.182,0,2.053),(-.148,0,1.921),(-.014,0,1.824)],.024,pearl)
    cyl((0,0,1.581),.083,.182,aqua,.022,n=24)
    for i in range(3):
        ring((0,0,1.536+i*.043),.084,.008,pearl)
    for j in range(4):
        a=pi*j/2+pi/4
        u=Vector((.845*cos(a),.845*sin(a),.91))
        v=Vector((0,0,1.548))
        stick((0,0,.911),u,.026,pearl)
        # Individual chain links, turned at right angles.
        d=(v-u).normalized()
        q=Vector((-sin(a),cos(a),0))
        for i in range(10):
            center=u.lerp(v,(i+.5)/10)
            pts=[]
            for k in range(16):
                b=tau*k/16
                pts.append(center+.074*cos(b)*d+.033*sin(b)*(q if i%2==0 else d.cross(q)))
            tube(pts,.011,aqua,False,True)
    ring((0,0,.918),.845,.059,aqua)
    ring((0,0,.939),.893,.014,pearl)
    ring((0,0,.917),.394,.036,aqua)
    for j in range(14):
        a=pi*j/7
        x=.835*cos(a);y=.835*sin(a)
        c=[gold,coral,teal,duck][j%4]
        tube([(x,y,.901),(x,y,.726)],.011,ink,False)
        for k in [-1,1]:
            box((x+.037*k,y,.657),(.042,.069,.222),c,.017,(0,k*.274,0))
            box((x+.021*k,y,.565),(.037,.074,.046),c,.013)
        cyl((x,y-.008,.662),.032,.081,'steel',.006,F,12)
        if j in [7,9,12]:
            # Short socks each hang from one clip.
            color=[coral,'4D8FCA',gold][[7,9,12].index(j)]
            box((x,y,.344),(.189,.079,.445),ivory,.039)
            box((x,y,.492),(.217,.095,.08),color,.031)
            box((x,y,.418),(.189,.081,.029),color,.014)
            box((x+.062,y,.166),(.298,.091,.172),ivory,.044)
            box((x+.193,y,.169),(.119,.099,.165),color,.048)
            box((x-.066,y,.155),(.091,.096,.131),color,.043)
def m85():
    cotton='FFF4D8'
    ruby='D12242'
    peach='FF5E72'
    rose='FF89A1'
    for i in range(3):
        z=.154+i*.276
        shift=.042*(i%2)
        box((shift,0,z),(1.893,1.264,.293),ruby,.144)
        side=(-1)**i
        box((shift,-.573,z), (1.732,.172,.206),cotton if i%2==0 else rose,.083)
        points=[(shift+x,-.652,z+.015*sin(4*x)) for x in [-.741,-.562,-.242,0,.247,.527,.731]]
        tube(points,.018,'FFA997' if i%2==0 else cotton)
        # Roll the folded edge into a padded semicircular end.
        box((shift+side*.778,0,z),(.326,1.322,.288),ruby,.14)
        pts=[]
        for j in range(11):
            a=(j/10-.5)*pi
            pts.append((shift+side*(.771+.128*cos(a)),-.635,z+.1*sin(a)))
        tube(pts,.014,'FF8498',False)
        for j in range(11):
            xx=-.518+.105*j+shift
            tube([(xx,-.65,z+.042),(xx+.036,-.649,z+.059)],.008,peach if not i%2 else ruby,False)
    box((.005,.006,.827),(1.891,1.257,.247),'E1284B',.122)
    for s in [-1,1]:
        tube([(.877*s,y,.921) for y in (-.48,-.45,.442,.48)],.019,rose,False)
    def petal(x,y,z,a,length,width,c,h=.017):
        # Rolled oval petals, with a little height at the outside.
        return ball((x,y,z),(length,width,h),c,(0,-.077,a))
    def flower(x,y,r,big,c):
        for i in range(5):
            a=i*tau/5+.33
            petal(x+r*.753*cos(a),y+r*.753*sin(a),.952,a,r*.94,r*.544,teal)
            petal(x+r*.818*cos(a),y+r*.818*sin(a),.962,a,r*.593,r*.067,'A0D693',.011)
        for count,outer,width,col,z in [(8,.511,.435,cotton,.957),(7,.363,.402,c,.97),(5,.173,.344,'FFEAC2',.981)]:
            if not big and count==7:continue
            for i in range(count):
                a=i*tau/count+.41*count
                petal(x+r*outer*cos(a),y+r*outer*sin(a),z,a,r*(outer+.214),r*width,col,.026)
        ball((x,y,.994),(.329*r,.329*r,.036),gold)
    flower(-.343,-.077,.341,True,'FF7C92')
    flower(.396,.095,.298,True,'AB89D4')
    flower(-.025,.353,.126,False,rose)
    flower(.121,-.282,.158,False,peach)
    # Sprays of little forget-me-nots on the red field.
    for x,y in [(-.661,.294),(.632,-.27),(.698,.304),(-.678,-.312)]:
        for dx,dy in [(.014,.041),(.076,-.016),(-.021,-.045)]:
            for j in range(5):
                a=j*tau/5
                ball((x+dx+.028*cos(a),y+dy+.028*sin(a),.956),(.044,.031,.018),'FFDBCA',(0,0,a))
            ball((x+dx,y+dy,.968),(.027,.027,.018),gold)
def m86():
    # Curved glass on a miniature CRT. Colored signal bars are built as curved patches.
    coal='1D3347';cream='FFEAC5'
    box((0,.236,.772),(2.052,.838,1.261),'B45A2D',.235)
    box((0,-.057,.786),(2.285,.94,1.387),'FF883F',.184)
    box((0,-.489,.79),(2.127,.172,1.236),cream,.084)
    box((0,-.558,.788),(2.031,.114,1.156),ink,.055)
    box((-.194,-.59,.789),(1.612,.181,1.11),coal,.087)
    frame(-.195,-.679,.789,1.49,.982,.166,.027,'506175')
    # The bars roll around both edges of the convex display.
    def point(u,v,depth=0):
        # Intersection of a superellipse and a rectangle, in display coordinates.
        sx=(1-.222*abs(v)**6)**.5
        sz=(1-.226*abs(u)**8)**.5
        return (-.195+.711*u*sx,-.685-.071*(1-u*u)*(1-v*v)-depth,.79+.464*v*sz)
    def patch(x1,x2,y1,y2,c):
        n=8;m=14
        vs=[point(x1+(x2-x1)*j/n,y1+(y2-y1)*i/m) for i in range(m+1) for j in range(n+1)]
        faces=[]
        for i in range(m):
            for j in range(n):
                k=i*(n+1)+j;faces.append((k,k+1,k+n+2,k+n+1))
        mesh(vs,faces,c)
    for i,c in enumerate(['FFF9E2','FFDC42','26CFD7','35C878','D76FBC','F0444E','3F61BC']):
        patch(-1+i*2/7,-1+(i+1)*2/7,-.486,1,c)
    for i,c in enumerate(['465785',ivory,'7860AF',coal]):
        patch(-1+i/2,-1+(i+1)/2,-1,-.486,c)
    for z,a in [(.966,.437),(1.249,-.898)]:
        cyl((.797,-.639,z),.133,.07,coal,.021,F,32)
        cyl((.797,-.694,z),.099,.074,'steel',.012,F,32)
        box((.797,-.738,z),(.176,.039,.049),cream,.016,(0,a,0))
        for i in range(9):
            b=i*pi/8
            box((.797+.141*cos(b),-.644,z+.141*sin(b)),(.019,.011,.01),cream,.004,(0,-b,0))
    for j in range(9):
        box((.797,-.639,.443+j*.049),(.287,.032,.017),coal,.008)
    box((.797,-.658,.329),(.208,.083,.081),coral,.025)
    for s in [-1,1]:
        box((s*.731,-.019,.093),(.328,.635,.165),ink,.048)
        for i in range(8):
            box((s*1.144,.173-.053*i,.913),(.016,.021,.608),'B44B2C',.008)
    cyl((0,.084,1.511),.181,.109,ink,.048,n=28)
    for x,z in [(-.687,2.155),(.571,1.998)]:
        stick((0,.074,1.519),(x,.074,z),.019,'steel')
        ball((x,.074,z),(.073,.073,.073),ink)
