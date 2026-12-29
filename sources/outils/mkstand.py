#!/usr/bin/env python3
# Fichier autonome « SK DESIGN.html » : index.html + three.js + modules PDF/Word, sans aucun chargement externe obligatoire
import json,sys,os
BASE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(BASE+'/v5/index.html').read()
def inl(path): return open(path).read().replace('</script','<\\/script')
a='<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
b='<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>'
assert src.count(a)==1 and src.count(b)==1
src=src.replace(a,'<script>'+inl(BASE+'/node_modules/three/build/three.min.js')+'</script>')
src=src.replace(b,'<script>'+inl(BASE+'/node_modules/three/examples/js/controls/OrbitControls.js')+'</script>')
L={'html2canvas@1.4.1/dist/html2canvas.min.js':'html2canvas/dist/html2canvas.min.js','jspdf@4.2.1/dist/jspdf.umd.min.js':'jspdf/dist/jspdf.umd.min.js',
 'docx@9.16.2/dist/index.iife.js':'docx/dist/index.iife.js','docx@9.16.2/dist/math.iife.js':'docx/dist/math.iife.js','docx@9.16.2/dist/html.iife.js':'docx/dist/html.iife.js',
 'pptxgenjs@4.0.1/dist/pptxgen.bundle.js':'pptxgenjs/dist/pptxgen.bundle.js',
 'pdfjs-dist@3.11.174/build/pdf.min.js':'pdfjs-dist/build/pdf.min.js','pdfjs-dist@3.11.174/build/pdf.worker.min.js':'pdfjs-dist/build/pdf.worker.min.js'}
lib={k:open(v if v[0]=='/' else BASE+'/node_modules/'+v).read() for k,v in L.items()}
js='window.__FLIBSRC='+json.dumps(lib).replace('</','<\\/')+';'
i=src.index('</head>');src=src[:i]+'<script>'+js+'</script>\n'+src[i:]
out=sys.argv[1] if len(sys.argv)>1 else BASE+'/sortie/SK DESIGN.html'
# deuxième argument : préfixe de stockage, pour que cette version garde ses propres projets même si elle partage l'adresse d'une autre
if len(sys.argv)>2:
    sh="(function(){try{var P=%s;['getItem','setItem','removeItem'].forEach(function(m){var o=Storage.prototype[m];Storage.prototype[m]=function(k){var a=[].slice.call(arguments);a[0]=P+k;return o.apply(this,a);};});}catch(e){}})();"%json.dumps(sys.argv[2])
    i=src.index('<script');src=src[:i]+'<script>'+sh+'</script>\n'+src[i:]
open(out,'w').write(src);print(out,len(src.encode())//1024,'KB')
