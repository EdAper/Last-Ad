"""Optional rebuild from included PNGs. Run from project root with Pillow."""
from pathlib import Path
from PIL import Image
def sheet(name, frames, columns=4, quality=93):
    with Image.open(frames[0]) as first:
        w,h=first.size
    atlas=Image.new('RGBA',(columns*w,h*((len(frames)+columns-1)//columns)))
    for i,path in enumerate(frames):
        with Image.open(path) as frame:
            assert frame.size==(w,h), path
            atlas.paste(frame.convert('RGBA'),(i%columns*w,i//columns*h))
    atlas.save(Path('dist')/(name+'.webp'),quality=quality)
for k in range(4):
    sheet(str(k),[f'art/render/{k}{i}.png' for i in range(8)],quality=92)
for k in [*range(1,11),12]:
    sheet(f'suit-{k}',[f'art/looks/{k:02d}-{i}.png' for i in range(1,9)])
sheet('heroes',[f'art/looks/{k:02d}-0.png' for k in [*range(11),12]],quality=94)
sheet('kukri',['art/looks/11-0.png'],1,94)
