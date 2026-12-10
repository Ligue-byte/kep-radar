import os,sys,runpy,pathlib,json,zipfile,xml.etree.ElementTree as ET
root=pathlib.Path('.');book=root/'Радар — вычитка Market 02.12.2026.xlsx'
base=pathlib.Path('C:/Users/ligue/.codex/plugins/cache/openai-primary-runtime/spreadsheets/26.1201.11735/skills/spreadsheets/container_tools')
os.fchmod=lambda *args:None
sys.argv=['set_default_font.py',str(book),'--font','Arial','--print-output','Было — станет','--print-support','Охват Radar','--print-support','Источники']
runpy.run_path(str(base/'set_default_font.py'),run_name='__main__')
ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';pkg='http://schemas.openxmlformats.org/package/2006/relationships'
ET.register_namespace('',ns);ET.register_namespace('r',rel)
with zipfile.ZipFile(book) as z:parts={n:z.read(n) for n in z.namelist()}
wb=ET.fromstring(parts['xl/workbook.xml']);rels=ET.fromstring(parts['xl/_rels/workbook.xml.rels']);targets={r.attrib['Id']:r.attrib['Target'] for r in rels}
sheets={s.attrib['name']:'xl/'+targets[s.attrib['{'+rel+'}id']].lstrip('/') if not targets[s.attrib['{'+rel+'}id']].startswith('/xl/') else targets[s.attrib['{'+rel+'}id']].lstrip('/') for s in wb.find('{'+ns+'}sheets')}
group={}
for item in json.loads((root/'links.json').read_text(encoding='utf-8')):group.setdefault(item['sheet'],[]).append(item)
for name,items in group.items():
 path=sheets[name];sheet=ET.fromstring(parts[path]);rp=path.rsplit('/',1)[0]+'/_rels/'+path.rsplit('/',1)[1]+'.rels'
 relations=ET.fromstring(parts[rp]) if rp in parts else ET.Element('{'+pkg+'}Relationships')
 linkNode=ET.Element('{'+ns+'}hyperlinks')
 for i,item in enumerate(items):
  if item.get('location'):ET.SubElement(linkNode,'{'+ns+'}hyperlink',{'ref':item['cell'],'location':item['location']})
  else:
   rid='rIdSource'+str(i+1)
   ET.SubElement(relations,'{'+pkg+'}Relationship',{'Id':rid,'Type':rel+'/hyperlink','Target':item['url'],'TargetMode':'External'})
   ET.SubElement(linkNode,'{'+ns+'}hyperlink',{'ref':item['cell'],'{'+rel+'}id':rid})
 before={'printOptions','pageMargins','pageSetup','headerFooter','rowBreaks','colBreaks','customProperties','cellWatches','ignoredErrors','smartTags','drawing','legacyDrawing','legacyDrawingHF','picture','oleObjects','controls','webPublishItems','tableParts','extLst'}
 at=next((i for i,e in enumerate(sheet) if e.tag.split('}')[-1] in before),len(sheet));sheet.insert(at,linkNode)
 parts[path]=ET.tostring(sheet,encoding='utf-8',xml_declaration=True);parts[rp]=ET.tostring(relations,encoding='utf-8',xml_declaration=True)
temp=root/'formatted.tmp'
with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED) as z:
 for name,data in parts.items():z.writestr(name,data)
os.replace(temp,book)
layout=runpy.run_path(str(base/'print_layout.py'))
with zipfile.ZipFile(book) as z:fixed=layout['print_parts'](z,covers=[],outputs=['Было — станет'],inputs=[],supports=['Охват Radar','Источники']);parts={n:z.read(n) for n in z.namelist()};parts.update(fixed)
with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED) as z:
 for name,data in parts.items():z.writestr(name,data)
os.replace(temp,book)
print('Native hyperlinks:',sum(map(len,group.values())))

