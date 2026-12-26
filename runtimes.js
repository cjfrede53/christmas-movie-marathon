'use strict';
// Looks up a movie's runtime on Wikidata. It is free, needs no API key, and can be
// called straight from the browser, so the site needs no backend.
const WIKIDATA='https://www.wikidata.org/w/api.php';
const cleanTitle=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'‘]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
const looseTitle=s=>cleanTitle(s).replace(/^(the|a|an) /,'');

async function wikidata(params){
  const res=await fetch(WIKIDATA+'?'+new URLSearchParams({format:'json',origin:'*',...params}),{signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw new Error('Wikidata '+res.status);
  const data=await res.json();if(data.error)throw new Error(data.error.info);
  return data;
}

function minutesFrom(entity){
  const perUnit={Q7727:1,Q25235:60,Q11574:1/60}; // minute, hour, second
  const claims=(entity.claims?.P2047??[]).filter(c=>c.rank!=='deprecated').sort((a,b)=>(b.rank==='preferred')-(a.rank==='preferred'));
  for(const c of claims){
    const v=c.mainsnak?.datavalue?.value,scale=perUnit[v?.unit?.split('/').pop()];
    const minutes=Math.round(Number(v?.amount)*scale);
    if(minutes>0&&minutes<1000)return minutes;
  }
  return null;
}

// Returns {title, year, minutes}, or null when nothing matches.
// A year in the title, like "Miracle on 34th Street (1994)", picks that version.
async function findRuntime(input){
  const wantedYear=Number(input.match(/\((\d{4})\)\s*$/)?.[1])||null;
  const title=input.replace(/\s*\(\d{4}\)\s*$/,'').trim();
  const searches=await Promise.allSettled([
    wikidata({action:'wbsearchentities',search:title,language:'en',uselang:'en',type:'item',limit:'20'}),
    wikidata({action:'query',list:'search',srsearch:cleanTitle(title)+' haswbstatement:P31=Q11424|P31=Q506240|P31=Q29168811|P31=Q1261214',srlimit:'20'})
  ]);
  if(searches.every(s=>s.status==='rejected'))throw searches[0].reason;
  const ids=[...new Set([...(searches[0].value?.search??[]).map(r=>r.id),...(searches[1].value?.query?.search??[]).map(r=>r.title)])].filter(id=>/^Q\d+$/.test(id)).slice(0,40);
  if(!ids.length)return null;
  const {entities}=await wikidata({action:'wbgetentities',ids:ids.join('|'),props:'labels|aliases|descriptions|claims|sitelinks',languages:'en'});
  const matches=[];
  for(const e of Object.values(entities??{})){
    const minutes=minutesFrom(e),about=e.descriptions?.en?.value??'';
    if(!minutes||!/film|movie|special/i.test(about))continue;
    const label=e.labels?.en?.value??'',names=[label,...(e.aliases?.en??[]).map(a=>a.value)];
    const exact=names.some(n=>cleanTitle(n)===cleanTitle(title)),close=names.some(n=>looseTitle(n)===looseTitle(title));
    if(!exact&&!close)continue; // Better to ask for the minutes than to guess wrong
    const years=(e.claims?.P577??[]).map(c=>Number(c.mainsnak?.datavalue?.value?.time?.slice(1,5))).filter(Boolean);
    const year=years.length?Math.min(...years):Number(about.match(/\b(19|20)\d\d\b/)?.[0])||null;
    if(wantedYear&&year!==wantedYear&&!years.includes(wantedYear))continue;
    // Several movies can share a title: prefer the best known one, with a nudge for Christmas
    const fame=Object.keys(e.sitelinks??{}).length;
    matches.push({title:label,year,minutes,score:fame+(exact?15:0)+(/christmas|holiday/i.test(about)?25:0)});
  }
  return matches.sort((a,b)=>b.score-a.score)[0]??null;
}
