from urllib.request import Request, urlopen
from pathlib import Path
import re, json

urls = {
    'arb-letter': 'https://arb.ru/b2b/docs/pismo_arb_ministru_truda_i_sotsialnoy_zashchity_rossiyskoy_federatsii_kotyakovu_-10708455/',
    'treasury-notice': 'https://tatarstan.roskazna.gov.ru/press/383644',
}
folder = Path('research/market/signals/primary-check-2026-11-06')
folder.mkdir(parents=True, exist_ok=True)
for name, url in urls.items():
    try:
        with urlopen(Request(url, headers={'User-Agent':'Mozilla/5.0'}), timeout=25) as response:
            raw=response.read()
            text=raw.decode(response.headers.get_content_charset() or 'utf-8', errors='replace')
        (folder / (name+'.html')).write_text(text,encoding='utf-8')
        links=re.findall(r'href=[\"\x27]([^\"\x27]+)',text)
        print(json.dumps({'source':name,'length':len(text),'documents':[link for link in links if re.search(r'\.pdf|\.doc|download|upload',link,re.I)]},ensure_ascii=False))
        plain=re.sub('<[^>]+>',' ',text)
        plain=re.sub(r'\s+',' ',plain)
        for key in ['частн','квалифицирован','подчин','Котяков','А26']:
            at=plain.lower().find(key.lower())
            if at>=0:print(plain[max(0,at-180):at+2000])
    except Exception as error:
        print(name,type(error).__name__,str(error))
