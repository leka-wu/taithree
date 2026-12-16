# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Ten small tastes of Taiwan. Coordinates in toy-space; Z is up."""
from toy import *
from math import sin, cos, atan2, sqrt, pi, tau
from random import Random

def _round_line(path, r, c):
    tube(path, r, c)
    for end in (path[0],path[-1]):
        ball(end,(2*r,)*3,c)

def _slices(loops, color, bevel=0):
    # The section loops are ordered CCW when viewed from above.
    n=len(loops[0])
    quads=[]
    for j in range(len(loops)-1):
        for i in range(n):
            p=j*n+i
            q=j*n+(i+1)%n
            quads.append((p,q,q+n,p+n))
    quads.append(tuple(reversed(range(n))))
    quads.append(tuple(range(n*(len(loops)-1),n*len(loops))))
    return mesh([v for section in loops for v in section],quads,color,bevel=bevel)

def m21():
    """Caramel milk tea with broad candy-striped straw."""
    cupbody=lathe((0,0,0),[(0,0),(.515,0),(.574,.014),(.608,.045),(.628,.097),
          (.637,.18),(.65,.351),(.656,.427),(.662,.519),(.735,1.45),(.736,1.57),(.765,1.585),(.779,1.63),
          (.78,1.78),(.752,1.82),(0,1.82)],'#EBB77B')
    for c in ['C58155','D79A61','E5AB6E']:cupbody.data.materials.append(mat(c))
    for f in cupbody.data.polygons:
        z=f.center.z
        f.material_index=1 if z<.351 else 2 if z<.427 else 3 if z<.519 else 0
    ring((0,0,1.61),.766,.019,'cream')
    cyl((0,0,1.80),.854,.13,'mint',.059)
    cyl((0,0,1.857),.775,.096,'cream',.043)
    ring((0,0,1.903),.645,.017,'mint')
    # A hand-lettered tea seal follows the cup wall.
    def cup(x,z):
        r=.6231+.0772*z
        return (x,-sqrt(r*r-x*x)-.002,z)
    tube([cup(.273*cos(tau*i/48),1.134+.268*sin(tau*i/48)) for i in range(48)],.014,'#2B8378',False,True)
    strokes=[[(-4,3),(4,3)],[(-2.2,4.45),(-2.2,2.1)],[(2.2,4.45),(2.2,2.1)],
             [(-4,-.35),(-1.9,.52),(0,2.024),(1.82,.59),(4,-.33)],
             [(-2.69,-1.21),(2.69,-1.21)],[(0,.03),(0,-4.34)],
             [(-1.35,-2.23),(-3.21,-3.6)],[(1.4,-2.23),(3.2,-3.6)]]
    for path in strokes:
        subdiv=[]
        for (x,z),(u,v) in zip(path,path[1:]):
            for j in range(7):
                q=j/7
                subdiv.append(cup(.046*(x+q*(u-x)),1.136+.046*(z+q*(v-z))))
        subdiv.append(cup(.046*path[-1][0],1.136+.046*path[-1][1]))
        tube(subdiv,.016,'#206860',False)
    for j in range(6):
        z=1.44-j*.114
        a=.83
        r=.624+.0772*z
        tube([(r*sin(u),-r*cos(u),z) for u in [a,a+.12+.109*(j%2)]],.012,'cream',False)
    for ang,z,d in [(-.733,1.201,.277),(-.733,1.442,.062),(-1.113,.827,.063),(.685,1.333,.075),(.68,.93,.055),(-.422,1.519,.067)]:
        r=.623+.0772*z
        ball((r*sin(ang),-r*cos(ang),z),(.051,.044,d),'#FFF0CA',(-.077,0,ang))
    rng=Random(21)
    for j,n in enumerate((11,8)):
        for k in range(n):
            a=tau*(k+.45*j)/n
            s=rng.uniform(.242,.276)
            z=.201+j*.203+rng.uniform(-.029,.029)
            if j==1:
                z+=.047*sin(3*a)
            rad=.552+.075*z
            ball((rad*sin(a),-rad*cos(a),z),(s,s*.81,s),
                 ('#472C30','#613732','#4A2F36')[(k+j)%3],(0,0,a))
    # The dark inset sits below the rolled rim, giving the straw a visible bore.
    slant=.247
    def on_straw(d):
        return (.232+d*sin(slant),.024,1.89+d*cos(slant))
    rot=(0,slant,0)
    cyl(on_straw(.40),.123,.93,'red',.018,rot)
    for d in (.15,.437,.725):
        cyl(on_straw(d),.125,.10,'cream',.009,rot)
    ring(on_straw(.868),.103,.020,'red',rot)
    cyl(on_straw(.868),.089,.007,'#712F39',.002,rot)
    tube([(-.49,-.17,1.908),(-.318,-.399,1.908),(-.177,-.483,1.909)],.016,'white')

