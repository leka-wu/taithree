# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Ten Taiwanese dishes and market treats. Dimensions in local toy units."""
from toy import *
from random import Random
from contextlib import contextmanager

@contextmanager
def _pose(origin,rot=Z,scale=1.,ground=False):
    previous=set(bpy.data.objects)
    yield
    M=Matrix.Translation(origin)@Euler(rot).to_matrix().to_4x4()@Matrix.Scale(scale,4)
    group=set(bpy.data.objects)-previous
    for ob in group:
        ob.matrix_basis=M@ob.matrix_basis
    if ground:
        low=min((ob.matrix_basis@v.co).z for ob in group if ob.type=='MESH' for v in ob.data.vertices)
        for ob in group:ob.location.z-=low

def _loft(rows,c):
    n=len(rows[0])
    quads=[]
    for i in range(len(rows)-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n
            quads.append((a,b,b+n,a+n))
    quads.extend([tuple(reversed(range(n))),tuple(range((len(rows)-1)*n,len(rows)*n))])
    return mesh([v for row in rows for v in row],quads,c)

def _ang(n):return [tau*i/n for i in range(n)]
def _round(x,q):return copysign(abs(x)**q,x)
def _spec(p,sz,c,rot=Z):
    b=lathe(p,[(0,-1),(.71,-.71),(1,0),(.71,.71),(0,1)],c,rot,8)
    b.scale=tuple(v/2 for v in sz)
    return b

def _stroke(points,r,c):
    tube(points,r,c)
    for p in (points[0],points[-1]):_spec(p,(2*r,)*3,c)

def _plate(rim):
    lathe(Z,[(0,0),(.62,0),(.68,.026),(.694,.069),(.81,.074),(.97,.125),(1.11,.213),(1.195,.247),(1.209,.283),(1.185,.31),(1.145,.305),(1.02,.235),(.92,.192),(.8,.171),(0,.171)],'FFF9E5')
    ring((0,0,.286),1.18,.027,rim)
    ring((0,0,.254),1.069,.010,rim)
    ring((0,0,.045),.674,.014,rim)

def _leaf(p,rot,length,width,c,vein,arch=.17):
    def path(t):
        return (.055*length*sin(pi*t),t*length,arch*length*sin(pi*t))
    rows=[]
    for k in range(15):
        t=.004+.992*k/14
        w=width*.5*(sin(pi*t)**.8)
        x,y,z=path(t)
        rows.append([(x+w*cos(a),y,z+w*(.23*abs(cos(a))+.135*sin(a))) for a in _ang(12)])
    with _pose(p,rot):
        _loft(rows,c)
        tube([(x,y,z+.014+.066*width*sin(pi*t)**.8) for t in (.005,.2,.45,.68,.9) for x,y,z in [path(t)]],.011,vein)

def _fluted(r,z,h,amp,c,flutes=9,phase=0):
    def row(k,q):
        points=[]
        for a in _ang(80):
            b=flutes*a+phase
            w=r*k*(1+amp*(sin(b)+.52*cos(5*a-.6*phase)+.46*cos(2*b+1)))
            points.append((w*cos(a),w*sin(a),z+h*(q+k*(.088*sin(b+1.2)+.065*cos(6*a-phase)))))
        return points
    return _loft([row(k,t) for k,t in [(.22,.01),(.85,.04),(.96,.16),(1,.41),(.982,.69),(.91,.85),(.64,.96),(.13,1.)]],c)

def m51():
    rng=Random(51)
    lathe(Z,[(0,0),(.404,0),(.485,.025),(.507,.059),(.495,.117),(.558,.158),(.716,.213),(.927,.343),(1.06,.487),(1.104,.593),(1.102,.64),(1.055,.66),(.98,.54),(0,.41)],'77DACE')
    ring((0,0,.631),1.087,.046,'FFF5DF')
    ring((0,0,.54),1.073,.013,'FFF5DF')
    ring((0,0,.087),.49,.023,'308F8E')
    for i in range(22):
        a=tau*i/22
        _spec((.988*cos(a),.988*sin(a),.402),(.07,.075,.065),'FFF5DF')
    ball((0,0,.67),(1.95,1.95,.58),'F8A82C')
    # Folded ribbons of ice wrap around a mound.
    for k in range(9):
        z=.67+.092*k;r=.883-.051*k
        _fluted(r,z,.168,.088,['FFF9E2','FFE69C','FFF1BD'][k%3],12,k*.58)
    for k in range(14):
        a=tau*k/14
        box((.922*cos(a),.922*sin(a),.775+rng.uniform(-.035,.025)),(.362,.359,.342),['FFAE1F','FF8F13','FFC12C'][k%3],.068,(rng.uniform(-.25,.16),.12,a+.1*rng.random()))
    for k in range(8):
        a=tau*k/8+.11
        box((.728*cos(a),.728*sin(a),1.036+rng.uniform(-.024,.059)),(.326,.346,.315),['FFAA12','FFC534'][k%2],.067,(.125,.46,a))
    ball((-.025,.012,1.571),(.824,.838,.658),'FFAF16')
    for a in _ang(16):
        _spec((.352*cos(a),.352*sin(a),1.487),(.157,.16,.118),'FFA522')
    for a in (-.52,.78):
        _leaf((-.07,-.029,1.827),(.57,.24,a),.435,.233,'58B660','C5EA80')
    with _pose((.569,.378,1.18),(-.25,.407,.31)):
        box((0,0,.288),(.126,.067,1.035),'F15D5D',.03)
        ball((0,0,.795),(.128,.071,.112),'F15D5D')
        box((0,-.02,.656),(.149,.055,.059),'FFF2D7',.022)

def m52():
    _plate('22A59D')
    rng=Random(52)
    for i in range(11):
        a=tau*i/11
        with _pose((.75*cos(a),.75*sin(a),.221),(0,-.19,a)):
            tube([(-.12,.05,.0),(.069,.0,.003),(.17,.025,.012),(.29,-.082,.023)],.019,'FFF3CC')
            _spec((.285,-.082,.021),(.081,.053,.051),'F6BE4D')
    _fluted(.964,.226,.162,.055,'D67A2B',10)
    _fluted(.935,.287,.162,.079,'FFC142',10,1.48)
    for i in range(14):
        a=tau*i/14
        ball((.784*cos(a),.784*sin(a),.369+.022*sin(4*a)),(.281,.365,.133),['FFF1B9','FFDA6A','FFB52C'][i%3],(.0,.09,a+.2))
    for i in range(12):
        a=tau*i/12-.18
        _leaf((.604*cos(a),.604*sin(a),.409),(.01,.21,a-pi/2),.315+.08*sin(3*a),.153,['377E41','71B044'][i%2],'B4CC5D',.08)
    _fluted(.743,.404,.108,.168,'DA4B2E',6,.83)
    _fluted(.661,.427,.088,.163,'F66A3D',6,.83)
    # Plump, irregular oyster mantles with a contrasting curled edge.
    for k,(x,y,a) in enumerate([(-.596,-.277,1.21),(-.21,-.487,-.84),(.314,-.457,.69),(.583,-.012,1.9),(.18,.36,-.29),(-.412,.289,2.61),(-.08,-.017,.56)]):
        with _pose((x,y,.497-.026*(k==0)),(.03,-.14,a),rng.uniform(.88,1.12)):
            ball(Z,(.35,.211,.111),'674B44')
            ball((-.04,-.013,.041),(.285,.188,.143),'F1D7AE')
            ball((.096,.00,.024),(.152,.144,.092),'AE896A')
            _stroke([(-.095,-.068,.071),(.017,-.081,.081),(.087,-.065,.065),(.129,-.02,.054),(.109,.019,.066)],.021,'785C54')
    for j,(x,y) in enumerate([(-.31,-.20),(.064,-.29),(.394,-.165),(-.46,.045),(.233,.184),(-.171,.212),(.369,.452),(-.62,.465)]):
        ring((x,y,.531),.05,.016,['429B4D','9FCE48'][j%2],(.14,.092,0))
        _spec((x+.061,y+.042,.519),(.068,.066,.041),'FBDC6B')

def _tray(w,d,c):
    box((0,0,.061),(w,d,.121),'FFF5D8',.056)
    for side in (-1,1):
        box((0,side*(d/2-.007),.176),(w+.113,.057,.278),'FFF5D8',.026,(-side*.24,0,0))
        box((0,side*(d/2+.04),.244),(w+.118,.043,.055),c,.015,(-side*.24,0,0))
        for j in range(-9,10):
            box((w*j/19,side*(d/2+.019),.139),(.059,.022,.08),c,.006,(-side*.24,.37,0))
        box((side*(w/2-.003),0,.176),(.064,d+.07,.278),'FFF5D8',.029,(0,side*.24,0))
        box((side*(w/2+.049),0,.244),(.038,d+.085,.055),c,.012,(0,side*.24,0))

def _toothpick(p,rot):
    with _pose(p,rot):
        cone((0,0,.37),.016,.019,.76,'D9984D',.006,n=14)
        cyl((0,0,.742),.023,.072,'F0C77C',.007,n=16)
        for k in range(2):cyl((0,0,.651+k*.04),.021,.021,'A46231',.006,n=14)

def m53():
    _tray(2.335,1.391,'E05142')
    rng=Random(53)
    for i in range(2):
        for k in range(3):
            with _pose(((k-1)*.755+.039*i,(i-.5)*.656,.408+.066*i),(-.14+.019*k,.031*(k-1),(.10,-.074,.10,-.08,.0,.136)[i*3+k])):
                # flattened pastry cylinders, with a visible curl of dough
                rows=[]
                for y,r in [(-.27,.15),(-.28,.90),(-.27,.973),(-.225,1),(.235,1),(.27,.965),(.28,.89),(.28,.2)]:
                    rows.append([(.355*r*_round(cos(a),.765),y,.222*r*_round(sin(a),.83)) for a in _ang(36)])
                _loft(rows,'F4C371')
                for s in (-1,1):
                    ball((0,s*.268,.004),(.62,.066,.345),'FFBD27')
                    def curl(t):
                        a=t*tau*1.383+.403;r=.133+.812*t
                        return (.304*r*_round(cos(a),.78),s*.300,.166*r*_round(sin(a),.78))
                    _stroke([curl(j/39) for j in range(40)],.032,'FFF0BC')
                    _spec((-.151,s*.303,-.029),(.061,.026,.084),'64AA46',(0,.27,0))
                    _spec((.085,s*.302,.119),(.083,.025,.055),'70AC50')
                for j in range(8):
                    x=rng.uniform(-.255,.255);y=rng.uniform(-.185,.197)
                    _spec((x,y,.219*(1-(abs(x)/.355)**2.61)**.415),(.072+rng.random()*.082,.086,.028),('D98D3F','ECAA58','D98D3F','83B54C')[j%4],(.0,x*1.3,j*.7))
                _stroke([(-.269,.061,.167),(-.17,.088,.209),(.0,.062,.232),(.184,-.034,.211),(.281,-.091,.158),(.311,-.093,.129)],.038,'8B4330')
                ball((.326,-.091,.117),(.082,.099,.124),'8B4330')
    _toothpick((.669,.358,.572),(-.13,.282,.095))
    _toothpick((.671,.401,.586),(-.185,-.038,.095))

def m54():
    rng=Random(54)
    def shape(a):
        u=.756*cos(a);w=sin(a)
        x=u*(1+.19*w);z=1.29+.958*w-.11*cos(a)+.067*sin(3*a)+.041*cos(5*a)+.026*cos(12*a)
        return x,z
    rows=[]
    for i in range(25):
        b=-pi/2+.015+(pi-.03)*i/24
        r=cos(b)**.69
        row=[]
        for j in range(78):
            a=tau*j/78
            x,z=shape(a)
            y=.207*_round(sin(b),.77)+r*r*(.008*sin(17*a+1.04*i)+.006*cos(9*a+1.32*i))
            row.append((r*x,y,1.29+r*(z-1.29)))
        rows.append(row)
    _loft(rows,'E89438')
    # A field of two-tone sweet potato starch crumbs follows the cutlet surface.
    for side in (-1,1):
        for k,n in enumerate([7,11,15,18,21,27,32,35,36]):
            b=(k+.5)/9*pi/2; r=sin(b)**.69
            for j in range(n):
                a=-.344+(pi+.688)*(j+rng.random()*.73)/n
                x,z=shape(a)
                x*=r;z=1.29+r*(z-1.29)
                if z<1.111:continue
                d=rng.uniform(.058,.136)
                c=rng.choice(['F7BA4C','F3A53C','FFCB62','D98030','EDA038'])
                _spec((x,side*.208*cos(b)**.77,z),(d,.87*d,1.02*d),c,(k,.06*j,a))
        for j in range(15):
            x=(j%5-2)*.093+rng.uniform(-.024,.023)
            z=1.195+(j//5)*.077+rng.uniform(-.019,.018)
            d=rng.uniform(.069,.119)
            _spec((x,side*.21,z),(d,.91*d,d),rng.choice(['F6B34A','E38831','FFC155']))
    for i in range(26):
        a=pi*(i+.17)/26
        x,z=shape(a)
        if z>1.15:_spec((x,0,z),(.126,.132,.115),'F7B34A')
    for j in range(19):
        x=rng.uniform(-.46,.46);z=rng.uniform(1.305,1.923)
        _spec((x,-.224+.052*abs(x),z),(.038,.054,.051),'925331',(j,.13,j*.9))
    # Folded takeaway bag with a matching zig-zag edge on both faces.
    def bag(t,x,side):
        return (x*(.665+.175*t),side*(.124+t*.183+.045*(1-x*x)),.027+1.112*t)
    for side in (-1,1):
        rows=[]
        for j in range(49):
            x=j/24-1
            row=[]
            for t,v in [(0,-.013),(1+(j%2)*.031,-.013),(1+(j%2)*.031,.012),(0,.012)]:
                u,y,z=bag(t,x,side)
                row.append((u,y+side*v,z))
            rows.append(row)
        _loft(rows,'FFF4D4')
        for t in (.091,.97):
            tube([(u,y+side*.014,z) for x in [i/12 for i in range(-12,13)] for u,y,z in [bag(t,x,side)]],.018,'E84437',False)
        for j in (-1,1):
            for k in range(2):
                tube([(u,y+side*.013,z) for v in (.105,.494,.959) for u,y,z in [bag(v,j*(.764+.135*k),side)]],.032,'E84437',False)
        x=side
        _loft([[(x*(abs(u)+w),y,z) for y,w in [(-y0,-.018),(y0,-.018),(y0,.015),(-y0,.015)]] for t in (.0,1.) for u,y0,z in [bag(t,1,1)]],'F6D295')
    box((0,0,.043),(1.357,.248,.083),'F7D49B',.038)
    # Our own brush strokes for 香, projected onto the bag.
    def paper(x,h):
        u,y,z=bag(h/1.112,x/(.665+.175*h/1.112),-1)
        return u,y-.021,z
    def line(path,r,c):
        tube([paper(x,h) for x,h in path],r,c,False)
    tube([paper(.374*cos(a),.578+.386*sin(a)) for a in _ang(56)],.019,'E84437',False,True)
    glyph=[[(.153,.842),(.008,.812),(-.151,.799)],[(-.226,.735),(.226,.735)],[(0,.807),(0,.548)],[(-.043,.736),(-.134,.641),(-.26,.585)],[(.041,.736),(.145,.646),(.257,.595)],[(-.144,.555),(-.144,.335),(.144,.335),(.144,.555),(-.144,.555)],[(-.145,.45),(.139,.45)]]
    for path in glyph:line(path,.024,'E84437')

def _onion(x,y,z,a=0):
    ring((x,y,z),.044,.016,'61B24D',(.21,a,.0))
    _spec((x+.067,y+.047,z-.007),(.071,.041,.047),'A2DC62',(.32,.085,a+.278))

def m55():
    rng=Random(55)
    _plate('EF6049')
    cyl((-.17,.0,.193),.77,.035,'A4512D',.014)
    for x,y,a in [(-.512,-.46,-.14),(.088,-.49,.165),(-.658,.127,-.098),(-.064,.123,-.08),(-.318,.596,.049)]:
        with _pose((x,y,.204),(.01,rng.uniform(-.03,.024),a)):
            rows=[]
            for r,z in [(.73,0),(.91,.016),(.994,.093),(1,.322),(.961,.415),(.871,.458),(.685,.472),(.49,.448),(.35,.381),(.144,.34)]:
                rows.append([(.286*r*_round(cos(t),.32),.274*r*_round(sin(t),.32),z+.009*sin(5*t)) for t in _ang(32)])
            _loft(rows,'ED983E')
            ball((0,0,.417),(.274,.259,.071),'A04426')
            for j in range(7):
                b=tau*j/7
                _spec((.104*cos(b),.083*sin(b),.449),(.057,.066,.054),['7E3523','BA502E','F5C47A'][j%3])
            _onion(-.02,.014,.479,a+.139)
            for k in range(11):
                u=rng.uniform(-.193,.195);z=rng.uniform(.082,.392)
                _spec((u,-.265,z),(.063,.024,.037),'CC7429',(.0,u*6,0))
                _spec((.28,u,.468-z),(.018,.047,.043),'FFD465')
    # Ruffled pickled cabbage on one side of the plate.
    for j in range(8):
        x,y,z=[(.601,-.429,.251),(.762,-.207,.272),(.695,.16,.279),(.469,.482,.241),(.477,-.231,.385),(.536,.067,.46),(.447,.323,.416),(.745,-.044,.546)][j]
        with _pose((x,y,z),(.19*rng.random(),-.094,rng.uniform(-.81,.81))):
            rows=[]
            for i in range(11):
                t=i/10;u=(t-.5)*.48
                w=.085+.111*sin(t*pi*.87)
                rows.append([(w*cos(a),u,.068*cos(pi*t)+.064*cos(3*a)*sin(4*t)+.035*sin(a)+.051*cos(a)**2) for a in _ang(22)])
            _loft(rows,('FFF5BF','D2E586','E8F4B4','FFE7A1')[j%4])
            _stroke([(-.023,-.196,.101),(.0,-.032,.057),(.013,.169,-.009)],.024,'FFF6DE')
    for x,y,z in [(.58,-.47,.423),(.733,.26,.515),(.324,.501,.596)]:
        rows=[[(x+(.102+.016*cos(5*t))*cos(t),y+(.102+.016*cos(5*t))*sin(t),z+h+.039*sin(t)) for t in _ang(30)] for h in (0,.046)]
        _loft(rows,'FF732D')
        _spec((x,y,z+.051),(.055,.055,.019),'FFB344')
    for x,y,z in [(.621,-.133,.638),(.418,.226,.65),(-.463,-.402,.722)]:
        ring((x,y,z),.082,.026,'D62922',(.314,-.21,.22))
        _spec((x+.023,y+.072,z+.03),(.045,.041,.03),'FFE9A9')

def m56():
    rng=Random(56)
    ivory='FFF8EA';indigo='1959A4'
    # Bowl with repeating double waves.
    cyl((0,0,.086),.538,.172,ivory,.044)
    ring((0,0,.065),.526,.022,indigo)
    prof=[(.48,.129),(.622,.184),(.771,.273),(.888,.382),(.992,.518),(1.061,.656),(1.128,.872),(1.157,.99)]
    lathe(Z,[(0,.129)]+prof+[(1.151,1.02),(1.086,1.01),(.999,.811),(0,.761)],ivory)
    ring((0,0,1.002),1.126,.043,indigo)
    ring((0,0,.906),1.138,.012,indigo)
    ring((0,0,.496),.975,.018,indigo)
    def wall(a,z):
        i=next(k for k,(x,h) in enumerate(prof) if h>=z)
        r,h=prof[i-1];s,w=prof[i]
        R=r+(s-r)*(z-h)/(w-h)+.001
        return (R*sin(a),-R*cos(a),z)
    for k in range(13):
        a=tau*k/13
        for b in (.0,.073):
            path=[wall(a+.241*cos(pi*j/16),.538+.212*sin(pi*j/16)+b) for j in range(17)]
            tube(path,.016,indigo,False)
        _spec(wall(a,.613),(.066,.05,.065),indigo,(0,.09,a))
    cyl((0,0,.885),1.076,.154,'9A3B20',.063)
    for k in range(19):
        a=rng.random()*tau;r=rng.uniform(.68,.99)
        s=rng.uniform(.035,.109)
        _spec((r*cos(a),r*sin(a),.965),(s,s,.017),'E27329')
    # Long noodles in staggered waves at the front of the bowl.
    for i in range(7):
        y=-.866+.092*i;w=.96*sqrt(1-y*y)
        pts=[]
        for j in range(29):
            t=j/28;x=w*(2*t-1)
            pts.append((x,y+.074*sin(10*t+.22*i)+.045*cos(i*.44+5*t),.948+.036*sin(11*t+i*.238)+.081*sin(pi*t)+.006*i-.128*(2*t-1)**10))
        tube(pts,.047,['FFDD83','FFF0B1'][i%2],False)
    for i in range(4):
        r=.625+.092*i
        pts=[(r*cos(a),r*sin(a),.963+.05*sin(5*a)+.01*i-.133*((a-.293)/1.053)**12) for a in [-.76+.078*j for j in range(28)]]
        tube(pts,.044,['FFF2BF','FFDD83'][i%2],False)
    for i,(x,y,a,w,h) in enumerate([(-.475,-.236,-.42,.496,.281),(.056,-.17,.138,.559,.32),(.501,.03,-.31,.43,.354),(-.118,.279,.441,.445,.243),(.311,.472,-.13,.416,.31)]):
        with _pose((x,y,1.013),(.13,-.117,a)):
            box((0,0,.016),(w,.425,h),['923C23','AD5027','90391F'][i%3],.102)
            for s in (-1,1):
                u=w*s*.16
                _stroke([(u,-.204,.012),(u-.017,-.189,h*.33),(u+.044,-.111,h*.53),(u+.022,-.017,h*.56),(u-.032,.062,h*.534),(u+.017,.164,h*.429)],.018,['EDAB63','CC6C38'][i%2])
    for j in range(3):
        with _pose((-.543,.037,1.057+.039*j),(.195,.017,.75-.482*j)):
            ball((0,.124,.01),(.187,.429,.117),'CEE76F')
            for k in (-1,0,1):
                ball((k*.085,.535-.049*abs(k),.009),(.213,.361,.142),['429642','318146','66AB46'][k+1],(.16,.04,-.237*k))
            _stroke([(0,.041,.062),(.0,.264,.054),(0,.51,.076)],.036,'A0CA4B')
    for x,y,z in [(-.227,-.463,1.088),(.083,-.49,1.101),(.369,-.147,1.221),(-.464,-.174,1.201),(-.315,-.004,1.17),(.098,-.094,1.236),(.766,.025,1.075),(.537,-.411,1.066)]:
        _onion(x,y,z,.16)

def m57():
    rng=Random(57)
    for j in range(2):
        with _pose(((j-.5)*.724,(j-.5)*.258,.301),(.0,.0,.067-.196*j)):
            cyl((0,-.063,0),.039,3.187,'D5A24E',.016,(pi/2,0,0),20)
            cone((0,1.58,0),.038,.005,.142,'F1C477',.005,(-pi/2,0,0),16)
            for k in range(4):
                y=-.605+k*.579
                c=['EA301F','F6481D','ED3620'][(j+k)%3]
                with _pose((0,y,.0),(.0,.22*k-.072,.185*sin(k*4+j)),1+.026*cos(7*k+j)):
                    # A deep plum tucked between the two halves of a cherry tomato.
                    if j==0:
                        for s in (-1,1):
                            with _pose((0,.046*s,0),(-pi/2*s,.0,0)):
                                lathe(Z,[(0,-.026),(.207,-.026),(.269,-.009),(.286,.029),(.268,.121),(.212,.18),(.126,.227),(.072,.232),(0,.217)],c,n=32)
                        ball((0,-.002,.041),(.517,.125,.523),'642237')
                        _spec((-.103,-.029,.267),(.132,.069,.053),'933642')
                    else:
                        ball(Z,(.565,.547,.584),c)
                    # Edible sugar drips and gleams.
                    _spec((-.117,.096,.244),(.054,.131,.033),'FFE7B0',(-.36,-.392,-.23))
                    _spec((-.096,.003,.271),(.039,.039,.028),'FFF8CE')
                    for l in range(6):
                        a=tau*l/6+.213
                        r=.256
                        _spec((r*cos(a),r*sin(a),.095),(.067,.077,.059),'F88517')
                    if j==1:
                        for l in range(7):
                            a=rng.random()*tau
                            r=rng.uniform(.073,.225)
                            x=r*cos(a);v=r*sin(a)
                            _spec((x,v,.294*sqrt(1-(x/.282)**2-(v/.274)**2)),(.036,.076,.028),['FFD488','FFF6D1'][l%2],(-v*3.6,x*3.6,a+.826))
            for k in range(3):
                y=-.317+.579*k
                ball((0,y,.005),(.19,.123,.179),'F9971B')
                _spec((.077,y,.067),(.095,.077,.071),'FFBA3A')

def m58():
    # Four scalloped lobes create the bell end and curl in to form the calyx.
    prof=[(.032,.14),(.154,.107),(.246,.071),(.364,.019),(.474,.066),(.548,.177),(.56,.305),(.521,.482),(.43,.713),(.356,.916),(.308,1.028),(.251,1.105),(.182,1.145),(.112,1.149),(.067,1.115),(.011,1.102)]
    def pear(a,i,r,z):
        b=cos(4*a+.062)
        k=1+.068*b*(1-z*.71)+.012*cos(8*a+z*3)
        return (r*k*cos(a),r*k*sin(a),z-.046*b*exp(-((i-4)/1.95)**2))
    with _pose((-.274,.128,.021),(.105,-.094,.143),1.16,ground=True):
        _loft([[pear(a,i,r,z) for a in _ang(48)] for i,(r,z) in enumerate(prof)],'B01439')
        cone((0,0,1.165),.051,.037,.174,'735635',.014,(-.173,.136,0),16)
        _leaf((0,0,1.218),(.158,-.068,1.506),.66,.299,'2F9658','95CD54',.21)
        _leaf((-.018,.005,1.209),(.139,.233,-1.142),.792,.366,'3F9948','B5D861',.24)
        for a,z,m,r in [(-1.834,.793,.22,.417),(-1.84,.608,.055,.496),(-.884,.514,.124,.476)]:
            _spec((r*cos(a),r*sin(a),z),(.036,.024,m),'F86873',(-.371,.032,a+pi/2))
    with _pose((.681,-.588,.164),(.0,.211,.117),.937,ground=True):
        # Half fruit with its cut plane tilted up.
        with _pose((0,-.009,.084),(-.433,0,.0)):
            rows=[]
            for i,(r,z) in enumerate(prof):
                rows.append([pear(pi*t/24,i,r,z) for t in range(25)])
            _loft(rows,'CA203F')
            for s,y,c in [(.918,-.007,'FF9C9D'),(.838,-.014,'FFF1D4')]:
                path=[(sg*r*s,y,.566+(z-.566)*s) for sg,segment in [(1,prof[1:-1]),(-1,prof[-2:0:-1])] for r,z in segment]
                _loft([path,[(x,y-.009,z)for x,y,z in path]],c)
            ball((0,-.027,.521),(.214,.027,.331),'F2CF9A')
            ball((0,-.043,.534),(.156,.028,.248),'FFE7BA')
            _stroke([(0,-.038,.204),(.018,-.037,.357),(0,-.039,.465)],.023,'FADEAB')
            for s in (-1,1):
                _stroke([(s*.149,-.036,.308),(s*.224,-.034,.494),(s*.151,-.034,.728)],.013,'FFE2B7')

def m59():
    rng=Random(59)
    # The bottom half and the lifted upper half meet around a soft hinge.
    def bun(p,rot,upper):
        profile=[(.068,-.067),(.767,-.064),(.924,-.024),(.985,.036),(1,.102),(.986,.181),(.929,.264),(.808,.344),(.621,.404),(.39,.45),(.157,.469),(.041,.472)]
        rows=[]
        for r,h in profile:
            rows.append([(r*1.039*_round(cos(t),.902),r*.731*sin(t),h) for t in _ang(64)])
        with _pose(p,rot):
            _loft(rows,'FFF4D7')
    bun((0,0,.371),(pi,0,0),False)
    ball((0,.421,.538),(1.79,.65,.604),'FFECCA')
    bun((0,.132,.875),(-.503,.017,.009),True)
    # Thick braised pork belly with a rounded band of fat under the glazed rind.
    with _pose((-.017,-.178,.489),(.037,.032,.061)):
        for w,d,h,z,y,c in [(1.744,1.014,.274,.034,-.018,'843718'),(1.803,1.052,.124,.15,-.018,'E7A25B'),(1.809,1.055,.139,.233,-.016,'A5471F'),(1.801,1.03,.097,.293,-.016,'B25729')]:
            o=box((0,y,z),(w,d,h),c,min(.103,.49*h))
            for v in o.data.vertices:
                x0,y0,z0=v.co
                v.co.y+=.233*x0*x0+.033*sin(4*x0)
                v.co.z+=.032*cos(4*x0-.22)+.016*sin(9*x0)
        for i in range(5):
            x=-.574+i*.251
            _stroke([(x+.048,-.541+.233*x*x+.033*sin(4*x),.264+.03*cos(4*x)),(x,-.472+.233*x*x,.324+.015*cos(4*x)),(x-.052,-.349+.233*x*x,.334+.021*cos(4*x))],.012,'D57834')
    for i in range(25):
        x=rng.uniform(-.725,.743);y=-.438+.42*x*x+rng.uniform(-.074,.096)
        _spec((x,y,.861+.033*sin(i)),(.182,.188,.162),['687127','778634','959436','9E9D36'][i%4],(.048*i,.063,.741*i))
    for k in range(65):
        x=rng.uniform(-.518,.558);y=-.547+.262*x*x+rng.uniform(-.038,.166)
        d=rng.uniform(.028,.077)
        _spec((x,y,.884+.037*cos(k)),(d,.93*d,.92*d),rng.choice(['FFD47F','EBA852','FFDE96']),(.06*k,.28,.43*k))
    for i,(x,y,z,t) in enumerate([(-.507,-.556,.878,-.52),(.16,-.593,.929,.22),(.621,-.386,.882,.746)]):
        with _pose((x,y,z),(.31,.042,t)):
            _stroke([(-.008,.146,.029),(.005,.022,.017),(.019,-.118,.017)],.019,'58A33A')
            for u in (-1,0,1):
                a=.972*u
                ball((.131*sin(a),-.119*cos(a),.017),(.15,.229,.057),'41A34A',(.063,0,a))
                for k in (-1,1):
                    ball((.121*sin(a)+k*.046*cos(a),-.131*cos(a)+k*.046*sin(a),.021),(.101,.154,.057),'50AE4A',(.03,.014,a+k*.46))
                tube([(0,0,.045),(.074*sin(a),-.073*cos(a),.051),(.148*sin(a),-.146*cos(a),.047)],.009,'B3D75B')

def m60():
    # A sculpted seam with a gentle two-sided indentation and a bent point.
    def peach(s,p,a):
        with _pose(p,(0,0,a),s):
            profile=[(.068,.018),(.359,.022),(.564,.074),(.662,.164),(.698,.275),(.703,.385),(.689,.491),(.647,.614),(.592,.728),(.513,.838),(.43,.921),(.336,.984),(.238,1.027),(.157,1.071),(.089,1.111),(.044,1.147),(.011,1.167)]
            shades=['FFF9DD','FFF9DD','FFF7DC','FFF5D9','FFF1D7','FFEBD2','FFE4CF','FFDACD','FFCFC9','FFB9C0','FFA6B8','FF97B1','FF83A5','FE779F','FA6495','F4538B']
            def tint(u,v,t):
                return ''.join(f'{round(int(u[i:i+2],16)*(1-t)+int(v[i:i+2],16)*t):02X}' for i in [0,2,4])
            cuts=3
            shades=[tint(u,v,j/cuts) for u,v in zip(shades,shades[1:]+shades[-1:]) for j in range(cuts)]
            profile=[(x+(u-x)*j/cuts,z+(v-z)*j/cuts) for (x,z),(u,v) in zip(profile,profile[1:]) for j in range(cuts)]+profile[-1:]
            n=72;rows=[]
            for i,(r,z) in enumerate(profile):
                row=[]
                for t in _ang(n):
                    mid=cos(t)-.052*sin(4*z)
                    crease=exp(-(mid/.143)**2)*max(0,-sin(t))
                    rad=r*(1-.22*crease+.032*cos(2*t))
                    row.append((rad*cos(t)+.133*z**6,rad*.92*sin(t)+.038*z,z-.072*crease*sin(pi*z/1.18)))
                rows.append(row)
            o=_loft(rows,shades[0])
            slots={}
            for c in shades:
                if c not in slots:
                    if c!=shades[0]:o.data.materials.append(mat(c))
                    slots[c]=len(slots)
            for f in o.data.polygons:
                j=min(v//n for v in f.vertices)
                val=min(len(shades)-1,j)
                f.material_index=slots[shades[val]]
            for side in (-1,1):
                with _pose((.057*side,-.665,.087),(.245,side*.56,side*1.506)):
                    _leaf(Z,Z,.768,.298,'66AE44','C0DA58',.15)
                    for v in (.23,.378,.507):
                        for sg in (-1,1):
                            tube([(0,v,.119*sin(pi*v/.768)+.015),(.092*sg,v+.071,.123*sin(pi*(v+.071)/.768)+.033)],.008,'B0D55B')
    peach(1.12,(-.448,.196,0),.077)
    peach(.746,(.599,-.381,.0),.397)
