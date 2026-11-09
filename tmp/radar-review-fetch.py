from pathlib import Path
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
import json,sys,hashlib,re,html
out=Path('tmp/radar-review-2026-11-06');out.mkdir(exist_ok=True)
urls=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig'))
def get(item):
 name,url=item
 try:
  with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=30) as r:
   raw=r.read();ct=r.headers.get('Content-Type','');final=r.url
  ext='.pdf' if 'pdf' in ct or raw[:4]==b'%PDF' else '.html'
  (out/(name+ext)).write_bytes(raw)
  if ext=='.html':
   source=raw.decode('utf-8',errors='replace')
   clean=re.sub(r'<(script|style|noscript|svg)\b[^>]*>.*?</\1>',' ',source,flags=re.S|re.I)
   plain=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',clean))).strip()
   (out/(name+'.txt')).write_text(plain,encoding='utf-8')
   links=[{'text':html.unescape(re.sub('<[^>]+>',' ',body)).strip(),'href':html.unescape(href)} for href,body in re.findall(r'<a\b[^>]*href=[\"\x27]([^\"\x27]+)[\"\x27][^>]*>(.*?)</a>',clean,flags=re.S|re.I)]
   (out/(name+'.links.json')).write_text(json.dumps(links,ensure_ascii=False,indent=2),encoding='utf-8')
  return {'name':name,'url':url,'final':final,'bytes':len(raw),'type':ct,'sha256':hashlib.sha256(raw).hexdigest()}
 except Exception as e:return {'name':name,'url':url,'error':str(e)}
result=list(ThreadPoolExecutor(max_workers=6).map(get,urls.items()))
(out/(Path(sys.argv[1]).stem+'-results.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result,ensure_ascii=False,indent=2))
