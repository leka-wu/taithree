# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Pocket street collection. All meshes built procedurally, no imported geometries."""
from toy import *
from mathutils import Matrix, Vector
from contextlib import contextmanager

@contextmanager
def _place(p=(0,0,0),rot=(0,0,0)):
    from mathutils import Euler
    before=set(bpy.data.objects)
    yield
    M=Matrix.Translation(p) @ Euler(rot).to_matrix().to_4x4()
    for obj in set(bpy.data.objects)-before:
        obj.matrix_basis=M @ obj.matrix_basis

def _loops(rows, col, cap=False, bevel=0):
    nv=len(rows[0])
    quads=[]
    for i in range(len(rows)-1):
        for k in range(nv):
            a=nv*i+k
            b=nv*i+(k+1)%nv
            quads.append((a,b,b+nv,a+nv))
    if cap:
        quads += [tuple(reversed(range(nv))),tuple(range(nv*(len(rows)-1),nv*len(rows)))]
    return mesh([p for row in rows for p in row],quads,col,bevel=bevel)

def _oval(rows,col,n=48,cap=True):
    return _loops([[(a*cos(2*pi*j/n),b*sin(2*pi*j/n),z) for j in range(n)] for a,b,z in rows],col,cap)

def _roundpath(x,y,z,r):
    return [(a+r*cos(i*pi/12),b+r*sin(i*pi/12),z)
            for k,(a,b) in enumerate(((x-r,y-r),(r-x,y-r),(r-x,r-y),(x-r,r-y)))
            for i in range(k*6,k*6+7)]

def m11():
    # Injection-moulded seat with a recessed top and a real through-hole.
    red='#E93132'; shade='#BB2730'
    lathe((0,0,0),[(.085,1.494),(.841,1.494),(.88,1.475),(.901,1.339),(.976,1.327),(.994,1.353),(1,1.463),(.99,1.523),(.951,1.572),(.888,1.591),(.788,1.585),(.742,1.562),(.086,1.562),(.061,1.549),(.061,1.508),(.085,1.494)],red)
    ring((0,0,1.581),.799,.015,'#FF5950')
    ring((0,0,1.555),.078,.010,shade)
    for i in range(4):
        with _place(rot=(0,0,pi/4+i*pi/2)):
            # A tapered leg rolls over the edge of the stool at its upper end.
            rows=[]
            for z,y,w,d in [(0,1.062,.144,.122),(.061,1.058,.149,.128),(.14,1.045,.124,.109),
                             (1.077,.92,.147,.124),(1.271,.895,.172,.139),(1.424,.874,.206,.157),
                             (1.531,.866,.186,.152),(1.569,.857,.139,.119),(1.579,.851,.115,.089)]:
                rows.append([(x,dy-y,z) for x,dy,z in _roundpath(w,d,z,.061)])
            _loops(rows,red,True)
            for s in (-1,1):
                tube([(s*.118,-.926,1.027),(s*.161,-.887,1.202),(s*.271,-.850,1.304),(s*.484,-.774,1.366)],.049,red)
    for j in range(5):
        ring((0,0,1.562),.65+j*.018,.004,'#F64840')

def _posttype():
    # Lettering drawn stroke by stroke in model space.
    letters=[
       [[(0,0),(0,1),(.46,1),(.64,.84),(.64,.62),(.49,.48),(0,.48)]],
       [[(.16,0),(0,.18),(0,.82),(.16,1),(.52,1),(.68,.82),(.68,.18),(.52,0),(.16,0)]],
       [[(.67,.923),(.49,1),(.16,1),(0,.87),(0,.68),(.12,.565),(.56,.428),(.66,.31),(.66,.139),(.51,0),(.145,0),(0,.093)]],
       [[(0,1),(.716,1)],[(.358,1),(.358,0)]]]
    for j,paths in enumerate(letters):
        for path in paths:
            tube([(-.193+.106*j+.103*u,-.417,1.401+.108*v) for u,v in path],.0097,'white',False)

