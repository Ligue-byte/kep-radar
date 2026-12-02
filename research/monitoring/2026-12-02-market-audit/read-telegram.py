import urllib.request,pathlib,json,concurrent.futures,datetime,re,html
root=pathlib.Path('research/monitoring/2026-12-02-market-audit');root.mkdir(parents=True,exist_ok=True)
def parse(raw):
 text=raw.decode('utf-8');positions=list(re.finditer(r'<div[^>]+data-post="([^"]+)"[^>]*>',text));posts=[]
 for i,match in enumerate(positions):
  chunk=text[match.start():positions[i+1].start() if i+1<len(positions) else len(text)]
  t=re.search(r'<time[^>]+datetime="([^"]+)"',chunk);b=re.search(r'class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)</div>',chunk)
  body=b.group(1) if b else '';plain=html.unescape(re.sub(r'<[^>]+>',' ',body));plain=re.sub(r'\s+',' ',plain).strip()
  images=[html.unescape(v) for v in re.findall(r"background-image:url\('([^']+)'\)",chunk)]
  posts.append({'post':match.group(1),'date':t.group(1) if t else None,'url':'https://t.me/'+match.group(1),'text':plain,'images':images,'links':[html.unescape(v) for v in re.findall(r'<a[^>]+href="([^"]+)"',body)]})
 return posts
def fetch(channel):
 url='https://t.me/s/'+channel
 try:
  opener=urllib.request.build_opener(urllib.request.ProxyHandler({}));response=opener.open(url,timeout=22);raw=response.read();(root/(channel+'-latest.html')).write_bytes(raw)
  return {'channel':channel,'url':url,'status':response.status,'posts':parse(raw)}
 except Exception as e:return {'channel':channel,'url':url,'error':str(e)}
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:out=list(pool.map(fetch,['EDOB2B','ep_uc']))
 (root/'telegram-latest.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps([{'channel':d['channel'],'status':d.get('status'),'error':d.get('error'),'posts':[{'post':p['post'],'date':p['date'],'text':p['text'][:250],'images':len(p['images'])} for p in d.get('posts',[])]} for d in out],ensure_ascii=True))
