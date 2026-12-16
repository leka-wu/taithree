# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""School supplies and everyday classroom props, drawn directly from primitives."""
from toy import *

ink='254968'
aqua='2DAFA8'
sky='87D8DE'
rose='F26755'
lemon='FFCC41'
sunset='F49437'
paper='FFF7E2'
milk='FFFDF6'
wood='F1C491'
metal='B9CDD6'
slate='668396'
jade='217B78'
peach='FFA092'
charcoal='38395A'
across=(0,pi/2,0)
front=(pi/2,0,0)

def between(p,q,r,c,b=.012,n=24):
    a,bp=Vector(p),Vector(q)
    v=bp-a
    return cyl((a+bp)*.5,r,v.length,c,b,v.to_track_quat('Z','Y').to_euler(),n)

def poly(points,z,t,c,b=.02):
    n=len(points)
    verts=[(x,y,z+a) for a in (-t*.5,t*.5) for x,y in points]
    return mesh(verts,[list(reversed(range(n))),list(range(n,2*n))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],c,b)

def slab(x,y,z,w,d,h,c,r=.03,a=0):
    return box((x,y,z),(w,d,h),c,r,(0,0,a))

def wheel(x,y,z,r,h,c,b=.02,rot=Z,n=40):
    return cyl((x,y,z),r,h,c,b,rot,n)

def tick(x,y,z,a,length,t,c):
    return slab(x,y,z,length,t,t,c,t*.44,a)

def m111():
    # Upright lid, inset timetable, working side and a bottom flap.
    for z,t,c,w,d,b in [(.065,.13,ink,2.52,1.12,.06),(.16,.11,'3E99AD',2.52,1.12,.05),(.27,.19,sky,2.54,1.13,.085),(.34,.09,paper,2.35,.98,.042)]:
        slab(0,0,z,w,d,t,c,b)
    for x in (-.81,.81):
        wheel(x,.51,.37,.093,.66,aqua,.02,across)
    slab(0,.524,.887,2.52,.169,1.116,ink,.08)
    slab(0,.443,.9,2.4,.083,.992,'52B6C7',.04)
    slab(-.28,.385,.9,1.55,.052,.775,paper,.023)
    for i in range(5):
        slab(-.87+.295*i,.353,1.194,.263,.013,.105,[rose,lemon,aqua,'78B7E5','B28FD7'][i],.006)
    for i in range(4):
        slab(-.722+.295*i,.351,.848,.016,.011,.534,'90BBBD',.005)
    for i in range(4):
        slab(-.28,.351,.68+.12*i,1.47,.011,.015,'90BBBD',.005)
    # Stencil sun rising over two hills on the memo panel.
    wheel(.8,.385,1.012,.158,.038,lemon,.018,front)
    for x,z,w,h,c in [(.754,.806,.35,.303,jade),(.947,.762,.37,.22,'88DA9C')]:
        ball((x,.365,z),(w,.066,h),c)
    for j in range(2):
        x=(-1,1)[j]
        slab(.04,-.586,.242,.527,.042,.151,ink,.02)
        slab(.04+x*.124,-.617,.236,.145,.043,.076,(lemon,rose)[j],.02)
    slab(.04,.359,1.358,.52,.13,.102,lemon,.05)
    for j in range(4):
        y=-.313+.196*j
        wheel(-.165,y,.468,.073,1.498,[lemon,rose,'6EB1E6',aqua][j],.017,across,n=12)
        wheel(.526,y,.468,.075,.038,milk,.007,across,n=16)
        cone((-1.005,y,.468),.02,.073,.192,wood,.006,across,16)
        cone((-1.131,y,.468),.006,.022,.071,charcoal,.004,across,16)
    for x in (-.598,.28):
        slab(x,-.014,.519,.116,.859,.091,'47B6BA',.037)
    slab(.822,.055,.472,.34,.51,.198,milk,.054)
    slab(.825,.062,.481,.36,.312,.206,'6995D5',.049)
    slab(.821,.056,.584,.261,.123,.018,paper,.008)
    slab(1.078,0,.46,.098,.923,.139,aqua,.04)
    for j in range(2):
        slab(-.268,-.445+j*.862,.45,1.811,.052,.158,'6AC5CA',.025)