def _bowl(glaze,rim):
    cyl((0,0,.105),.598,.21,glaze,.062)
    ring((0,0,.14),.58,.018,rim)
    lathe((0,0,0),[(0,.137),(.47,.137),(.582,.171),(.721,.22),
        (.858,.31),(.971,.422),(1.058,.553),(1.115,.693),
        (1.155,.846),(1.174,.981),(1.17,1.015),(1.137,1.045),
        (1.098,1.021),(1.078,.975),(1.034,.898),(.948,.717),(0,.703)],glaze)
    ring((0,0,1.018),1.132,.055,rim)
    ring((0,0,.913),1.164,.017,rim)
    def arc(a,z):
        profile=[(.858,.31),(.971,.422),(1.058,.553),(1.115,.693),(1.155,.846),(1.174,.981)]
        for j in range(1,len(profile)):
            if profile[j][1]>=z: break
        r0,z0=profile[j-1]
        r1,z1=profile[j]
        r=r0+(r1-r0)*(z-z0)/(z1-z0)+.002
        return (r*sin(a),-r*cos(a),z)
    if rim=='#CE4034':
        # Continuous red fretwork on a white roadside rice bowl.
        for j in range(16):
            a=j*tau/16
            path=[(0,.507),(.323,.507),(.323,.756),(.079,.756),(.079,.608),(.211,.608)]
            tube([arc(a+x,z) for x,z in path],.021,rim,False)
        ring((0,0,.843),1.154,.013,rim)
        ring((0,0,.418),.967,.014,rim)
    else:
        # Slightly flared blue strokes on a porcelain dessert bowl.
        for i in range(46):
            a=i*tau/46
            tube([arc(a,.38),arc(a,.52),arc(a,.69),arc(a,.835)],.018,rim)
        ring((0,0,.318),.868,.019,rim)

def m22():
    """Lu rou fan with a soy egg, radish slices and scallions."""
    _bowl('white','#CE4034')
    rng=Random(22)
    ball((0,0,.941),(2.16,2.16,.60),'cream')
    # A soft mound of rice holds a spoonful of glossy, gently folded pork.
    ball((-.103,-.101,1.117),(1.568,1.411,.354),'#813B21')
    for k,(x,y,a) in enumerate([(-.563,-.405,-.569),(-.157,-.575,-.19),(.226,-.551,.273),(.474,-.363,.623),
                                (-.532,-.085,.591),(-.176,-.196,.073),(.157,-.253,-.911),(-.226,.128,.809),(.072,.108,.243),(-.32,.37,.689),(-.658,-.004,-.611)]):
        z=1.414-.308*(x*x+y*y)
        col=('#A8502B','#8A3C24','#B76331')[k%3]
        w=.337+.139*rng.random()
        o=box((x,y,z),(w,.274,.249),col,.111,(.085,.112,a))
        for v in o.data.vertices:v.co.z+=.023*sin(v.co.x*17+.315)
        o.data.update()
        if k in (0,1,4,6,7,10):
            path=[]
            for j in range(7):
                u=w*(-.28+.56*j/6)
                v=-.04+.025*cos(17*u)
                path.append((x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+.113+.022*sin(17*u+.315)-.114*u))
            _round_line(path,.025,'#D88C51')
    for j in range(3):
        box((-.815+j*.116,.157+j*.159,1.175-.032*j),(.215,.431,.126),'#FFE261',
            .057,(.192,-.281,-.54))
    # Sliced egg with a brown soy-braised rim. Axis points up and towards the viewer.
    a=.913
    for rad,thick,d,col in [(.445,.327,0,'#9D512B'),(.416,.158,.139,'cream'),(.256,.109,.219,'#FF9A27')]:
        p=(.533,.272-d*sin(a),1.361+d*cos(a))
        cyl(p,rad,thick,col,min(.093,thick*.45),(a,0,0))
    ball((.474,.063,1.557),(.105,.033,.066),'#FFDB65',(.54,0,.22))
    for i,(x,y,z) in enumerate(((-.401,-.118,1.508),(-.239,-.171,1.533),(-.099,-.255,1.512))):
        ring((x,y,z),.061,.027,('#4EAA59','#88CB61')[i%2],(.14,.28*cos(i),i*.55))

