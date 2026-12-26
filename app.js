'use strict';
// The optional starting list: [title, runtime in minutes]
const classics=[["The Santa Clause 3",92],["A Christmas Story",93],["Christmas Chronicles",104],["Christmas Chronicles 2",115],["Christmas Vacation",97],["Christmas with the Kranks",99],["Deck the Halls",93],["Elf",97],["Four Christmases",88],["Home Alone",103],["Home Alone 2",120],["It’s a Wonderful Life",130],["Jingle All the Way",89],["Miracle on 34th Street (1994)",114],["The Family Man",125],["A Year Without a Santa Claus",51],["The Santa Clause 2",104],["Mistletones",90],["White Christmas",120],["Noelle",100],["Muppets Christmas Carol",85],["The Santa Clause",97],["Good Luck Charlie, It’s Christmas!",85],["Meet Me Next Christmas",106],["A Charlie Brown Christmas",25],["Die Hard",132]];
const LIST_KEY='merry-movie-marathon-v1',NAME_KEY='merry-movie-marathon-name';
const $=id=>document.getElementById(id);
const normalize=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]/g,'');
const knownRuntime=title=>classics.find(([t])=>normalize(t)===normalize(title))?.[1]??null;
const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
const write=(key,value)=>{try{localStorage.setItem(key,value)}catch{notify('This browser is blocking storage, so changes will be lost when you close the page.')}};

let movies=[],name=read(NAME_KEY)||'',filter='all',noticeTimer,litBefore=null;
const looking=new Set(); // ids whose runtime is being looked up
let hasList=false;
try{const saved=JSON.parse(read(LIST_KEY));if(Array.isArray(saved)&&saved.every(m=>typeof m.name==='string'&&typeof m.watched==='boolean'&&m.id!=null)){hasList=true;movies=saved.map(m=>({...m,minutes:m.minutes??knownRuntime(m.name)}))}}catch{}

let lastId=0;const newId=()=>lastId=Math.max(Date.now(),lastId+1);
const makeMovie=(title,extra={})=>({id:newId(),name:title,watched:false,rating:null,minutes:knownRuntime(title),...extra});
const save=()=>{write(LIST_KEY,JSON.stringify(movies));renderStats()};

function notify(text,undo){
  $('noticeText').textContent=text;$('undo').hidden=!undo;$('undo').onclick=()=>{$('notice').hidden=true;undo?.()};
  $('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,undo?7000:4000);
}

/* ---------- Dashboard ---------- */
const bulbColors=['#ffd34d','#ffffff','#8ff0bd','#9fdcff'];
// One bulb per movie, lit from the left as movies get watched
function drawLights(done,total){
  const box=$('lights'),w=box.clientWidth||320,perRow=Math.max(6,Math.floor(w/(w<620?35:34))),rows=Math.max(1,Math.ceil(total/perRow)),rowH=70;
  let out='',n=0;
  for(let r=0;r<rows;r++){
    const count=Math.floor(total/rows)+(r<total%rows?1:0),swags=Math.max(2,Math.round(w/270)),span=w/swags,y0=8+r*rowH,sag=24;
    let d=`M0 ${y0}`;for(let s=0;s<swags;s++)d+=` q${span/2} ${sag*2} ${span} 0`;
    out+=`<path class="wire" d="${d}"/>`;
    for(let i=0;i<count;i++,n++){
      const x=(i+.5)*w/count,t=(x%span)/span,y=y0+4*sag*t*(1-t),lit=n<done;
      out+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t-.5)*-16).toFixed(1)})" class="${lit?'lit':''}${lit&&litBefore!==null&&n>=litBefore?' new':''}" style="--c:${bulbColors[n%4]}"><path class="cap" d="M-4-1h8v7h-8z"/><path class="glass" d="M0 6c9 4 9 15 0 24-9-9-9-20 0-24z"/></g>`;
    }
  }
  const h=rows*rowH-2;box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" height="${h}" aria-hidden="true">${out}</svg>`;
  box.setAttribute('aria-valuemax',total);box.setAttribute('aria-valuenow',done);box.setAttribute('aria-valuetext',`${done} of ${total} movies watched`);litBefore=done;
}
function renderStats(){
  const done=movies.filter(m=>m.watched),rated=done.filter(m=>m.rating),missing=done.filter(m=>!m.minutes&&!looking.has(m.id)).length;
  drawLights(done.length,movies.length);
  $('doneStat').textContent=done.length;$('todoStat').textContent=movies.length-done.length;
  $('avgStat').textContent=rated.length?(rated.reduce((a,m)=>a+m.rating,0)/rated.length).toFixed(1)+'/10':'–';
  $('minStat').textContent=done.reduce((a,m)=>a+(m.minutes||0),0).toLocaleString('en-US');
  $('missing').hidden=!missing;$('missing').textContent=missing===1?'One watched movie has no runtime, so it isn’t in your minutes yet. Type it in the pink box.':`${missing} watched movies have no runtime, so they aren’t in your minutes yet. Type them in the pink boxes.`;
}
function renderName(){
  $('whose').textContent=name?name+'’s':'My';document.title=(name?name+'’s':'My')+' Movie Marathon';
}