def m112():
    for x in (-.466,.466):
        for y in (-.436,.436):
            wheel(x,y,.067,.099,.13,ink)
    slab(0,0,1.009,1.479,1.236,1.799,'37A99D',.251)
    slab(0,-.526,1.015,1.398,.325,1.688,jade,.157)
    slab(0,-.608,1.37,1.264,.327,.873,'74DCC7',.161)
    wheel(0,-.734,1.362,.309,.233,ink,.045,front)
    wheel(0,-.846,1.362,.26,.103,paper,.034,front)
    wheel(0,-.904,1.362,.148,.043,'293D50',.018,front)
    ring((0,-.928,1.362),.148,.026,metal,front)
    slab(0,-.594,.602,1.288,.396,.756,'A9DBE6',.154)
    for j in range(3):
        slab(.294+.088*j,-.797,.562,.042,.057,.232,'6998AC',.018)
    # Corner tab on the drawer.
    slab(-.461,-.796,.722,.153,.076,.239,'56B7B8',.036)
    slab(-.46,-.827,.738,.114,.097,.169,lemon,.032)
    for i in range(3):
        slab(.716,0,.878+.179*i,.061,.583,.083,jade,.029)
    wheel(0,.61,1.383,.321,.221,slate,.026,front)
    wheel(0,.771,1.383,.228,.211,lemon,.046,front)
    # A wide, off-centre crank silhouette remains visible from the front.
    between((0,.817,1.383),(1.018,.817,.921),.105,lemon,.044)
    wheel(1.018,.875,.921,.15,.211,lemon,.047,front)
    wheel(1.018,1.11,.921,.129,.388,ink,.058,front)
    wheel(1.018,1.311,.921,.097,.054,rose,.022,front)
    for i in (-1,1):
        box((.257*i,-.381,1.904),(.216,.317,.207),lemon,.096,(0,i*.211,0))

def m113():
    # Two double-ended checking pencils, freshly sharpened to different lengths.
    for j,(x,y,a) in enumerate([(0,.159,.226),(.123,-.246,.071)]):
        u=Vector((cos(a),sin(a),0));o=Vector((x,y,.121))
        r=.116 if j==0 else .107
        for i in (-1,1):
            f=(.936 if j==0 else .762)
            d=u*i
            col=('225EAC' if i*(-1 if j else 1)>0 else 'EB3E39')
            between(o,o+f*d,r,col,.006,8)
            q=o+f*d
            cone(q+d*.101,r,.033,.21,wood,.008,d.to_track_quat('Z','Y').to_euler(),20)
            cone(q+d*.258,.035,.007,.114,col,.005,d.to_track_quat('Z','Y').to_euler(),18)
        if j==0:
            box(o+u*.435+Vector((0,0,.097)),(.439,.102,.035),paper,.015,(0,0,a))
            box(o+u*.432+Vector((0,0,.113)),(.308,.024,.012),slate,.005,(0,0,a))

def m114():
    # Sectioned barrel. Three removable cores explain the push-through mechanism.
    wheel(.074,.112,.139,.129,1.912,'6ACCC4',.029,across)
    for j in range(6):
        x=-.697+j*.263
        wheel(x,.112,.139,.131,.018,'47BCAE',.008,across,28)
        slab(x+.123,.112,.263,.133,.063,.03,'B8EAD3',.015)
    wheel(-.824,.112,.139,.136,.158,ink,.027,across)
    cone((-.981,.112,.139),.066,.129,.194,'7BB6DC',.017,across)
    def tip(x,y,z):
        cone((x-.088,y,z),.009,.045,.127,'50475D',.007,across,20)
        wheel(x+.044,y,z,.069,.179,paper,.018,across,n=24)
        wheel(x+.094,y,z,.073,.046,sky,.012,across,n=24)
    tip(-1.051,.112,.139)
    # Matching clip cap at the opposite end.
    wheel(.794,.112,.139,.143,.627,ink,.042,across)
    wheel(.491,.112,.139,.152,.052,lemon,.019,across)
    wheel(1.101,.112,.139,.107,.079,rose,.024,across)
    tube([(1.011,.076,.206),(.953,.035,.303),(.78,.032,.317),(.39,.032,.317),(.303,.033,.285)],.035,'548FD0')
    for j in range(3):tip(-.558+.34*j,-.16,.077)

