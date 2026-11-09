import urllib.request, re, json, html
from pathlib import Path

root=Path('research/market/mchd')
(root/'source-pages').mkdir(parents=True,exist_ok=True)
url='https://t.me/s/edob2b'
posts={}
for page in range(12):
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
    source=urllib.request.urlopen(req,timeout=25).read().decode()
    (root/'source-pages'/f'page-{page+1}.html').write_text(source,encoding='utf-8')
    blocks=re.split(r'<div class="tgme_widget_message_wrap',source)[1:]
    dates=[]
    for block in blocks:
        post=re.search(r'data-post="([^"]+)"',block)
        date=re.search(r'<time[^>]+datetime="([^"]+)"',block)
        if not post or not date: continue
        dates.append(date[1])
        text=re.search(r'<div class="tgme_widget_message_text[^>]*>(.*?)</div>',block,re.S)
        plain=html.unescape(re.sub('<[^>]+>',' ',text[1].replace('<br/>','\n').replace('<br>','\n'))) if text else ''
        images=re.findall(r"background-image:url\('([^']+)'\)",block)
        links=[html.unescape(link) for link in re.findall(r'href="(https?[^\"]+)"',block)]
        posts[post[1]]={'post':post[1],'date':date[1],'text':plain.strip(),'images':images,'links':links}
    print('PAGE',page+1,min(dates,default=''),max(dates,default=''),flush=True)
    if dates and min(dates)<'2026-06-01': break
    more=re.search(r'<a[^>]+href="([^"]+)"[^>]+class="tme_messages_more',source)
    if not more: break
    next_url=html.unescape(more[1])
    url=('https://t.me'+next_url) if next_url.startswith('/') else next_url
(root/'edob2b-posts-2026-11-05.json').write_text(json.dumps(list(posts.values()),ensure_ascii=False,indent=2),encoding='utf-8')
for item in posts.values():
    if any(term in item['text'].lower() for term in ['статистик','мчд','узл','реестр']):
        print(json.dumps({'post':item['post'],'date':item['date'],'text':item['text'][:1300],'images':len(item['images'])},ensure_ascii=False),flush=True)
