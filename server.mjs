import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const port = Number(process.env.PORT || 4173);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.otf':'font/otf','.ttf':'font/ttf','.woff2':'font/woff2'};
const server = http.createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);res.end();return;}
  let target=path.resolve(root,'.'+pathname);
  if(target!==root&&!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  try{
    const s=await stat(target).catch(()=>null);
    if(s?.isDirectory()){
      const routeIndex=path.join(target,'index.html');
      const indexStat=await stat(routeIndex).catch(()=>null);
      target=indexStat?.isFile()?routeIndex:path.join(root,'index.html');
    }else if(!s){
      if(path.extname(pathname)){res.writeHead(404);res.end('Archivo no encontrado');return;}
      target=path.join(root,'index.html');
    }
    const bytes=await readFile(target);
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});
    res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(500);res.end('No se pudo abrir Qimera.');}
});
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?`El puerto ${port} ya está ocupado. Puedes abrir http://localhost:${port} o elegir otro con PORT.`:err.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log(`Qimera está disponible en http://127.0.0.1:${port}`));
