import subprocess, os
R = 30
def run(a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
ENC = ['-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-r','30']
segs = []
def clip(name, a, n, fade_in=0, fade_out=0, dark=0.0, card=None):
    out = f'seg/{len(segs):02d}.mp4'
    vf = ['scale=1920:1080:flags=lanczos', 'setsar=1']
    if dark: vf.append(f'boxblur=6:1,eq=brightness=-{dark}:saturation=0.55')
    if fade_in: vf.append(f'fade=in:st=0:d={fade_in}')
    if fade_out: vf.append(f'fade=out:st={n/R-fade_out:.3f}:d={fade_out}')
    args = ['ffmpeg','-y','-framerate',str(R),'-start_number',str(a),'-i',f'raw/{name}/f-%04d.png']
    if card:
        args += ['-loop','1','-framerate',str(R),'-i',f'cards/{card}.png','-filter_complex',
                 f"[0:v]{','.join(vf)}[b];[1:v]format=rgba,fade=in:st=0:d=0.25:alpha=1,fade=out:st={n/R-0.25:.3f}:d=0.25:alpha=1[c];[b][c]overlay=0:0:shortest=1"]
    else: args += ['-vf', ','.join(vf)]
    run(args + ['-frames:v',str(n)] + ENC + [out]); segs.append(out)
def black(n, card=None):
    out = f'seg/{len(segs):02d}.mp4'
    args = ['ffmpeg','-y','-f','lavfi','-i',f'color=black:s=1920x1080:r={R}:d={n/R+0.1}']
    if card:
        args += ['-loop','1','-framerate',str(R),'-i',f'cards/{card}.png','-filter_complex',
                 f"[1:v]format=rgba,fade=in:st=0.3:d=0.5:alpha=1,fade=out:st={n/R-0.6:.3f}:d=0.5:alpha=1[c];[0:v][c]overlay=0:0:shortest=1"]
    run(args + ['-frames:v',str(n)] + ENC + [out]); segs.append(out)
# ACT ONE: the intro, to "Still Water"
clip('intro', 40, 102, fade_in=1.0)
clip('intro', 285, 60)
clip('intro', 372, 102)
clip('intro', 495, 66)
clip('intro', 612, 102)
clip('intro', 765, 30)
black(90, 'c-sword')
clip('wakeup', 140, 168, fade_in=0.4)
# ACT TWO: the montage, to "Hammer and Bellows" (four beats at 132 = 54.55 frames)
beat = 4 * 60 / 132 * R
plan = [('keep',0,'c-lock',0.35), ('brood',165), ('glow',72), ('keep',160), ('lair',110), ('brood',184),
        ('milky',0,'c-dream',0.6), ('milky',70), ('dipper',125), ('rail',15), ('cold',30),
        ('widow',0,'c-face',0.35), ('widow',40), ('widow',120), ('widow',175)]
t = 0.0
for p in plan:
    n = round(t + beat) - round(t); t += beat
    if len(p) == 4: clip(p[0], p[1], n, dark=p[3], card=p[2])
    else: clip(p[0], p[1], n, fade_out=(0.15 if p is plan[-1] else 0))
black(6)
# END CARD over the page background, with the jingle
out = f'seg/{len(segs):02d}.mp4'
run(['ffmpeg','-y','-loop','1','-framerate',str(R),'-i','out/capsules/page_background_1438x810.png','-loop','1','-framerate',str(R),'-i','cards/c-end.png','-filter_complex',
     "[0:v]scale=1920:1080,zoompan=z='1+0.0006*on':d=1:s=1920x1080:fps=30,eq=brightness=-0.05[b];[1:v]format=rgba,fade=in:st=0:d=0.6:alpha=1[c];[b][c]overlay=0:0,fade=in:st=0:d=0.6,fade=out:st=6.4:d=0.6",
     '-frames:v','210'] + ENC + [out]); segs.append(out)
open('seg/list.txt','w').write(''.join(f"file '{os.path.basename(s)}'\n" for s in segs))
run(['ffmpeg','-y','-f','concat','-safe','0','-i','seg/list.txt','-c','copy','seg/all.mp4'])
total = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','seg/all.mp4'],capture_output=True,text=True).stdout)
act2 = sum(n for n in [102,60,102,66,102,30,90,168]) / R
endc = total - 7.0
print('total', total, 'act2 at', act2, 'end card at', endc)
open('times.txt','w').write(f'{total} {act2} {endc}')
