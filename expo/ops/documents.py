"""Private presenter materials. Outputs are kept out of the public build."""
from pathlib import Path
from io import BytesIO
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as font
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics import renderPDF
from reportlab.lib.utils import ImageReader
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from svglib.svglib import svg2rlg
from PIL import Image
import pymupdf, qrcode, zxingcpp
root=Path(__file__).resolve().parents[1]
screens=root/'qa/screens'
out=root/'qa/documents'
out.mkdir(exist_ok=True,parents=True)
url='https://speedwell.yaobii.com/'
shown=(root/'qa/qr-link.txt').read_text().strip()
assert shown.startswith(url+'work/?kind=lamp#recipe~p1.')
for alias,weight in [('Kai','Regular'),('KaiM','Medium')]:
    font.registerFont(TTFont(alias,str(Path.home()/'Library/Fonts'/f'LXGWWenKai-{weight}.ttf')))
black='#1d2022'
blue='#1f3f8f'
gray='#555b60'
faint='#c7cacf'
logo=svg2rlg(str(root/'public/objects/mark-29d.svg'))
w,h=A4
def new(name,size=A4):
    global c,w,h
    w,h=size
    c=canvas.Canvas(str(out/(name+'.pdf')),pagesize=size,pageCompression=1)
    c.setTitle('废墟里的婆婆纳 · '+name)
    c.setAuthor('废墟里的婆婆纳')
def line(x,y,x1,color=faint,size=.6):
    c.setStrokeColor(HexColor(color));c.setLineWidth(size);c.line(x,h-y,x1,h-y)
def txt(x,y,t,size=12,color=black,face='Kai',align='left',limit=None):
    length=font.stringWidth(t,face,size)
    left=x-(length if align=='right' else length/2 if align=='center' else 0)
    if left<0 or left+length>w+1 or y>h-4 or (limit and length>limit):
        raise ValueError((t,round(length),left,y))
    c.setFillColor(HexColor(color));c.setFont(face,size);c.drawString(left,h-y,t)
    return length
def link(x,y,label,href,size=13,face='KaiM',align='left'):
    width=txt(x,y,label,size,blue,face,align)
    left=x-(width if align=='right' else width/2 if align=='center' else 0)
    line(left,y+4,left+width,blue,.6)
    c.linkURL(href,(left-2,h-y-6,left+width+2,h-y+size+3),relative=0)
def pic(path,x,top,W,H,center=True):
    im=ImageReader(str(path))
    iw,ih=im.getSize()
    scale=min(W/iw,H/ih)
    width,height=iw*scale,ih*scale
    left=x+(W-width)/2 if center else x
    c.drawImage(im,left,h-top-(H+height)/2,width,height,mask='auto')
def mark(x,y,size):
    c.saveState();c.translate(x,h-y-size);c.scale(size/logo.width,size/logo.height)
    renderPDF.draw(logo,c,0,0);c.restoreState()
def brand(tag):
    mark(38,26,23)
    txt(70,44,'废墟里的婆婆纳',15,black,'KaiM')
    txt(w-38,43,tag,10,gray,'Kai',align='right')
def bottom(label):
    line(38,h-52,w-38)
    txt(38,h-29,label,10.5,gray)
    link(w-38,h-29,'speedwell.yaobii.com',url,10.5,'Helvetica',align='right')
def qr(target,x,top,size):
    obj=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,box_size=1,border=4)
    obj.add_data(target);obj.make(fit=True)
    dots=obj.get_matrix()
    step=size/len(dots)
    c.setFillColor(HexColor('#ffffff'));c.rect(x,h-top-size,size,size,stroke=0,fill=1)
    c.setFillColor(HexColor('#102650'))
    for j,row in enumerate(dots):
        for i,on in enumerate(row):
            if on:c.rect(x+step*i,h-top-step*(j+1),step+.05,step+.05,stroke=0,fill=1)
    c.linkURL(target,(x,h-top-size,x+size,h-top))
def label(x,y,t):
    txt(x,y,t,12.3,blue,'KaiM')
def body(x,y,t,size=13):
    return txt(x,y,t,size,black,'Kai',limit=w-x-35)
def emphasize(a,b,y):
    c.setStrokeColor(HexColor(blue));c.setLineWidth(1.35)
    c.bezier(a,h-y-3,a+26,h-y, b-22,h-y+3,b,h-y)
def finish():
    c.showPage();c.save()