def m115():
    # Rounded paper sleeve with a sliding vinyl block.
    slab(0,0,.332,2.155,1.08,.646,milk,.169)
    slab(.182,0,.337,1.297,1.138,.681,'2367AC',.133)
    for x,c,w in [(-.378,sky,.086),(.687,aqua,.136)]:
        slab(x,0,.337,w,1.141,.687,c,.035)
    slab(.135,0,.673,.804,.68,.048,paper,.021)
    slab(.124,-.569,.35,.691,.021,.208,paper,.01)
    for x in (-.104,.121,.346):
        slab(x,-.586,.35,.133,.018,.073,'EB794E',.009)
    # Decorative paper airplane drawn from the fold lines.
    poly([(-.186,.147),(.461,.21),(.163,-.26),(.092,-.039)],.716,.034,rose,.011)
    poly([(-.113,-.262),(.094,-.039),(.439,.191)],.739,.021,lemon,.005)
    for x in (-.94,-.802,-.665):
        tick(x,-.18,.66,-.21,.062,.024,slate)

def m116():
    # Shell and two unlike-sized spools with a visible strip of white tape.
    boundary=[(-1.069,-.309),(-.754,.159),(-.593,.253),(.032,.485),(.344,.535),(.616,.491),(.799,.37),(.918,.16),(.928,-.108),(.847,-.31),(.68,-.446),(.444,-.501),(-.737,-.501),(-.952,-.452)]
    poly(boundary,.208,.395,'2E909D',.112)
    poly([(x*.955,y*.956) for x,y in boundary],.383,.218,'79DADE',.081)
    poly([(x*.89+.03,y*.823) for x,y in boundary],.468,.097,'D3F4E8',.042)
    strip=[(-1.225,-.312,.519),(-.54,-.413,.522),(.343,-.414,.522),(.655,-.26,.522),(.763,.002,.522),(.586,.34,.522),(.287,.391,.522),(-.472,.09,.522),(-.612,-.13,.522),(-1.226,-.311,.519)]
    tube(strip,.027,milk)
    for x,y,r,c in [(.36,.012,.367,rose),(-.391,-.141,.198,lemon)]:
        wheel(x,y,.53,r,.051,c,.024)
        wheel(x,y,.557,r*.732,.036,paper,.016)
        wheel(x,y,.579,r*.434,.036,c,.016)
        wheel(x,y,.598,r*.268,.025,'973D31' if c==rose else 'B5852D',.011)
        for i in range(5):
            a=i*tau/5
            tick(x+r*.589*cos(a),y+r*.589*sin(a),.583,a,r*.263,.029,c)
    poly([(-1.301,-.263),(-.853,-.034),(-.928,-.427),(-1.306,-.387)],.222,.264,'89C3C8',.041)
    slab(-1.282,-.322,.23,.097,.154,.341,milk,.035)
    between((-1.274,-.312,.326),(-1.225,-.312,.519),.027,milk)
    for i in range(3):
        slab(.412+.081*i,-.467,.222,.041,.096,.17,jade,.019)

