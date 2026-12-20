const $=s=>document.querySelector(s),K='alulom.settings',DAY=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
let S={theme:'dirt',refresh:60,fav:[],...JSON.parse(localStorage.getItem(K)||'{}')},C,st={},H=[],P={},X={},rng=1,lbk='n';
const save=()=>{localStorage.setItem(K,JSON.stringify(S));document.documentElement.dataset.theme=S.theme};
const get=async u=>{try{const r=await fetch(u,{cache:'no-store'});if(r.ok)return await r.json()}catch{}};
const ago=t=>{let d=Date.now()/1e3-t;return d<90?'только что':d<3600?Math.round(d/60)+' мин назад':d<86400?Math.round(d/3600)+' ч назад':Math.round(d/86400)+' дн назад'};
const dur=m=>m<60?m+' мин':Math.floor(m/60)+' ч '+m%60+' мин',head=n=>`https://mc-heads.net/avatar/${encodeURIComponent(n)}/28`;
const online=()=>new Set(st.list||[]);
async function load(){const D=async f=>await get(C.dataBase+f)||await get('data/'+f);
 const live=await get(`https://api.mcstatus.io/v2/status/java/${C.host}`);
 st=live?.online?{online:1,on:live.players.online,max:live.players.max,version:live.version?.name_clean,list:(live.players.list||[]).map(p=>p.name_clean)}:await D('status.json')||{};
 H=await D('history.json')||[];P=await D('players.json')||{};X=(await D('stats.json'))?.boards||{};draw()}
function draw(){$('#on').textContent=st.online?st.on:st.t?'×':'…';$('#max').textContent=st.max?'/ '+st.max:'';$('#xp').style.width=(st.max?st.on/st.max*100:0)+'%';$('#ver').textContent=st.online?'Версия '+(st.version||''):st.t?'Сервер не отвечает':'Данные ещё не собраны';
 const o=[...online()];$('#now').innerHTML=o.length?o.map(chip).join(''):`<span class="note">${st.online?(st.on?'Сервер скрывает ники, виден только счётчик.':'Сейчас никого нет.'):'Нет данных.'}</span>`;
 $('#fav').hidden=!S.fav.length;$('#favl').innerHTML=S.fav.map(n=>chip(n,!online().has(n))).join('');chart();heat();lb();bind()}
const chip=(n,off)=>`<button class="chip${off?' off':''}" data-p="${n}"><img src="${head(n)}" alt="">${n}</button>`;
function chart(){const t=Date.now()/1e3-rng*864e2,d=H.filter(p=>p[0]>t&&p[1]>=0);if(d.length<2){$('#ch').innerHTML='';$('#rec').textContent='Данные копятся, график появится через час-другой.';return}
 const mx=Math.max(...d.map(p=>p[1]),1),x=p=>(p[0]-t)/(rng*864e2)*600,y=p=>150-p[1]/mx*140,pk=d.reduce((a,b)=>b[1]>a[1]?b:a);
 $('#ch').innerHTML=`<polyline fill="none" stroke="#55ff55" stroke-width="3" points="${d.map(p=>x(p).toFixed(1)+','+y(p).toFixed(1)).join(' ')}"/><line x1="0" y1="150" x2="600" y2="150" stroke="#555" stroke-width="3"/><text x="4" y="14" fill="#aaa" font-size="12">${mx}</text>`;
 $('#rec').textContent=`Пик за период: ${pk[1]}, ${new Date(pk[0]*1e3).toLocaleString('ru')}`}
function heat(){const s=Array.from({length:7},()=>Array(24).fill(0)),n=Array.from({length:7},()=>Array(24).fill(0));
 H.forEach(([t,v])=>{if(v<0)return;const d=new Date(t*1e3),w=(d.getDay()+6)%7,h=d.getHours();s[w][h]+=v;n[w][h]++});
 const a=s.map((r,i)=>r.map((v,j)=>n[i][j]?v/n[i][j]:0)),m=Math.max(...a.flat(),1);
 $('#heat').innerHTML='<span></span>'+[...Array(24).keys()].map(h=>`<span>${h%3?'':h}</span>`).join('')+a.map((r,i)=>`<span>${DAY[i]}</span>`+r.map((v,j)=>`<i style="background:color-mix(in srgb,#55ff55 ${Math.round(6+94*v/m)}%,#373737)" title="${DAY[i]} ${j}:00 — ${Math.round(v)}"></i>`).join('')).join('')}
