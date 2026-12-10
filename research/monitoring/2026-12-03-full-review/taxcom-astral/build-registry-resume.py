import json, pathlib, hashlib, re
from html.parser import HTMLParser

P=pathlib.Path(__file__).parent
retrieval=json.loads((P/'registry-urls-retrieval.json').read_text('utf-8'))
sources={r['id']:r for r in retrieval}
for id,row in sources.items():
    raw=P/(id+'.html')
    row.update(htmlFile=raw.name,textFile=id+'.txt',linksFile=id+'.links.json',actualSha256=hashlib.sha256(raw.read_bytes()).hexdigest())
    assert row['actualSha256']==row['sha256'],id
    assert row['status']==200,id

class Tables(HTMLParser):
    def __init__(self):
        super().__init__();self.tables=[];self.table=None;self.row=None;self.cell=None
    def handle_starttag(self,tag,attrs):
        if tag=='table': self.table=[]
        elif tag=='tr' and self.table is not None:self.row=[]
        elif tag in ('td','th') and self.row is not None:self.cell=[]
    def handle_data(self,data):
        if self.cell is not None:self.cell.append(data)
    def handle_endtag(self,tag):
        if tag in ('td','th') and self.cell is not None:
            self.row.append(re.sub(r'\s+',' ',' '.join(self.cell)).strip());self.cell=None
        elif tag=='tr' and self.row is not None:
            self.table.append(self.row);self.row=None
        elif tag=='table' and self.table is not None:
            self.tables.append(self.table);self.table=None

parser=Tables()
parser.feed((P/'registry_fns_trusted.html').read_text('utf-8'))
table=next(t for t in parser.tables if any('Доверенное лицо' in ' '.join(r) for r in t))
assert len(table)==9,table
flat=' '.join(' '.join(r) for r in table)
assert 'Такском' not in flat and 'КАЛУГА' not in flat.upper(),flat

checks=[]
for slug,company,inn,ogrn in [
    ('taxcom','ООО «Такском»','7704211201','1027700071530'),
    ('astral','АО «Калуга Астрал»','4029017981','1024001434049')]:
    requisites=(P/('registry_'+slug+'_requisites.txt')).read_text('utf-8')
    assert inn in requisites and ogrn in requisites
    accreditation=(P/('registry_'+slug+'_accreditation.txt')).read_text('utf-8')
    assert inn in accreditation and ogrn in accreditation and 'Действует' in accreditation
    match=re.search(r'Статус аккредитации\s+с (\d{2}\.\d{2}\.\d{4}) Действует',accreditation)
    assert match,accreditation
    checks.append({
        'heading':company+' — аккредитация', 'page':slug,'checkType':'accreditation',
        'checkedAt':'2026-12-03','status':'confirmed','legalEntity':company,'inn':inn,'ogrn':ogrn,
        'identityVerifiedBy':sources['registry_'+slug+'_requisites'],
        'source':sources['registry_'+slug+'_accreditation'],
        'sourceLocator':'Общие сведения → Статус аккредитации; соседние ИНН и ОГРН совпадают с официальными реквизитами.',
        'registryStatus':'Действует','registryStatusDisplayedFrom':match.group(1),
        'exactDisplayedStatus':'с '+match.group(1)+' Действует',
        'termEnd':None,'limitation':'Дата окончания и реквизиты нового протокола в извлечённом блоке не показаны. Поле «с» сохраняется как дата из реестра, а не самостоятельно установленный срок современной аккредитации.',
        'result':'Аккредитация подтверждена непосредственно официальным реестром по правильному ОГРН.',
        'action':'Сохранить текущий факт аккредитации; содержательные правки не применены.'
    })
    checks.append({
        'heading':company+' — доверенное лицо УЦ ФНС','page':slug,'checkType':'fnsTrustedPerson',
        'checkedAt':'2026-12-03','status':'confirmed_not_listed','legalEntity':company,'inn':inn,'ogrn':ogrn,
        'source':sources['registry_fns_trusted'],
        'sourceLocator':'Таблица «Доверенное лицо УЦ ФНС России / Срок действия полномочий», все восемь строк.',
        'registryContainsCompany':False,
        'result':company+' отсутствует в официальном перечне доверенных лиц УЦ ФНС на дату проверки.',
        'limitation':'Сопровождение получения КЭП ФНС через офисы или партнёрство с доверенным лицом не означает собственного статуса доверенного лица.',
        'action':'Сохранить текущую формулировку профиля об отсутствии собственного статуса доверенного лица. Данные не применялись.'
    })

out={
 'asOf':'2026-12-03','scope':'Четыре проверки: аккредитация и доверенное лицо ФНС для Такскома и Калуги Астрал.',
 'status':'all_four_checks_completed','checks':checks,
 'fnsTrustedPersonsTable':{'sourceId':'registry_fns_trusted','rows':table,'rowCountExcludingHeader':8},
 'provenance':'Официальные страницы заново загружены headless Edge 03.12.2026 в13:34UTC. Сохранены HTML, отображаемый текст, ссылки, время и SHA-256. Первоначальная ошибка web.run для e-trust преодолена браузером и не считается недоступностью реестра.',
 'verification':{'sourceCount':5,'allHttp200':True,'allSha256Match':True,'bothInnAndOgrnMatchOfficialRequisites':True,'fnsAllEightRowsRead':True},
 'mutations':{'src':False,'approvalSheet':False,'git':False,'build':False,'corporateCopy':False},
 'followup':'Эта дополнительная проверка закрывает только пробел реестров в audit-resume.json. Финансы, отзывы и прочие ранее перечисленные ограничения остаются отдельными.'
}
(P/'registry-resume.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n','utf-8')
print(json.dumps({'checks':len(checks),'fnsRows':len(table)-1,'accreditation':{x['page']:x['exactDisplayedStatus'] for x in checks if x['checkType']=='accreditation'},'file':'registry-resume.json'},ensure_ascii=False))
