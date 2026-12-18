"""Regenerate fictional sample content: python scripts/demo_content.py [output-folder]

Requires reportlab and cairosvg; no Python dependencies are needed by the website.
Defaults to a separate demo-output directory so edits are never lost by accident.
"""
from pathlib import Path
from urllib.parse import quote_plus
from html import escape
from io import BytesIO
import json, sys, random, math
import cairosvg
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader, simpleSplit

out = Path(sys.argv[1] if len(sys.argv)>1 else 'demo-output')
for d in ['images','papers','data']:
    (out/d).mkdir(parents=True, exist_ok=True)

def dataset(key, rows):
    (out/'data'/f'{key}.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')

names = ['Mingyu Lin','Clara Zhou','Adrian Xu','Shuyi Han','Jun Wei','Nila Rao','Daniel Park','Yutong Li','Rui Chen','Hana Mori','Leo Wu','Yixin Gu','Alec Tang','Nora Luo','Ian Gao','Sophie Ma']
cn = ['林明宇','周可澜','徐安哲','韩书仪','魏峻','','','李雨桐','陈睿','','吴乐','顾怡心','唐安','罗宁','高逸','马思菲']
topics = [
    ('Robotic Learning, Embodied Intelligence','I lead the lab’s work on robots that learn from interaction. My group studies how a single demonstration can help a robot handle an unfamiliar object.','Learning from Touch'),
    ('Computer Vision, 3D Reconstruction','I study how cameras recover geometry in changing light, from indoor workspaces to city streets.','Visual Mapping in Motion'),
    ('Machine Learning, Edge Systems','I design compact learning algorithms for small devices and study how to make them robust to sensor failure.','Efficient Intelligence'),
    ('Robot Manipulation, Imitation Learning','I build policies that adapt a grasp as an object moves.','Learning from Touch'),
    ('Scene Understanding, Depth Estimation','My research combines visual geometry with sparse depth measurements.','Visual Mapping in Motion'),
    ('Distributed Learning, Privacy','I study how sensing devices can train a common model without sharing raw observations.','Efficient Intelligence'),
    ('Mobile Robotics, Motion Planning','I work on safe routes through crowded indoor spaces.','Campus Rover'),
    ('Vision and Language, Grounding','I connect spoken instructions with regions of a visual scene.','Spatial Language'),
    ('Embedded Vision, Model Compression','I build adaptive vision systems for low-power boards.','Efficient Intelligence'),
    ('Tactile Sensing, Human–Robot Interaction','I prototype soft sensors for delicate manipulation.','Learning from Touch'),
    ('Neural Rendering, Scene Geometry','I develop interactive reconstructions of changing rooms.','Visual Mapping in Motion'),
    ('Multi-view Geometry','My graduate work focused on mapping scenes from handheld cameras.','Visual Mapping in Motion'),
    ('Motion Planning','I studied navigation with incomplete maps and uncertain obstacles.','Campus Rover'),
    ('Reliable Machine Learning','My thesis explored prediction when sensor inputs go missing.','Efficient Intelligence'),
    ('Robot Perception','I studied joint visual and tactile representations for robot hands.','Learning from Touch'),
    ('Language Grounding','My thesis connected natural-language directions with visual landmarks.','Spatial Language')]
people = []
for i,(area,bio,project) in enumerate(topics):
    n=names[i]
    key=n.lower().replace(' ','-')
    role=(['Professor','Associate Professor','Assistant Professor']+['Ph.D. Student']*4+['Master Student']*4+['Graduated Student']*5)[i]
    year=['','','','2022','2023','2023','2024','2024','2025','2025','2026','2026','2025','2025','2024','2024'][i]
    people.append(dict(id=key,name=n,cnName=cn[i],status=role,grade=year,avatar=f'/images/avatar{i+1}.svg',email=key+'@example.org',researchArea=area,bio=bio,
        githublink='https://github.com/search?type=repositories&q='+quote_plus(area.split(',')[0]),
        googleScholar='https://scholar.google.com/scholar?q='+quote_plus(n+' '+area.split(',')[0]),homepage='',
        honors=['Lab Mentoring Award, 2025'] if i==0 else ['Graduate Research Showcase, 2026'] if i in [3,5] else [],
        projects=[project],sortOrder=i+1))