def m23():
    """A split rice sausage with pickles and a plump red sausage."""
    rice='#F9E8C1'
    def ellipse(x,h,w,mid):
        return [(x, w*cos(i*tau/44),mid+h*sin(i*tau/44)) for i in range(44)]
    # The glutinous rice casing tapers into two tied, puckered ends.
    for sign in [-1,1]:
        rows=[]
        for x,fac in [(-1.27,.05),(-1.238,.33),(-1.16,.68),(-1.01,.93),(-.7,1),
                      (0,1.03),(.7,1),(1.01,.93),(1.16,.68),(1.238,.33),(1.27,.05)]:
            rows.append([(u,y+sign*.274*fac,z) for u,y,z in ellipse(x,.408*fac,.289*fac,.445+.076*x*x)])
        _slices(rows,rice)
    # A toasted seam on the soft rice casing.
    for sign in (-1,1):
        _round_line([(x,sign*(.571-.051*x*x),.494+.089*x*x) for x in (-.697,-.33,.08,.361,.629)],.013,'#E6BA77')
    # Slices of cucumber layered inside the slit.
    for i,x in enumerate((-.729,-.467,.238,.531,.779)):
        a=.966
        for rad,d,clr in ((.213,0,'#519046'),(.178,.021,'#C1E684')):
            cyl((x,-.319-d*sin(a),.834+d*cos(a)),rad,.05,clr,.016,(a,0,.4*sin(i)),n=28)
    for i in range(7):
        box(((i-3)*.217,.235,.837),(.183,.164,.178),'#B1B542',.062,(.22,i,.51))
    # Roasted Taiwanese sausage: continuous skin, small knots, fat and grill spots.
    prof=[(-1.196,.026),(-1.156,.119),(-1.089,.199),(-.936,.259),(-.633,.284),
            (-.27,.302),(.0,.301),(.45,.283),(.725,.268),(.935,.247),(1.078,.2),(1.164,.096),(1.2,.032)]
    _slices([ellipse(x,r,r,.921+.097*x*x) for x,r in prof],'#B93E28')
    for sign in [-1,1]:
        ball((sign*1.216,0,1.06),(.126,.116,.118),'#8E3926')
    _round_line([(x,-.11,1.198+.049*x*x) for x in (-.621,-.453,-.283,.021,.279)],.017,'#ED8353')
    for x in (-.747,.163,.396,.635,.849):
        pts=[]
        for i in range(6):
            a=-1.18+.154*i
            u=x+(i-2.5)*.022
            r=.292-.05*u*u
            pts.append((u,r*sin(a),.921+.097*u*u+r*cos(a)))
        tube(pts,.023,'#822717')
    # Cream paper wraps around one end, leaving the other end visible.
    def sleeve(a,t,dr=0):
        x=-1.37+(.937+.091*sin(a*2))*t
        # The bottom of the folded sleeve is broad and rests against the rice.
        sa,ca=sin(a),cos(a)
        y=(.638+dr)*ca
        z=.619+.065*x*x+(.671+dr)*sa
        if sa<0:
            y=(.638+dr)*((1 if ca>=0 else -1)*abs(ca)**.72)
            z=.619+.065*x*x+(.604+dr)*(-abs(sa)**.52)
        return (x,y,z)
    _slices([[sleeve(i*tau/64,t,dr) for i in range(64)] for t,dr in
        [(0,-.013),(0,0),(.5,.003),(1,0),(1,-.013),(.5,-.013),(.002,-.013)]],'white')
    for t in (.116,.167,.868):
        tube([sleeve(i*tau/64,t,.003) for i in range(64)],.011,'#CD382A',False,True)
    for j in range(10):
        a=j*tau/10
        tube([sleeve(a+da,t,.007) for da,t in [(0,.309),(.202,.518),(0,.736),(-.202,.518)]],.015,'#CE452B',False,True)

