# Copyright (c) 2026 樂咖 / Leka Wu
# SPDX-License-Identifier: GPL-3.0-or-later
"""Street keepsakes and eight hand-sculpted miniature landscapes. Not survey data."""
from toy import *

def _petal(p,axis,tangent,length,width,curve,col):
    # Arched blade with a keel, rolled rim and tapered end.
    v=[];f=[]
    a=Vector(axis).normalized();b=Vector(tangent).normalized()
    b=(b-a*a.dot(b)).normalized();d=a.cross(b).normalized()
    for j in range(13):
        t=j/12
        w=(.014+sin(pi*t)**.7)*(.58+.65*t)
        pos=Vector(p)+a*(length*t)+d*(curve*(.29*t+.71*t*t))
        for k in range(12):
            u=tau*k/12
            v.append(tuple(pos+b*(cos(u)*width*w)+d*w*width*(.32*sin(u)+.35*cos(u)**2)))
            if j:
                i=(j-1)*12+k;h=(j-1)*12+(k+1)%12;f.append((i,h,h+12,i+12))
    f+= [tuple(range(12)),tuple(range(144,156))]
    return mesh(v,f,col)

def m101():
    # Three waxy blossoms threaded onto a loop of florist's wire.
    tube([(-.49,.07,1.17),(-.64,.09,1.66),(-.29,.1,2.07),(.18,.1,2.15),(.57,.07,1.84),(.57,.04,1.36),(.297,.08,1.322),(.0,-.14,1.238),(-.305,.085,1.27),(-.49,.07,1.17)],.018,'7C9382',True,True)
    for j,(x,y,z,length,tilt) in enumerate([(-.303,.07,1.23,.925,-.29),(.302,.095,1.3,.992,.27),(.0,-.17,1.19,.96,.09)]):
        neck=Vector((x,y,z));a=Vector((tilt,-.16,-1)).normalized()
        b=Vector((1,0,tilt)).normalized();d=a.cross(b)
        tube([(x,.06,z+.105),tuple(neck),tuple(neck+a*.2)],.043,'87A64E')
        ball(neck+a*.15,(.16,.16,.305),'C2CE73',(0,-tilt,0))
        ball(neck+a*(length*.63),(.225,.22,length*.8),'FFEDBC',(-.13,-tilt,0))
        for layer in range(2):
            for k in range(6):
                th=(k+.5*layer)*pi/3+.1*j
                r=b*cos(th)+d*sin(th)
                t= -b*sin(th)+d*cos(th)
                rad=(.112 if layer==0 else .192)+.041*sin(5*th+j)
                _petal(neck+a*(.12-.03*layer)+r*.039,a,t,length*(.96-.09*layer+.05*sin(th*3)),.117+.014*layer,rad,['FFF4CE','FFFCEF','FFF8DC','FFF1C5'][(j+k+layer)%4])
        ring((x,.056,z+.055),.052,.013,'90A572',(pi/2,0,0))
    for p,ax in [((.32,.085,1.36),(.98,.14,.47)),((.28,.13,1.34),(.6,.8,-.6))]:
        _petal(p,ax,(0,0,1),.67,.135,.095,'659444')
        a=Vector(ax).normalized()
        tube([Vector(p)+a*t+Vector((0,-.03,.005)) for t in (0,.24,.52)],.01,'A4BE5A')
    tube([(-.305,.075,1.259),(-.221,.036,1.319),(.0,-.17,1.226),(.247,.014,1.323),(.307,.095,1.32)],.017,'768868')

