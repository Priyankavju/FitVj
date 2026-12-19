
const QUOTES=["The body achieves what the mind believes.","Small steps every day add up to big results.","You don't have to be extreme, just consistent.","Discipline is choosing what you want most over what you want now.","Every plank second is a promise kept to yourself.","Progress, not perfection.","A one-hour workout is 4% of your day. No excuses.","Eat well, move daily, sleep deeply, repeat.","Your future self is watching — make them proud.","Sweat is just fat crying.","Strong is the new beautiful.","It never gets easier; you just get stronger.","Fall down seven times, stand up eight.","Believe you can and you're halfway there."];
const S={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const today=()=>new Date().toISOString().slice(0,10);
const $=id=>document.getElementById(id), app=$('app');
let tab='home',cat='All',timerInt=null;
function prof(){return S.get('profile',null)}
function goal(){const p=prof();if(!p)return 1800;
 const bmr=10*p.w+6.25*p.h-5*p.a+(p.s=='m'?5:-161);return Math.max(1200,Math.round(bmr*p.act-500));}
function log(){return S.get('log_'+today(),{food:[],ex:[],water:0})}
function saveLog(l){S.set('log_'+today(),l)}
function sum(a){return a.reduce((s,x)=>s+x.k,0)}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.remove('on'));b.classList.add('on');tab=b.dataset.t;stopT();render()});
function render(){({home,food,work,prog,me})[tab]();scrollTo(0,0)}

function home(){const l=log(),g=goal(),eat=sum(l.food),burn=sum(l.ex)+stepK(l.steps||0),left=g-eat+burn,q=QUOTES[new Date().getDate()%QUOTES.length];
 const pct=Math.min(100,Math.max(0,(eat-burn)/g*100)),R=42,C=2*Math.PI*R;
 app.innerHTML=`${prof()?'':'<div class="card c">Welcome. <button class="btn" onclick="go(\'me\')">Set up your profile</button></div>'}
 <div class="card quote">“${q}”</div>
 <div class="card"><h2>Today's Balance</h2><div class="ring">
 <svg width="140" height="140" viewBox="0 0 110 110"><circle cx="55" cy="55" r="${R}" fill="none" stroke="#22251a" stroke-width="10"/>
 <circle cx="55" cy="55" r="${R}" fill="none" stroke="${left<0?'#e05a47':'#c4705c'}" stroke-width="10" stroke-dasharray="${C*pct/100} ${C}" transform="rotate(-90 55 55)" stroke-linecap="round"/>
 <text x="55" y="52" text-anchor="middle" font-size="20" fill="#ffffff" font-family="Georgia">${left}</text><text x="55" y="70" text-anchor="middle" font-size="10" fill="#c9c7b4">kcal left</text></svg>
 <div class="stat"><b>${g}</b>Goal</div><div class="stat"><b>${eat}</b>Eaten</div><div class="stat"><b>${burn}</b>Burned</div></div></div>
 <div class="card"><h2>Steps <span id="stc">${l.steps||0}</span> / 8000</h2><div class="bar"><i id="stb" style="width:${Math.min(100,(l.steps||0)/80)}%"></i></div>
 <small>≈ <span id="stk">${stepK(l.steps||0)}</span> kcal · ${((l.steps||0)*0.00075).toFixed(2)} km</small><br><br>
 <div class="row"><button class="btn" id="wbtn" onclick="walk()">${walking?'Stop Walk':'Start Walk'}</button><input id="ms" type="number" placeholder="Add steps" style="margin:0"><button class="btn g" onclick="addSteps()">Add</button></div>
 <small><i>Live counting works while the app is open &amp; screen on. For all-day steps, copy the number from Google Fit / Samsung Health / Apple Health into "Add steps".</i></small></div>
 <div class="card"><h2>Water ${l.water}/8 glasses</h2><div class="bar"><i style="width:${Math.min(100,l.water/8*100)}%"></i></div><br>
 <div class="row"><button class="btn g" onclick="water(1)">Add Glass</button><button class="btn" onclick="water(-1)">Remove Glass</button></div></div>
 <div class="card"><h2>Meals Logged</h2>${l.food.length?l.food.map((f,i)=>`<div class="item"><div>${f.n}<br><small>${f.m} · ${f.q}× ${f.s}</small></div><span class="kc">${f.k} kcal <button class="btn s" onclick="delF(${i})">Remove</button></span></div>`).join(''):'<p class="c"><i>Nothing yet — open the Food tab to add.</i></p>'}</div>
 <div class="card"><h2>Workouts Done</h2>${l.ex.length?l.ex.map(e=>`<div class="item"><div>${e.n}<br><small>${e.d}</small></div><span class="kc">−${e.k} kcal</span></div>`).join(''):'<p class="c"><i>No workout yet. Even 10 minutes counts!</i></p>'}</div>`}