def m117():
    # Open triangular frame with graduation marks.
    out=[(-1.18,-.683),(.664,-.683),(-1.18,.913)]
    aperture=[(-.956,-.468),(.059,-.468),(-.956,.428)]
    vs=[(x,y,h) for h in (.012,.123) for x,y in out+aperture]
    faces=[]
    for i in range(3):
        j=(i+1)%3
        faces.extend([(i,i+6,j+6,j),(i+3,j+3,j+9,i+9),(i,j,j+3,i+3),(i+6,i+9,j+9,j+6)])
    mesh(vs,faces,sky,.021)
    for i in range(21):
        x=-1.114+i*.0795
        ln=.123 if i%5==0 else .07
        slab(x,-.669+ln*.5,.13,.015,ln,.012,ink,.005)
    for i in range(16):
        y=-.483+i*.0795
        ln=.123 if i%5==0 else .07
        slab(-1.168+ln*.5,y,.13,ln,.016,.012,ink,.005)
    # Half-circle protractor.
    origin=(.544,-.328)
    def arc(a,r):return (origin[0]+r*cos(a),origin[1]+r*sin(a))
    pts=[arc(i*pi/48,.752) for i in range(49)]+[arc(i*pi/48,.499) for i in reversed(range(49))]
    poly(pts,.206,.125,lemon,.029)
    slab(origin[0],origin[1],.206,1.507,.14,.126,lemon,.044)
    for i in range(1,36):
        a=pi*i/36
        ln=.148 if i%6==0 else .101 if i%2==0 else .064
        tick(*arc(a,.719-ln*.5),.273,a,ln,.015,ink)
    tick(*origin,.271,0,1.403,.014,ink)
    wheel(*origin,.264,.078,.031,rose,.015)

def m118():
    # Two metal legs and a short blue lead holder.
    hinge=Vector((0,.701,.166))
    for i in (-1,1):
        end=Vector((i*.575,-1.156,.132))
        d=(end-hinge).normalized()
        between(hinge,hinge+d*1.635,.075,metal,.022)
        between(hinge+d*.382,hinge+d*.904,.085,slate,.024)
        between(hinge+d*1.396,hinge+d*1.623,.094,ink,.017)
        if i==-1:
            between(hinge+d*1.596,end,.032,slate,.009)
            cone(end-d*.117,.061,.016,.233,metal,.008,d.to_track_quat('Z','Y').to_euler(),24)
        else:
            between(end-d*.812,end-d*.206,.124,'468FDB',.034)
            between(end-d*.86,end-d*.789,.109,lemon)
            between(end-d*.497,end-d*.419,.133,lemon)
            cone(end-d*.132,.084,.021,.198,'5887B9',.011,d.to_track_quat('Z','Y').to_euler(),24)
            between(end-d*.066,end,.024,'342E3E')
            pt=end-d*.454
            wheel(pt.x,pt.y,.278,.089,.143,ink,.021)
            wheel(pt.x,pt.y,.35,.066,.044,lemon)
    between((0,.794,.155),(0,1.175,.155),.081,ink)
    for y in [.962,1.026,1.09,1.154]:
        wheel(0,y,.155,.099,.043,'498DBF',.019,front)
    wheel(0,.692,.154,.243,.284,'468FDB',.074)
    wheel(0,.692,.302,.137,.057,paper,.027)
    wheel(0,.692,.34,.082,.052,slate,.024)
    tick(0,.692,.371,.128,.105,.014,ink)

def m119():
    # The two leaves are separate solids. Loop openings are real.
    for sign,c in [(-1,'389ABF'),(1,sky)]:
        z=.162+sign*.042
        a=sign*.434
        P=lambda x,y:(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a))
        cx,cy=P(0,-.853)
        loop=[(cx+.26*cos(t)*cos(a)-.315*sin(t)*sin(a),cy+.26*cos(t)*sin(a)+.315*sin(t)*cos(a),z) for t in (tau*i/30 for i in range(30))]
        tube(loop,.091,c,True,True)
        poly([P(x,y) for x,y in [(-.082,-.497),(.082,-.497),(.138,-.085),(.119,.063),(.084,1.039),(.048,1.11),(-.015,1.13),(-.085,1.08),(-.127,.108),(-.14,-.067)]],z,.079,metal,.018)
        poly([P(x,y) for x,y in [(-.159,-.584),(.16,-.584),(.114,-.315),(.09,-.179),(-.103,-.179)]],z,.131,c,.05)
        tick(*P(.077,.609),z+.036,a+pi/2,.86,.021,'EAF7FA')
    wheel(0,0,.18,.116,.293,'F5B841')
    wheel(0,0,.331,.075,.032,paper)
    tick(0,0,.347,.38,.09,.013,slate)

