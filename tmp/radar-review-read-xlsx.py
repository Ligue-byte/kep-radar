from zipfile import ZipFile
from xml.etree import ElementTree as E
from pathlib import Path
import json
n={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
result={}
for name in ['Radar_Data_Mapping_MVP.xlsx','datacompetitor_metrics_2026H1.xlsx']:
 with ZipFile(name) as z:
  ss=[]
  if 'xl/sharedStrings.xml'in z.namelist():
   ss=[''.join(x.itertext()) for x in E.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',n)]
  wb=E.fromstring(z.read('xl/workbook.xml'));rels={x.attrib['Id']:x.attrib['Target'] for x in E.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
  rows={}
  for s in wb.findall('m:sheets/m:sheet',n):
   target=rels[s.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']];target=target.lstrip('/') if target.startswith('/') else 'xl/'+target
   data=[]
   for row in E.fromstring(z.read(target)).findall('m:sheetData/m:row',n):
    cells=[]
    for c in row.findall('m:c',n):
     v=c.find('m:v',n);txt=v.text if v is not None else ''.join(c.find('m:is',n).itertext()) if c.find('m:is',n)is not None else ''
     if c.get('t')=='s':txt=ss[int(txt)]
     if txt:cells.append(c.get('r')+': '+txt)
    if cells:data.append(' | '.join(cells))
   rows[s.attrib['name']]=data
  result[name]=rows
  print(name,[(k,len(v))for k,v in rows.items()])
Path('tmp/radar-review-2026-11-06/workbooks-baseline.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