function go(t){document.querySelector(`nav button[data-t=${t}]`).click()}
let walking=false,lastPeak=0,smooth=9.8,above=false;
function stepK(n){return Math.round(n*0.04*((prof()?.w||70)/70))}
function addSteps(){const n=+$('ms').value;if(!n)return;const l=log();l.steps=Math.max(0,(l.steps||0)+n);saveLog(l);render()}
function onMotion(e){const a=e.accelerationIncludingGravity;if(!a)return;const m=Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z);smooth=smooth*0.8+m*0.2;
 const t=Date.now();if(!above&&smooth>11.2&&t-lastPeak>300){above=true;lastPeak=t;const l=log();l.steps=(l.steps||0)+1;saveLog(l);
  if($('stc')){$('stc').textContent=l.steps;$('stb').style.width=Math.min(100,l.steps/80)+'%';$('stk').textContent=stepK(l.steps)}}
 if(smooth<10.2)above=false}
async function walk(){if(walking){walking=false;removeEventListener('devicemotion',onMotion);releaseWake();render();return}
 if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission){try{if(await DeviceMotionEvent.requestPermission()!=='granted')return toast('Motion permission denied')}catch(e){return toast('Motion permission needed')}}
 walking=true;addEventListener('devicemotion',onMotion);keepAwake();toast('Walk started. Keep phone in hand or pocket');render()}
let wl=null;async function keepAwake(){try{wl=await navigator.wakeLock.request('screen')}catch(e){}}
function releaseWake(){try{wl&&wl.release()}catch(e){};wl=null}
function water(n){const l=log();l.water=Math.max(0,l.water+n);saveLog(l);render()}
function delF(i){const l=log();l.food.splice(i,1);saveLog(l);render()}

function food(){const cats=['All','Indian','Snacks','Sweets','Dairy','Fruits','Vegetables','Drinks','My Foods'];
 app.innerHTML=`<div class="card"><h2>Add Food</h2><input id="q" placeholder="Search e.g. dosa, mango, chai…" oninput="flist()">
 <div class="row"><select id="meal"><option>Breakfast</option><option>Lunch</option><option>Snack</option><option>Dinner</option></select>
 <select id="qty"><option value="0.5">½ serving</option><option value="1" selected>1 serving</option><option value="1.5">1½</option><option value="2">2</option><option value="3">3</option></select></div>
 <div class="chips">${cats.map(c=>`<button class="chip ${c==cat?'on':''}" onclick="cat='${c}';food()">${c}</button>`).join('')}</div><div id="fl"></div></div>
 <div class="card"><h2>Add Custom Food</h2><input id="cn" placeholder="Food name"><div class="row"><input id="cs" placeholder="Serving"><input id="ck" type="number" placeholder="kcal"></div><button class="btn" onclick="custom()">Save to My Foods</button></div>`;flist()}