def m120():
    wheel(-.22,0,.99,.395,1.675,paper,.049)
    wheel(-.22,0,.231,.411,.167,'DA582F',.035)
    wheel(-.22,0,.131,.363,.139,sunset,.024)
    wheel(-.22,0,.078,.353,.14,rose,.024)
    for j in range(16):
        a=tau*j/16
        wheel(-.22+.35*cos(a),.35*sin(a),.089,.018,.103,'DD5138',.006,n=12)
    wheel(-.22,0,1.028,.407,1.272,lemon,.025)
    wheel(-.22,0,1.49,.412,.26,'DE4E35',.022)
    wheel(-.22,0,.533,.41,.216,'F79A2C',.02)
    wheel(-.22,0,1.847,.328,.258,milk,.034)
    wheel(-.22,0,1.986,.311,.358,'FFFEF1',.046)
    for j in range(3):
        a=-pi/2+j*tau/3+.25
        def p(r,z):return (-.22+r*cos(a),r*sin(a),z)
        box(p(.403,1.008),(.444,.058,.446),ink,.028,(0,0,a+pi/2))
        box(p(.434,.983),(.305,.033,.217),paper,.015,(0,0,a+pi/2))
        box(p(.457,1.081),(.221,.023,.155),'F68C37',.009,(0,0,a+pi/2))
    # Spare cap, open on top.
    lathe((.583,-.27,0),[(0,0),(.332,0),(.381,.015),(.398,.053),(.405,.424),(.39,.488),(.347,.501),(.324,.454),(.32,.122),(.301,.086),(0,.086)],rose)
    ring((.583,-.27,.447),.386,.025,'C73D30')

def m122():
    lathe(Z,[(0,0),(.67,0),(.71,.03),(.725,.078),(.819,1.066),(.854,1.09),(.854,1.154),(.818,1.178),(.766,1.145),(.68,.176),(.644,.117),(0,.117)],aqua)
    ring((0,0,1.136),.812,.043,sky)
    wheel(0,0,.609,.714,.06,'9CC3B1')
    slab(0,0,.651,.061,1.442,.993,sky,.029)
    slab(.369,0,.651,.723,.061,.993,sky,.029)
    # Carry handle and two wet brushes.
    tube([(.838*cos(t),.43*sin(t),.878+.826*sin(t)) for t in (i*pi/20 for i in range(21))],.045,lemon)
    for sign in (-1,1):wheel(.812*sign,0,.885,.098,.116,lemon,.021,across)
    for j,c in enumerate([rose,lemon]):
        p=Vector((-.21,-.22+.302*j,.21))
        v=Vector((-.313+.263*j,-.092+.084*j,1)).normalized()
        a=p+v*(1.36+.28*j)
        b=a+v*.302
        between(p,a,.062+.018*j,c)
        between(a,b,.071+.019*j,metal)
        lathe(b,[(0,-.034),(.061+.026*j,0),(.071+.032*j,.098),(.044,.226),(0,.33)],'573B31',v.to_track_quat('Z','Y').to_euler(),n=24)
    for z in (.72,.852,.984):
        tube([((.715+.098*z)*sin(t),-(.715+.098*z)*cos(t),z) for t in (-.167,-.033,.076)],.017,sky)

