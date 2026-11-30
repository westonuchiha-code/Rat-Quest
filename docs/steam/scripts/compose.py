from PIL import Image, ImageEnhance, ImageFilter, ImageDraw
logo = Image.open('cards/logo-big.png').convert('RGBA'); logo = logo.crop(logo.getbbox())
def grade(im):
    im = ImageEnhance.Contrast(im).enhance(1.18); im = ImageEnhance.Color(im).enhance(1.15)
    r,g,b = im.split(); r = r.point(lambda v: min(255, int(v*1.06))); b = b.point(lambda v: int(v*0.94))
    return Image.merge('RGB',(r,g,b))
def fit(src, w, h):
    im = Image.open(src).convert('RGB'); s = max(w/im.width, h/im.height)
    im = im.resize((round(im.width*s), round(im.height*s)), Image.LANCZOS)
    x = (im.width-w)//2; y = (im.height-h)//2; return grade(im.crop((x,y,x+w,y+h)))
def shade(im, top=0.0, bottom=0.0, topk=0.55, botk=0.55):
    w,h = im.size; m = Image.new('L',(1,h))
    for y in range(h):
        a = 0
        if top and y < h*top: a = max(a, (1-y/(h*top))*topk)
        if bottom and y > h*(1-bottom): a = max(a, ((y-h*(1-bottom))/(h*bottom))*botk)
        m.putpixel((0,y), int(a*255))
    dark = Image.new('RGB',(w,h),(6,4,3)); return Image.composite(dark, im, m.resize((w,h)))
def vignette(im, k=0.5):
    w,h = im.size; m = Image.new('L',(w,h),0); d = ImageDraw.Draw(m)
    d.ellipse((-w*0.15,-h*0.2,w*1.15,h*1.2), fill=255); m = m.filter(ImageFilter.GaussianBlur(min(w,h)*0.12))
    dark = Image.new('RGB',(w,h),(0,0,0)); return Image.composite(im, Image.blend(im, dark, k), m)
def put_logo(im, width_frac, cx_frac, cy_frac):
    lw = int(im.width*width_frac); l = logo.resize((lw, round(logo.height*lw/logo.width)), Image.LANCZOS)
    im = im.convert('RGBA'); im.alpha_composite(l, (int(im.width*cx_frac - l.width/2), int(im.height*cy_frac - l.height/2))); return im.convert('RGB')
O = 'out/capsules/'
im = vignette(shade(fit('key/k-header.png', 920, 430), top=0.5, topk=0.75), 0.35); put_logo(im, 0.62, 0.5, 0.2).save(O+'header_capsule_920x430.png')
put_logo(im, 0.62, 0.5, 0.2).save(O+'library_header_920x430.png')
im = vignette(shade(fit('key/k-main.png', 1232, 706), top=0.5, topk=0.75), 0.35); put_logo(im, 0.56, 0.5, 0.19).save(O+'main_capsule_1232x706.png')
im = vignette(shade(fit('key/k-small.png', 462, 174), top=1.0, topk=0.55), 0.4); put_logo(im, 0.86, 0.5, 0.44).save(O+'small_capsule_462x174.png')
im = vignette(shade(fit('key/k-vert.png', 748, 896), top=0.42, topk=0.8, bottom=0.25, botk=0.5), 0.35); put_logo(im, 0.86, 0.5, 0.15).save(O+'vertical_capsule_748x896.png')
im = vignette(shade(fit('key/k-lib.png', 600, 900), top=0.4, topk=0.8, bottom=0.25, botk=0.5), 0.35); put_logo(im, 0.88, 0.5, 0.14).save(O+'library_capsule_600x900.png')
vignette(fit('key/k-hero.png', 3840, 1240), 0.3).save(O+'library_hero_3840x1240.png')
l = logo.copy(); l.thumbnail((1200, 640), Image.LANCZOS); c = Image.new('RGBA',(1280,720),(0,0,0,0)); c.alpha_composite(l, ((1280-l.width)//2, (720-l.height)//2)); c.save(O+'library_logo_1280x720.png')
bg = fit('key/k-main.png', 1438, 810); bg = ImageEnhance.Brightness(ImageEnhance.Color(bg.filter(ImageFilter.GaussianBlur(3))).enhance(0.6)).enhance(0.45); bg.save(O+'page_background_1438x810.png')
print('ok')