def m102():
    box((0,0,.065),(2.62,1.79,.188),'997560',.076)
    # Brickwork runs over two roots, leaving lifted corners and a dark recess.
    for r in range(6):
        for j in range(7):
            if (j<2 and r>=3):continue
            x=(j-3)*.368;y=(r-2.5)*.246+.13
            d=(x+.23)*cos(.41)+(y+.03)*sin(.41)
            ridge=.215*exp(-(d/.31)**2)
            rise=.135*exp(-((x-.68)**2+(y+.26)**2)/.055)
            col=['C77659','D98963','BE684F','E39C75'][(j*7+r*3)%4]
            if r in [1,4]:col=['ACB2A7','D0CBBA'][(r+j)%2]
            box((x,y,.208+ridge+rise),(.351,.236,.127),col,.023,(-.19*ridge/.215,1.91*d*exp(-(d/.3)**2)+(.25 if (r,j)==(1,5) else 0),.022*cos(j+r)))
    for i in range(5):
        x=(i-2)*.522
        box((x,-.754,.191),(.516,.258,.184),'CCC9B8',.027)
        box((x,-.796,.266),(.515,.198,.044),'D95442',.018)
    for a in range(3):
        box((.96,-.11+a*.24,.287),(.333,.227,.099),'EDB638',.022)
        for b in [-1,0,1]:box((.96+.094*b,-.11+a*.24,.342),(.038,.177,.022),'FFDB62',.01)
    x=-.94;y=.54
    ball((x,y,.18),(.73,.73,.165),'765340')
    lathe((x,y,0),[(0,.16),(.28,.18),(.24,.31),(.147,.57),(.153,.9),(.115,1.26),(0,1.27)],'906346',n=18)
    for i,path in enumerate([[(-.98,.51,.377),(-.64,.315,.326),(-.49,.12,.372),(-.335,-.06,.315),(-.224,-.39,.232)],[(-1.04,.55,.432),(-1.1,.24,.303),(-.95,.038,.251)],[(-.85,.55,.395),(-.52,.69,.283),(-.24,.705,.26)]]):
        tube(path,.084-i*.012,'9C6A46')
    for k in range(5):
        a=k*tau/5
        tube([(x,y,.72),(x+.21*cos(a),y+.15*sin(a),.96),(x+.35*cos(a),y+.28*sin(a),1.21)],.07,'936044')
        ball((x+.253*cos(a),y+.24*sin(a),1.325+.11*sin(a*2)),(.735,.66,.71),['86B450','548F46','57A068','67AB45','A2C757'][k])
    ball((x,y,1.61),(.76,.72,.709),'94BC4B')
    for i in range(3):
        for k in [-1,0,1]:ball((-.677-.17*i+.055*k,.224,.331),(.067,.048,.227),'A2C663',(0,k*.65,0))

def _base(water=False):
    lathe(Z,[(0,0),(1.145,0),(1.192,.021),(1.235,.065),(1.25,.143),(1.24,.18),(1.198,.212),(0,.212)],'268FA4' if water else 'AB7854')
    ring((0,0,.099),1.22,.026,'88D5D1' if water else 'E8B37B')
    cyl((0,0,.215),1.236,.098,'5BCAD0' if water else '94BB69',.04,n=88)

def _pine(x,y,z,s,col='25685B'):
    cyl((x,y,z+.15*s),s*.056,s*.285,'75523C',.012,n=12)
    for i in range(3):
        r=s*(.268-.045*i)
        cone((x,y,z+s*(.36+.2*i)),r,.032*s,s*.46,[col,'32866B','52A473'][i],.045*s,n=18)

def _pines(points):
    for x,y,s in points:_pine(x,y,.237,s)

def _mountain(p,rx,ry,h,profile,colors,phase=0,rough=.12,tilt=0,snow=0,steps=50):
    # Sculpted contours with a common angular field carry the ridges from summit to foot.
    vs=[];fs=[];labels=[]
    for j,(rad,z) in enumerate(profile):
        for k in range(steps):
            a=k*tau/steps
            b=a+phase
            run=sin(5*b+.5*z)+.54*cos(9*b-z)+.24*sin(14*b)
            r=rad*(1+rough*run)
            level=z+.043*run*min(1,z*4)*(1-z)**.4
            if snow and j==snow:level+=.047*sin(b*7)+.054*cos(b*4)
            vs.append((p[0]+rx*(r*cos(a)+tilt*z),p[1]+ry*r*sin(a),p[2]+h*level))
            if j:
                q=(j-1)*steps+k;t=(j-1)*steps+(k+1)%steps
                fs.append((q,t,t+steps,q+steps))
                labels.append(min(j-1,len(colors)-1))
    fs.extend([tuple(reversed(range(steps))),tuple(range(len(vs)-steps,len(vs)))])
    ob=mesh(vs,fs,colors[0])
    for c in colors[1:]:ob.data.materials.append(mat(c))
    for poly,label in zip(ob.data.polygons,labels+[0,len(colors)-1]):poly.material_index=label
    return ob

