"""Adds the upright clips to film.json: python3 pack.py ABOUT_DIR"""
import json,subprocess,sys,base64,struct
D=sys.argv[1];film=json.load(open(D+'/film.json'))
def avcc(b):
    i=b.index(b'avcC');n=struct.unpack('>I',b[i-4:i])[0];return b[i+4:i-4+n]
out=[]
for s in film['s']:
    x=s['file'][2];f=f'v-{x}.mp4';raw=open(f'{D}/{f}','rb').read()
    p=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pos,size,flags,pts','-of','json',f'{D}/{f}']))['packets']
    assert [q['pts'] for q in p]==sorted(q['pts'] for q in p)
    cut=s.get('cut',0);p=p[cut:cut+len(s['at'])];assert len(p)==len(s['at']),x
    a=avcc(raw);keys=[i for i,q in enumerate(p) if 'K' in q['flags']];assert keys==s['keys'],(x,keys)
    e={'file':f,'poster':f'v-{x}.webp','codec':'avc1.%02x%02x%02x'%(a[1],a[2],a[3]),'head':base64.b64encode(a).decode(),'at':[int(q['pos']) for q in p],'size':[int(q['size']) for q in p],'keys':keys}
    if cut:e['cut']=cut
    out.append(e)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/{f}','-vf',f'select=eq(n\\,{cut})','-frames:v','1','-quality','78',f'{D}/v-{x}.webp'],check=True)
film['v']=out;json.dump(film,open(D+'/film.json','w'),separators=(',',':'))