def m12():
    for s,col,tone,depth in [(-1,'#E73840','#B52D37','#842332'),(1,'#1B956C','#196E55','#135046')]:
        with _place((s*.59,0,0)):
            box((0,0,.04),(.732,.641,.08),tone,.036)
            for x in (-.27,.27):
                for y in (-.21,.21):
                    cyl((x,y,.083),.034,.038,'steel',.008,n=12)
            cyl((0,0,.093),.18,.106,col,.027)
            cyl((0,0,.484),.117,.838,col,.022)
            cone((0,0,.818),.121,.21,.134,tone)
            roof=[(.415,.263,.826),(.48,.336,.84),(.51,.379,.875),(.523,.39,.935),
                  (.523,.39,1.875),(.511,.372,1.939),(.482,.351,1.968),
                  (.343,.332,2.001),(.145,.289,2.045),(.049,.266,2.049)]
            _loops([_roundpath(x,y,z,min(.089,.87*min(x,y))) for x,y,z in roof],col,True)
            # Recessed collection door, side hinges and lock.
            box((0,-.38,1.262),(.856,.047,.738),tone,.023)
            box((0,-.393,1.265),(.81,.036,.688),col,.018)
            for z in (1.04,1.512):
                cyl((-.427,-.399,z),.021,.126,tone,.009,n=16)
            cyl((.341,-.418,1.238),.039,.024,'steel',.01,(pi/2,0,0),20)
            box((.341,-.431,1.238),(.011,.008,.036),depth,.003)
            # Double sheltered inlets with silver lips and dark inner slots.
            for x in (-.224,.224):
                box((x,-.386,1.729),(.43,.059,.183),tone,.028)
                box((x,-.407,1.722),(.397,.041,.128),depth,.02)
                box((x,-.449,1.765),(.413,.105,.101),'steel',.032,(-.215,0,0))
                box((x,-.504,1.765),(.358,.012,.019),'white',.005)
                box((x,-.397,1.869),(.249,.016,.022),'cream',.007)
            _posttype()
            # Folded letter on the service door, plus collection-time plaque.
            box((0,-.411,1.226),(.371,.039,.219),'cream',.018)
            tube([(-.176,-.436,1.299),(0,-.437,1.195),(.176,-.436,1.299)],.012,tone,False)
            for j in (-1,1):
                tube([(j*.169,-.433,1.131),(j*.041,-.433,1.217)],.007,tone,False)
            box((0,-.412,1.004),(.289,.023,.073),tone,.011)
            for j in range(5):
                box(((j-2)*.05,-.424,1.003),(.027,.009,.037),'cream',.004)