def _cloud(x,y,z,s=1):
    for i,(u,v,r) in enumerate([(-.19,.004,.225),(-.045,.071,.306),(.118,.042,.234),(.23,.003,.136)]):
        ball((x+u*s,y,z+v*s),(r*s,.178*s,r*s*.79),'FFFBEC')
    ball((x,y,z-.02*s),(.534*s,.168*s,.147*s),'FFF9E5')

def _trail(x,y,z,l,a=0):
    box((x,y,z),(.12,l,.036),'E7C584',.016,(0,0,a))
def _stone(x,y,z,s):
    ball((x,y,z),(.28*s,.206*s,.19*s),'B1A693',(0,.25,x))

ridge=[(1,0),(.95,.13),(.815,.29),(.69,.43),(.567,.58),(.36,.77),(.16,.952),(.069,1)]
jade=['488C61','5F9F69','7EAE65','7E906E','82847D','9F9D94','C4BFB1']
def m103():
    _base()
    _mountain((-.475,.19,.242),.65,.66,1.157,ridge,jade,.3,.145,-.3)
    _mountain((.195,.11,.23),.865,.838,1.757,ridge,jade,.95,.143,.14)
    _mountain((.18,-.323,.245),.53,.606,.868,ridge,jade,.2,.162,-.216)
    _pines([(-.73,-.53,.49),(-.56,-.71,.365),(.813,-.561,.44),(.687,-.65,.32),(-.962,.02,.423)])
    for j in range(5):_stone((j-2)*.164,-.912+.076*cos(j),.267,.7)
    _cloud(-.63,-.455,1.075,.805);_cloud(.712,.077,.855,.767)

def m104():
    _base()
    snowy=['336C61','538577','729693','85ABB1','C9E8EE','F3FAFB','FFFFFF']
    for x,y,h,s in [(-.6,.12,1.172,.57),(-.16,.44,1.315,.721),(.377,.353,1.55,.738),(.721,-.07,1.093,.504)]:
        _mountain((x,y,.227),s,s*.88,h,ridge,snowy,x,.108,-.16,4)
    # Concave glacial bowl, open downhill. The inner slope bends up into the back wall.
    v=[];faces=[]
    for j in range(33):
        t=j/32
        for k in range(33):
            u=k/16-1
            x=u*(.422+.305*sin(2.14*t))
            y=-.966+.167*u*u+t*1.335
            z=.217+.395*u*u*sin(pi*t)+.833*(t**2)+t*.092*cos(u*8)
            v.append((x,y,z))
            if j and k:
                i=j*33+k;faces.append((i-34,i-33,i,i-1))
    sheet=mesh(v,faces,'DCEEF7')
    m=sheet.modifiers.new('Ice','SOLIDIFY');m.thickness=.134
    m=sheet.modifiers.new('Snow rim','BEVEL');m.width=.041;m.segments=4
    for s in [-1,1]:
        _mountain((s*.593,-.317,.202),.282,.498,.622,ridge,snowy,.08,.076,.02,5)
    for x,y,s in [(-.861,-.531,.79),(-.618,-.732,.679),(-.413,-.91,.409),(.792,-.574,.63),(.6,-.743,.5),(.316,-.926,.38)]:
        _pine(x,y,.251,s,'204F53')
        cone((x,y,.253+.796*s),.149*s,.013*s,.438*s,'F4FBF4',.012,n=16)
    _stone(.11,-1,.286,.877)

def m105():
    _base()
    core=[(1,0),(.92,.18),(.744,.343),(.57,.435),(.489,.49),(.431,.806),(.375,.888),(.19,.966),(.1,1)]
    stone=['467C57','72A65B','84955C','9F815B','957261','9A7A63','C09A75','D7B080']
    _mountain((-.22,.125,.232),.945,.803,1.76,core,stone,.1,.079,.04)
    _mountain((.625,.218,.244),.52,.641,1.069,core,stone,.44,.115,.08)
    _pines([(-.79,-.49,.542),(-.62,-.697,.462),(-.375,-.935,.338),(.593,-.638,.682),(.817,-.422,.491),(.836,.506,.463)])
    _cloud(.345,-.439,.821,.73)