dataset('people',people)

def box(x,y,w,h,c,r=0,attr=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" {attr}/>'
def dot(x,y,r,c,attr=''):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {attr}/>'
def path(d,c='none',s='none',w=1,attr=''):
    return f'<path d="{d}" fill="{c}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {attr}/>'
def label(x,y,t,size=20,c='#163449',weight=600,anchor='start'):
    return f'<text x="{x}" y="{y}" font-family="Arial, sans-serif" font-weight="{weight}" font-size="{size}" text-anchor="{anchor}" fill="{c}">{escape(t)}</text>'
def group(body,x=0,y=0,k=1,angle=0,opacity=1):
    return f'<g transform="translate({x} {y}) rotate({angle}) scale({k})" opacity="{opacity}">{body}</g>'
def grad(a,b,name='g',x=0):
    return f'<linearGradient id="{name}" x2="{x}" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
def svg(key,content,w,h,defs=''):
    raw=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}</defs>{content}</svg>'
    (out/'images'/f'{key}.svg').write_text(raw,encoding='utf-8')
    return '/images/'+key+'.svg'

papers=[
 ('TouchFlow','Learning Contact-Aware Grasp Policies from Demonstrations',[4,10,15,1],'2026-10-12','Conference','Symposium on Robot Learning','We align fingertip pressure with camera frames, then use a contact-aware policy to refine a grasp as the object begins to slip.','Touch map','Fusion','Grip force','tactile robot grasping'),
 ('VistaDepth','Sparse Geometry for Dense Depth in Changing Light',[5,12,2,1],'2026-06-02','Journal','Journal of Visual Intelligence','Sparse range samples guide a multi-scale image encoder. A confidence map separates uncertain boundaries from regions with reliable geometry.','RGB + range','Encoder','Depth field','sparse depth completion'),
 ('Relay','Communication-Efficient Learning on Edge Networks',[6,9,3,1],'2025-11-21','Conference','Workshop on Learning Systems','An adaptive relay selects which model updates to transmit. Local residuals preserve information when devices must skip a communication round.','Clients','Aggregator','Updates','federated learning communication efficiency'),
 ('PathWeave','Predictive Navigation in Shared Indoor Spaces',[7,13,1],'2025-08-19','Journal','Robotics and Autonomous Systems Review','A mobile robot scores candidate paths using short-term pedestrian forecasts and a learned cost for passing through narrow spaces.','Tracks','Planner','Routes','indoor robot navigation trajectory prediction'),
 ('PointWords','Grounding Spatial Instructions in Open Scenes',[8,16,2],'2025-03-27','Conference','Workshop on Vision and Language','A phrase-conditioned graph links landmarks to relative directions, allowing a navigation agent to ground instructions in a new room.','Landmarks','Attention','Target','spatial visual grounding'),
 ('DropSense','Robust Inference with Intermittent Sensor Inputs',[14,6,3],'2024-09-06','Journal','Journal of Adaptive Systems','We train a compact predictor with structured sensor dropout and calibrate its confidence separately for each available input combination.','Signals','Masking','Confidence','missing modality multimodal learning'),
 ('RoomTrace','Consistent Neural Maps from Handheld Video',[12,11,2,1],'2024-05-17','Conference','Symposium on Spatial Computing','A set of anchor frames stabilizes incremental scene updates while preserving the fine detail of previously observed surfaces.','Video','Mapping','3D scene','neural mapping handheld video')]