def m13():
    # Each warp thread is a folded strip. Segment matches the local colour
    # and changes brightness as it goes above and below the cross threads.
    green='#31BE96';blue='#269DC8';red='#E95673'
    def rim(z):
        return _roundpath(.977+.081*z,.325+.062*sin(1.9*z),z,.209)
    _loops([_roundpath(.877,.244,.012,.166),_roundpath(.934,.297,.03,.192),rim(.11)],blue,True)
    stripes=[blue,green,red,blue,green,red,blue]
    for j,c in enumerate(stripes):
        z=.11+j*.211
        _loops([rim(z),rim(z+.1055),rim(z+.211)],c)
        if j: tube(rim(z),.009,'#F2E6CF',False,True)
        vs=[];fs=[]
        for side in (-1,1):
            for k in range(-28,29):
                for h in range(7):
                    if (k+h)%2: continue
                    u=.031*k
                    v=z+.01507+.03014*h
                    x=u*(.905+.083*v)
                    n=len(vs)
                    for w in (-1,1):
                        a=v+w*.0129
                        dep=side*(.324+.062*sin(1.9*a))
                        vs.extend([(x-.007,dep,a),(x,dep+.004*side,a),(x+.007,dep,a)])
                    fs.extend([(n,n+1,n+4,n+3),(n+1,n+2,n+5,n+4)])
        mesh(vs,fs,['#59B4D6','#57D8B0','#F07A88'][j%3])
    _loops([rim(1.587),_roundpath(1.05,.304,1.587,.185),_roundpath(.93,.265,.109,.16)],'#176A79')
    tube(rim(1.587),.035,blue,False,True)
    for side in (-1,1):
        for x in (-.529,.529):
            # Align the straps to the bulge of the bag.
            for ofs,hw,dep,col in [(0,.064,.018,'#137C70'),(.014,.037,.012,'#F45369'),(.021,.011,.008,'#234688')]:
                rows=[]
                for k in range(17):
                    z=.092+.093*k
                    y=.325+.062*sin(1.9*z)+ofs
                    rows.append([(x+u,side*y+v,z) for u,v,z in _roundpath(hw,dep,z,min(.006,dep*.6))])
                _loops(rows,col,True)
            for k in range(9):
                z=.186+k*.158
                box((x,side*(.354+.062*sin(1.9*z)),z),(.012,.009,.068),'cream',.004)
        path=[(-.529,.35,1.481),(-.529,.35,1.845),(-.364,.308,2.153),(0,.273,2.228),(.364,.308,2.153),(.529,.35,1.845),(.529,.35,1.481)]
        for off,t,c in [(0,.062,'#137C70'),(.051,.024,red),(.072,.008,'#234688')]:
            tube([(x,side*(y+off),z) for x,y,z in path],t,c)
    # Woven stripe swatch just below the top binding.
    with _place((.791,-.361,1.41)):
        box((0,0,0),(.172,.04,.155),'cream',.017)
        for j in range(3):
            box((0,-.021,.041-.041*j),(.123,.007,.023),[green,red,blue][j],.003)