def m24():
    """A pair of amber filled pineapple cakes."""
    # A pineapple relief is pressed into the rear cake, like a pastry stamp.
    box((-.247,.369,.697),(1.54,1.142,1.393),'#E59439',.231,(0,0,-.176))
    box((-.247,.369,1.332),(1.328,.975,.159),'#F8B854',.079,(0,0,-.176))
    def top(u,v,h=1.413):
        return (-.247+u*cos(-.176)-v*sin(-.176),.369+u*sin(-.176)+v*cos(-.176),h)
    tube([top(.247*cos(t),.261*sin(t)-.081) for t in (tau*i/44 for i in range(44))],.023,'#CF7930',cyclic=True)
    for side in (-1,1):
        for v in (-.101,.007,.1):
            _round_line([top(x,side*x*.665+v-.087) for x in (-.171,0,.171)],.015,'#DA8B34')
        _round_line([top(0,.18),top(.074*side,.266),top(.183*side,.322)],.032,'#CF7930')
    _round_line([top(0,.18),top(0,.377)],.031,'#CF7930')
    # The near half presents a cross section, with an inner layer of pale shortcrust.
    box((.263,-.498,.556),(1.658,.922,1.112),'#EBA24D',.168)
    box((.263,-.93,.559),(1.564,.237,1.038),'#FFE199',.117)
    box((.263,-1.014,.554),(1.246,.184,.742),'#F9AE23',.090)
    for i,(x,z) in enumerate([(-.141,.627),(-.055,.488),(.206,.751),(.392,.387),(.39,.601)]):
        _round_line([(x,-1.109,z),(x+.118,-1.112,z+.029),(x+.284,-1.103,z-.007)],.022,'#FFD366')
    # A fine scorching on both upper edges.
    for y in (-.805,-.263):
        _round_line([(-.374,y,1.11),(.252,y,1.11),(.911,y,1.11)],.011,'#CA762F')
    for x,y,z,s in [(-.881,-.647,.078,.159),(-.771,-.875,.055,.11),(-1.013,-.813,.04,.08)]:
        box((x,y,z),(s,s,s),'#F2BC60',.035,(.1,.07,x))

def m25():
    """Tangyuan and split peanuts, plus a porcelain spoon."""
    _bowl('#F2F9F4','#357CA3')
    cyl((0,0,.953),1.074,.12,'#F2D19B',.033)
    for i,(x,y,r) in enumerate([(-.674,-.437,.23),(-.184,-.67,.225),(.339,-.625,.226),(.704,-.302,.198),
                        (-.788,.068,.202),(-.274,-.159,.26),(.194,-.13,.19),(-.533,.552,.215),
                        (-.061,.675,.211),(-.115,.272,.154),(.667,.37,.211)]):
        ball((x,y,1.023),(2*r,2*r,r*1.95),('pink','white')[i%2])
    for i,(x,y) in enumerate([(-.458,.257),(.129,-.352),(.049,-.745),(.577,-.013),(-.449,-.626),(-.774,.313),(.288,.743),(-.492,-.35)]):
        a=1.782*i
        ball((x,y,1.042),(.208,.132,.089),'#E4AD65',(0,.079,a))
        tube([(x+u*cos(a),y+u*sin(a),1.077+.01*cos(19*u)) for u in (-.071,0,.071)],.009,'#BB722C')
    # Curved spoon held against the rear rim.
    _round_line([(.482,.254,1.142),(.785,.413,1.24),(1.165,.639,1.528),(1.627,.703,1.746)],.097,'white')
    ball((1.578,.703,1.733),(.375,.252,.181),'white',(0,-.369,.086))
    ball((.424,.208,1.164),(.791,.586,.197),'white',(0,-.133,.34))
    ball((.391,.208,1.24),(.613,.424,.122),'#F2D19B',(0,-.133,.34))
    ball((.421,.182,1.397),(.45,.45,.45),'pink')
    _round_line([(.871,.463,1.394),(1.172,.63,1.618),(1.468,.689,1.759)],.017,'#357CA3')
    ball((1.561,.699,1.805),(.154,.077,.044),'#357CA3',(0,-.369,.086))

