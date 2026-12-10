import pathlib,json,urllib.request,re,html,datetime,concurrent.futures,hashlib
from html.parser import HTMLParser
root=pathlib.Path('research/monitoring/2026-12-03-full-review/market');root.mkdir(parents=True,exist_ok=True)
class Body(HTMLParser):
 def __init__(self):super().__init__();self.depth=0;self.text=[];self.links=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if self.depth:
   if tag not in ['br','img','hr','input','meta','link','wbr']:self.depth+=1
   if tag=='br':self.text.append(' ')
   if tag=='a' and a.get('href'):self.links.append(a['href'])
  elif 'tgme_widget_message_text' in a.get('class','').split():self.depth=1
 def handle_endtag(self,tag):
  if self.depth and tag not in ['br','img','hr','input','meta','link','wbr']:self.depth-=1
 def handle_data(self,value):
  if self.depth:self.text.append(value)
def parse(raw):
 text=raw.decode('utf-8');positions=list(re.finditer(r'<div[^>]+data-post="([^"]+)"[^>]*>',text));out=[]
 for i,match in enumerate(positions):
  chunk=text[match.start():positions[i+1].start() if i+1<len(positions) else len(text)];p=Body();p.feed(chunk)
  times=re.findall(r'<time[^>]+datetime="([^"]+)"',chunk);images=[]
  for tag in re.findall(r'<a\b[^>]+>',chunk):
   if 'tgme_widget_message_photo_wrap' not in tag:continue
   images.extend(html.unescape(x) for x in re.findall(r"background-image:url\('([^']+)'\)",tag))
  out.append({'post':match.group(1),'date':times[-1] if times else None,'url':'https://t.me/'+match.group(1),'text':re.sub(r'\s+',' ',' '.join(p.text)).strip(),'images':list(dict.fromkeys(images)),'links':list(dict.fromkeys(p.links))})
 return out
def channel(name,cutoff,max_pages):
 seen={};pages=[];before=None
 for i in range(max_pages):
  url='https://t.me/s/'+name+('' if before is None else '?before='+str(before))
  try:
   r=urllib.request.build_opener(urllib.request.ProxyHandler({})).open(url,timeout=18);raw=r.read();file=name+'-archive-'+str(i)+'.html';(root/file).write_bytes(raw);posts=parse(raw)
   pages.append({'url':url,'status':r.status,'file':file,'sha256':hashlib.sha256(raw).hexdigest(),'posts':len(posts),'minDate':min((p['date'] for p in posts if p['date']),default=None),'maxDate':max((p['date'] for p in posts if p['date']),default=None)})
   for p in posts:seen[p['post']]=p
   if not posts or (pages[-1]['minDate'] and pages[-1]['minDate'][:10]<=cutoff):break
   new=min(int(p['post'].split('/')[-1]) for p in posts)
   if new==before:break
   before=new
  except Exception as e:pages.append({'url':url,'error':str(e)});break
 out={'channel':name,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'cutoff':cutoff,'pages':pages,'posts':[p for p in seen.values() if p.get('date') and p['date'][:10]<='2026-12-03']}
 (root/(name+'-archive.json')).write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
 candidates=[]
 for p in out['posts']:
  text=p['text'].lower()
  if name=='EDOB2B' and (('мчд' in text or 'доверен' in text) and re.search(r'статист|рейтинг|передан|хранени|запрошен|тыс|млн|узл',text) or not text and p['images']):candidates.append({'post':p['post'],'date':p['date'],'text':p['text'][:600],'images':len(p['images'])})
  if name=='ep_uc' and re.search(r'итоги.*октябр|итоги.*ноябр|50 руб|1642|переписка с соц|госключ|315-фз|новост.*октябр|(?:мчд|подпис).*(?:закон|2027)|90 календарных',text):candidates.append({'post':p['post'],'date':p['date'],'text':p['text'][:420],'images':len(p['images'])})
 return {'channel':name,'pages':len(pages),'posts':len(out['posts']),'coverage':{'from':min((p['date'] for p in out['posts']),default=None),'to':max((p['date'] for p in out['posts']),default=None)},'errors':[p for p in pages if p.get('error')],'candidates':candidates}
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:out=list(pool.map(lambda args:channel(*args),[('EDOB2B','2026-06-22',12),('ep_uc','2026-10-25',12)]))
(root/'telegram-coverage.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps([{k:v for k,v in d.items() if k!='candidates'} for d in out],ensure_ascii=False))
