"""Subset the local OFL font only for the labels and sample copy shipped with Expo."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import re
root=Path(__file__).resolve().parents[1]/'public'
text=''.join(p.read_text() for p in root.rglob('*') if p.suffix in {'.html','.js','.json'} and p.stat().st_size<150000)
chars=sorted(set(re.findall('[\u3000-\u9fff\uff00-\uffef]',text)+list("为了更方便安全灯头旋钮低一点亮起来吧。？！…（）0123456789，。、·「」—×厘米色原纸制作印记")))
font=TTFont(Path.home()/'Library/Fonts/LXGWWenKai-Regular.ttf')
opts=subset.Options()
opts.layout_features=[]
opts.name_IDs=['*']
sub=subset.Subsetter(options=opts)
sub.populate(text=''.join(chars))
sub.subset(font)
font.flavor='woff2'
font.save(root/'shared'/'wenkai.woff2')
print(len(chars),'glyphs')