def m106():
    _base()
    wall=[(1,0),(.934,.292),(.703,.58),(.465,.775),(.355,.912),(.18,.978),(.1,1)]
    colors=['C4693D','D37A45','DD8852','E9A359','859B49','638840']
    for x,y,h,s in [(-.8,.026,.831,.358),(-.53,.364,1.18,.476),(-.056,.471,1.354,.442),(.407,.352,1.24,.456),(.788,.165,1.023,.373),(.843,-.332,.86,.288),(-.651,-.436,.623,.318),(-.091,.026,.868,.286),(.286,-.123,.608,.235)]:
        _mountain((x,y,.233),s,s*1.24,h,wall,colors,x,.156,.16)
    for x,y,s in [(-.7,-.683,.38),(.592,-.656,.322),(.403,-.882,.295),(.779,-.609,.254),(-.829,-.311,.451)]:
        ball((x,y,.304),(s,s*.79,s*.942),'5F9B42')
    for j in range(7):_stone(-.34+.094*j,-.88+.282*abs(j-2)*.3,.272,.47+.18*cos(j))

def m107():
    _base(True)
    profile=[(1,0),(.99,.115),(.864,.249),(.666,.419),(.285,.777),(.149,.94),(.06,1)]
    colors=['747674','8B8E70','30866A','369367','60AA6C','8AB261']
    _mountain((-.15,.065,.224),.945,.586,.853,profile,colors,.22,.052,.057)
    _mountain((.414,.046,.215),.502,.393,.566,profile,colors,.484,.072,.26)
    _mountain((.833,.029,.22),.23,.219,.383,profile,colors,.348,.077,-.047)
    for j in range(2):
        pts=[(1.14*cos(tau*i/52),(.677+j*.115)*sin(tau*i/52)+.042,.265) for i in range(52)]
        tube(pts,.011,'B6F0DD' if j==0 else '8EE0CF',True,True)
    for x,y,r in [(-.524,-.838,.23),(-.286,-.961,.097),(.413,-.851,.176),(.785,-.693,.118),(-.88,-.675,.078),(.4,.81,.154)]:
        tube([(x-r,y,.268),(x,y+.028,.269),(x+r,y,.268)],.012,'E4FDF7')
    # Whale-watching launch.
    x=.061;y=-.84
    ball((x,y,.303),(.421,.158,.123),'FFFAE3')
    box((x-.02,y,.369),(.225,.113,.097),'427690',.025)
    box((x-.02,y,.424),(.249,.145,.041),'FF743E',.016)
    cyl((x-.07,y,.478),.012,.111,'EEEEDD',.005,n=12)
    _cloud(.601,.127,1.017,.7)

def m108():
    _base()
    _mountain((-.067,.341,.233),.909,.662,.728,ridge,jade,.71,.079)
    for x,y,z,s in [(-.915,.122,.263,1.291),(-.663,.502,.36,1.602),(-.355,.354,.624,1.063),(.034,.566,.731,1.217),(.48,.372,.577,.952),(.805,.084,.27,1.278),(.73,.564,.25,1.12)]:_pine(x,y,z,s)
    for j in range(14):
        box((-.908+j*.14,-.488,.29),(.082,.475,.048),'825139',.015)
    for y in [-.631,-.347]:
        box((0,y,.326),(1.997,.045,.071),'51515D',.015)
    for x in [-.448,.457]:
        box((x,-.49,.461),(.795,.373,.114),'3F5260',.035)
        for k in [-.238,.235]:
            for y in [-.649,-.332]:
                cyl((x+k,y,.427),.088,.058,'3B4551',.027,(pi/2,0,0),24)
                cyl((x+k,y,.427),.044,.063,'AAA795',.017,(pi/2,0,0),20)
        box((x,-.49,.662),(.819,.4,.353),'D9402C',.05)
        box((x,-.49,.645),(.835,.412,.079),'FFDD9F',.023)
        if x>0:
            box((x-.182,-.49,.841),(.437,.433,.323),'CC322A',.052)
            box((x-.182,-.49,.894),(.458,.448,.136),'2B5262',.038)
            box((x-.182,-.49,1.029),(.499,.503,.085),'522F2D',.036)
            for k in range(4):box((x+.117+k*.056,-.696,.741),(.026,.025,.092),'902D25',.012)
            cyl((x+.415,-.493,.772),.052,.034,'FFCB50',.013,(0,pi/2,0),24)
        else:
            box((x,-.49,.832),(.819,.406,.234),'F0BE7D',.033)
            for k in range(4):box((x-.274+.184*k,-.49,.847),(.137,.419,.134),'345969',.021)
            box((x,-.49,.976),(.877,.476,.086),'543F36',.037)
    for x,y in [(-.51,-.939),(-.23,-1.026),(.636,-.838)]:ball((x,y,.322),(.322,.209,.218),'88AD46')
    _cloud(-.853,.0,1.55,.728)

