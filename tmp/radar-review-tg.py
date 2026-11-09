import re,html,json
from pathlib import Path
p=Path('tmp/radar-review-2026-11-06')
for f in p.glob('*live.html'):
 out=[]
 for block in re.split(r'<div class="tgme_widget_message_wrap',f.read_text(encoding='utf-8'))[1:]:
  mid=re.search(r'data-post="([^"]+)"',block)
  if not mid:continue
  dt=re.search(r'<time[^>]*datetime="([^"]+)"',block)
  text=re.search(r'<div class="tgme_widget_message_text[^>]*>(.*?)</div>',block,re.S)
  text=html.unescape(re.sub('<[^>]+>',' ',text[1])) if text else ''
  links=[html.unescape(x) for x in re.findall(r'href="([^"]+)"',block) if not x.startswith(('https://t.me/','tg:'))]
  out.append({'id':mid[1],'date':dt[1] if dt else None,'text':re.sub(r'\s+',' ',text).strip(),'links':list(dict.fromkeys(links))})
 (p/(f.stem+'.messages.json')).write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
 print(f.stem,json.dumps([{'id':x['id'],'date':x['date'],'title':x['text'][:180]}for x in out],ensure_ascii=False))