def poster():
    new('03-展桌扫码牌')
    brand('浦客松　 /　 科技向善')
    txt(w/2,130,'旧耳机能做什么？',48,black,'KaiM','center')
    emphasize(w/2-179,w/2-49,143)
    pic(root/'public/gallery/art/G2.webp',74,151,w-148,343)
    txt(w/2,508,'以前，拧它调音量。现在，拧它调光。',18,blue,'KaiM','center')
    qr(url,(w-186)/2,544,186)
    txt(w/2,752,'扫码，给你的旧物换个用途。',17,black,'KaiM','center')
    link(w/2,781,'speedwell.yaobii.com',url,12,'Helvetica','center')
    finish()
def cue():
    new('00-上台前看这两页')
    brand('01    /    游园评审    ·    2 分钟')
    txt(38,112,'从一副旧耳机开始',34,black,'KaiM')
    pic(root/'public/box/objects/headphone.webp',w-132,62,92,107)
    link(39,145,'本人演示','http://127.0.0.1:4374/',14)
    link(143,145,'离线演示','http://127.0.0.1:4372/',14)
    link(247,145,'公网版',url,14)
    link(335,145,'直接看拆解',url+'work/?kind=lamp&from=gallery',14)
    line(38,184,w-38)
    steps=[
     ('0:00','问一句，再点左上的 TREASURE BOX',[
       '“一副耳机戴坏了，你最舍不得扔哪一部分？”',
       '等花海退去，点旧耳机，再带上水磨石、苔藓和木盒。']),
     ('0:20','带去工作台，选用途和拆到哪一步',[
       '选「床头看书」「可以拆开」，桌上出现灯、音箱和苔藓盆。',
       '“要是这盏灯放你床头，你会改哪里？” 点耳语灯，等观众说。']),
     ('0:40','把对方的话打进去',[
       '等对方说完再打字。改完先停一下，给评委看原话和前后两稿。',
       '没人接话时再试“光别那么白，灯头低一点，旋钮能不能大一点？”']),
     ('1:05','看 3D 拆解，再合上',[
       '“一只耳罩是灯头，另一只托住旋钮。以前拧它调音量，现在调光。”',
       '拆开后指出另配的调光模块。合上，再左右拖旋钮调亮度。']),
     ('1:32','带走秘方，留出扫码时间',[
       '“这稿计划留下四件旧零件。水磨石已经选了，还有四项材料要找。”',
       '点「扫码带走」。请对方看手机上同一稿的改动和清单。']),
    ]
    for i,(time,step,copy) in enumerate(steps):
        y=221+98*i
        txt(40,y,time,13,blue,'Helvetica')
        txt(103,y,step,16,black,'KaiM')
        for j,t in enumerate(copy):body(103,y+25+21*j,t,12)
    line(38,691,w-38)
    label(38,721,'遇到断网')
    body(114,721,'直接用「02 离线演示」。现场可保存长图，手机打开链接需要联网。',12.4)
    label(38,750,'下一位')
    body(114,750,'新开一个标签页进入，别带出上一位的对话和材料。',12.4)
    bottom('目标 1 分 50 秒讲完，留 10 秒给现场。件数以当场选择为准。')
    c.showPage()
    brand('02    /    回答评委    ·    4 分钟路演备选')
    txt(38,105,'评委能当场核对什么？',29,black,'KaiM')
    rows=[
      ('给谁用？',['家里有舍不得扔的旧物，又缺少设计和工艺经验的人。','他们需要先选一个喜欢的用途，再知道哪些零件能留下，还缺什么。']),
      ('哪一步真的发生了？',['预设图形可以直接改。现场输入会改变选中稿的参数，旧稿保留。','本人版可用模型理解口语，公网版在浏览器里匹配。三维案例预先建好。']),
      ('怎样衡量效果？',['今天能核对计划保留的旧件、另配材料和下一步。','打样时记录实际复用的旧件数、新增用料和成本，再回访成品是否还在用。']),
      ('做到哪一步了？',['耳语灯、琥珀屏、织光匣、星穹舱可拆看。另五种设计有草图和秘方。','承重、供电、散热有待实测。这里没有实际下单或寄送，未统计减碳量。'])
    ]
    for i,(title,lines) in enumerate(rows):
        y=157+i*94
        txt(39,y,title,16,blue,'KaiM')
        for j,t in enumerate(lines):body(39,y+24+20*j,t,12.8)
    line(38,512,w-38)
    txt(38,552,'如果进入四分钟路演',20,black,'KaiM')
    for i,t in enumerate(['前两分钟照第一页演。接着让评委换个约束，例如“只用外壳，不接电”。',
       '给他们看苔藓盆的防水内盆，再换一件旧手机，看主板和压花怎样留在桌钟里。',
       '最后回到材料清单。说清后续怎样验证实际复用、使用成本和持续使用情况。']):
        body(38,583+i*22,t,12.6)
    txt(38,675,'开场前',16,blue,'KaiM')
    body(38,701,'点开「01 本人演示」，确认底栏显示 AI 对话。需要观众自己上手时用公网版。',12.1)
    body(38,723,'12 月 13 日 17:30 后只用本地设计。已选材料仍要核对尺寸和兼容性。',12.1)
    link(38,755,'看耳语灯改稿示例',shown,12.3)
    link(196,755,'看耳语灯展签',url+'gallery/?show=G2',12.3)
    link(343,755,'查看活动额度使用规则','https://credits.next-router.org/policy',12.3)
    bottom('本人版有调用上限。个人赛额仅限本人在这台 Mac 上操作。')
    finish()
