from pathlib import Path
from zipfile import ZipFile
import json
from openpyxl import load_workbook
base=Path(__file__).parent
book=base.parent.parent/'Рейтинг КЭП.xlsx'
wb=load_workbook(book,data_only=True)
summary=wb['Сверка с Radar']
assert summary['D7'].value==19500000
assert summary['D11'].value==978000
assert summary['E11'].value==81000
assert summary['D13'].value==516000
assert abs(summary['H11'].value-.2)<1e-10
assert wb['Расчёты']['E7'].value==16220000
assert wb['Исходные рейтинги']['G14'].value==552000
assert wb['Исходные рейтинги']['D28'].value.year==2026
assert wb['Исходные рейтинги']['D28'].value.month==12
assert wb['Исходные рейтинги']['D28'].value.day==4
for i,src in enumerate(json.loads((base/'source-links.json').read_text(encoding='utf-8'))):
    assert wb['Исходные рейтинги'][f'C{24+i}'].hyperlink.target==src['url']
formula=load_workbook(book,data_only=False)
assert formula['Сверка с Radar']['D11'].value=="='Расчёты'!F11"
assert formula['Расчёты']['E11'].value.startswith('=SUM(')
expected_file=base/'site-expected.json'
if expected_file.exists():
    for row in json.loads(expected_file.read_text(encoding='utf-8')):
        for col,key in [('D','current'),('E','monthly'),('F','share'),('G','commercialShare'),('H','growth')]:
            expected=row[key]
            actual=summary[f'{col}{row["row"]}'].value
            if expected is None:
                assert actual in ('Нет данных','—','n.a.'),(row['id'],key,actual)
            else:
                assert abs(actual-expected)<1e-8,(row['id'],key,actual,expected)
for sh in wb:
    for row in sh:
        for cell in row:
            assert cell.data_type!='e',(sh.title,cell.coordinate,cell.value)
with ZipFile(book) as z:
    assert len([n for n in z.namelist() if n.startswith('xl/media/')])==1
print('Saved values, formulas, dates, links, source image and error scan passed.')