pubs=[]
for i,(name,title,ids,date,kind,venue,abstract,left,mid,right,query) in enumerate(papers):
    key=name.lower()
    year=int(date[:4])
    authors=[names[j-1] for j in ids]
    title=name+': '+title
    a,b,pale=[('#1673d9','#ee7e50','#e3f0ff'),('#087e82','#e1a342','#def4ef'),('#7958be','#1e9aa2','#eeebff'),('#d06337','#258192','#fcebdd'),('#205d9c','#d59636','#e4edf8'),('#337977','#a95784','#e1f3ef'),('#505dcc','#ea855c','#e3e6ff')][i]
    navy='#19354d'
    g=box(0,0,840,420,'#f6f9fc')+box(29,29,6,30,a,3)+label(47,54,name,30,navy,700)+label(808,52,f'FIG. 0{i+1}    /    {year}',15,a,700,'end')
    for j,t in enumerate([left,mid,right]):
        x=30+277*j
        g+=box(x,91,226,258,'white',15,'stroke="#d2dfe8" stroke-width="2"')+label(x+113,316,t,21,navy,600,'middle')
        if j<2:g+=path(f'M{x+233} 201h33m-10 -8 10 8 -10 8','none',a,4)
    for j in range(3):
        x=69+17*j
        y=131+17*j
        g+=box(x,y,118,90,['#e6ebf1',pale,'white'][j],8,f'stroke="{a}" stroke-width="2"')
    if i in [1,4,6]:
        g+=dot(184,189,10,b)+path('M110 238l31 -44 26 33 16 -20 30 31Z',a)+path('M110 238l32 -24 19 10 23 -34 29 48Z',b,attr='opacity=".5"')
    elif i in [2,3]:
        g+=path('M122 189l77 38 -69 11 51 -50 -59 1','none',a,3)
        for x,y in [(122,189),(199,227),(130,238),(181,188)]:g+=dot(x,y,8,b)
    else:
        for j in range(3):g+=path(f'M114 {185+j*25}q12 -19 24 0t24 0t24 0t24 0','none',[a,b,a][j],3)
    if i%2==0:
        layers=[[154,201,248],[131,177,224,270],[154,201,248]]
        for j in range(2):
            for u in layers[j]:
                for v in layers[j+1]:g+=path(f'M{350+j*70} {u}L{420+j*70} {v}','none','#b6c9d9',2)
        for j,l in enumerate(layers):
            for y in l:g+=dot(350+j*70,y,12,b if j==1 else a,'stroke="white" stroke-width="3"')
    else:
        for j in range(5):
            x=335+36*j
            h=138-16*j
            g+=path(f'M{x} {205-h/2}l24 -15v{h}l-24 15Z',a if j!=2 else b,attr=f'opacity="{1-j*.1}"')
        g+=path('M344 120v-12h143v44m-6 -7 6 7 6 -7','none',b,3)
    if i in [1,4,6]:
        for u in range(9):
            for v in range(8):
                d=math.hypot(u-5,v-3)
                g+=box(625+16*u,134+16*v,14,14,b if d<2 else a,3,f'opacity="{max(.1,1-d*.14):.2f}"')
    else:
        g+=path('M621 134v128h157','none','#bacbd6',2)
        for j in range(4):g+=path(f'M622 {149+j*28}h156','none','#dde7ef',1)
        g+=path('M623 248Q661 251 684 202T732 184T775 142V261H623Z',pale)+path('M623 248Q661 251 684 202T732 184T775 142','none',a,5)+path('M623 228Q648 193 687 222T775 188','none',b,4)
        for x,y in [(684,202),(732,184),(775,142)]:g+=dot(x,y,6,a,'stroke="white" stroke-width="2"')
    g+=path('M697 363v19H144v-19m-6 7 6 -7 6 7','none',a,2,'stroke-dasharray="6 6"')+box(347,367,146,30,'#f6f9fc')+label(420,388,'Refinement',17,a,600,'middle')
    figure=svg(key,g,840,420)
    bib='@'+('article' if kind=='Journal' else 'inproceedings')+'{'+key+str(year)+',\n  title = {'+title+'},\n  author = {'+' and '.join(authors)+'},\n  '+('journal' if kind=='Journal' else 'booktitle')+' = {'+venue+'},\n  year = {'+str(year)+'}\n}'
    pubs.append(dict(id=key,title=title,authors=authors,year=year,date=date,type=kind,venue=venue,abstract=abstract,figure=figure,pdfUrl=f'/papers/{key}.pdf',externalLink='https://scholar.google.com/scholar?q='+quote_plus(query),bibtex=bib,featured=i<3))
    doc=canvas.Canvas(str(out/'papers'/f'{key}.pdf'),pagesize=(600,790),invariant=True)
    doc.setTitle(title)
    doc.setAuthor('Illustrative research portfolio')
    def line(y,s,size,font='Helvetica',color=navy):
        doc.setFont(font,size)
        doc.setFillColor(color)
        for part in simpleSplit(s,font,size,502):
            doc.drawString(48,y,part)
            y-=size*1.35
        return y
    line(732,'RESEARCH BRIEF    /    '+str(year)+'                                            DEMONSTRATION ONLY',11,'Helvetica-Bold',a)
    y=line(677,title,24,'Helvetica-Bold')
    y=line(y-12,', '.join(authors),13)
    y=line(y-7,venue+'  /  '+date,11,'Helvetica-Oblique')
    y=line(y-28,'Abstract',16,'Helvetica-Bold')
    line(y-6,abstract,13)
    data=cairosvg.svg2png(url=str((out/figure[1:]).resolve().as_uri()),output_width=1260)
    doc.drawImage(ImageReader(BytesIO(data)),48,108,504,252)
    line(68,'This fictional example illustrates the site layout. It is not a published research paper.',11,'Helvetica-Oblique')
    doc.save()
