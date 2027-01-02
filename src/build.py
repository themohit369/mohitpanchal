#!/usr/bin/env python3
"""Makes the light version of the site: public-src (readable) -> public (small). Words, looks and addresses stay the same."""
import os,re,shutil,subprocess,sys,glob,json
SRC,OUT=sys.argv[1],sys.argv[2];ES='/tmp/lh/node_modules/.bin/esbuild'
W=sys.argv[3]
shutil.copytree(SRC,OUT,ignore=lambda d,n:[x for x in n if d==SRC and x in ('js','lib','style.css','guides.css','grid.css')]);shutil.copytree(SRC+'/js',W+'/js');shutil.copytree(SRC+'/lib',W+'/lib')
# only the parts of three.js that are used
used={'gl','rock','wall','type','roll','parts','keys'}
t=''.join(open(f'{W}/js/{n}.js').read() for n in used if os.path.exists(f'{W}/js/{n}.js'))
names=sorted(set(re.findall(r'\bT\.([A-Za-z]\w*)',t)))
open(W+'/lib/three-used.js','w').write('export { '+', '.join(names)+" } from './three.js';\n")
g=open(W+'/js/gl.js').read();g=g.replace("import('../lib/three.js')","import('../lib/three-used.js')");open(W+'/js/gl.js','w').write(g)
open(W+'/js/now.js','w').write("/* Starts what the page will need for certain, while the rest is still loading. */\nimport { read } from './store.js';\nimport { gpu } from './gpu.js';\nread();\nif (gpu) { import('../lib/three-used.js'); if (matchMedia('(min-width:821px)').matches) { import('./rock.js'); if (location.pathname === '/') import('./wall.js'); } }\n")
c=open(W+'/js/score.js').read();a='new URL(`../audio/${n}.mp3?v=2`, import.meta.url)';assert a in c;open(W+'/js/score.js','w').write(c.replace(a,'`/audio/${n}.mp3?v=2`'))
r=subprocess.run([ES,W+'/js/main.js',W+'/js/now.js','--bundle','--splitting','--format=esm','--minify','--target=es2022','--charset=utf8','--legal-comments=none','--chunk-names=c/[name]-[hash]','--entry-names=[name]','--outdir='+OUT+'/js','--metafile='+W+'/meta.json'],capture_output=True,text=True);print(r.stderr if 'rror' in r.stderr else '')
m=json.load(open(W+'/meta.json'))['outputs'];k=lambda e:[x for x in m if x.endswith(e)][0]
def static(f,seen):
    for i in m[f]['imports']:
        if i['kind']=='import-statement' and i['path'] not in seen: seen.append(i['path']);static(i['path'],seen)
    return seen
first=static(k('/js/main.js'),[]);rel=lambda p:'/js/'+p.split('/js/',1)[1]
pre=''.join(f'<link rel="modulepreload" href="{rel(p)}">' for p in [k('/js/main.js')]+first)
# one small style sheet
css=''.join(open(f'{SRC}/{f}').read()+'\n' for f in ('style.css','guides.css','grid.css'))
open(W+'/all.css','w').write(css);r=subprocess.run([ES,W+'/all.css','--minify','--target=chrome111,safari16.4,firefox113','--charset=utf8','--outfile='+OUT+'/site.css'],capture_output=True,text=True);
for f in glob.glob(OUT+'/*.html')+glob.glob(OUT+'/work/*.html'):
    s=open(f).read()
    if 'rel="modulepreload"' not in s: print('no preload',f)
    s=re.sub(r'\n?<link rel="modulepreload"[^>]*>','',s);s=re.sub(r'<link rel="stylesheet" href="/(guides|grid)\.css">','',s)
    assert s.count('<link rel="stylesheet" href="/style.css">')==1,f
    s=s.replace('<link rel="stylesheet" href="/style.css">','<link rel="stylesheet" href="/site.css">'+pre);open(f,'w').write(s)
print(len(m),sum(v['bytes'] for v in m.values()),[(x.split('/js/')[-1],v['bytes']) for x,v in sorted(m.items(),key=lambda i:-i[1]['bytes'])][:14]);print('first:',first);print(os.path.getsize(OUT+'/site.css'),len(names))