def booklet():
    new('04-Make 排版对照',(918,620))
    variants=[
       ('展台默认','stage','原话与前后两稿放在一起','final-entry','final-compare','气泡接待。三件作品并排，改完稿能同时看见原话、第一稿和第二稿。'),
       ('A','bubble','聊天一直留在右边','web-a-entry','web-a-compare','右边看得见聊天来回，适合坐下来多聊几轮。'),
       ('B','letter','像在纸上写批注','web-b-entry','web-b-compare','去掉气泡，留出纸面。近看更安静，远看请留意手写字的清晰度。'),
       ('C','folio','从左右分区进入横桌','web-c-entry','web-c-compare','旧物和接待分列两侧，画稿在上，对话在下。默认版保留了它的大画布。')
    ]
    for i,(tag,slug,title,entry,studio,copy) in enumerate(variants):
       if i:c.showPage()
       brand(f'{i+1}    /    4      ·      布局比较')
       txt(39,102,tag,24,blue,'KaiM')
       txt(176,102,title,26,black,'KaiM')
       link(w-41,100,'打开这一版',url+'make/?style='+slug,15,'KaiM','right')
       pic(screens/(entry+'.jpg'),38,147,320,270)
       pic(screens/(studio+'.jpg'),372,147,w-410,270)
       txt(39,448,'柜台',14,gray)
       txt(373,448,'工作台',14,gray)
       txt(39,503,copy,16,black,'Kai')
       txt(39,535,'点右上角「打开这一版」可试用。再点页面里的排版名称，切换时保留同一份材料和画稿。',12,gray)
       bottom('默认入口不显示切换按钮。')
    finish()
def backup():
    new('05-现场备用画面',(1152,648))
    slides=[
       ('home','一副旧耳机，你最想留下哪一部分？'),
       ('bag','带上旧耳机、水磨石、苔藓和木盒。'),
       ('entry','想在床头看书，我愿意把这副耳机拆开。'),
       ('studio','同一副耳机，可以做成灯、音箱和一对小花盆。'),
       ('compare','光暖一点，灯头低一点，保留的旋钮再大一点。'),
       ('parts','以前，拧它调音量。现在，拧它调光。'),
       ('open','灯芯和调光模块要另配。头梁、旋钮和两个耳罩都能派上用场。'),
       ('recipe','计划留下四件旧部件。水磨石已有，还要找四项材料。'),
       ('qr','扫码看第二稿和用料清单。链接里没有聊天记录。')
    ]
    for i,(key,caption) in enumerate(slides):
        if i:c.showPage()
        pic(screens/('final-'+key+'.jpg'),0,0,w,h-59)
        line(0,h-59,w)
        txt(32,h-23,caption,18,blue,'KaiM',limit=w-333)
        txt(w-32,h-23,f'网页操作截图　　{i+1:02d}  /  {len(slides):02d}',13,gray,'Kai',align='right')
        if i+1==len(slides):c.linkURL(shown,(w*.36,h*.23,w*.64,h*.75))
    finish()
if __name__=='__main__':
    poster();cue();booklet();backup()
    for doc in sorted(out.glob('*.pdf')):
        with pymupdf.open(doc) as pdf:
            print(doc.name,len(pdf),'pages',sum(len(p.get_links()) for p in pdf),'links')
            for i,p in enumerate(pdf):
                png=p.get_pixmap(matrix=pymupdf.Matrix(1.25,1.25))
                png.save(root/'qa'/(doc.stem[:2]+f'-{i+1}.png'))
                if doc.name.startswith('05') and i+1==len(pdf):
                    found=zxingcpp.read_barcode(Image.open(BytesIO(png.tobytes('png'))))
                    assert found and found.text==shown
                    print('Decoded last slide QR matches the shared design')
                if doc.name.startswith('03'):
                    qr_read=zxingcpp.read_barcode(Image.open(BytesIO(png.tobytes('png'))))
                    assert qr_read and qr_read.text==url
                    print('Decoded tabletop QR matches public site')
                    p.get_pixmap(matrix=pymupdf.Matrix(2.5,2.5)).save(out/'03-展桌扫码牌.png')
