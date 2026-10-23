from pathlib import Path
import base64,re
root=Path(__file__).resolve().parent
p=root/'public'
h=(p/'index.html').read_text()
css=(p/'style.css').read_text()
def inline_font(m):
    f=p/m.group(1)
    return 'url(data:font/ttf;base64,'+base64.b64encode(f.read_bytes()).decode()+')'
css=re.sub(r'url\((vendor/[^)]+\.ttf)\)',inline_font,css)
h=h.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
lib=(p/'vendor/mathjax.js').read_text().replace('</script','<\\/script')
h=h.replace('<script defer src="vendor/mathjax.js"></script>','<script>'+lib+'</script>')
h=h.replace('<script type="module" src="app.js"></script>','')
math=(p/'math.js').read_text().replace('export ','')
app=re.sub(r'^import[^\n]+\n','',(p/'app.js').read_text(),count=1)
app=(math+'\n'+app).replace('</script','<\\/script')
h=h.replace('</body>','<script type="module">'+app+'</script></body>')
(root/'intorno.html').write_text(h)
print('File autonomo creato:',len(h.encode()),'byte')