def m26():
    """Pressed rice cake on a curved leaf, with hand-pressed petals."""
    def xyz(u,v):
        w=max(0.0,1-u*u)**.69
        y=.985*v*w
        return (1.456*u,y,.074+.246*u*u+.142*y*y+.056*cos(6*u)*y*y)
    # Two surfaces joined at their rolled edges.
    verts=[];fs=[]
    m,n=36,12
    for layer in (0,1):
        for i in range(m+1):
            u=-.997+1.994*i/m
            for j in range(n+1):
                v=-1+2*j/n
                x,y,z=xyz(u,v)
                verts.append((x,y,z-.068*layer))
    count=(m+1)*(n+1)
    for i in range(m):
        for j in range(n):
            k=i*(n+1)+j
            f=(k,k+n+1,k+n+2,k+1)
            fs.extend([f,tuple(x+count for x in reversed(f))])
    perim=([i*(n+1) for i in range(m)]+[m*(n+1)+j for j in range(n)]+
        [i*(n+1)+n for i in range(m,0,-1)]+list(range(n,0,-1)))
    for j,k in enumerate(perim):
        p=perim[j-1]
        fs.append((p,p+count,k+count,k))
    mesh(verts,fs,'#498651')
    tube([xyz(-.976+i*.122,0) for i in range(17)],.026,'#96C65B')
    for d in (1,-1):
        for i in range(-3,4):
            tube([xyz(i*.192+q*.232,d*q*.955) for q in (0,.3,.6,1)],.013,'#84BE60')
    stamp=set(bpy.data.objects)
    lathe((0,0,0),[(0,.09),(.514,.108),(.744,.19),(.825,.256),(.873,.394),
                   (.893,.587),(.866,.729),(.809,.862),(.703,.951),(.578,1.011),
                   (.325,1.035),(0,1.036)],'#719B43')
    # Petal rosette, reminiscent of a stamped mould.
    for i in range(10):
        a=tau*i/10
        ball((.491*cos(a),.491*sin(a),1.012),(.377,.152,.092),'#9DC353',(0,.182,a))
    cyl((0,0,1.037),.234,.064,'#BFD569',.026)
    for i in range(5):
        a=tau*i/5
        ball((.133*cos(a),.133*sin(a),1.084),(.202,.156,.087),'cream',(0,0,a))
    ball((0,0,1.107),(.157,.157,.093),'yellow')
    ring((0,0,1.016),.327,.028,'#9DBC52')
    # A carved seal around the edge.
    for j in range(24):
        a=tau*j/24
        points=[(.701*cos(a-.038),.701*sin(a-.038),.95),
                (.752*cos(a),.752*sin(a),.918),
                (.816*cos(a+.028),.816*sin(a+.028),.852)]
        tube(points,.024,'#A3BD50')
    for z,r in ((.361,.869),(.439,.883)):
        ring((0,0,z),r,.018,'#9BB950')
    for o in set(bpy.data.objects)-stamp:
        o.matrix_basis=Matrix.Translation((0,0,.052))@Matrix.Diagonal((1.085,1.085,.680,1))@o.matrix_basis

