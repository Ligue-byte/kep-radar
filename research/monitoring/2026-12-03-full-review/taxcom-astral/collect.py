import sys, json, hashlib, pathlib, urllib.request, urllib.parse, datetime, re, html
from html.parser import HTMLParser
class Reader(HTMLParser):
    def __init__(self):super().__init__();self.parts=[];self.links=[];self.skip=0;self.a=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ['script','style','svg']:self.skip+=1
        if tag=='a' and a.get('href'):self.a={'href':a['href'],'text':''};self.links.append(self.a)
    def handle_endtag(self,tag):
        if tag in ['script','style','svg']:self.skip=max(0,self.skip-1)
        if tag=='a':self.a=None
    def handle_data(self,data):
        if not self.skip and data.strip():
            self.parts.append(data.strip())
            if self.a:self.a['text']+=data.strip()+' '
sys.stdout.reconfigure(encoding='utf-8')
root=pathlib.Path(__file__).parent
urls=json.loads((root/'urls.json').read_text('utf-8'))
out=[]
for name,url in urls.items():
    row={'id':name,'url':url,'checkedAt':'2026-12-03','retrievedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    try:
        r=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=25)
        raw=r.read(); finalurl=r.url
        row.update(status=r.status,finalUrl=finalurl,contentType=r.headers.get('content-type'),sha256=hashlib.sha256(raw).hexdigest())
        if r.status==200:
            ext='pdf' if 'pdf' in r.headers.get('content-type','') else 'html'
            (root/(name+'.'+ext)).write_bytes(raw)
            if ext=='html':
                reader=Reader();reader.feed(raw.decode('utf-8',errors='replace'))
                (root/(name+'.txt')).write_text('\n'.join(reader.parts),'utf-8')
                links=[{'text':a['text'],'href':urllib.parse.urljoin(finalurl,a['href'])} for a in reader.links]
                (root/(name+'.links.json')).write_text(json.dumps(links,ensure_ascii=False,indent=2),'utf-8')
        print(name,row.get('status'),row.get('finalUrl'))
    except Exception as e:row['error']=str(e);print(name,str(e)[:200])
    out.append(row)
(root/'retrieval.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),'utf-8')
