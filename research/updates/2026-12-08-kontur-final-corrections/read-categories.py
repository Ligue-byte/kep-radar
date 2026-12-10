from pathlib import Path
import hashlib
import json
import shutil
import openpyxl

source = Path(r'C:\Users\ligue\Documents\Документы\КЭП\Копия 2026 Серты ФЛ и ФНС.xlsx')
dest = Path('research/updates/2026-12-08-kontur-final-corrections')
snapshot = dest / source.name
if not snapshot.exists():
    shutil.copyfile(source, snapshot)
book = openpyxl.load_workbook(source, data_only=True, read_only=True)
sheet = book['Лист2']
assert sheet['C3'].value == 2026
assert sheet['C5'].value.strip() == 'КЭП'
assert sheet['C6'].value == 'КЭП ФНС'
months = []
for month in range(1, 13):
    col = month + 3
    individuals, fns = sheet.cell(5,col).value, sheet.cell(6,col).value
    if individuals is None and fns is None:
        continue
    assert isinstance(individuals, (int,float)) and isinstance(fns, (int,float))
    assert individuals == int(individuals) and fns == int(fns)
    assert sheet.cell(7,col).value == individuals + fns
    months.append(dict(month=month, individuals=int(individuals), fns=int(fns)))
assert [m['month'] for m in months] == list(range(1,len(months)+1))
totals = {key:sum(m[key] for m in months) for key in ['individuals','fns']}
assert totals['individuals'] == sheet['P5'].value
assert totals['fns'] == sheet['P6'].value
assert sum(totals.values()) == sheet['P7'].value
report = dict(year=2026, months=months, totals=totals, total=sum(totals.values()), source=dict(file=source.name, sheet=sheet.title, range='D4:P7', observations='D5:N6', sha256=hashlib.sha256(source.read_bytes()).hexdigest(), receivedAt='2026-12-08'))
(dest/'categories-source.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
