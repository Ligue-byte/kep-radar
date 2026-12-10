import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const files=new Map([['/',['preview.html','text/html; charset=utf-8']],['/preview.css',['preview.css','text/css; charset=utf-8']]]);
http.createServer(async(req,res)=>{const entry=files.get(new URL(req.url,'http://127.0.0.1').pathname);if(!entry){res.writeHead(404);res.end('Not found');return;}try{res.writeHead(200,{'Content-Type':entry[1],'Cache-Control':'no-store'});res.end(await fs.readFile(path.join(root,entry[0])));}catch{res.writeHead(500);res.end('Preview unavailable');}}).listen(4478,'127.0.0.1',()=>console.log('Preview: http://127.0.0.1:4478/'));