dataset('publications',pubs)

# Original travel-poster scenes. Larger silhouettes frame a fine-grained landscape.
rand=random.Random(91)
ink='#172c40'
cream='#fff0cf'
gold='#ffbd56'
red='#e55838'
teal='#398a87'
coats=[red,'#e9ba53',teal,'#8a6796',cream,'#ad483e']
def person(x,y,k,i,pose=False):
    skin=['#df9871','#f3bf8d','#b77559'][i%3]
    coat=coats[i%6]
    g=path('M-10 -66l-7 64m23 -64L16 -2','none',ink,15)+path('M-16 -4h-10M16 -4h8','none','#f7e7cf',7)
    g+=dot(0,-120,19,ink)+dot(3,-115,15,skin)+box(-9,-110,17,20,skin)
    if i%2:g+=path('M-18 -122Q-20 -146 4 -139Q21 -137 21 -117L6 -126Q-3 -112 -18 -111Z',ink)
    else:g+=dot(-12,-134,11,ink)+path('M-18 -121q-7 30 -9 33l28 -7 -6 -27Z',ink)
    g+=path('M-23 -86Q-20 -102 0 -100Q20 -100 23 -86L27 -48H-26Z',coat)
    g+=path('M-15 -91l-16 22 -4 22M16 -91l19 -14 9 -24' if pose else 'M-15 -91l-16 22 -4 22M16 -91l14 19 5 24','none',coat,13)
    g+=dot(-35,-45,6,skin)+dot(44 if pose else 35,-130 if pose else -45,6,skin)+path('M-11 -98q10 10 20 0','none',cream,4)
    g+=dot(10,-115,1.5,ink)
    return group(g,x,y,k)
def fir(x,y,k,c):
    return group(path('M-4 0v-35h-33l22 -32h-16l19 -31h-12L0 -151 23 -94H13L33 -62H18L39 -31H4V0Z',c),x,y,k)
