import urllib.request,json,pathlib,concurrent.futures,hashlib
root=pathlib.Path('.')
m=json.loads((root/'research/updates/2026-12-02/public-manifest.json').read_text(encoding='utf-8'))
def check(item):
 p=item['path'];op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
 try:
  remote=op.open('https://raw.githubusercontent.com/Ligue-byte/kep-radar-site/6d4288288554a1185fa952daf277b63d5fe180d0/'+p,timeout=18).read()
 except Exception as e:return {'path':p,'new':True,'error':str(e)}
 local=(root/'dist'/p).read_bytes()
 return {'path':p,'newlineOnly':local.replace(b'\r\n',b'\n')==remote.replace(b'\r\n',b'\n')}
r=list(concurrent.futures.ThreadPoolExecutor(max_workers=8).map(check,m['changed']))
(root/'research/updates/2026-12-02/remote-diff.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(r,ensure_ascii=False))
