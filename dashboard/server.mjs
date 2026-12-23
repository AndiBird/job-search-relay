import { createServer } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { project } from './model.mjs';

async function assets() {
  const app=await build({entryPoints:[fileURLToPath(new URL('./app.jsx',import.meta.url))],
    bundle:true,write:false,minify:true,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}});
  const css=await readFile(new URL('./style.css',import.meta.url));
  return new Map([
    ['/', ['text/html','<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My job search · Job Search Relay</title><link rel="stylesheet" href="/style.css"><script defer src="/app.js"></script><div id="root">Job Search Relay</div></html>']],
    ['/app.js',['text/javascript',app.outputFiles[0].contents]],
    ['/style.css',['text/css',css]],
    ['/pico.webp',['image/webp',await readFile(new URL('../docs/pico.webp',import.meta.url))]],
    ['/pico-still.webp',['image/webp',await readFile(new URL('../docs/pico-still.webp',import.meta.url))]]
  ]);
}
export async function serve(source) {
  const staticFiles=await assets();
  const key=randomBytes(32).toString('base64url');
  const credential=Buffer.from('Bearer '+key);
  const clients=new Set();
  let timer, running=false, latest, next=0, errors=0;
  function deliver(res,data) {
    if(!res.write(data) && res.writableLength > 2*1024*1024)res.destroy();
  }
  function schedule() {
    clearTimeout(timer);
    if(!running && clients.size)timer=setTimeout(poll,Math.min(2147483647,Math.max(0,next-Date.now())));
  }
  async function poll() {
    running=true;
    let msg, delay;
    try {
      const data=project(await source.read());
      errors=0;
      delay=source.kind==='demo'?4000:source.kind==='local'?2000:data.busy?25000:90000;
      msg={data,synced:new Date().toISOString()};
    } catch(err) {
      delay=Math.max(err.delay||0,Math.min(300000,5000*2**Math.min(errors++,6)));
      msg={error:err.denied?'denied':'unavailable'};
    }
    next=Date.now()+Math.max(source.wait||0,delay);
    latest='data: '+JSON.stringify({...msg,next,source:source.kind})+'\n\n';
    for(const res of clients)deliver(res,latest);
    running=false;
    schedule();
  }
  const heartbeat=setInterval(()=>{
    for(const res of clients)deliver(res,': live\n\n');
  },15000).unref();
  const server=createServer((req,res)=>{
    const host='127.0.0.1:'+server.address().port;
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    const reject=code=>{res.writeHead(code);res.end();};
    if(req.headers.host!==host || (req.headers.origin && req.headers.origin!=='http://'+host)
      || ![undefined,'none','same-origin'].includes(req.headers['sec-fetch-site']))return reject(403);
    if(req.method!=='GET')return reject(405);
    if(staticFiles.has(req.url)){
      const [type,value]=staticFiles.get(req.url);
      res.setHeader('Content-Type',type.startsWith('text/') ? type+'; charset=utf-8' : type);
      return res.end(value);
    }
    if(req.url!=='/events')return reject(404);
    const given=Buffer.from(req.headers.authorization||'');
    if(given.length!==credential.length||!timingSafeEqual(given,credential))return reject(401);
    res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8'});
    res.write('retry: 4000\n\n');
    clients.add(res);
    if(latest && next>Date.now())deliver(res,latest);
    res.once('close',()=>{clients.delete(res);schedule();});
    schedule();
  });
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/#'+key;
  return {url,close:()=>new Promise(resolve=>{
    clearInterval(heartbeat);
    clearTimeout(timer);
    clients.clear();
    server.close(resolve);
    server.closeAllConnections();
  })};
}
