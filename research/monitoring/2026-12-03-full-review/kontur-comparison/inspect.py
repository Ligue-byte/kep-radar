import json,zipfile,xml.etree.ElementTree as ET
from pathlib import Path
BASE=Path(__file__).parent
x=json.loads((BASE/'model-snapshot.json').read_text(encoding='utf-8'))
def links(obj):
    out=[]
    if isinstance(obj,dict):
        for k,v in obj.items():
            if isinstance(v,str) and v.startswith('http'):out.append(v)
            else:out.extend(links(v))
    elif isinstance(obj,list):
        for v in obj:out.extend(links(v))
    return list(dict.fromkeys(out))
print('KONTUR_URLS\n'+'\n'.join(links(x['kontur'])))
print('KONTUR_PRODUCTS\n'+json.dumps(x['kontur']['productsV2'],ensure_ascii=False,indent=2))
for path,key in [('research/monitoring/2026-12-01/candidate.json','items'),('research/monitoring/2026-12-02-market-audit/review.json','rows')]:
    r=json.loads(Path(path).read_text(encoding='utf-8-sig'))
    print('PENDING',path)
    for row in r[key]:
        if any(s in json.dumps(row,ensure_ascii=False).lower() for s in ['контур','сравнен']):print(json.dumps(row,ensure_ascii=False))
ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile('datacompetitor_metrics_2026H1.xlsx') as z:
    ss=ET.fromstring(z.read('xl/sharedStrings.xml'))
    texts=[''.join(t.itertext()) for t in ss.findall('m:si',ns)]
    wb=ET.fromstring(z.read('xl/workbook.xml'))
    print('WORKBOOK_SHEETS',[(s.attrib['name'],s.attrib['sheetId']) for s in wb.find('m:sheets',ns)])
    sheet_rows={}
    for p in z.namelist():
        if p.startswith('xl/worksheets/sheet') and p.endswith('.xml'):
            rows=[]
            for row in ET.fromstring(z.read(p)).findall('m:sheetData/m:row',ns):
                cells={}
                for c in row.findall('m:c',ns):
                    v=c.find('m:v',ns)
                    val=v.text if v is not None else ''
                    if c.attrib.get('t')=='s':val=texts[int(val)]
                    cells[c.attrib['r']]=val
                rows.append(cells)
            sheet_rows[p]=rows
    (BASE/'workbook-rows.json').write_text(json.dumps(sheet_rows,ensure_ascii=False,indent=2),encoding='utf-8')
    for p,rows in sheet_rows.items():
        for i,row in enumerate(rows):
            if any('Контур' in v or 'Сертум' in v for v in row.values()):
                print('WORKBOOK_MATCH',p,json.dumps(row,ensure_ascii=False))