def m16():
    mint='#56CEAF'; dark='#248F81'; rubber='#34404A'; cream='cream'; saddle='#935F4B'
    # Wheel axes are Y. The steering column and wheel lie on the right.
    with _place(rot=(0,0,-.602)):
        for x in (-.931,.956):
            ring((x,0,.397),.287,.119,rubber,(pi/2,0,0))
            cyl((x,0,.397),.228,.177,'steel',.035,(pi/2,0,0))
            for s in (-1,1):
                cyl((x,s*.093,.397),.183,.051,cream,.024,(pi/2,0,0))
                cyl((x,s*.126,.397),.093,.058,dark,.022,(pi/2,0,0))
                cyl((x,s*.152,.397),.061,.056,'steel',.025,(pi/2,0,0))
                for j in range(5):
                    a=j*2*pi/5
                    cyl((x+.137*cos(a),s*.116,.397+.137*sin(a)),.02,.015,'steel',.006,(pi/2,0,0),n=12)
        box((-.135,0,.49),(1.536,.795,.205),mint,.098)
        box((.119,0,.605),(.814,.62,.074),dark,.036)
        for x in [-.065,.055,.175,.295]:
            box((x,0,.642),(.044,.551,.021),mint,.009)
        box((-.74,0,.805),(1.277,.867,.671),mint,.281)
        ball((-.879,0,.783),(1.197,.922,.70),mint)
        box((-.766,0,1.132),(1.167,.817,.214),cream,.098)
        box((-.748,0,1.238),(1.233,.867,.263),saddle,.129)
        box((-.805,0,1.24),(.106,.883,.268),'#654843',.053)
        # Bent luggage rail and a white rear registration plate.
        tube([(-1.178,-.346,1.096),(-1.446,-.329,1.186),(-1.532,-.259,1.214),(-1.532,.259,1.214),(-1.446,.329,1.186),(-1.178,.346,1.096)],.034,'steel')
        box((-1.404,0,.709),(.037,.458,.218),'cream',.018,(0,-.187,0))
        for y in [-.14,.14]:
            tube([(-1.414,y,.788),(-1.317,y,.863)],.022,'steel',False)
            ball((-1.38,y*.98,.908),(.126,.139,.115),'orange')

        box((-1.358,0,.94),(.206,.463,.233),'red',.098)
        for s in (-1,1):
            ball((-.824,s*.406,.804),(.883,.182,.397),dark)
            ball((-.813,s*.439,.815),(.85,.183,.339),mint)
            for i in range(3):
                box((-.989+i*.094,s*.532,.82),(.042,.023,.12),dark,.011,(0,.226,0))
        box((-.893,-.356,.437),(.974,.249,.209),rubber,.101,(0,.133,0))
        box((-.826,-.484,.462),(.632,.055,.111),'steel',.025,(0,.133,0))
        # Domed mudguard covering only the upper half of the front tire.
        ball((.959,0,.769),(.933,.522,.328),mint)
        tube([(.971,0,.402),(.828,0,.79),(.672,0,1.419)],.096,'steel')
        for s in [-1,1]:
            tube([(.966,.156*s,.405),(.837,.156*s,.734),(.695,.09*s,1.155)],.052,'steel')
        box((.536,0,.883),(.344,.836,.99),mint,.166,(0,.192,0))
        # Sculpt the apron as a curved leg shield. The lower edge rolls in
        # behind the mudguard so there is a real step-through space.
        apron=[(.71,.63,.153,.303),(.79,.665,.172,.405),(.931,.683,.181,.498),
               (1.142,.662,.199,.527),(1.317,.618,.212,.49),
               (1.474,.596,.181,.412),(1.556,.568,.156,.281),(1.596,.55,.125,.191)]
        rows=[]
        for z,x,rx,ry in apron:
            rows.append([(x+rx*cos(tau*k/40)-.059*sin(tau*k/40)**2,ry*sin(tau*k/40),z) for k in range(40)])
        _loops(rows,mint,True)
        for side in (-1,1):
            tube([(x-.059,side*ry,z) for z,x,rx,ry in apron],.019,cream)
            with _place((.759,side*.337,1.217),(0,-.151,side*.453)):
                ball((0,0,0),(.122,.172,.335),'steel')
                ball((.021,0,.004),(.119,.139,.285),'#FFF4D8')
                ball((.047,0,-.011),(.091,.103,.194),'#FFAA36')
                ball((.082,.009,.014),(.02,.042,.061),'#FFFFE1')
        # Narrow cream spine and four recessed dark louvres.
        rows=[]
        for x,z,w,h in [(.852,.882,.089,.025),(.864,.969,.099,.036),(.854,1.155,.104,.043),
                        (.817,1.315,.113,.043),(.765,1.473,.111,.039),(.728,1.51,.097,.035),(.689,1.535,.07,.026)]:
            rows.append([(x+a,b,z) for a,b,z in _roundpath(h,w,z,min(.024,h*.85))])
        _loops(rows,cream,True)
        for j in range(4):
            box((.897-.005*j,0,1.005+j*.058),(.021,.149,.028),dark,.01,(0,-.18,0))
        cyl((.83,0,1.4),.065,.031,'steel',.014,(0,pi/2+.283,0),32)
        cyl((.846,0,1.406),.041,.017,dark,.007,(0,pi/2+.283,0),32)
        cyl((.553,0,1.587),.143,.302,dark,.043)
        box((.547,0,1.798),(.454,1.05,.362),mint,.179)
        for s in (-1,1):
            cyl((.537,s*.61,1.786),.057,.39,'steel',.02,(pi/2,0,0))
            cyl((.54,s*.738,1.789),.079,.302,saddle,.031,(pi/2,0,0))
            cyl((.539,s*.873,1.789),.081,.073,'steel',.031,(pi/2,0,0))
            tube([(.559,.482*s,1.79),(.653,.557*s,1.793),(.684,.688*s,1.781),(.688,.818*s,1.759)],.019,'steel')
            ball((.688,.818*s,1.759),(.051,.051,.051),'steel')
            tube([(.548,.372*s,1.826),(.504,.491*s,2.019),(.49,.686*s,2.098)],.026,'steel')
            ball((.49,s*.717,2.141),(.148,.292,.25),dark)
            ball((.512,s*.717,2.141),(.144,.256,.214),mint)
            ball((.43,s*.717,2.141),(.054,.225,.188),'#CEF1F2')
        cyl((.741,0,1.794),.249,.192,'steel',.064,(0,pi/2,0))
        ring((.843,0,1.794),.224,.023,'#F7F9FB',(0,pi/2,0))
        cyl((.828,0,1.794),.216,.077,cream,.036,(0,pi/2,0))
        ball((.848,0,1.794),(.137,.372,.372),'#FFECA7')
        ball((.902,-.055,1.874),(.024,.083,.05),'white')

