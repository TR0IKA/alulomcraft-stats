import fs from 'fs';
const c=JSON.parse(fs.readFileSync('config.json')),D=process.argv[2]||'data',now=Math.floor(Date.now()/1e3);
fs.mkdirSync(D,{recursive:true});
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(`${D}/${f}`))}catch{return d}},wr=(f,v)=>fs.writeFileSync(`${D}/${f}`,JSON.stringify(v));
let s;try{s=await(await fetch(`https://api.mcstatus.io/v2/status/java/${c.host}`)).json()}catch{s={online:false}}
const on=s.online,list=(s.players?.list||[]).map(p=>p.name_clean);
wr('status.json',{t:now,online:on,on:s.players?.online??0,max:s.players?.max??0,version:s.version?.name_clean||'',motd:s.motd?.clean||'',list});
const h=rd('history.json',[]).filter(p=>p[0]>now-2592e3);h.push([now,on?s.players.online:-1]);wr('history.json',h);
const P=rd('players.json',{});for(const n of list){const p=P[n]||(P[n]={f:now,l:now,n:0});p.l=now;p.n++}wr('players.json',P);
