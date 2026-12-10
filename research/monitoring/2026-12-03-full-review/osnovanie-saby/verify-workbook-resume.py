from pathlib import Path
import json,zipfile,xml.etree.ElementTree as E,hashlib
p=Path(__file__).parent
x=Path('datacompetitor_metrics_2026H1.xlsx')
z=zipfile.ZipFile(x)
n={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
ss=[''.join(t.itertext()) for t in E.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',n)]
def val(c):
 v=c.find('m:v',n)
 if v is None:return None
 if c.attrib.get('t')=='s':return ss[int(v.text)]
 if c.attrib.get('t')=='b':return v.text=='1'
 if c.attrib.get('t')=='str':return v.text
 try:return float(v.text) if '.' in v.text else int(v.text)
 except:return v.text
rows={int(row.attrib['r']):{''.join(t for t in c.attrib['r'] if t.isalpha()):val(c) for c in row.findall('m:c',n)} for row in E.fromstring(z.read('xl/worksheets/sheet1.xml')).findall('.//m:row',n)}
extract=json.loads((p/'workbook-extract.json').read_text(encoding='utf-8'))
diff=[]
for entry in extract:
 row=rows[entry['row']]
 for key,cols in [('labels','ABCD'),('osnovanie','MN'),('tenzor','OP')]:
  actual=[row.get(c) for c in cols]
  if entry[key]!=actual:diff.append({'row':entry['row'],'key':key,'saved':entry[key],'actual':actual})
out={'file':str(x),'sha256':hashlib.sha256(x.read_bytes()).hexdigest(),'sheet':'конкуренты','columns':{'osnovanie':'M:N','tenzor':'O:P'},'rowsCompared':len(extract),'differences':diff,'reader':'OOXML typed values: shared strings, boolean, string, numeric, blank; read-only stdlib'}
(p/'evidence/workbook-verification-resume.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(out,ensure_ascii=False))