def m17():
    shell='#FFE5A2'; edge='#8A5341'
    profile=[(1.021,.651),(1.057,.669),(1.068,.72),(1.067,.881),(1.044,1.069)]
    profile += [(1.044*cos(i*pi/32),1.069+.813*sin(i*pi/32)) for i in range(1,17)]
    lathe((0,0,0),profile,shell)
    lathe((0,0,0),[(0,1.452),(.443,1.376),(.741,1.163),(.88,.871),(.908,.685),(.916,.64),(1.029,.659),(1.04,.691)],'#533C39')
    ring((0,0,.692),1.027,.071,edge)
    ring((0,0,.785),1.056,.021,'cream')
    # Triple racing stripe, bent over the domed crown and down the back.
    # Derive all curves from the shell profile so the band never floats.
    for offset,width,col in [(0,.095,'#F56746'),(-.143,.018,'#FFFADE'),(.143,.018,'#FFFADE')]:
        vs=[];fs=[]
        for j in range(7):
            x=offset+width*(j/3-1)
            a=sqrt(1-(x/1.044)**2)
            strip=[(x,-sqrt((r+.005)**2-x*x),z) for r,z in profile[2:5]]
            strip += [(x,-1.048*a*cos(t),1.069+.819*a*sin(t)) for t in (k*pi/32 for k in range(1,32))]
            strip += [(x,sqrt((r+.005)**2-x*x),z) for r,z in profile[2:5][::-1]]
            for k,v in enumerate(strip):
                n=len(vs)
                if j and k:fs.append((n-len(strip)-1,n-len(strip),n,n-1))
                vs.append(v)
        mesh(vs,fs,col)
    for a in (-.638,0,.638):
        with _place(rot=(0,0,a)):
            cyl((0,-1.061,.894),.059,.045,'#563C34',.017,(pi/2,0,0),24)
            cyl((0,-1.088,.894),.039,.017,'steel',.007,(pi/2,0,0),24)
    for side in (-1,1):
        a=side*1.174
        with _place(rot=(0,0,a)):
            cyl((0,-1.057,.965),.104,.052,edge,.019,(pi/2,0,0))
            cyl((0,-1.094,.966),.074,.039,'steel',.017,(pi/2,0,0))
            cyl((0,-1.111,.966),.035,.017,'navy',.007,(pi/2,0,0))
        for off in (-1,1):
            tube([(.793*side,.386*off,.727),(.788*side,.339*off,.537),(.649*side,.155*off,.337),(.539*side,0,.246)],.062,edge)
        box((.542*side,0,.275),(.197,.25,.157),edge,.077,(0,-side*.516,0))
    tube([(-.565,0,.272),(-.284,-.042,.12),(0,-.063,.093),(.311,-.034,.133),(.58,0,.27)],.076,'#583A35')
    box((.098,-.063,.093),(.466,.277,.169),edge,.076)
    box((.239,-.063,.107),(.123,.298,.182),'#EB8264',.043,(0,-.116,0))

