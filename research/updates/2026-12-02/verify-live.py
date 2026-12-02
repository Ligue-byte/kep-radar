import pathlib,json,urllib.request,urllib.parse,hashlib,concurrent.futures,datetime
root=pathlib.Path('.')
paths=["reviews/2026-12-01-all-pages.html","src/main.js","src/data/comparison.js","src/data/competitors.js","src/data/kontur.js","src/data/market-periods.js","src/data/market-signals.js","src/data/market.js","src/styles.css"]
base='https://ligue-byte.github.io/kep-radar-site/'
def check(path):
 op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
 url=base+urllib.parse.quote(path)+'?release=956e168'
 try:
  response=op.open(url,timeout=18);data=response.read()
  return {'path':path,'status':response.status,'matches':hashlib.sha256(data).hexdigest()==hashlib.sha256((root/'dist'/path).read_bytes()).hexdigest(),'sha256':hashlib.sha256(data).hexdigest()}
 except Exception as e:return {'path':path,'error':str(e)}
results=list(concurrent.futures.ThreadPoolExecutor(max_workers=8).map(check,paths))
out={'publicCommit':'956e168f98dc72aada3da1c74b7d905774da13c2','verifiedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':results,'okay':all(r.get('matches') for r in results)}
(root/'research/updates/2026-12-02/live-verification.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(out,ensure_ascii=False))
