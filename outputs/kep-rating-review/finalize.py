from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as ET
import json
import runpy

base=Path(__file__).parent
book=base.parent.parent/'Рейтинг КЭП.xlsx'
S='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
P='http://schemas.openxmlformats.org/package/2006/relationships'
with ZipFile(book) as z:
    parts={name:z.read(name) for name in z.namelist()}
sheet=ET.fromstring(parts['xl/worksheets/sheet3.xml'])
rels_path='xl/worksheets/_rels/sheet3.xml.rels'
rels=ET.fromstring(parts[rels_path]) if rels_path in parts else ET.Element('{'+P+'}Relationships',nsmap={None:P})
for old in list(sheet.findall('{'+S+'}hyperlinks')):
    sheet.remove(old)
for old in list(rels):
    if old.get('Id','').startswith('RatingSource'):
        rels.remove(old)
links=ET.Element('{'+S+'}hyperlinks')
source_links=json.loads((base/'source-links.json').read_text(encoding='utf-8'))
for i,src in enumerate(source_links):
    rid=f'RatingSource{i+1}'
    ET.SubElement(links,'{'+S+'}hyperlink',ref=f'C{24+i}',attrib={'{'+R+'}id':rid})
    ET.SubElement(rels,'{'+P+'}Relationship',Id=rid,Type=R+'/hyperlink',Target=src['url'],TargetMode='External')
before_tags={'printOptions','pageMargins','pageSetup','headerFooter','rowBreaks','colBreaks','customProperties','cellWatches','ignoredErrors','smartTags','drawing','legacyDrawing','legacyDrawingHF','picture','oleObjects','controls','webPublishItems','tableParts','extLst'}
index=next((i for i,c in enumerate(sheet) if ET.QName(c).localname in before_tags),len(sheet))
sheet.insert(index,links)
parts['xl/worksheets/sheet3.xml']=ET.tostring(sheet,encoding='utf-8',xml_declaration=True)
parts[rels_path]=ET.tostring(rels,encoding='utf-8',xml_declaration=True)
with ZipFile(book,'w',ZIP_DEFLATED) as z:
    for name,data in parts.items():z.writestr(name,data)
layout=runpy.run_path(str(Path.home()/'.codex/plugins/cache/openai-primary-runtime/spreadsheets/26.1205.12249/skills/spreadsheets/container_tools/print_layout.py'))
with ZipFile(book) as z:
    replacements=layout['print_parts'](z,outputs=['Сверка с Radar'],inputs=['Исходные рейтинги'],supports=['Расчёты','Оригинал ноября'])
parts.update(replacements)
with ZipFile(book,'w',ZIP_DEFLATED) as z:
    for name,data in parts.items():z.writestr(name,data)
print('Native source hyperlinks saved.')
