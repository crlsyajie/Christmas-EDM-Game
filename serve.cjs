// Tiny static server for local preview: node serve.cjs  → http://localhost:8765
// Company links (/aldar, /wasl, …) have no file of their own, so any path without a file extension serves index.html.
// Answers Range requests (206) like Netlify does: iPhone Safari won't play audio or video without them.
const http=require('http'),fs=require('fs'),path=require('path');const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.gif':'image/gif','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg','.mp4':'video/mp4'};
http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root))return r.end();
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)&&!path.extname(f))f=path.join(root,'index.html');
  fs.stat(f,(e,st)=>{if(e||!st.isFile()){r.writeHead(404);return r.end('not found');}
    const head={'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'};
    const m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');
    if(m&&(m[1]||m[2])){let a=m[1]?+m[1]:Math.max(0,st.size-+m[2]),z=m[1]&&m[2]?Math.min(+m[2],st.size-1):st.size-1;
      if(a>z||a>=st.size){r.writeHead(416,{'Content-Range':`bytes */${st.size}`});return r.end();}
      r.writeHead(206,{...head,'Content-Range':`bytes ${a}-${z}/${st.size}`,'Content-Length':z-a+1});return fs.createReadStream(f,{start:a,end:z}).pipe(r);}
    r.writeHead(200,{...head,'Content-Length':st.size});fs.createReadStream(f).pipe(r);});
}).listen(8765,()=>console.log('http://localhost:8765'));