def landscape(index):
    top,low,back,front,near=[
      ('#549aba','#ffeecb','#95bcc5','#3d7984','#214757'),
      ('#40476f','#ffbe91','#b68fa0','#775b79','#273750'),
      ('#80bbc9','#fff3ce','#80afad','#417978','#204654'),
      ('#639ab2','#ffe6cb','#d8a280','#ae6557','#733b42')][index]
    defs=grad(top,low)+grad(front,back,'water')
    sun=[(528,133),(280,190),(621,104),(565,130)][index]
    g=box(0,0,800,560,'url(#g)')+dot(*sun,67,'#fff2c5')
    for _ in range(10):
        x=rand.randrange(-40,760);y=rand.randrange(35,224)
        g+=group(path('M0 8Q19 4 39 4Q62 -25 90 1Q115 -6 137 4L191 8Z','#fff9de'),x,y,rand.uniform(.35,1.1),opacity=.58)
    for x,y in [(370,111),(335,100),(360,82)]:
        g+=path(f'M{x} {y}q6 -3 12 5q5 -8 12 -8','none',ink,2.5)
    g+=path('M0 250L90 174 170 199 323 68 486 245 598 152 729 232 800 158V416H0Z',back)
    g+=path('M234 144L323 68 389 140 335 117 322 145 305 118 271 142 287 104Z',cream)
    g+=path('M0 200L132 258 227 230 391 319 576 224 656 243 800 201V364H0Z',front)
    for x in range(0,801,12):
        g+=fir(x,345,rand.uniform(.15,.45),front)
    g+=box(0,340,800,220,'url(#water)')
    for _ in range(65):
        g+=box(rand.randrange(800),rand.randrange(346,552),rand.randrange(8,91),rand.choice([1,2,4]),cream,2,'opacity=".45"')
    if index==1:
        for x,k in [(526,1),(452,.6)]:
            g+=group(path('M-56 0H63L47 15H-34Z',ink)+path('M0 -8V-120L-48 -8Z',cream)+path('M8 -9V-98L48 -9Z',red),x,414,k)
    if index==2:
        g+=path('M0 240L800 184V227L0 291Z',ink)
        for x in [60,660]:g+=box(x,213,30,160,ink)
        for i in range(6):
            train=box(0,0,116,58,cream,7)+box(0,40,116,8,red)
            for j in range(4):train+=box(6+28*j,9,20,21,front,3)
            g+=group(train,i*120,184-i*8.4,1,-4)
    g+=path('M0 381Q211 394 365 485Q584 489 800 386V560H0Z',near)
    for x in [16,112,734,789]:g+=fir(x,488,rand.uniform(1.3,2.45),near)
    if index==0:
        for j in range(5):g+=person(261+j*67,477+int(6*math.sin(j)),.82+.1*(j%2),j,j in [0,4])
    if index==2:
        g+=person(550,495,1.05,0,True)+person(634,495,.95,1)
    if index==3:
        for x in [65,730]:
            g+=path(f'M{x} 465v-284','none',ink,27)
            for _ in range(46):g+=dot(x+rand.randrange(-155,155),rand.randrange(-18,215),rand.randrange(23,59),rand.choice(['#aa4036','#d46635','#e8903f','#efac48']))
        g+=person(304,496,.79,4)+person(366,497,.9,2)
        for _ in range(80):g+=group(path('M0 0q11 -6 17 3Q6 8 0 0Z',gold),rand.randrange(800),rand.randrange(560),rand.uniform(.3,1),rand.randrange(180))
    return g,defs

