// Tiny static server for local preview: node serve.cjs  → http://localhost:8765
// Company links (/aldar, /wasl, …) have no file of their own, so any path without a file extension serves index.html.
const http=require('http'),fs=require('fs'),path=require('path');const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg'};
http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root))return r.end();
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)&&!path.extname(f))f=path.join(root,'index.html');
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('not found');}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d);});
}).listen(8765,()=>console.log('http://localhost:8765'));