def m123():
    # Grid on an open spread, facing the student.
    for sign in (-1,1):
        x=.605*sign
        slab(x,0,.047,1.237,1.667,.077,'238688',.036)
        slab(x,0,.123,1.184,1.602,.111,paper,.051)
        slab(x,0,.173,1.178,1.59,.057,milk,.028)
        slab(x,.646,.207,.674,.114,.014,'C7EBE9',.007)
        for i in range(8):slab(x-.474+i*.135,.62,.218,.009,.105,.009,'459589',.004)
        for i in range(9):slab(x-.508+i*.127,-.062,.209,.011,1.18,.014,'EC9286',.005)
        for i in range(11):slab(x,-.652+i*.118,.21,1.02,.009,.014,'F0ABA4',.004)
    wheel(0,0,.104,.09,1.64,'207976',.021,front)
    # Teacher's red circles.
    for j in range(3):
        ring((.925,.328-.118*j,.225),.065,.009,rose)
    tube([(.411,.043,.226),(.449,-.018,.226),(.56,.23,.226)],.018,rose)
    # Pencil left on a half-finished page.
    v=Vector((.624,.781,0))
    p=Vector((-.959,-.514,.305))
    between(p,p+v*1.106,.093,lemon,.008,8)
    between(p,p-v*.118,.095,slate,.011)
    between(p-v*.118,p-v*.243,.091,peach,.023)
    cone(p+v*1.208,.092,.024,.206,wood,.012,v.to_track_quat('Z','Y').to_euler())
    cone(p+v*1.345,.025,.007,.082,ink,.007,v.to_track_quat('Z','Y').to_euler())

def m124():
    wheel(-.401,-.124,.122,.613,.242,ink,.051)
    ring((-.401,-.124,.231),.549,.057,'51637E')
    wheel(-.401,-.124,.235,.51,.095,'CE3436',.037)
    wheel(-.401,-.124,.262,.485,.079,'E6493A',.025)
    # Lacquered, lathe-turned wooden handle and red rubber stamp base.
    x=.699;y=.188
    slab(x,y,.062,.713,.649,.119,'CB4533',.04,.22)
    slab(x,y,.127,.756,.696,.065,'8E563D',.022,.22)
    slab(x,y,.236,.774,.714,.182,wood,.064,.22)
    slab(x,y,.337,.668,.584,.095,'E9A967',.032,.22)
    lathe((x,y,.343),[(0,0),(.244,.004),(.258,.056),(.226,.126),(.178,.168),(.133,.226),(.137,.355),(.199,.429),(.263,.543),(.271,.689),(.232,.796),(.189,.838),(.114,.854),(0,.854)],'B67444')
    ring((x,y,.511),.167,.026,'FFB657')
    wheel(x,y,1.196,.139,.054,rose,.023)
    # A check mark inlaid in the top.
    tube([(x-.071,y+.012,1.225),(x-.03,y-.051,1.225),(x+.084,y+.057,1.225)],.016,paper,False)

def m125():
    slab(0,0,.099,2.11,.777,.191,slate,.089)
    slab(0,0,.214,2.074,.745,.163,'E0EDF2',.079)
    slab(-.244,0,.303,1.374,.627,.065,metal,.03)
    wheel(-.602,0,.338,.127,.027,slate,.013)
    # Symmetric side supports punched out of the chassis.
    def side(points,y,thick,col,r):
        o=poly(points,-y,thick,col,r)
        o.rotation_euler.x=pi/2
    for i in (-1,1):
        side([(-.675,.327),(.896,.327),(.904,.752),(.562,.839),(.116,.785),(-.074,.598),(-.305,.494),(-.675,.441)],i*.209,.127,paper,.033)
    wheel(.723,0,.7,.118,.707,ink,.022,front)
    wheel(-.595,0,.731,.087,.699,slate,.011)
    wheel(-.595,0,.957,.143,.269,metal,.024)
    side([(-1.064,1.111),(-.83,1.072),(-.381,.992),(-.121,.898),(.151,.775),(.259,.583),(.898,.542),(.938,.975),(.604,1.056),(.088,1.174),(-.317,1.232),(-.821,1.264),(-1.043,1.23)],0,.67,rose,.053)
    for x,z in ((.723,.7),):
        wheel(x,0,z,.077,.719,metal,.023,front)
        wheel(x,-.359,z,.044,.024,ink,.011,front)
    for i in range(3):
        box((-.716+.122*i,0,1.257-i*.017),(.044,.467,.036),peach,.016,(0,.126,0))

