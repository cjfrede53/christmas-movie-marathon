'use strict';
const seedNames=["The Santa Clause 3","A Christmas Story","Christmas Chronicles","Christmas Chronicles 2","Christmas Vacation","Christmas with the Kranks","Deck the Halls","Elf","Four Christmases","Home Alone","Home Alone 2","It’s a Wonderful Life","Jingle All the Way","Miracle on 34th Street (1994)","The Family Man","A Year Without a Santa Claus","The Santa Clause 2","Mistletones","White Christmas","Noelle","Muppets Christmas Carol","The Santa Clause","Good Luck Charlie, It’s Christmas!","Meet Me Next Christmas","A Charlie Brown Christmas","Die Hard"];
const seed=seedNames.map((name,i)=>({id:i+1,name,watched:i>=15&&i<=24,rating:({17:8,19:9,20:9,21:8})[i]||null,added:i+1}));
const key='merry-movie-marathon-v1';let movies=seed;try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)&&saved.every(m=>typeof m.name==='string'&&typeof m.watched==='boolean'&&m.id!=null))movies=saved}catch{}
let filter='all',editing=null,noticeTimer;const $=id=>document.getElementById(id);
const normalize=s=>s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]/g,'');
function notify(msg){$('notice').textContent=msg;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,2700)}
function persist(){try{localStorage.setItem(key,JSON.stringify(movies))}catch{notify('Unable to save on this device. Export a backup.')}render()}
function titleOptions(select,label='Rate'){select.replaceChildren();select.add(new Option(label,''));for(let i=10;i>=1;i--)select.add(new Option(i+'/10',String(i)))}
titleOptions($('movieRating'),'Not rated');
const bulbColors=['#ffd34d','#ffffff','#8ff0bd','#9fdcff'];let litBefore=null;
// One bulb per movie. Bulbs light from the left as movies get watched.
function drawLights(done,total){
const box=$('lights'),w=box.clientWidth||320,perRow=Math.max(6,Math.floor(w/(w<620?35:40))),rows=Math.max(1,Math.ceil(total/perRow)),rowH=70;
let out='',n=0;
for(let r=0;r<rows;r++){const count=Math.floor(total/rows)+(r<total%rows?1:0),swags=Math.max(2,Math.round(w/270)),span=w/swags,y0=8+r*rowH,sag=24;
let d=`M0 ${y0}`;for(let s=0;s<swags;s++)d+=` q${span/2} ${sag*2} ${span} 0`;out+=`<path class="wire" d="${d}"/>`;
for(let i=0;i<count;i++,n++){const x=(i+.5)*w/count,t=(x%span)/span,y=y0+4*sag*t*(1-t),lit=n<done;
out+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t-.5)*-16).toFixed(1)})" class="${lit?'lit':''}${lit&&litBefore!==null&&n>=litBefore?' new':''}" style="--c:${bulbColors[n%4]}"><path class="cap" d="M-4-1h8v7h-8z"/><path class="glass" d="M0 6c9 4 9 15 0 24-9-9-9-20 0-24z"/></g>`}}
const h=rows*rowH-2;box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" height="${h}" aria-hidden="true">${out}</svg>`;
box.setAttribute('aria-valuemax',total);box.setAttribute('aria-valuenow',done);box.setAttribute('aria-valuetext',done+' of '+total+' movies watched');litBefore=done}
function render(){
const focused=document.activeElement?.dataset?.focus;
const done=movies.filter(m=>m.watched),total=movies.length,left=total-done.length,rated=done.filter(m=>m.rating!=null);
drawLights(done.length,total);
$('doneStat').textContent=done.length;$('todoStat').textContent=left;$('todoLabel').textContent=left===0&&total?'to go. Marathon complete!':'to go';$('avgStat').textContent=rated.length?(rated.reduce((a,m)=>a+m.rating,0)/rated.length).toFixed(1):'–';
for(const b of document.querySelectorAll('.tabs button')){b.classList.toggle('active',b.dataset.filter===filter);b.setAttribute('aria-pressed',String(b.dataset.filter===filter))}
let shown=movies.filter(m=>(filter==='all'||(filter==='done'?m.watched:!m.watched))&&m.name.toLowerCase().includes($('search').value.trim().toLowerCase()));
const order=$('sort').value;shown.sort((a,b)=>order==='name'?a.name.localeCompare(b.name):order==='rating'?(b.rating||0)-(a.rating||0):order==='recent'?b.added-a.added:Number(a.watched)-Number(b.watched));
const list=$('list');list.replaceChildren();if(!shown.length){const el=document.createElement('div');el.className='empty';el.textContent=$('search').value?'No matching movies.':filter==='todo'?'Nothing left to watch!':filter==='done'?'No watched movies yet.':'Add a movie to get started.';list.append(el);return}
for(const m of shown){const card=document.createElement('article');card.className='movie';card.dataset.watched=m.watched;
const {c,svg}=posterStyle(m.name,m.id),poster=document.createElement('button');poster.className='poster';poster.dataset.focus='p'+m.id;poster.style.cssText=`--k:${c.k};--t:${c.t}`;
poster.setAttribute('aria-pressed',String(m.watched));poster.setAttribute('aria-label',m.name+', watched');
poster.innerHTML=svg+'<strong></strong><span class="tick" aria-hidden="true">✓</span>';poster.querySelector('strong').textContent=m.name;
poster.onclick=()=>{m.watched=!m.watched;persist();notify(m.name+(m.watched?' marked watched':' moved back to To watch'))};
const under=document.createElement('div');under.className='under';
if(m.watched){const sel=document.createElement('select');sel.className='rating';sel.dataset.focus='r'+m.id;sel.setAttribute('aria-label','Rate '+m.name);titleOptions(sel);sel.value=m.rating==null?'':String(m.rating);sel.addEventListener('change',()=>{m.rating=sel.value?Number(sel.value):null;persist()});under.append(sel)}else{const s=document.createElement('span');s.textContent='To watch';under.append(s)}
const edit=document.createElement('button');edit.className='dots';edit.textContent='Edit';edit.setAttribute('aria-label','Edit '+m.name);edit.onclick=()=>openEditor(m);under.append(edit);card.append(poster,under);list.append(card)}
if(focused)list.querySelector(`[data-focus="${focused}"]`)?.focus({preventScroll:true})
}
let lightsWidth=0;new ResizeObserver(()=>{const w=$('lights').clientWidth;if(w!==lightsWidth){lightsWidth=w;drawLights(movies.filter(m=>m.watched).length,movies.length)}}).observe($('lights'));
function openEditor(m){editing=m?.id??null;$('editorTitle').textContent=m?'Edit movie':'Add a movie';$('movieName').value=m?.name??'';$('movieWatched').checked=m?.watched??false;$('movieRating').value=m?.rating??'';$('ratingField').hidden=!$('movieWatched').checked;$('remove').hidden=!m;$('editor').showModal();$('movieName').focus()}
$('movieWatched').onchange=()=>$('ratingField').hidden=!$('movieWatched').checked;
$('add').onclick=()=>openEditor();$('editForm').onsubmit=e=>{e.preventDefault();const name=$('movieName').value.trim();if(!name)return;if(movies.some(m=>m.id!==editing&&normalize(m.name)===normalize(name))){notify('That movie is already on your list.');return}const watched=$('movieWatched').checked,rating=$('movieRating').value?Number($('movieRating').value):null;if(editing===null){movies.push({id:Date.now(),name,watched,rating,added:Date.now()});filter='all';$('search').value=''}else{Object.assign(movies.find(m=>m.id===editing),{name,watched,rating})}$('editor').close();persist();notify('Movie saved')};
$('remove').onclick=()=>{if(editing!==null&&confirm('Delete this movie from your watchlist?')){movies=movies.filter(m=>m.id!==editing);$('editor').close();persist();notify('Movie deleted')}};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render()});$('search').oninput=render;$('sort').onchange=render;
$('data').onclick=()=>$('manage').showModal();const checklist=()=> 'Christmas movies\n'+movies.map(m=>'- ['+(m.watched?'x':' ')+'] '+m.name+(m.rating?' '+m.rating+'/10':'')).join('\n');
$('export').onclick=async()=>{try{await navigator.clipboard.writeText(checklist());$('manage').close();notify('Checklist copied')}catch{const t=document.createElement('textarea');t.value=checklist();$('manage').append(t);t.select();notify('Select and copy the checklist manually')}};
$('download').onclick=()=>{const url=URL.createObjectURL(new Blob([checklist()],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='christmas-movies.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Checklist exported')};
$('importOpen').onclick=()=>{$('manage').close();$('importText').value='';$('importer').showModal()};
$('importForm').onsubmit=e=>{e.preventDefault();let count=0;for(const line of $('importText').value.split(/\r?\n/)){const hit=line.match(/^\s*(?:[-*]\s*)?\[([ xX])\]\s*(.+?)\s*$/);if(!hit)continue;let name=hit[2].trim(),rating=null;const r=name.match(/\s+(10|[1-9])\/10$/);if(r){rating=Number(r[1]);name=name.replace(/\s+(10|[1-9])\/10$/,'').trim()}if(!name)continue;const watched=hit[1].toLowerCase()==='x',existing=movies.find(m=>normalize(m.name)===normalize(name));if(existing){existing.watched=watched;if(rating!==null)existing.rating=rating}else movies.push({id:Date.now()+count,name,watched,rating,added:Date.now()+count});count++}if(!count){notify('No checklist rows found. Use - [x] or - [ ].');return}$('importer').close();filter='all';$('search').value='';persist();notify(count+' movies imported')};
render();