def m27():
    """One wheel cake upright, one slightly ajar to show the beans."""
    # A toasted outer disk over a pale baking seam.
    for j in (0,1):
        x,y,z=(-.511,.219,.812) if j==0 else (.599,-.358,.431)
        angle=pi/2 if j==0 else 0
        rot=(angle,0,0)
        def pos(d):
            return (x,y-d*sin(angle),z+d*cos(angle))
        r=.832 if j==0 else .742
        for sign in (-1,1):
            d=.17 if j==0 else .253
            cyl(pos(sign*d),r,.335,'#E69948',.086,rot)
            cyl(pos(sign*(d+.14)),r*.888,.089,'#F1B456',.044,rot)
            ring(pos(sign*(d+.186)),r*.726,.013,'#CB8036',rot)
        if j==0:
            # One bean silhouette pressed into the crust.
            for k in (-1,1):
                ball((x+.062*k,y-d-.191,z+.108*k),(.357,.042,.306),'#BE672C',(0,.302,0))
            _round_line([(x-.071,y-d-.211,z-.174),(x+.048,y-d-.216,z-.058),(x-.039,y-d-.217,z+.105)],.024,'#EEA85D')
        if not j:
            cyl(pos(0),r+.013,.099,'#FFDB8D',.044,rot)
        else:
            cyl(pos(0),r-.036,.223,'#823745',.073,rot)
            rows=[]
            for dz,r in [(-.118,.638),(-.058,.719),(.047,.741),(.125,.665)]:
                rows.append([(x+cos(a)*r*(1+.026*cos(7*a)),y+sin(a)*r*(1+.026*cos(7*a)),z+dz+.024*sin(7*a)) for a in [tau*k/64 for k in range(64)]])
            _slices(rows,'#91384B')
            # Two embossed beans on the toasted crust.
            for i in (-1,1):
                ball((x+i*.091,y,z+.444),(.17,.28,.047),'#A85237',(0,0,-.62*i))

def m28():
    """A three-flavour popsicle with fluted sides."""
    box((0,0,.502),(.356,.195,1.004),'#D99855',.097)
    ball((-.043,-.094,.353),(.055,.029,.376),'#F4C382')
    def section(w,d,z):
        # Three pressed grooves make four vertical ribs on each side.
        row=[]
        for sign in [1,-1]:
            for k in range(65):
                u=sign*(1.-k/32.)
                x=w*u
                roundside=sqrt(max(0,1-((abs(u)-.79)/.21)**2)) if abs(u)>.79 else 1.
                modulation=.972-.241*max(0,cos(4*pi*u))**2 if abs(u)<.79 else .972
                if k in (0,64):continue
                row.append((x,sign*d*roundside*modulation,z))
        return row
    bands=[('#F69852',[(.463,.191,.751),(.506,.238,.763),(.548,.266,.817),(.555,.28,.882),(.555,.28,1.368)]),
           ('#974B52',[(.555,.28,1.366),(.555,.28,2.055)]),
           ('#FFF2D1',[(.555,.28,2.053),(.555,.28,2.587),(.539,.268,2.663),(.498,.238,2.711),(.437,.192,2.732)])]
    for col,steps in bands:
        _slices([section(w,d,z) for w,d,z in steps],col)
    # Soft drips from the top layer held in front of the mould flutes.
    for x,lower in [(-.407,1.824),(-.327,1.963),(.139,1.912)]:
        _round_line([(x,-.247,2.063),(x,-.254,lower)],.051,'#FFF2D1')
        ball((x,-.254,lower),(.114,.086,.147),'#FFF2D1')
    _round_line([(-.426,-.264,2.323),(-.426,-.264,2.528),(-.404,-.256,2.633)],.017,'white')
    for x,length in [(.39,.161),(-.139,.088)]:
        _round_line([(x,-.251,1.406),(x,-.253,1.367-length)],.037,'#974B52')
    for i in range(3):
        x=-.365+.256*i
        tube([(x,-.252,.893),(x,-.252,1.08+.058*cos(i*3))],.01,'#FFA963')

