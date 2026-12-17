import json,sys
from PIL import Image, ImageDraw
name=sys.argv[1]; step=float(sys.argv[2]) if len(sys.argv)>2 else .5
d=json.load(open(f'clips/{name}/frames.json')); fr=d['frames']; t0=fr[0][1]
picks=[];t=0
for fn,ts in fr:
    if ts-t0>=t: picks.append((fn,ts-t0)); t+=step
cols=8; w,h=156,338
s=Image.new('RGB',(cols*w,((len(picks)+cols-1)//cols)*h),'black'); dr=ImageDraw.Draw(s)
for i,(fn,tt) in enumerate(picks):
    im=Image.open(f'clips/{name}/{fn}').resize((w,h)); x,y=(i%cols)*w,(i//cols)*h; s.paste(im,(x,y)); dr.text((x+4,y+4),f'{tt:.1f}',fill='yellow')
s.save(f'sheet-{name}.png')
