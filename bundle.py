from pathlib import Path
from base64 import b64encode
def read(name):return Path(name).read_text(encoding='utf8')
css=read('style.css')
for f,m in [('vazir.woff2','font/woff2'),('landscape.svg','image/svg+xml')]:
 css=css.replace('url('+f+')','url(data:'+m+';base64,'+b64encode(Path(f).read_bytes()).decode()+')')
html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for f in ['border.js','app.js']:
 html=html.replace('<script src="'+f+'"></script>','<script>'+read(f)+'</script>')
import json, tempfile, os
from datetime import datetime, timezone
def atomic(path,content):
 with tempfile.NamedTemporaryFile(dir=Path(path).parent,delete=False) as tmp:
  tmp.write(content)
 os.replace(tmp.name,path)

def build(data,status):
 page=html.replace('<script src="data.js"></script>','<script>'+data+'</script>')
 page=page.replace('<script src="status.js"></script>','<script>'+status+'</script>')
 return (page+'<!--'+read('OFL.txt')+'-->').encode()

def publish(data):
 stamp=datetime.now(timezone.utc).isoformat(timespec='seconds')
 status='window.sadbinChecked='+json.dumps(stamp)+';window.latestReport='+str(json.loads(data.split("const reports=")[1].split("const regions=")[0])[-1][4])+';'
 page=build(data,status)
 atomic('data.js',data.encode())
 atomic('Sadbin.html',page)
 atomic('status.js',status.encode())

if __name__=='__main__':
 atomic('Sadbin.html',build(read('data.js'),read('status.js')))