def m29():
    """Wrapped rice dumpling. Rounded folded leaves and a tied cotton bow."""
    profile=[(.048,.646,.582),(.068,.854,.728),(.137,1.024,.797),
             (.246,1.091,.839),(.382,1.096,.844),(.568,1.036,.801),
             (.785,.939,.731),(1.058,.791,.637),(1.314,.632,.521),
             (1.526,.466,.407),(1.671,.337,.304),(1.758,.223,.215),
             (1.803,.121,.109),(1.817,.057,.041)]
    def point(z,a,dr=0):
        k=next((i for i in range(1,len(profile)) if profile[i][0]>=z),len(profile)-1)
        z0,x0,y0=profile[k-1]
        z1,x1,y1=profile[k]
        t=(z-z0)/(z1-z0)
        x=x0+t*(x1-x0)+dr
        y=y0+t*(y1-y0)+dr
        # Taper the rear into a soft triangular point.
        return (x*sin(a)*(1+.245*cos(a)),y*(-cos(a)+.047*sin(a)**2),z)
    def loop(z,dr=0):
        return [point(z,tau*i/64,dr) for i in range(64)]
    _slices([loop(z) for z,x,y in profile],'#9B9C43')
    # Overlap the lower sheet along a diagonal fold.
    def edge(a):
        return .49+.231*sin(a-.197)
    _slices([loop(z,.02) for z in (.051,.068,.137,.246)]+
            [[point(.246+(edge(i*tau/64)-.246)*j/8,i*tau/64,.024)
              for i in range(64)] for j in range(1,9)],
            '#475E36')
    tube([point(edge(i*tau/48),i*tau/48,.021) for i in range(48)],.023,'#B6C558',cyclic=True)
    for j in range(3):
        tube([point(.437+.056*j+.077*i,-1.604+.135*i,.008) for i in range(16)],.012,'#9BAC4D')
    tube([point(z,1.564-.138*(z-.347),.021) for z,_,_ in profile[1:-1]],.023,'#B1CD6F')
    # Folded second panel and parallel bamboo veins across the front.
    verts=[];quads=[]
    for i in range(21):
        a=-1.60+.154*i
        bot=edge(a)
        top=bot+.451+.186*cos(1.81*a+.587)
        for j in range(8):
            z=bot+(top-bot)*j/7
            verts.append(point(z,a,.011))
            k=len(verts)-1
            if j>0 and i>0:
                quads.append([k-9,k-1,k,k-8])
    mesh(verts,quads,'#687D37')
    for j in range(5):
        tube([verts[i*8+j+3] for i in range(21)],.006 if j<4 else .015,
             '#87994D' if j<4 else '#BAC769',False)
    for j in range(3):
        tube([point(.147+.05*j+.095*i/25,-1.54+.154*i,.021) for i in range(25)],.007,
             '#778D44',False)
    # Doubled cotton cord hugs the folded top, tied into two loops.
    for i in (0,1):
        tube([point(1.186+.078*i+.034*sin(j*tau/40),j*tau/40,.032)
              for j in range(40)],.041,'cream',cyclic=True)
    # One long tie sweeps diagonally across the overlapping folds.
    tube([point(z,.238-.594*(1.234-z),.047) for z in (.096,.139,.252,.386,.59,.779,.931,1.053,1.229)],.039,'cream')
    for a in (1.096,4.24):
        pts=[point(z,a,.033) for z,w,d in profile[1:9]]
        tube(pts,.039,'cream')
    tube([point(.07,1.096,.029),(.597,-.25,.031),(-.438,.15,.023),point(.07,4.24,.029)],.039,'cream')
    x,y,z=point(1.207,.386,.074)
    for s in (-1,1):
        tube([(x,y,z),(x+.219*s,y-.043,z+.212),(x+.343*s,y-.06,z+.18),
              (x+.322*s,y-.06,z+.054),(x+.176*s,y-.078,z+.016),(x,y,z)],
             .037,'cream',cyclic=True)
        _round_line([(x,y,z),(x+.102*s,y-.108,z-.103),(x+.245*s,y-.18,z-.25)],.038,'cream')
    ball((x,y-.069,z),(.191,.153,.155),'#F9D497')

