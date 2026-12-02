import urllib.request,pathlib,json,concurrent.futures,runpy,hashlib
root=pathlib.Path('research/monitoring/2026-12-02-market-audit')
parse=runpy.run_path(str(root/'read-telegram.py'),run_name='tg_parser')['parse']
urls=['https://t.me/s/EDOB2B','https://t.me/s/ep_uc','https://publication.pravo.gov.ru/document/0001202611300153']
def fetch(url):
 try:
  r=urllib.request.urlopen(url,timeout=22);raw=r.read();name='proxy-'+hashlib.sha256(url.encode()).hexdigest()[:12]+'.html';(root/name).write_bytes(raw)
  out={'url':url,'status':r.status,'file':name,'sha256':hashlib.sha256(raw).hexdigest()}
  if 't.me/s/' in url:out['posts']=parse(raw)
  return out
 except Exception as e:return {'url':url,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:out=list(pool.map(fetch,urls))
(root/'proxy-check.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps([{'url':r['url'],'status':r.get('status'),'error':r.get('error'),'file':r.get('file'),'posts':[{'post':p['post'],'date':p['date'],'text':p['text'][:160],'images':len(p['images'])} for p in r.get('posts',[])]} for r in out],ensure_ascii=True))