function allFoods(){return FOODS.concat(S.get('myfoods',[]).map(f=>[f[0],f[1],f[2],'My Foods']))}
function flist(){const q=$('q').value.toLowerCase();const L=allFoods().filter(f=>(cat=='All'||f[3]==cat)&&f[0].toLowerCase().includes(q));
 $('fl').innerHTML=L.map(f=>`<div class="item"><div>${f[0]}<br><small>${f[1]}</small></div><span class="kc">${f[2]} kcal <button class="btn s" onclick='addF(${JSON.stringify(f)})'>Add</button></span></div>`).join('')||'<p><i>No match. Add it as a custom food below.</i></p>'}
function addF(f){const q=+$('qty').value,l=log();l.food.push({n:f[0],s:f[1],q,k:Math.round(f[2]*q),m:$('meal').value});saveLog(l);toast(`Added ${f[0]}`)}
function custom(){const n=$('cn').value.trim(),k=+$('ck').value;if(!n||!k)return toast('Enter name and kcal');const m=S.get('myfoods',[]);m.push([n,$('cs').value||'1 serving',k]);S.set('myfoods',m);cat='My Foods';food()}
function toast(t){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#000;color:#fff;border:1px solid #c4705c;padding:8px 16px;border-radius:20px;z-index:9;font-size:14px';document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}

/* ---- Animated stick figure ---- */
const SEG=[['n','p'],['p','kL'],['kL','fL'],['p','kR'],['kR','fR'],['n','eL'],['eL','hL'],['n','eR'],['eR','hR']];
function fig(e){const A=e.A,B=Object.assign({},e.A,e.B),dur=e.dur||1.6;
 const an=(at,a,b)=>a==b?'':`<animate attributeName="${at}" values="${a};${b};${a}" dur="${dur}s" repeatCount="indefinite"/>`;
 let s=`<svg viewBox="0 0 200 150"><line x1="5" y1="131" x2="195" y2="131" stroke="#3b4226" stroke-width="2"/>`;
 SEG.forEach(([a,b])=>{s+=`<line x1="${A[a][0]}" y1="${A[a][1]}" x2="${A[b][0]}" y2="${A[b][1]}" stroke="#fbf8f1" stroke-width="5" stroke-linecap="round">${an('x1',A[a][0],B[a][0])}${an('y1',A[a][1],B[a][1])}${an('x2',A[b][0],B[b][0])}${an('y2',A[b][1],B[b][1])}</line>`});
 s+=`<circle cx="${A.hd[0]}" cy="${A.hd[1]}" r="9" fill="#c4705c">${an('cx',A.hd[0],B.hd[0])}${an('cy',A.hd[1],B.hd[1])}</circle></svg>`;return s}
const STAND={hd:[100,28],n:[100,40],p:[100,80],kL:[93,105],fL:[90,130],kR:[107,105],fR:[110,130],eL:[89,60],hL:[86,78],eR:[111,60],hR:[114,78]};
const LIE={hd:[38,118],n:[52,121],p:[100,123],eL:[72,126],hL:[90,127],eR:[72,125],hR:[90,126]};
const EX=[
{n:'Forearm Plank',t:'sec',d:30,met:4,lvl:'Core',tip:'Elbows under shoulders, body in one straight line, squeeze glutes, breathe slowly. Beginners: 20 s, then build to 60 s.',dur:3,
 A:{hd:[162,93],n:[150,101],p:[100,105],kL:[70,113],fL:[40,126],kR:[71,114],fR:[41,127],eL:[150,129],hL:[170,129],eR:[149,129],hR:[169,129]},B:{p:[100,102],hd:[162,92]}},
{n:'Butterfly Kicks (Flutter)',t:'sec',d:30,met:5,lvl:'Lower abs',tip:'Lie on back, hands under hips, lift legs slightly and kick up-down alternately. Keep lower back pressed to the floor.',dur:0.8,
 A:Object.assign({},LIE,{kL:[130,112],fL:[160,101],kR:[130,119],fR:[160,114]}),B:{kL:[130,119],fL:[160,114],kR:[130,112],fR:[160,101]}},
{n:'Butterfly Stretch',t:'sec',d:45,met:2.5,lvl:'Hips / flexibility',tip:'Sit tall, soles of feet together, hold feet and gently flap knees up and down like wings.',dur:1,
 A:{hd:[100,58],n:[100,70],p:[100,115],kL:[68,104],fL:[97,126],kR:[132,104],fR:[103,126],eL:[90,95],hL:[97,122],eR:[110,95],hR:[103,122]},B:{kL:[66,120],kR:[134,120]}},
{n:'Jumping Jacks',t:'sec',d:40,met:8,lvl:'Cardio',tip:'Jump feet wide while raising arms overhead, then return. Low-impact: step out one leg at a time.',dur:0.9,
 A:STAND,B:{eL:[84,30],hL:[74,12],eR:[116,30],hR:[126,12],kL:[84,105],fL:[74,130],kR:[116,105],fR:[126,130]}},
{n:'Bodyweight Squats',t:'reps',d:15,met:5,lvl:'Legs & glutes',tip:'Feet shoulder-width, sit back like into a chair, chest up, knees track over toes.',dur:2,
 A:STAND,B:{hd:[110,55],n:[106,67],p:[82,98],kL:[105,103],fL:[98,130],kR:[108,104],fR:[103,130],eL:[122,70],hL:[138,72],eR:[124,72],hR:[140,74]}},
{n:'Glute Bridge',t:'reps',d:15,met:3.5,lvl:'Glutes & back',tip:'Lie on back, knees bent, push through heels to lift hips, squeeze at the top, lower slowly.',dur:2,
 A:Object.assign({},LIE,{p:[96,124],kL:[125,100],fL:[145,129],kR:[126,101],fR:[146,129]}),B:{p:[96,98]}},
{n:'Leg Raises',t:'reps',d:12,met:4,lvl:'Lower abs',tip:'Lie flat, legs straight, raise legs to 90° and lower slowly without touching the floor.',dur:2.2,
 A:Object.assign({},LIE,{kL:[130,123],fL:[160,123],kR:[131,124],fR:[161,124]}),B:{kL:[110,93],fL:[118,63],kR:[111,94],fR:[119,64]}},
{n:'Mountain Climbers',t:'sec',d:30,met:8,lvl:'Full body cardio',tip:'High plank position, drive knees to chest alternately at a steady pace. Keep hips low.',dur:0.7,
 A:{hd:[162,78],n:[150,86],p:[100,94],kL:[70,108],fL:[40,124],kR:[72,108],fR:[42,124],eL:[150,107],hL:[150,129],eR:[151,107],hR:[151,129]},B:{kR:[128,108],fR:[112,124]}},
{n:'High Knees (march)',t:'sec',d:30,met:6,lvl:'Cardio',tip:'March or jog on the spot bringing knees to hip height. Pump the arms.',dur:0.8,
 A:STAND,B:{kL:[116,80],fL:[112,104],eR:[112,52],hR:[120,40]}},
{n:'Wall Sit',t:'sec',d:30,met:3.5,lvl:'Thighs',tip:'Back flat on a wall, slide down until knees are at 90°. Hold and breathe.',dur:3,
 A:{hd:[60,48],n:[60,60],p:[60,98],kL:[95,98],fL:[95,130],kR:[96,99],fR:[96,130],eL:[72,78],hL:[88,95],eR:[73,79],hR:[89,96]},B:{hd:[60,46]}},
{n:'Side Plank',t:'sec',d:20,met:4,lvl:'Obliques',tip:'Lie on side, prop on forearm, lift hips into a straight line. Repeat both sides.',dur:3,
 A:{hd:[150,78],n:[140,86],p:[95,108],kL:[67,119],fL:[40,129],kR:[67,117],fR:[40,127],eL:[140,129],hL:[158,129],eR:[140,70],hR:[140,52]},B:{p:[95,104]}},
{n:'Standing Side Crunch',t:'reps',d:20,met:3.5,lvl:'Waist (beginner-friendly)',tip:'Hands behind head, lift one knee to the side while bending elbow down to meet it. Alternate.',dur:1.5,
 A:Object.assign({},STAND,{eL:[86,36],hL:[95,24],eR:[114,36],hR:[105,24]}),B:{n:[96,42],hd:[92,30],kR:[125,88],fR:[122,112],eR:[115,62]}}];
const PLANS={'Beginner 10-min':[0,3,4,5,8,1],'Belly Fat Burner':[0,1,6,7,10,11],'Legs & Glutes':[4,5,9,8,2]};
function work(){app.innerHTML=`<div class="card quote">“${QUOTES[(new Date().getDate()+3)%QUOTES.length]}”</div>
 <div class="card"><h2>Quick Routines</h2>${Object.entries(PLANS).map(([k,v])=>`<div class="item"><div>${k}<br><small>${v.map(i=>EX[i].n).join(' · ')}</small></div><button class="btn s" onclick="routine('${k}')">Start</button></div>`).join('')}</div>
 <div class="card"><h2>Home Exercises</h2>${EX.map((e,i)=>`<div class="item ex" onclick="exo(${i})">${fig(e)}<div style="flex:1"><b>${e.n}</b><br><small>${e.lvl} · ${e.d} ${e.t}</small></div></div>`).join('')}</div>`}
let queue=[];
function routine(k){queue=PLANS[k].slice(1);exo(PLANS[k][0])}
function exo(i){stopT();const e=EX[i];
 app.innerHTML=`<div class="card big"><h2>${e.n}</h2>${fig(e)}<p>${e.tip}</p>
 <div class="row"><div><small>${e.t=='sec'?'Seconds':'Reps'}</small><input id="amt" type="number" value="${e.d}"></div><div><small>Sets</small><input id="sets" type="number" value="3"></div></div>
 <div class="timer" id="tm">${e.t=='sec'?e.d:'—'}</div><p class="c quote" id="mot">You've got this!</p>
 <div class="row"><button class="btn" onclick="startT(${i})">Start</button><button class="btn g" onclick="doneEx(${i})">Log Done</button></div><br>
 <button class="btn s" onclick="queue=[];work()">Back</button>${queue.length?` <button class="btn s" onclick="exo(queue.shift())">Skip</button>`:''}</div>`}
function startT(i){stopT();const e=EX[i];let t=e.t=='sec'?+$('amt').value:+$('amt').value*3;const tot=t;
 timerInt=setInterval(()=>{t--;$('tm').textContent=t;if(t%8==0)$('mot').textContent=QUOTES[Math.floor(Math.random()*QUOTES.length)];
  if(t==Math.floor(tot/2))$('mot').textContent='Halfway there. Keep going!';
  if(t<=0){stopT();$('tm').textContent='Done!';if(navigator.vibrate)navigator.vibrate(400);$('mot').textContent='Excellent work! Log it.'}},1000)}
function stopT(){clearInterval(timerInt)}
function doneEx(i){const e=EX[i],a=+$('amt').value,s=+$('sets').value,sec=(e.t=='sec'?a:a*3)*s,kg=prof()?.w||70;
 const k=Math.round(e.met*3.5*kg/200*sec/60);const l=log();l.ex.push({n:e.n,d:`${s} × ${a} ${e.t}`,k});saveLog(l);toast(`Logged ${k} kcal burned`);
 if(queue.length)setTimeout(()=>exo(queue.shift()),800)}

function prog(){const W=S.get('weights',[]),p=prof();const last=W.length?W[W.length-1].w:p?.w;
 const bmi=p&&last?(last/((p.h/100)**2)).toFixed(1):'—';
 app.innerHTML=`<div class="card"><h2>Log Weight</h2><div class="row"><input id="wt" type="number" step="0.1" placeholder="kg" value="${last||''}"><button class="btn" onclick="addW()">Save</button></div>
 <div class="row c"><div class="stat"><b>${last||'—'}</b>Current kg</div><div class="stat"><b>${p?.t||'—'}</b>Target kg</div><div class="stat"><b>${bmi}</b>BMI</div></div>
 ${p&&last?`<br><div class="bar"><i style="width:${Math.max(0,Math.min(100,(p.w-last)/(p.w-p.t)*100))}%"></i></div><small>${(p.w-last).toFixed(1)} kg lost of ${(p.w-p.t).toFixed(1)} kg goal</small>`:''}</div>
 <div class="card"><h2>Weight Trend</h2><canvas id="cv" width="600" height="260" style="width:100%"></canvas></div>
 <div class="card"><h2>Last 7 Days</h2>${[...Array(7)].map((_,j)=>{const d=new Date(Date.now()-j*864e5).toISOString().slice(0,10),l=S.get('log_'+d,null);return `<div class="item"><div>${d}</div><span>${l?sum(l.food)+' eaten / −'+(sum(l.ex)+stepK(l.steps||0))+' · '+(l.steps||0)+' steps':'—'}</span></div>`}).join('')}</div>`;
 const c=$('cv').getContext('2d');if(W.length<2){c.font='20px Georgia';c.fillStyle='#c9c7b4';c.fillText('Log weight on 2+ days to see your trend',90,130);return}
 const v=W.map(x=>x.w),mn=Math.min(...v)-1,mx=Math.max(...v)+1,X=i=>40+i*(540/(W.length-1)),Y=w=>230-(w-mn)/(mx-mn)*200;
 c.strokeStyle='#7d8c47';c.lineWidth=3;c.beginPath();W.forEach((x,i)=>i?c.lineTo(X(i),Y(x.w)):c.moveTo(X(i),Y(x.w)));c.stroke();
 c.fillStyle='#ffffff';c.font='16px Georgia';W.forEach((x,i)=>{c.beginPath();c.fillStyle='#c4705c';c.arc(X(i),Y(x.w),6,0,7);c.fill();c.fillStyle='#ffffff';c.fillText(x.w,X(i)-12,Y(x.w)-10)})}
function addW(){const w=+$('wt').value;if(!w)return;const W=S.get('weights',[]).filter(x=>x.d!=today());W.push({d:today(),w});S.set('weights',W);toast('Weight saved');prog()}

function me(){const p=prof()||{w:'',h:'',a:'',s:'f',act:1.375,t:''};
 app.innerHTML=`<div class="card"><h2>Your Profile</h2>
 <div class="row"><div><small>Weight (kg)</small><input id="pw" type="number" value="${p.w}"></div><div><small>Target (kg)</small><input id="pt" type="number" value="${p.t}"></div></div>
 <div class="row"><div><small>Height (cm)</small><input id="ph" type="number" value="${p.h}"></div><div><small>Age</small><input id="pa" type="number" value="${p.a}"></div></div>
 <small>Gender</small><select id="ps"><option value="f" ${p.s=='f'?'selected':''}>Female</option><option value="m" ${p.s=='m'?'selected':''}>Male</option></select>
 <small>Activity</small><select id="pact">${[[1.2,'Sedentary (desk job)'],[1.375,'Light (1–3 workouts/wk)'],[1.55,'Moderate (3–5/wk)'],[1.725,'Very active']].map(([v,t])=>`<option value="${v}" ${p.act==v?'selected':''}>${t}</option>`).join('')}</select>
 <button class="btn" onclick="saveP()">Save Profile</button><p><small>Daily goal = (Mifflin-St Jeor BMR × activity) − 500 kcal ≈ 0.5 kg/week loss. Minimum 1200 kcal. Consult a doctor before starting any diet.</small></p></div>
 <div class="card"><h2>Data</h2><button class="btn g" onclick="if(confirm('Erase all data?')){localStorage.clear();render()}">Reset all data</button></div>`}
function saveP(){const p={w:+$('pw').value,t:+$('pt').value,h:+$('ph').value,a:+$('pa').value,s:$('ps').value,act:+$('pact').value};
 if(!p.w||!p.h||!p.a)return toast('Fill weight, height, age');S.set('profile',p);if(!S.get('weights',[]).length)S.set('weights',[{d:today(),w:p.w}]);toast('Goal: '+goal()+' kcal/day');go('home')}
render();