def m126():
    slab(0,0,.125,2.074,.764,.241,jade,.116)
    slab(0,0,.261,1.945,.679,.138,slate,.065)
    slab(-.615,0,.328,.368,.52,.092,metal,.044)
    slab(-.615,0,.379,.134,.348,.016,slate,.008)
    for side in (-1,1):
        box((.616,side*.231,.493),(.445,.129,.582),metal,.061,(0,-.11,0))
    wheel(.636,0,.573,.129,.765,slate,.04,front)
    for side in (-1,1):
        wheel(.636,side*.386,.573,.091,.032,lemon,.013,front)
    box((-.085,0,.67),(1.865,.418,.199),metal,.056,(0,.119,0))
    box((-.258,-.213,.701),(1.381,.022,.066),slate,.009,(0,.119,0))
    box((-.937,0,.709),(.159,.474,.262),slate,.026,(0,.119,0))
    box((-.092,0,.865),(1.944,.749,.368),aqua,.173,(0,.119,0))
    box((-.163,0,1.036),(1.496,.62,.163),sky,.081,(0,.119,0))
    for i in range(4):box((-.651+.116*i,0,1.18-.014*i),(.036,.447,.041),aqua,.016,(0,.119,0))

def m127():
    pts=[(-.814*cos(t),.556*sin(t),.053+.053*t/tau) for t in (k*tau/44 for k in range(177))]
    tube(pts,.04,rose,True)
    for i in (-1,1):
        v=Vector((.93,.246*i,.054)).normalized()
        p=Vector((-.645,i*.174,.361))
        end=p+v*1.075
        tube([p,(-.865,i*.178,.288),(-.948,i*.333,.227),(-.823,i*.479,.108),(-.814,0,.053 if i<0 else .265)],.04,rose)
        between(p,end,.112,lemon,.054)
        between(p+v*.142,p+v*.893,.128,aqua,.039)
        for j in range(4):
            x=.287+j*.14
            between(p+v*x,p+v*(x+.04),.136,jade,.018)
        between(end-v*.144,end,.159,lemon,.048)
        between(end,end+v*.054,.106,rose,.021)

def m128():
    for x in (-.759,.759):
        for y in (-.348,.348):wheel(x,y,.077,.101,.134,ink)
    slab(0,0,.316,1.974,1.038,.463,'9AAAB2',.137)
    slab(0,0,.502,1.968,1.034,.091,slate,.044)
    slab(0,0,.833,2.014,1.086,.649,'F7DEAC',.154)
    slab(0,0,1.133,1.757,.904,.14,paper,.059)
    slab(0,0,1.183,1.516,.74,.087,'6C716D',.04)
    for i in range(9):slab(-.662+i*.166,0,1.235,.088,.663,.064,metal,.026)
    slab(.635,-.539,.753,.207,.087,.239,ink,.035)
    box((.635,-.581,.76),(.14,.053,.172),rose,.023,(.19,0,0))
    wheel(.964,0,.772,.191,.158,rose,.032,across)
    wheel(1.041,0,.772,.121,.033,'AA4133',.014,across)
    slab(-.238,-.54,.836,.93,.027,.379,paper,.01)
    for j,c in enumerate([rose,slate,slate]):slab(-.251,-.559,.942-.093*j,.743-.124*j,.02,.041,c,.009)
    for j in range(3):slab(-.711+j*.093,-.518,.295,.04,.023,.138,slate,.011)
    # Traditional duster above the grate.
    for z,w,d,h,c in [(1.334,.988,.427,.145,'3A567D'),(1.427,1.056,.475,.08,wood),(1.51,1.013,.439,.167,'ECB361'),(1.599,1.04,.459,.065,'E99F49')]:
        slab(-.274,0,z,w,d,h,c,.029,-.129)