def indoor(scene):
    wall,light=[('#1e4561','#badde0'),('#552c47','#ef9360'),('#173e52','#559595'),('#3b426a','#d7b1bd')][scene]
    g=box(0,0,800,560,'url(#g)')+box(0,440,800,120,ink)
    if scene in [0,3]:
        g+=box(135,55,530,277,ink,10)+box(145,65,510,257,'#f4f3df',5)
        if scene==0:
            g+=label(185,125,'Learning by Touch',34,ink,700)+path('M186 141h420','none',teal,3)
            for j in range(3):
                g+=box(184+137*j,174,110,95,['#b5d4da','#fece8c','#66aaa5'][j],8)
                g+=path(f'M{200+137*j} 230q10 -46 20 -19t23 7t25 -9','none',ink,5)
            g+=person(591,407,1.67,0,True)
        else:
            g+=box(145,65,510,257,'#e29a86')+dot(404,160,68,'#ffde9c')+path('M145 230L242 153 360 235 493 142 655 217V322H145Z','#865274')+path('M145 207L305 223 419 280 655 196V322H145Z','#333b61')
            for x in range(170,645,19):g+=fir(x,324,rand.uniform(.16,.56),ink)
        for j in range(8):
            x=j*118-10
            g+=box(x-42,393,102,95,coats[j%6],39)+dot(x+8,374,34,ink)
            if j%2:g+=dot(x+27,346,16,ink)
            g+=box(x-54,448,123,130,wall,22,'stroke="#162537" stroke-width="5"')
    if scene==1:
        g+=path('M0 12Q400 217 800 12','none',ink,5)
        for x in range(0,801,47):
            y=12+x*(800-x)*.00064
            g+=dot(x,y+12,18,gold,'opacity=".3"')+dot(x,y+12,8,cream)
        for j in range(6):g+=person(123+j*110,475-16*(j%2),1.56,j,j in [0,5])
        g+=box(45,372,710,148,'#b55047',22)+box(45,372,710,36,'#fed294',15)
        for x in [121,225,594,675]:g+=box(x,335,29,45,cream,5)+box(x,345,29,27,red,4)
        g+=box(315,317,170,63,cream,11)+box(315,317,170,20,'#ee8e92',10)
        for x in range(344,475,28):g+=box(x,277,6,40,teal)+dot(x+3,271,6,gold)
        for _ in range(56):g+=group(box(0,0,7,18,rand.choice(coats)),rand.randrange(800),rand.randrange(10,285),1,rand.randrange(180))
    if scene==2:
        for x in [40,300,560]:
            g+=box(x,40,204,258,ink)+box(x+9,48,186,236,'#cce5db')+box(x+96,46,12,239,ink)
        g+=person(167,484,1.94,0)+person(636,484,2.05,1,True)
        g+=box(0,368,800,192,'#3f5865')+box(0,368,800,37,'#efb879')
        g+=path('M300 361L400 248 327 153 448 157','none',ink,58)+path('M300 361L400 248 327 153 448 157','none',gold,40)
        for x,y in [(300,361),(400,248),(327,153),(448,157)]:g+=dot(x,y,30,ink)+dot(x,y,15,'#9ec6cc')
        g+=path('M448 177v33l-28 31v24m28 -55 26 31v24','none',ink,12)+box(418,293,66,73,red,2)
        for x in [77,595]:g+=box(x,296,130,77,ink,6)+dot(x+65,334,9,light)
    return g,grad(wall,light)

albums=[
 ('ridge','Above the valley','Scenery','2026-11-08','A clear morning on the ridge after our autumn hike.',landscape(0)),
 ('robot','A first successful grasp','Research','2026-10-14','The new gripper finally lifted the block without crushing it.',indoor(2)),
 ('birthday','One cake, six birthdays','Party','2026-09-25','Celebrating summer birthdays together at the start of term.',indoor(1)),
 ('sail','Last light on the lake','Scenery','2026-07-21','Sailboats crossing the lake just before sunset.',landscape(1)),
 ('reading','Friday reading group','Research','2026-06-12','A lunchtime discussion about contact sensing and imitation learning.',indoor(0)),
 ('journey','The coast by train','Others','2026-05-07','A stop by the railway bridge on our way back from the workshop.',landscape(2)),
 ('film','Movie night','Entertainment','2026-03-20','A documentary screening in the seminar room, with plenty of popcorn.',indoor(3)),
 ('leaves','The long way home','Scenery','2025-11-18','The maples along the river trail turned gold overnight.',landscape(3))]
plog=[]
for key,title,category,date,caption,(g,defs) in albums:
    plog.append(dict(id=key,title=title,category=category,date=date,caption=caption,image=svg('plog-'+key,g,800,560,defs)))
dataset('plog',plog)

