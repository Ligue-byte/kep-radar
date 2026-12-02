import zipfile,runpy,pathlib,json,openpyxl,os
root=pathlib.Path('.');file=root/'Рынок КЭП — исходные данные и расчёты.xlsx'
m=runpy.run_path('C:/Users/ligue/.codex/plugins/cache/openai-primary-runtime/spreadsheets/26.1201.11735/skills/spreadsheets/container_tools/print_layout.py')
with zipfile.ZipFile(file) as z:
 parts={n:z.read(n) for n in z.namelist()}
 replacement=m['print_parts'](z,outputs=['Итоги','Рейтинг УЦ'],inputs=['Расчёты','Исходные периоды','Исходные УЦ'],supports=['Источники'])
 parts.update(replacement)
temp=root/'layout.tmp'
with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED) as z:
 for n,v in parts.items():z.writestr(n,v)
os.replace(temp,file)
w=openpyxl.load_workbook(file,data_only=True)
f=openpyxl.load_workbook(file,data_only=False)
e=json.loads((root/'verification.json').read_text(encoding='utf-8'))
assert w.sheetnames==['Итоги','Рейтинг УЦ','Расчёты','Исходные периоды','Исходные УЦ','Источники']
assert w['Итоги']['D8'].value==17700000
assert w['Итоги']['D12'].value==897000
assert w['Итоги']['D11'].value==6350000
assert w['Итоги']['E22'].value==76000
assert abs(w['Итоги']['F8'].value-(17700000/14900000-1))<1e-12
assert sum(r[0].value for r in w['Исходные УЦ'].iter_rows(min_row=8,max_row=387,min_col=9,max_col=9))==e['rawUcSum']
assert w['Исходные периоды']['D8'].value.year==2025
assert w['Рейтинг УЦ']['D16'].value in ('',None)
assert w['Рейтинг УЦ']['F16'].value=='n.a.'
errors=[s.title+'!'+c.coordinate for s in w for row in s for c in row if c.data_type=='e'];assert not errors,errors
links=json.loads((root/'links.json').read_text(encoding='utf-8'))
for item in links:assert f[item['sheet']][item['cell']].hyperlink.target==item['url']
assert f.calculation.calcMode=='autoNoTable' and f.calculation.iterate
e.update({'savedVerification':True,'nativeHyperlinks':len(links),'sheets':w.sheetnames,'cachedFormulaErrors':errors,'bytes':file.stat().st_size})
(root/'verification.json').write_text(json.dumps(e,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'saved':True,'bytes':file.stat().st_size,'links':len(links),'errors':errors}))