def m129():
    # Mouthpiece at the upper end, bell towards the player.
    existing=set(bpy.data.objects)
    rot=(-pi/2,0,0)
    lathe((0,0,.177),[(0,-1.5),(.147,-1.5),(.168,-1.482),(.154,-1.435),(.135,-1.411),(.104,-1.236),(.099,-.916),(.113,.658),(.129,.872),(.124,1.075),(.118,1.158),(.109,1.222),(0,1.241)],milk,rot)
    for y,r,h in [(-1.493,.142,.042),(-.948,.118,.068),(-.836,.115,.049),(.622,.128,.049),(.695,.123,.026),(1.133,.125,.044)]:
        wheel(0,y,.177,r,h,'E6C28A',.012,rot)
    wheel(0,-1.52,.177,.089,.014,'67463E',.006,rot)
    for y in [-1.037,-.799,-.588,-.366,-.071,.149,.37]:
        z=.267+.011*(y+.742)
        wheel(.006,y,z,.038,.035,'483E3B',.013,n=24)
    wheel(0,.215,.075,.038,.026,'483E3B')
    slab(0,.978,.3,.104,.112,.016,ink,.008)
    box((0,1.323,.178),(.193,.313,.14),paper,.062,(-.161,0,0))
    slab(0,1.481,.151,.107,.024,.042,ink,.009)

    for ob in set(bpy.data.objects)-existing:
        ob.location.y*=.856
        if ob.rotation_euler.x < -1:
            ob.scale.z*=.856
        else:
            ob.scale.y*=.856

def m130():
    # Press-formed steel tray with rounded dividing rims and four recesses.
    slab(0,0,.132,2.405,1.816,.254,'B4C3CE',.126)
    slab(0,0,.239,2.473,1.872,.147,'D4E1E6',.071)
    for x,y,w,h in [(.462,.513,1.337,.554),(.462,-.304,1.337,.949),(-.732,-.373,.716,.808)]:
        slab(x,y,.283,w,h,.078,slate,.037)
        slab(x,y,.301,w-.066,h-.066,.076,'AFBFC6',.036)
        slab(x,y,.33,w-.136,h-.136,.031,'A5B9C4',.014)
        pts=[]
        for k in range(4):
            a=k*pi*.5
            cx=x+(w*.5-.098)*cos(a+pi/4)*sqrt(2)
            cy=y+(h*.5-.098)*sin(a+pi/4)*sqrt(2)
            pts.extend([(cx+.099*cos(a+j*pi/12),cy+.099*sin(a+j*pi/12),.33) for j in range(7)])
        tube(pts,.056,'E2EAED',False,True)
    ring((-.609,.428,.337),.378,.054,'E2EAED')
    wheel(-.609,.428,.293,.362,.089,slate,.043)
    wheel(-.609,.428,.338,.312,.029,metal,.013)
    # A little drumstick, smooth rice, broccoli floret and a mandarin wedge.
    ball((.209,-.319,.358),(.729,.736,.338),milk)
    for p in [(.808,-.576,.393),(.875,-.506,.396)]:
        ball(p,(.154,.126,.119),paper)
    between((.523,-.134,.432),(.838,-.541,.412),.064,paper)
    ball((.627,-.167,.452),(.381,.584,.281),'C97333',(0,.067,.57))
    ball((.728,-.328,.444),(.256,.31,.204),'BD5D27',(0,.067,.57))
    for i in range(3):
        slab(.504+i*.184,.507,.419,.126,.36,.163,'FB9D36',.059,-.152)
    for i in (0,1):
        cx=.011+i*.257
        between((cx,.376,.376),(cx,.541,.449),.051,'98C968')
        for j in (-1,0,1):ball((cx+.075*j,.529+.062*(1-abs(j)),.439),(.151,.162,.172),'4A9E56')
    wheel(-.609,.428,.368,.282,.043,'F4B447',.019)
    for i in range(3):slab(-.737+i*.112,.394+.064*i,.404,.071,.154,.061,paper,.026,.817)
    ball((-.746,-.372,.429),(.516,.531,.296),'FFA043')
    wheel(-.746,-.372,.572,.064,.042,'5D9442',.016)
