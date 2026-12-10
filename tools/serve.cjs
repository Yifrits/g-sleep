/* Servidor local sin dependencias. Uso: npm start */
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),port=+process.env.PORT||5173;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
http.createServer((req,res)=>{
 let p=req.url.split('?')[0];if(p==='/')p='/index.html';
 const file=path.join(root,path.normalize(p));
 if(!file.startsWith(root+path.sep)||p.includes('/.')||!types[path.extname(file)]){res.writeHead(404);return res.end('No encontrado')}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('No encontrado')}
  res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-cache'});res.end(data)})
}).listen(port,'127.0.0.1',()=>console.log('G SLEEP en http://localhost:'+port));
