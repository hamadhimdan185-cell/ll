const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,P=new Map(),score=[0,0];let nid=1;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});fs.createReadStream(path.join(__dirname,'public/index.html')).pipe(r)});
const wss=new WebSocketServer({server:srv,maxPayload:2048});
const DMG=[26,34,95],GAP=[180,90,1100];
const all=m=>{const s=JSON.stringify(m);wss.clients.forEach(c=>c.readyState===1&&c.send(s))};
const spawn=p=>{p.hp=100;p.x=(Math.random()-.5)*30;p.z=p.team?34:-34;p.y=0;p.ws.send(JSON.stringify({t:'spawn',x:p.x,z:p.z,id:p.id,team:p.team}))};
wss.on('connection',ws=>{let p;
 ws.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return}if(!m)return;
  if(m.t==='join'&&!p){const red=[...P.values()].filter(a=>a.team).length;
   p={id:nid++,ws,name:String(m.name||'لاعب').slice(0,14),team:red*2<P.size?1:(red*2>P.size?0:P.size%2),k:0,d:0,ry:0,last:0};P.set(p.id,p);spawn(p)}
  if(!p)return;
  if(m.t==='move'&&p.hp>0&&[m.x,m.y,m.z,m.ry].every(Number.isFinite))Object.assign(p,{x:m.x,y:m.y,z:m.z,ry:m.ry});
  if(m.t==='hit'&&p.hp>0){const v=P.get(m.id),w=m.w,now=Date.now();
   if(!v||v.hp<=0||v.team===p.team||!(w in DMG)||now-p.last<GAP[w]*.8)return;p.last=now;
   v.hp-=DMG[w]*(m.head?2.5:1);
   if(v.hp<=0){v.hp=0;p.k++;v.d++;score[p.team]++;all({t:'kill',a:p.name,b:v.name});setTimeout(()=>P.has(v.id)&&spawn(v),3000)}}
 });
 ws.on('close',()=>p&&P.delete(p.id));
});
setInterval(()=>all({t:'s',score,p:[...P.values()].map(({ws,last,...a})=>a)}),50);
srv.listen(PORT,()=>console.log('http://localhost:'+PORT));
