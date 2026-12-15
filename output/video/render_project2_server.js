const http=require('http');
const fs=require('fs');
const path=require('path');
const root=__dirname;
const files={
 '/':{path:path.join(root,'render_project2.html'),type:'text/html; charset=utf-8'},
 '/source':{path:path.join(root,'Video_Project_2_source.mp4'),type:'video/mp4'},
 '/voice':{path:path.join(root,'Video_Project_2_旁白.wav'),type:'audio/wav'}
};
http.createServer((req,res)=>{
 if(req.method==='POST'&&req.url==='/upload'){
  const dest=path.join(root,'Video_Project_2_字幕旁白完整版.webm');
  const out=fs.createWriteStream(dest);req.pipe(out);out.on('finish',()=>{res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'});res.end('saved')});out.on('error',()=>{res.writeHead(500);res.end('write failed')});return;
 }
 const item=files[new URL(req.url,'http://localhost').pathname];if(!item){res.writeHead(404);return res.end('not found')}
 fs.stat(item.path,(err,st)=>{if(err){res.writeHead(404);return res.end('file unavailable')}
  const range=req.headers.range;res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Type',item.type);
  if(range){const m=/bytes=(\d*)-(\d*)/.exec(range);let start=m[1]?Number(m[1]):0,end=m[2]?Number(m[2]):st.size-1;end=Math.min(end,st.size-1);res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${st.size}`,'Content-Length':end-start+1});fs.createReadStream(item.path,{start,end}).pipe(res)}
  else{res.writeHead(200,{'Content-Length':st.size});fs.createReadStream(item.path).pipe(res)}
 });
}).listen(8768,'127.0.0.1');
