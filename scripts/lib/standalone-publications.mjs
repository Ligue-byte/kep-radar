import fs from 'node:fs/promises';
import path from 'node:path';

const inlineModule=text=>text.replace(/\bexport\s+/g,'');

export async function addStandalonePublications(html){
  const catalog=JSON.parse(await fs.readFile('publications/catalog.json','utf8'));
  const {market}=await import('../../src/data/market.js');
  const currentPeriod={id:market.kepOverview.periodEnd.slice(0,7),periodStart:market.kepOverview.periodStart,periodEnd:market.kepOverview.periodEnd};
  const styles=await fs.readFile('src/publication-history.css','utf8');
  const controller=inlineModule(await fs.readFile('src/publication-history.js','utf8'));
  const {marketReviewNotes}=await import('../../src/data/market-review-notes.js');
  const attach=(document,{snapshotId,relativeRoot})=>{
    const config={catalog,currentPeriod,snapshotId,standalone:true,reviewNotes:marketReviewNotes};
    const script='(()=>{'+controller+'\ncreatePublicationHistory({...'+JSON.stringify(config)+',baseURL:new URL('+JSON.stringify(relativeRoot)+',location.href)});})();';
    return document.replace('</head>',()=>'<style>'+styles+'</style>\n</head>')
      .replace('</body>',()=>'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>\n</body>');
  };
  await fs.mkdir('outputs/period-previews',{recursive:true});
  for(const period of catalog.periods){
    const directory=path.resolve('publications',period.id),assets=new Map();
    for(const entry of period.files.filter(item=>/\.(png|svg|jpe?g|webp)$/i.test(item.path))){
      const bytes=await fs.readFile(path.join(directory,entry.path));
      const mime=entry.path.endsWith('.svg')?'image/svg+xml':entry.path.endsWith('.png')?'image/png':'image/jpeg';
      assets.set(entry.path,'data:'+mime+';base64,'+bytes.toString('base64'));
    }
    const embedAssets=text=>{for(const [asset,url] of assets)text=text.split('./'+asset).join(url).split(asset).join(url);return text;};
    const visited=new Set(),bundled=[];
    const visit=async filename=>{
      if(visited.has(filename))return;visited.add(filename);
      let text=await fs.readFile(path.join(directory,filename),'utf8');
      for(const match of [...text.matchAll(/^\s*import\s+([^;]+?)\s+from\s+['"]([^'"]+)['"]\s*;/gm)]){
        const dependency=path.posix.normalize(path.posix.join(path.posix.dirname(filename),match[2]));await visit(dependency);
        const binding=match[1].trim();if(!binding.startsWith('{'))throw new Error('Unsupported archive import: '+filename);
        text=text.replace(match[0],()=> '\nconst '+binding.replace(/\s+as\s+/g,': ')+'=__radarModules['+JSON.stringify(dependency)+'];');
      }
      const exports=[];
      text=text.replace(/\bexport\s+(const|let|var|function|class)\s+(\w+)/g,(_,type,name)=>{exports.push(name);return type+' '+name;});
      text=text.replace(/\bexport\s*\{([^}]+)\}\s*;?/g,(_,list)=>{exports.push(...list.split(',').map(name=>name.trim()).filter(Boolean));return '';});
      if(/^\s*(import |export )/m.test(text))throw new Error('Unbundled archive module: '+filename);
      bundled.push('__radarModules['+JSON.stringify(filename)+']=(()=>{\n'+embedAssets(text)+'\nreturn {'+exports.join(',')+'};})();');
    };
    await visit('src/main.js');
    const clock='const __time=Date.parse('+JSON.stringify(period.publishedAt)+');const __Date=Date;window.Date=new Proxy(__Date,{construct(t,a){return Reflect.construct(t,a.length?a:[__time]);},apply(){return new __Date(__time).toString();},get(t,k){return k==="now"?()=>__time:Reflect.get(t,k);}});';
    const script=(clock+'\nconst __radarModules=Object.create(null);\n'+bundled.join('\n')).replace(/<\/script/gi,'<\\/script');
    const css=embedAssets(await fs.readFile(path.join(directory,'src/styles.css'),'utf8'));
    let archive=await fs.readFile(path.join(directory,'index.html'),'utf8');
    archive=archive.replace(/<link\b[^>]*data-radar-history[^>]*>/g,'').replace(/<script\b[^>]*data-radar-history[^>]*>[\s\S]*?<\/script>/g,'')
      .replace(/<link[^>]*href=["']\.\/src\/styles\.css["'][^>]*>/,()=>'<style>'+css+'</style>')
      .replace(/<script[^>]*src=["']\.\/src\/main\.js["'][^>]*>\s*<\/script>/,()=>'<script>'+script+'</script>');
    await fs.writeFile(period.previewHref,attach(archive,{snapshotId:period.id,relativeRoot:'../../'}));
  }
  return attach(html,{relativeRoot:'../'});
}