def m109():
    _base()
    # A foreground sandstone overlook with a stylised eight-section skyline behind it.
    x=.388;y=.378
    for u,v,h,col in [(-.53,.62,.792,'A7D1CF'),(-.113,.808,.922,'DAA573'),(.26,.79,.55,'B3CEC6'),(.725,.36,.875,'F4DC96'),(.84,.031,.701,'73AAB3'),(.156,.183,.759,'9BBAC0')]:
        box((u,v,.25+h*.5),(.266,.27,h),col,.042)
        for j in range(2,int(h/.11)):box((u,v-.131,.25+j*.102),(.174,.011,.047),'FFF0C2',.005)
    box((x,y,.59),(.392,.365,.7),'277C78',.036)
    for j in range(8):
        h=.892+j*.112
        box((x,y,h),(.312,.312,.134),'3C918A',.031)
        box((x,y,h+.054),(.38,.38,.039),'99D1BD',.015)
    box((x,y,1.842),(.161,.161,.15),'23786F',.026)
    cyl((x,y,1.991),.027,.24,'387A79',.013,n=16)
    _mountain((-.521,-.213,.216),.618,.665,.766,ridge,jade,.63,.09)
    for i in range(6):
        a=i*.469
        box((-.837+.296*(i%3),-.411+.224*(i//3),.712+.149*(i//3)+.087*cos(i)),(.325,.388,.495+.142*sin(i)),'BC9268' if i%2 else 'D5AD7A',.097,(.04,a*.12,a))
    for i in range(8):
        box((.36-i*.037,-.89+.103*i,.299+i*.053),(.294,.12,.108),'BA9362',.019,(0,0,.29))
    for i in range(12):
        a=i*.263-.23
        x=.99*cos(a);y=-.905*sin(a)
        if x<.56 and x>0:continue
        ball((x,y,.355+.091*sin(5*a)),(.413,.398,.551),['397F5A','53984B','7DAC40'][i%3])
    _cloud(-.476,.276,1.52,.693)

def m110():
    _base()
    turf=['497D49','589053','68A84B','76AF51','90BD53','A5C75F','BDCD64']
    for x,y,s,h in [(-.612,.114,.584,.859),(-.224,.331,.822,1.254),(.414,.291,.704,1.137),(.764,-.165,.378,.653)]:
        _mountain((x,y,.228),s,s*.875,h,[(1,0),(.924,.32),(.774,.622),(.515,.875),(.167,.988),(.057,1)],turf,x,.042,.13)
    # Pale sulphur wall and climbing jets of steam.
    for x,y,s,h in [(-.361,-.14,.414,.783),(.082,-.045,.42,.947),(.414,-.176,.317,.672)]:
        _mountain((x,y,.26),s,s*1.28,h,ridge,['BCA992','B5AC82','CDC096','E6CC84','E8DBA6','A7B55D','88AB4C'],x,.061,.27)
    tube([(.108+.093*sin(t*6),-.52,.688+t*.748) for t in [j/12 for j in range(13)]],.078,'FFFBEF')
    _cloud(.154,-.504,1.417,.617)
    for i in range(5):_stone(-.422+.174*i,-.624+.095*sin(i),.292,.759)
    for i in range(9):
        x=(i-4)*.167;y=-.84+.012*(i-4)**2
        box((x,y,.303),(.159,.259,.079),'B58055',.018,(0,0,.113*(i-4)))
        if not i%2:cyl((x,y-.116,.428),.017,.242,'774D36',.009,n=12)
    tube([((i-4)*.167,-.956+.012*(i-4)**2,.527) for i in range(9)],.021,'775539')