/* ---------- Checklist ---------- */
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
function makeRow(m){
  const row=el('li',{className:'movie'});row.dataset.id=m.id;row.dataset.watched=m.watched;
  const check=el('input',{type:'checkbox',className:'check',checked:m.watched});check.setAttribute('aria-label','Watched '+m.name);
  check.onchange=()=>{m.watched=check.checked;save();if(filter==='all'){const next=makeRow(m);row.replaceWith(next);next.querySelector('.check').focus()}else renderList()};
  const title=el('input',{className:'name',value:m.name,maxLength:180});title.setAttribute('aria-label','Title');
  title.onkeydown=e=>{if(e.key==='Enter')title.blur();if(e.key==='Escape'){title.value=m.name;title.blur()}};
  title.onchange=()=>{const next=title.value.trim();
    if(!next||movies.some(o=>o!==m&&normalize(o.name)===normalize(next))){title.value=m.name;if(next)notify('That movie is already on your list.');return}
    m.name=next;save();if(!m.minutes)lookUp(m)};
  const mins=el('input',{type:'number',min:1,max:999,inputMode:'numeric',value:m.minutes??'',placeholder:looking.has(m.id)?'…':'?'});mins.setAttribute('aria-label','Runtime in minutes for '+m.name);
  mins.onkeydown=e=>{if(e.key==='Enter')mins.blur()};
  mins.onchange=()=>{const v=Math.round(Number(mins.value));m.minutes=v>0&&v<1000?v:null;mins.value=m.minutes??'';wrap.classList.toggle('need',!m.minutes);save()};
  const wrap=el('label',{className:'minutes'+(!m.minutes&&!looking.has(m.id)?' need':'')},mins,'min');
  row.append(check,title,wrap);
  if(m.watched){
    const rate=el('select',{className:'rating'});rate.setAttribute('aria-label','Rate '+m.name);rate.add(new Option('Rate',''));
    for(let i=1;i<=10;i++)rate.add(new Option(i+'/10',i));
    rate.value=m.rating??'';rate.onchange=()=>{m.rating=Number(rate.value)||null;save()};row.append(rate);
  }else row.append(el('span'));
  const del=el('button',{className:'delete',innerHTML:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>'});del.setAttribute('aria-label','Delete '+m.name);
  del.onclick=()=>{const at=movies.indexOf(m);movies.splice(at,1);save();renderList();notify(m.name+' deleted',()=>{movies.splice(at,0,m);save();renderList()})};
  row.append(del);return row;
}
function renderList(){
  for(const b of document.querySelectorAll('[data-filter]')){b.classList.toggle('active',b.dataset.filter===filter);b.setAttribute('aria-pressed',b.dataset.filter===filter)}
  const shown=movies.filter(m=>filter==='all'||m.watched===(filter==='done'));
  $('list').replaceChildren(...shown.length?shown.map(makeRow):[el('li',{className:'empty',textContent:!movies.length?'Add your first movie above.':filter==='todo'?'You’ve watched everything on your list!':'Check off a movie and it will show up here.'})]);
}
function refreshRow(m){
  const row=$('list').querySelector(`[data-id="${m.id}"]`);if(!row||!movies.includes(m))return;
  const wrap=row.querySelector('.minutes'),input=wrap.querySelector('input');
  if(document.activeElement!==input)input.value=m.minutes??'';
  input.placeholder=looking.has(m.id)?'…':'?';wrap.classList.toggle('need',!m.minutes&&!looking.has(m.id));
}
async function lookUp(m,quiet=false){
  if(looking.has(m.id))return;
  const asked=m.name;looking.add(m.id);refreshRow(m);let found=null,failed=false;
  try{found=await findRuntime(asked)}catch(e){failed=true;console.warn('Runtime lookup failed',e)}
  looking.delete(m.id);
  if(!movies.includes(m)){renderStats();return}
  if(m.name!==asked&&!m.minutes)return lookUp(m,quiet);
  if(found&&!m.minutes){m.minutes=found.minutes;if(!quiet)notify(`Found ${found.title}${found.year?` (${found.year})`:''}: ${found.minutes} minutes`)}
  else if(!m.minutes&&!quiet)notify(failed?'Couldn’t reach the runtime lookup. You can type the minutes in.':`Couldn’t find a runtime for ${m.name}. You can type the minutes in.`);
  save();refreshRow(m);
}
$('addForm').onsubmit=e=>{
  e.preventDefault();const title=$('newMovie').value.trim();if(!title)return;
  if(movies.some(m=>normalize(m.name)===normalize(title))){notify('That movie is already on your list.');return}
  const m=makeMovie(title);movies.unshift(m);if(filter==='done')filter='all';$('newMovie').value='';save();renderList();if(!m.minutes)lookUp(m);
};
for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{filter=b.dataset.filter;renderList()};

/* ---------- Name and first visit ---------- */
function openWelcome(first){
  $('welcomeTitle').textContent=first?'Whose marathon is it?':'Change name';$('startWith').hidden=!first||hasList;
  $('welcomeGo').textContent=first?'Start my marathon':'Save';$('nameInput').value=name;$('welcome').showModal();$('nameInput').focus();
}
$('welcomeForm').onsubmit=e=>{
  e.preventDefault();const next=$('nameInput').value.trim();if(!next)return;
  name=next;write(NAME_KEY,name);renderName();
  if(!$('startWith').hidden){if($('welcomeForm').elements.start.value==='empty')movies=[];hasList=true;litBefore=null;save();renderList()}
  $('welcome').close();
};
$('rename').onclick=()=>openWelcome(false);

/* ---------- Back up, import, share ---------- */
const asText=()=>movies.map(m=>`- [${m.watched?'x':' '}] ${m.name}${m.minutes?` ${m.minutes} min`:''}${m.rating?` ${m.rating}/10`:''}`).join('\n');
async function copy(text,done){try{await navigator.clipboard.writeText(text);notify(done)}catch{prompt('Copy this:',text)}}
$('backup').onclick=()=>{$('importText').value='';$('importer').showModal()};
$('closeImport').onclick=()=>$('importer').close();
$('copyList').onclick=async()=>{const text=asText();$('importer').close();await copy(text,'List copied')};
$('share').onclick=()=>copy(location.origin==='null'?location.href:location.origin+location.pathname,'Link copied. Your friend will start with their own blank name and list.');
$('importForm').onsubmit=async e=>{
  e.preventDefault();let count=0;const added=[];
  for(const line of $('importText').value.split(/\r?\n/)){
    const hit=line.match(/^\s*(?:[-*]\s*)?\[([ xX])\]\s*(.+?)\s*$/);if(!hit)continue;
    let title=hit[2],rating=null,minutes=null;
    title=title.replace(/\s+(10|[1-9])\/10$/,(_,r)=>{rating=Number(r);return ''}).replace(/\s+(\d{1,3}) min$/,(_,n)=>{minutes=Number(n)||null;return ''}).trim();
    if(!title)continue;
    const watched=hit[1]!==' ';let m=movies.find(o=>normalize(o.name)===normalize(title));
    if(!m){m=makeMovie(title);movies.push(m)}
    m.watched=watched;if(rating)m.rating=rating;if(minutes)m.minutes=minutes;if(!m.minutes)added.push(m);count++;
  }
  if(!count){notify('No movies found. Start each line with - [x] or - [ ].');return}
  $('importer').close();filter='all';save();renderList();notify(count===1?'1 movie imported':count+' movies imported');
  for(const m of added)await lookUp(m,true);
};

/* ---------- Start ---------- */
if(!hasList)movies=classics.map(([title])=>makeMovie(title));
renderName();renderStats();renderList();
let lightsWidth=$('lights').clientWidth;
new ResizeObserver(()=>{const w=$('lights').clientWidth;if(w!==lightsWidth){lightsWidth=w;renderStats()}}).observe($('lights'));
if(!name)openWelcome(true);