function lb(){const T={n:['Дольше всех в игре',p=>dur(p.n*C.interval),(a,b)=>b.n-a.n],l:['Недавно заходили',p=>ago(p.l),(a,b)=>b.l-a.l],f:['Новички',p=>ago(p.f),(a,b)=>b.f-a.f]};
 const ks=[...Object.keys(T),...Object.keys(X)];if(!ks.includes(lbk))lbk='n';
 $('#lbt').innerHTML=ks.map(k=>`<button data-k="${k}" class="${k==lbk?'a':''}">${T[k]?T[k][0]:X[k].title}</button>`).join('');
 const rows=T[lbk]?Object.entries(P).map(([n,p])=>[n,p]).sort((a,b)=>T[lbk][2](a[1],b[1])).slice(0,50).map(([n,p])=>[n,T[lbk][1](p)]):X[lbk].rows.slice(0,50);
 $('#lb').innerHTML=rows.length?rows.map(([n,v])=>`<li data-p="${n}">${n}<b>${v}</b></li>`).join(''):'<li>Пока пусто</li>';
 $('#lbn').textContent=T[lbk]?'Считаем по тому, когда ник виден в онлайне, с момента запуска сбора. Время приблизительное.':''}
function bind(){document.querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>prof(e.dataset.p));document.querySelectorAll('#lbt [data-k]').forEach(e=>e.onclick=()=>{lbk=e.dataset.k;lb();bind()})}
async function prof(n){const p=P[n],on=online().has(n),d=$('#pd');d.innerHTML='<p>Загрузка…</p>';d.showModal();
 const j=await get('https://playerdb.co/api/player/minecraft/'+encodeURIComponent(n)),u=j?.data?.player,fv=S.fav.includes(n);
 d.innerHTML=`<div class="pf"><img class="b" src="https://mc-heads.net/body/${encodeURIComponent(n)}/200" alt=""><div><h2>${n}</h2>
 <p class="${on?'on':'of'}">${on?'Сейчас в игре':p?'Был '+ago(p.l):'Мы его ещё не видели'}</p>
 ${p?`<p>Впервые замечен: ${new Date(p.f*1e3).toLocaleDateString('ru')}</p><p>В игре около ${dur(p.n*C.interval)}</p>`:''}
 <p>${u?'Лицензионный аккаунт':'Лицензия не найдена, возможно пиратский ник'}</p>
 ${X.balance?.rows?.find(r=>r[0]==n)?`<p>Баланс: ${X.balance.rows.find(r=>r[0]==n)[1]}</p>`:''}
 <div class="row"><button id="fb">${fv?'Убрать из избранного':'В избранное'}</button>${u?`<a href="https://namemc.com/profile/${n}" target="_blank" rel="noopener"><button>NameMC</button></a>`:''}<button id="pc">Закрыть</button></div></div></div>`;
 $('#pc').onclick=()=>d.close();$('#fb').onclick=()=>{S.fav=fv?S.fav.filter(x=>x!=n):[...S.fav,n];save();d.close();draw()}}
(async()=>{C=await get('config.json');save();document.title=C.name+' — статистика';
 [['ipj','Java: '+C.host,C.host],['ipb','Bedrock: '+C.bedrock+', порт '+C.bport,C.bedrock],['ipe','Вне России, Java: '+C.alt,C.alt]].forEach(([i,t,h])=>{const b=$('#'+i);b.textContent=t;b.onclick=()=>{navigator.clipboard?.writeText(h);b.textContent='Адрес скопирован';setTimeout(()=>b.textContent=t,1200)}});
 get('https://discord.com/api/guilds/'+C.dguild+'/widget.json').then(j=>{if(j)$('#dsn').textContent='В Discord онлайн: '+j.presence_count});
 $('#links').innerHTML=`<a href="${C.shop}">Донат</a><a href="${C.vk}">VK</a><a href="${C.tg}">Telegram</a><a href="${C.bot}">Бот</a><a href="${C.ds}">Discord</a>`;
 $('#ft').textContent=`v${C.version}. Авторы: Troika, Claude Sonnet 5.5. Данные публичные, сайт не связан с администрацией сервера.`;
 $('#rng').onclick=e=>{if(!e.target.dataset.r)return;rng=+e.target.dataset.r;document.querySelectorAll('#rng button').forEach(b=>b.classList.toggle('a',b==e.target));chart()};
 const go=()=>{const n=$('#q').value.trim();if(/^\w{3,16}$/.test(n)){$('#sug').innerHTML='';prof(n)}};$('#go').onclick=go;$('#q').onkeydown=e=>e.key=='Enter'&&go();
 $('#q').oninput=()=>{const v=$('#q').value.toLowerCase();$('#sug').innerHTML=v?Object.keys(P).filter(n=>n.toLowerCase().includes(v)).slice(0,8).map(n=>`<li data-p="${n}">${n}</li>`).join(''):'';bind()};
 $('#cfg').onclick=()=>{$('#th').value=S.theme;$('#rf').value=S.refresh;$('#sd').showModal()};$('#cl').onclick=()=>$('#sd').close();
 $('#th').onchange=e=>{S.theme=e.target.value;save()};$('#rf').onchange=e=>{S.refresh=+e.target.value;save();tick()};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='alulomcraft-settings.json';a.click()};
 $('#im').onclick=()=>$('#fi').click();$('#fi').onchange=async e=>{try{S={...S,...JSON.parse(await e.target.files[0].text())};save();draw()}catch{alert('Файл настроек не подходит')}};
 let T;const tick=()=>{clearInterval(T);T=setInterval(load,S.refresh*1e3)};tick();load()})();
