import json,urllib.request,urllib.error,hashlib,concurrent.futures,datetime,re
from pathlib import Path
from html.parser import HTMLParser
BASE=Path(__file__).parent
class Text(HTMLParser):
    def __init__(self):super().__init__();self.parts=[];self.skip=0;self.links=[]
    def handle_starttag(self,t,a):
        if t in ['script','style']:self.skip+=1
        if t=='a':self.links.extend(v for k,v in a if k=='href')
        if t in ['p','h1','h2','h3','h4','li','tr','br','article','section','time']:self.parts.append('\n')
    def handle_endtag(self,t):
        if t in ['script','style']:self.skip=max(0,self.skip-1)
    def handle_data(self,d):
        if not self.skip:self.parts.append(d)
def get(url):
    key=hashlib.sha256(url.encode()).hexdigest()[:14]
    r={'url':url,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'key':key}
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=25) as f:
            data=f.read();r.update(status=f.status,finalUrl=f.url,contentType=f.headers.get('Content-Type'),sha256=hashlib.sha256(data).hexdigest(),bytes=len(data))
        suffix='.pdf' if data.startswith(b'%PDF') else '.html'
        (BASE/(key+suffix)).write_bytes(data);r['file']=key+suffix
        if suffix=='.html':
            h=Text();h.feed(data.decode('utf-8',errors='replace'));txt=re.sub(r'\n[\s\n]*\n','\n', ''.join(h.parts));(BASE/(key+'.txt')).write_text(txt,encoding='utf-8');r['links']=h.links
    except Exception as e:r['error']=str(e)
    return r
if __name__=='__main__':
    urls=json.loads((BASE/'urls.json').read_text(encoding='utf-8'))
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:results=list(ex.map(get,urls))
    (BASE/'fetch-log.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps([{k:v for k,v in r.items() if k not in ['links']} for r in results],ensure_ascii=False,indent=2))