def m18():
    color='#ED562D'; line='#FF7942';dark='#CA4127'
    cyl((0,0,.118),.751,.174,color,.066)
    for i in range(6):
        ring((0,0,.19+i*.141),.74+.054*i,.032,color)
    for i in range(36):
        a=i*pi/18
        tube([(.724*cos(a),.724*sin(a),.145),(1.038*cos(a),1.038*sin(a),.979)],.032,color,False)
    ring((0,0,.982),1.035,.076,line)
    ring((0,0,.92),1.015,.036,dark)
    for s in (-1,1):
        cyl((s*1.063,0,.984),.124,.119,dark,.036,(0,pi/2,0))
        cyl((s*1.119,0,.984),.089,.071,'cream',.03,(0,pi/2,0))
    tube([(1.064*cos(i*pi/26),.111*sin(i*pi/26),.974+1.255*sin(i*pi/26)) for i in range(27)],.069,color)
    tube([(1.064*cos(i*pi/26),.111*sin(i*pi/26),.974+1.255*sin(i*pi/26)) for i in range(10,17)],.089,line)
    # Six mandarins in the lower layer support the greens in the open cage.
    for j in range(6):
        a=j*pi/3
        ball((.489*sin(a),.489*cos(a),.417),(.482,.485,.468),'#FF9C2D' if j%2==0 else '#FCA736')
    ball((0,0,.431),(.512,.512,.489),'#FF7736')
    # White radish, a carrot and three tomatoes.
    for k,(x,y,z,r) in enumerate([(-.408,-.296,.93,.322),(.139,-.416,.924,.292),(.185,.103,.946,.286)]):
        ball((x,y,z),(2*r,2*r,1.91*r),'red' if k!=1 else '#FF6953')
        for j in range(4):
            a=j*pi/2+.311*k
            ball((x+.08*sin(a),y+.08*cos(a),z+.934*r),(.103,.198,.059),'jade',(0,0,-a))
        cyl((x,y,z+r),.029,.119,'jade',.017,(0,.181,0),16)
    with _place((-.169,.342,.916),(.03,-.344,-.318)):
        ball((0,0,.024),(.454,.427,1.067),'#F9E8BB')
        for k in range(6):
            a=k*pi/3
            ball((.151*cos(a),.151*sin(a),.349),(.26,.248,.646),'#97D272' if k%2 else '#68AC5A',(-.281*sin(a),.281*cos(a),0))
            tube([(.095*cos(a),.095*sin(a),.023),(.239*cos(a),.239*sin(a),.354),(.271*cos(a),.271*sin(a),.493)],.021,'#D8EF96')
    with _place((.577,.054,.853),(.091,.359,0)):
        cone((0,0,.037),.115,.217,.832,'#FF8F1A',.096)
        for s in range(3):
            tube([((.187+.007*s)*cos(-pi*.592+.13*j),(.187+.007*s)*sin(-pi*.592+.13*j),.213+.067*s) for j in range(6)],.008,'#FFB551')
        for k in range(3):
            a=k*2*pi/3
            ball((.082*cos(a),.082*sin(a),.513),(.127,.147,.328),'#77C765',(-.395*sin(a),.395*cos(a),0))

def m19():
    # Rolled rim, embossed little crescent and stars, and a continuous rounded spiral.
    ink='#126C4D';light='#5B9966';teal='#84D39E'
    cyl((0,0,.417),.972,.809,ink,.09)
    for z in [.084,.783]:
        ring((0,0,z),.961,.041,'steel')
    for z in [.156,.685]:
        ring((0,0,z),.968,.016,light)
    lathe((0,0,0),[(0,.731),(.93,.731),(.992,.765),(.998,.839),(.984,.877),(.95,.881),(.91,.799),(0,.799)],'steel')
    cyl((0,0,.812),.909,.038,'navy',.018)
    for j in range(8):
        a=j*pi/4
        box((.637*cos(a),.637*sin(a),.873),(.463,.035,.097),'steel',.017,(0,0,a))
    ring((0,0,.853),.351,.03,'steel')
    def coil(t):
        a=t*8*pi-.83
        r=.079+.755*t
        return (r*cos(a),r*sin(a),.981)
    # The flat spiral has a gently rounded rectangular cross section.
    rows=[]
    for j in range(257):
        t=j/256
        x,y,z=coil(t)
        theta=t*8*pi-.83
        rows.append([(x+u*cos(theta),y+u*sin(theta),z+v) for u,v,_ in _roundpath(.071,.065,0,.021)])
    _loops(rows,light,True)
    # Enamel number badge wrapped around the tin.
    def mark(points,r,col):
        tube([(.984*sin(x),-.984*cos(x),z) for x,z in points],r,col)
    mark([(.419*cos(tau*j/52),.426+.218*sin(tau*j/52)) for j in range(53)],.018,'#FFD067')
    mark([(-.176,.515),(-.111,.555),(-.042,.526),(-.052,.463),(-.111,.427),(-.043,.404),(-.037,.343),(-.105,.301),(-.181,.339)],.025,'cream')
    mark([(.117+.078*cos(tau*j/24),.426+.126*sin(tau*j/24)) for j in range(25)],.024,'cream')

    for j,a in enumerate((-.67,.632,1.282,-1.347,1.919,-2.119,2.658,-2.833)):
        with _place(rot=(0,0,a)):
            if j==2:
                ball((0,-.969,.413),(.299,.074,.298),'#FFE394')
                ball((.057,-.983,.457),(.23,.077,.232),ink)
            else:
                z=.397+.065*cos(8*a)
                ball((0,-.971,z),(.071,.039,.203),teal)
                ball((0,-.971,z),(.155,.038,.071),teal)
            ball((.192,-.952,.57),(.068,.053,.07),'yellow')
            ball((-.161,-.959,.27),(.069,.057,.068),'cream')

