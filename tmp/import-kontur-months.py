import json
from pathlib import Path
import openpyxl

root = Path.cwd()
base = Path('C:/Users/ligue/Documents/Документы/КЭП')
sources = [(2025, '2025 Серты ФЛ и ФНС.xlsx', 3), (2026, 'Копия 2026 Серты ФЛ и ФНС.xlsx', 4)]
years = []
for year, name, start in sources:
    sheet = openpyxl.load_workbook(base / name, data_only=True).worksheets[0]
    months = []
    for month in range(1, 13):
        col = start + month - 1
        individuals, fns = sheet.cell(5, col).value, sheet.cell(6, col).value
        if individuals is None and fns is None:
            continue
        assert isinstance(individuals, int) and isinstance(fns, int)
        assert individuals + fns == sheet.cell(7, col).value
        months.append(dict(month=month, individuals=individuals, fns=fns))
    years.append(dict(year=year, source=name, sheet=sheet.title, months=months))
target = root / 'research/kontur/categories/monthly-2025-2026.json'
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(dict(scope='Без НЭП и DSS', years=years), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print([(y['year'], len(y['months'])) for y in years])
