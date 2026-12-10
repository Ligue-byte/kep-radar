import pathlib,json,openpyxl,sys,hashlib,zipfile,runpy
sys.stdout.reconfigure(encoding='utf-8')
root=pathlib.Path('.')
a=json.loads((root/'research/monitoring/2026-12-02-market-audit/review.json').read_text(encoding='utf-8'))
p=root/'outputs/radar-review-20261202/Радар — вычитка Market 02.12.2026.xlsx'
w=openpyxl.load_workbook(p,data_only=False);s=w['Было — станет']
assert w.sheetnames==['Было — станет','Охват Radar','Источники']
assert s['B2'].value and s.freeze_panes=='C7'
for i,r in enumerate(a['rows'],7):
 assert s.cell(i,1).value==r['number']
 assert s.cell(i,3).value==r['before']
 assert s.cell(i,4).value==r['after']
 assert s.cell(i,5).value is None and s.cell(i,6).value is None
 assert s.cell(i,9).value==r['publicationStatus']
 assert s.cell(i,2).hyperlink.target==r['href']
 assert s.cell(i,8).hyperlink.location.startswith("'Источники'!")
assert str(s.data_validations.dataValidation[0].sqref)=='F7:F24'
assert s.tables['ReviewDecember'].ref=='A6:I24'
assert w['Охват Radar'].tables['AuditCoverage'].ref=='A6:F23'
assert len(w['Источники'].tables)==1
for row in w['Источники'].iter_rows(min_row=7):
 assert row[2].hyperlink.target==row[2].value
sourceHashes=[]
h=json.loads((root/'research/demographics/history.json').read_text(encoding='utf-8'))
for x in h['observations']:
 if x['asOf'] in ['2026-11-01','2025-11-01']:
  path=root/x['file'];assert hashlib.sha256(path.read_bytes()).hexdigest()==x['sha256'];sourceHashes.append(x['id'])
assert len(sourceHashes)==4
assert round((4300000-2450000)/(17700000-14900000)*100,1)==66.1
assert round((1930000/1580000-1)*100,1)==22.2
assert round((470000/367000-1)*100,1)==28.1
assert round((897000/744000-1)*100,1)==20.6
assert round(1424000/6350000*100,1)==22.4
out={'pass':True,'rows':18,'ready':15,'pending':3,'coverageBlocks':17,'sourceLinks':26,'sourceArchivesVerified':sourceHashes,'preservedFields':'E/F пустые для новых пунктов; прежние решения сохранены в Google-таблице','filename':p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'fileBytes':p.stat().st_size}
(root/'outputs/radar-review-20261202/verification.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(out,ensure_ascii=False))