def m20():
    # Open washbasin with a rolled rim. The dipper rests against the edge.
    basin='#B1E6DF';blue='#53BDBC';red='#F24C4A'
    lathe((0,0,0),[(0,.03),(.611,.03),(.674,.02),(.726,.025),(.768,.052),(.824,.127),(.888,.297),(.966,.583),(1.008,.74),(1.026,.78),(1.122,.797),(1.155,.831),(1.151,.87),(1.114,.892),(1.005,.895),(.968,.866),(.942,.825),(.889,.624),(.813,.371),(.768,.252),(.726,.193),(.617,.149),(.406,.142),(0,.14)],basin)
    ring((0,0,.828),1.129,.038,blue)
    ring((0,0,.079),.751,.032,blue)
    # Painted peony spray pressed into the front wall.
    for theta,z,r,petal in [(-.67,.357,.117,'white'),(-.375,.486,.149,'#F76365'),(.024,.421,.209,'#E43B55'),(.465,.495,.117,'white'),(.741,.33,.105,'#F76365')]:
        with _place(rot=(0,0,theta)):
            with _place((0,-(.888+.27*(z-.297)),z),(.261,0,0)):
                for k in range(8):
                    a=k*pi/4+.1
                    ball((.605*r*sin(a),0,.605*r*cos(a)),(.67*r,.21*r,.843*r),petal,(0,a,0))
                for k in range(5):
                    a=k*2*pi/5
                    ball((.344*r*sin(a),-.074*r,.344*r*cos(a)),(.482*r,.22*r,.66*r),'#FFA292' if petal!='white' else 'cream',(0,a,0))
                ball((0,-.115*r,0),(.481*r,.202*r,.481*r),'yellow')
    for a,z,rot in [(-.51,.244,-.91),(-.18,.607,-.87),(.30,.306,1.18),(.618,.576,.87),(.913,.429,.731)]:
        with _place(rot=(0,0,a)):
            ball((0,-(.885+.27*(z-.297)),z),(.084,.038,.207),'jade',(.261,rot,0))
    with _place((-.221,-.086,.349),(.202,-.424,.179)):
        lathe((0,0,0),[(0,0),(.369,0),(.439,.032),(.471,.089),(.525,.437),(.541,.541),(.601,.569),(.611,.602),(.592,.633),(.544,.642),(.508,.613),(.471,.433),(.411,.121),(.373,.08),(0,.079)],red)
        ring((0,0,.611),.573,.034,'#FF7465')
        cone((1.161,0,.495),.093,.142,1.411,red,.045,(0,pi/2,0))
        cyl((1.844,0,.495),.139,.086,'cream',.031,(0,pi/2,0))
        cyl((.591,0,.495),.124,.07,'#C72E40',.029,(0,pi/2,0))
