import pathlib,json,urllib.request,concurrent.futures,hashlib
root=pathlib.Path('research/monitoring/2026-12-02-market-audit')
posts={}
for name in ['EDOB2B','ep_uc']:
 for p in json.loads((root/(name+'-archive.json')).read_text(encoding='utf-8'))['posts']:posts[p['post']]=p
jobs=[]
for key in ['EDOB2B/1390','EDOB2B/1368','ep_uc/5935','ep_uc/5912']:
 for i,url in enumerate(posts[key]['images']):jobs.append((key.replace('/','-')+'-'+str(i)+'.jpg',url))
for name,url in [('act1642.html','http://publication.pravo.gov.ru/document/0001202611300153?index=3'),('npd2026.json','https://geochecki-vpd.nalog.gov.ru/api/api/v1/self-employers/count-dynamics/2026'),('npd2025.json','https://geochecki-vpd.nalog.gov.ru/api/api/v1/self-employers/count-dynamics/2025'),('ul-october.zip','https://www.nalog.gov.ru/html/sites/www.new.nalog.ru/files/related_activities/statistics_and_analytics/forms/reg/1ur11_26.zip'),('ip-october.zip','https://www.nalog.gov.ru/html/sites/www.new.nalog.ru/files/related_activities/statistics_and_analytics/forms/reg/1ip11_26.zip')]:jobs.append((name,url))
def fetch(job):
 name,url=job
 try:
  r=urllib.request.urlopen(url,timeout=18);data=r.read();(root/name).write_bytes(data);return {'file':name,'url':url,'status':r.status,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'type':r.headers.get('Content-Type')}
 except Exception as e:return {'file':name,'url':url,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:out=list(pool.map(fetch,jobs))
(root/'evidence-downloads.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps([{k:v for k,v in r.items() if k!='url'} for r in out],ensure_ascii=False))
