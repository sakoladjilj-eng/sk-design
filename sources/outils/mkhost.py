#!/usr/bin/env python3
# Version en ligne : le fichier autonome + installation (manifeste, icônes, page gardée hors ligne). mkhost.py <autonome.html> <dossier>
import sys,os,hashlib,shutil,re
src=open(sys.argv[1],encoding='utf8').read();D=sys.argv[2];P=os.path.dirname(os.path.abspath(__file__))+'/installation/';os.makedirs(D,exist_ok=True)
sw=open(P+'sw.js',encoding='utf8').read();V=hashlib.sha256((src+sw+open(P+'manifest.webmanifest').read()).encode()).hexdigest()[:12]
h=f'''<meta name="skv" content="{V}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icone-192.png">
<link rel="apple-touch-icon" href="icone-apple-180.png">
<meta name="theme-color" content="#0b2f3a">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="SK DESIGN">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
'''
a='<meta charset="utf-8">\n';assert src.count(a)>=1;i=src.index(a)+len(a);src=src[:i]+h+src[i:]
assert src.encode().index(b'name="skv"')<1000
open(D+'/index.html','w',encoding='utf8').write(src);open(D+'/sw.js','w',encoding='utf8').write(sw.replace('__SKV__',V))
for f in os.listdir(P):
    if f!='sw.js':shutil.copy(P+f,D+'/'+f)
print(V,len(src.encode())//1024,'KB',sorted(os.listdir(D)))
