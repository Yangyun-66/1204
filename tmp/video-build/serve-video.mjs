import http from 'node:http';
import fs from 'node:fs';
const file = 'C:/Users/88698/Desktop/1204/output/video/video-demo.mp4';
const size = fs.statSync(file).size;
http.createServer((req,res)=>{
  if(req.url !== '/video-demo.mp4') { res.writeHead(404); res.end('Not found'); return; }
  const range = req.headers.range;
  res.setHeader('Content-Type','video/mp4');
  res.setHeader('Content-Disposition','attachment; filename="video-demo.mp4"');
  res.setHeader('Accept-Ranges','bytes');
  if(range){
    const m=/bytes=(\d*)-(\d*)/.exec(range);
    if(!m){res.writeHead(416);res.end();return;}
    const start=m[1]?Number(m[1]):0;
    const end=m[2]?Math.min(Number(m[2]),size-1):size-1;
    if(start>end||start>=size){res.writeHead(416);res.end();return;}
    res.writeHead(206,{'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${size}`});
    fs.createReadStream(file,{start,end}).pipe(res);
  } else {
    res.writeHead(200,{'Content-Length':size});
    if(req.method==='HEAD')res.end(); else fs.createReadStream(file).pipe(res);
  }
}).listen(8765,'127.0.0.1');