def m30():
    """Paper pouch with crimped rim and skewered sweet-potato puffs."""
    def shell(w,d,z,zig=0):
        pts=[]
        for j in range(4):
            a0=j*pi/2
            for i in range(10):
                angle=a0+i*pi/20
                # A softly squared cross section with a softly zigzagged rim.
                def sq(a):
                    return (1 if a>=0 else -1)*abs(a)**.4
                x=w*sq(cos(angle))
                y=d*sq(sin(angle))
                pts.append((x,y,z+zig*((i%2)-.5)))
        return pts
    _slices([shell(.542,.356,.03),shell(.614,.419,.085),shell(.636,.434,.15),
             shell(.766,.542,1.11),shell(.795,.572,1.328,.09),shell(.753,.533,1.328,.09),
             shell(.725,.512,1.087),shell(.662,.45,.826)],'cream')
    # Dual accent stripes wrap completely around the pouch.
    for z,clr in ((.222,'red'),(.307,'orange'),(1.079,'red')):
        w=.637+.135*(z-.15)
        d=.434+.112*(z-.15)
        tube(shell(w+.004,d+.006,z),.026,clr,cyclic=True)
    # Hand-drawn 地瓜球 in red ink. The lettering bends around the paper pouch.
    chars=[
        [[(1,7),(4,7)],[(2.5,9),(2.5,2.5)],[(.7,2),(4,3.7)],[(4.3,5),(9.3,7.8),(9.1,4.6),(8.4,4.6)],
          [(7.1,9.6),(7.1,2.9)],[(5,8),(5,2.4),(5.4,1.2),(9,1.2),(9.6,2.5)]],
        [[(9,9.3),(6.5,8.6),(2.46,8.3),(2.46,4.8),(2,2.3),(.94,.7)],
          [(4.52,8.5),(4.52,1.5),(6.85,2.4)],[(6.28,3.3),(7.34,1.3)],
          [(6.4,8.6),(7.21,5.2),(8.49,2.3),(9.74,1.07)]],
        [[(.4,8.4),(3.7,8.4)],[(.7,5.5),(3.7,5.5)],[(2.13,8.4),(2.13,2.3)],[(.4,1.85),(4.4,3.55)],
          [(4.1,7.5),(9.76,7.5)],[(6.44,9.4),(6.44,1.13),(5.45,1.13)],[(8.03,9.28),(8.91,8.47)],
          [(4.31,6.49),(5.4,5.25)],[(5.62,4.1),(3.48,1.76)],[(9.38,6.52),(7.9,4.99)],
          [(6.6,6.6),(7.73,3.48),(9.8,1.48)]]]
    def ink(u,v,q):
        x=(q-1)*.377+.035*(u-5)
        z=.693+.042*(v-5)
        w=.637+.135*(z-.15)
        d=.434+.112*(z-.15)
        return (x,-d*(1-abs(x/w)**5)**.2-.007,z)
    for j,char in enumerate(chars):
        for stroke in char:
            tube([ink(u,v,j) for u,v in stroke],.016,'#D43828',False)

    puffs=[(-.481,.237,1.267,.268),(.018,.214,1.279,.279),(.468,.21,1.279,.272),
        (-.484,-.246,1.307,.272),(-.024,-.242,1.302,.263),(.457,-.244,1.368,.29),
        (-.309,-.013,1.666,.299),(.253,.032,1.665,.282),(-.044,.272,1.694,.27),
        (.075,-.129,2.028,.281)]
    for i,(x,y,z,r) in enumerate(puffs):
        c=('#F6AB29','#F6B53F','#9F5588','#F8912A','#B9668D','#FFBC3E',
           '#FFB328','#F59527','#A35672','#FFBB3E')[i]
        if i==9:
            # A split puff reveals a hollow, thin and crisp shell.
            # Fold the cut edge irregularly toward the hollow centre.
            def scallop(t,r,z,k):
                return (x+r*cos(t),y+r*sin(t)*.704-z*.711,z*.702+.711*r*sin(t)+2.013+k*.023*cos(5*t))
            _slices([[scallop(t,u,v,k) for t in (tau*q/44 for q in range(44))] for u,v,k in [(.03,-r,0),(.124,-.253,0),(.229,-.168,0),(.27,-.077,0),(.28,.009,0),(.251,.107,.17),(.202,.171,.84),(.141,.198,1),(.119,.179,.491),(.142,.14,.664),(.19,.039,.043),(.161,-.071,0),(.1,-.121,0),(.03,-.136,0)]],c)
        else:ball((x,y,z),(2*r,1.94*r,2*r),c)
        if i in (3,5,6,7):
            ball((x-.089,y-r*.806,z+r*.461),(.107,.052,.066),'#FFDE81',(.45,-.257,0))
    _round_line([(.141,-.134,2.016),(.489,-.022,2.655)],.042,'#CA8A46')
    ball((.477,-.026,2.626),(.125,.124,.23),'#F0BE74',(-.133,.482,0))