stories=[
 ('showcase','AWARD','2026-11-20','Student team wins the Graduate Research Showcase','Shuyi Han and Nila Rao received the student jury prize for their interactive robotics demonstration.','Visitors tried a sensor-equipped gripper on foam blocks and paper cups. The students presented live pressure traces alongside each attempt to explain how contact changes the robot’s next move.'),
 ('touch','PAPER','2026-10-12','TouchFlow: learning to grasp from a demonstration','Our new research brief explores the role of tactile feedback in robot manipulation.','The project pairs camera frames with signals from soft fingertips. In the next phase the team will study how the policy transfers to new objects and surfaces.'),
 ('open-day','EVENT','2026-09-18','Open lab day welcomes incoming students','Students toured the robotics bench, mapping studio and embedded systems workspace.','Graduate mentors led short hands-on sessions, from building a point cloud to testing a sensor on a mobile robot. New students can contact the lab to join a reading group.'),
 ('depth','PAPER','2026-06-02','VistaDepth couples sparse range data with color images','The vision group introduces a method for recovering dense depth under changing illumination.','The method learns where a small number of range samples can improve image-based estimates. A confidence field identifies regions that need another observation.'),
 ('seminar','EVENT','2026-04-15','Spring seminar series on embodied intelligence','The spring series brings together students working on perception, planning and interaction.','Each session pairs a short paper presentation with a live demonstration. Topics include visual localization, sensor fusion and learning from human feedback.'),
 ('mentor','AWARD','2025-12-12','Lab mentoring award celebrates peer support','Our annual meeting recognized the team behind the new student mentoring program.','This year’s mentors organized code reviews, writing workshops and weekly conversations with students joining their first research project.')]
news=[]
for i,(key,tag,date,title,summary,content) in enumerate(stories):
    bg,accent,light=[('#12376a','#3976a4','#ffc05a'),('#bd4c22','#f69b4b','#ffe3a9'),('#176772','#59aca3','#fee2a4'),('#204d79','#4787bc','#d2ecff'),('#593c72','#916899','#ffcab3'),('#7a2f38','#b35451','#fad36a')][i]
    g=box(0,0,960,400,'url(#g)')
    for j in range(11):g+=dot(755,200,88+j*28,'none','stroke="#ffffff" stroke-width="1.5" opacity=".19"')
    g+=label(61,134,'INTELLIGENT SYSTEMS    /    '+date[:4],18,light,700)
    for j,line in enumerate([['Graduate','Showcase'],['TouchFlow','Robot Learning'],['Open Lab','Day'],['VistaDepth','3D Vision'],['Spring','Seminars'],['Mentoring','Award']][i]):
        g+=label(57,219+j*72,line,64,'#fff',700)
    if tag=='AWARD':
        g+=path('M661 105H612Q612 213 716 208M809 105H858Q858 213 754 208','none',light,20)+path('M645 78H825Q822 215 748 234V269L804 290H666L722 269V234Q648 215 645 78Z',gold)+path('M645 78H735V233Q650 221 645 78Z',light)+box(638,72,194,17,cream,7)+box(655,287,160,33,ink,6)
        g+=path('M735 102L747 133 781 136 755 158 763 190 735 172 706 190 715 158 688 136 723 133Z',bg)
        for j in range(44):
            x=rand.randrange(480,960);y=rand.randrange(35,365)
            if not (604<x<850 and 60<y<336):g+=group(box(0,0,7,16,light),x,y,1,rand.randrange(180))
    if tag=='PAPER':
        for j in range(3):
            paper=box(-100,-132,200,264,['#e1b78b','#e6ebe8','#fffdf6'][j],5)+box(-77,-101,151,11,bg)+box(-77,-78,110,5,accent)
            for u in range(3):
                for v in range(8):
                    paper+=box(-77+u*54,23+v*11,47,4,'#aec0cb')
            paper+=path('M-75 -8L-35 -42 12 -12 74 -48','none',accent,5)
            for x,y in [(-75,-8),(-35,-42),(12,-12),(74,-48)]:paper+=dot(x,y,8,bg)
            g+=group(paper,726,195,1,-20+j*15)
    if tag=='EVENT':
        g+=dot(727,199,146,light)+path('M499 327Q674 302 960 332V400H499Z',bg)
        for j in range(4):g+=person(584+j*94,346,1.31+.12*(j%2),j,j==3)
    news.append(dict(id=key,tag=tag,title=title,summary=summary,content=content,publishedTime=date+'T12:00:00',image=svg('news-'+key,g,960,400,grad(bg,accent,x=1))))
dataset('news',news)
