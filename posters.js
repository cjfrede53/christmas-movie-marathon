'use strict';
// Original poster art. Each drawing uses a 100x100 grid and three colors:
// a = main, b = accent, k = the poster background (for cut-outs).
const posterColors=[
  {k:'#c8102e',a:'#ffffff',b:'#ffb8c1',t:'#ffffff'},
  {k:'#ffd5db',a:'#c8102e',b:'#6b0717',t:'#6b0717'},
  {k:'#0f5c3f',a:'#ffffff',b:'#ff7485',t:'#ffffff'},
  {k:'#4d0512',a:'#ffb8c1',b:'#ffd34d',t:'#ffffff'},
  {k:'#c5ead8',a:'#0f5c3f',b:'#c8102e',t:'#0b4630'}
];
const snow=(b,p)=>p.map(([x,y,r=1.6])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${b}"/>`).join('');
const posterArt={
  house:(a,b,k)=>`${snow(b,[[12,20],[28,10],[70,14],[90,26],[86,48]])}<path d="M66 22h9v18h-9z" fill="${b}"/><path d="M50 18 12 52h10v36h56V52h10z" fill="${a}"/><path d="M43 64h14v24H43z" fill="${b}"/><path d="M29 57h10v11H29zm32 0h10v11H61z" fill="${k}"/><path d="M4 88h92v4H4z" fill="${b}"/>`,
  tower:(a,b,k)=>`<circle cx="78" cy="20" r="9" fill="${b}"/><path d="M8 58h22v34H8zm64-8h20v42H72z" fill="${b}"/><path d="M34 12h32v80H34z" fill="${a}"/><path d="M40 20h20v5H40zm0 11h20v5H40zm0 22h20v5H40zm0 11h20v5H40zm0 11h20v5H40z" fill="${k}"/><path d="M40 42h20v5H40z" fill="${b}"/>`,
  skyline:(a,b,k)=>`${snow(b,[[10,18],[36,10],[62,18],[90,12],[82,30]])}<path d="M4 50h18v42H4zm22-18h16v60H26zm20 26h14v34H46zm18-32h16v66H64zm20 22h12v44H84z" fill="${a}"/><path d="M71 12h2v14h-2z" fill="${a}"/><path d="M30 40h8v5h-8zm0 12h8v5h-8zm38-16h8v5h-8zm0 12h8v5h-8zM8 60h10v5H8zm42 8h6v5h-6z" fill="${b}"/>`,
  chimney:(a,b,k)=>`<path d="M40 16c-9-7 3-10-3-16h9c5 7-5 9 1 16z" fill="${b}"/><path d="M26 28h48v64H26z" fill="${a}"/><path d="M20 20h60v12H20z" fill="${b}"/><path d="M26 44h48v3H26zm0 16h48v3H26zm0 16h48v3H26zM48 32h3v12h-3zM36 47h3v13h-3zm24 0h3v13h-3zM48 63h3v13h-3zM36 79h3v13h-3zm24 0h3v13h-3z" fill="${k}"/>`,
  bell:(a,b,k)=>`<circle cx="50" cy="80" r="9" fill="${b}"/><path d="M50 22c-20 0-24 18-25 34-.6 9-4 13-9 18h68c-5-5-8.400-9-9-18-1-16-5-34-25-34z" fill="${a}"/><path d="M50 22 26 8v26zm0 0L74 8v26z" fill="${b}"/><circle cx="50" cy="22" r="6" fill="${a}"/>`,
  flake:(a,b)=>`<g stroke="${a}" stroke-width="5" stroke-linecap="round" fill="none">${[0,60,120,180,240,300].map(r=>`<path transform="rotate(${r} 50 50)" d="M50 50V10M50 26l-10-9M50 26l10-9"/>`).join('')}</g><circle cx="50" cy="50" r="7" fill="${b}"/>`,
  stocking:(a,b,k)=>`<path d="M36 24h32v34c0 6-2 9-7 13L45 86c-8 7-19 6-24-1s-2-15 5-19l10-7z" fill="${a}"/><path d="M31 10h42v16H31z" fill="${b}"/><path d="M36 38h32v6H36zm0 12h32v6H36z" fill="${b}"/>`,
  sleigh:(a,b)=>`${snow(b,[[14,16],[38,24],[62,12],[88,22]])}<path d="M10 34c10-4 14 4 16 14 2 8 8 10 20 10h16c10 0 12-8 13-22h15c0 24-6 38-24 38H36C18 74 14 62 14 46c0-5-1-7-4-7z" fill="${a}"/><path d="M34 74h5v12h-5zm30 0h5v12h-5z" fill="${a}"/><path d="M12 86h70c7 0 9-4 9-9" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round"/>`,
  star:(a,b)=>`${snow(b,[[14,24],[84,18],[88,70],[12,72],[26,90],[72,92]])}<path d="M50 6 57 43 94 50 57 57 50 94 43 57 6 50 43 43z" fill="${a}"/><path d="M50 50 28 28l17 13zm0 0 22-22-13 17zm0 0 22 22-17-13zm0 0L28 72l13-17z" fill="${b}"/>`,
  tree:(a,b,k)=>`<path d="M44 78h12v14H44z" fill="${b}"/><path d="M50 10 72 38H61l17 22H65l19 22H16l19-22H22l17-22H28z" fill="${a}"/><circle cx="50" cy="10" r="6" fill="${b}"/><circle cx="46" cy="42" r="4" fill="${b}"/><circle cx="58" cy="56" r="4" fill="${b}"/><circle cx="38" cy="70" r="4" fill="${b}"/><circle cx="64" cy="74" r="4" fill="${b}"/>`,
  suitcase:(a,b,k)=>`<path d="M36 34V20h28v14h-7v-7H43v7z" fill="${b}"/><rect x="10" y="34" width="80" height="54" rx="6" fill="${a}"/><path d="M24 34h8v54h-8zm44 0h8v54h-8z" fill="${b}"/><circle cx="50" cy="61" r="9" fill="${k}"/>`,
  bulbs:(a,b)=>`<path d="M2 18c18 26 44 26 50 4 8 24 32 22 46-4" fill="none" stroke="${a}" stroke-width="3"/><g><path d="M20 36h10v8H20z" fill="${b}"/><path d="M25 44c12 6 12 26 0 42-12-16-12-36 0-42z" fill="${a}"/><path d="M70 36h10v8H70z" fill="${b}"/><path d="M75 44c12 6 12 26 0 42-12-16-12-36 0-42z" fill="${a}"/><path d="M47 22h10v8H47z" fill="${a}"/><path d="M52 30c10 5 10 22 0 36-10-14-10-31 0-36z" fill="${b}"/></g>`,
  gift:(a,b)=>`<path d="M14 42h72v48H14z" fill="${a}"/><path d="M8 28h84v16H8z" fill="${a}"/><path d="M43 28h14v62H43zM8 42h84v3H8z" fill="${b}"/><path d="M50 28C40 4 20 8 24 20c2 7 14 8 26 8zm0 0c10-24 30-20 26-8-2 7-14 8-26 8z" fill="${b}"/>`,
  four:(a,b)=>[[28,30,a,b],[72,30,b,a],[28,74,b,a],[72,74,a,b]].map(([x,y,m,n])=>`<path d="M${x-4} ${y-22}h8v7h-8z" fill="${n}"/><circle cx="${x}" cy="${y}" r="16" fill="${m}"/><path d="M${x-15.500} ${y-3}h31v6h-31z" fill="${n}"/>`).join(''),
  town:(a,b,k)=>`<circle cx="68" cy="26" r="16" fill="${b}"/><circle cx="61" cy="22" r="14" fill="${k}"/><path d="M0 74c22-14 40-12 54-4s30 6 46-2v24H0z" fill="${a}"/><path d="M14 66V50l11-10 11 10v18zm36 4V44l6-16 6 16v28z" fill="${b}"/><path d="M22 54h6v7h-6zm32-6h4v8h-4z" fill="${k}"/>`,
  bag:(a,b,k)=>`<path d="M34 36V24c0-20 32-20 32 0v12" fill="none" stroke="${b}" stroke-width="5"/><path d="M18 34h64l6 58H12z" fill="${a}"/><path d="M50 46l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="${b}"/>`,
  lamp:(a,b)=>`${snow(b,[[14,20],[24,48],[82,16],[88,44],[76,66],[16,74]])}<path d="M50 4 66 16H34z" fill="${a}"/><path d="M36 18h28l-5 24H41z" fill="${b}"/><path d="M40 42h20v5H40zm7 5h6v35h-6zm-7 35h20v10H40z" fill="${a}"/>`,
  clock:(a,b,k)=>`<circle cx="50" cy="50" r="40" fill="${a}"/><circle cx="50" cy="50" r="32" fill="${k}"/><path d="M50 50V26M50 50l-8-14" stroke="${b}" stroke-width="6" stroke-linecap="round"/><path d="M48 20h4v6h-4zm0 54h4v6h-4zM20 48h6v4h-6zm54 0h6v4h-6z" fill="${a}"/><circle cx="50" cy="50" r="5" fill="${a}"/>`,
  sun:(a,b)=>`<g fill="${b}">${[0,30,60,90,120,150,180,210,240,270,300,330].map(r=>`<path transform="rotate(${r} 50 42)" d="M47 2h6v12h-6z"/>`).join('')}</g><circle cx="50" cy="42" r="21" fill="${b}"/><path d="M0 66c14-10 28-10 42-2s34 6 58-6v34H0z" fill="${a}"/>`,
  notes:(a,b)=>`<path d="M34 22 80 12v54h-7V30L41 37v40h-7z" fill="${a}"/><ellipse cx="31" cy="77" rx="12" ry="9" fill="${b}"/><ellipse cx="70" cy="67" rx="12" ry="9" fill="${b}"/>${snow(b,[[14,24,3],[18,48,3],[90,82,3]])}`,
  mountain:(a,b)=>`${snow(b,[[14,16],[30,30],[84,14],[90,38]])}<path d="M0 90 34 38l18 26 14-20 34 46z" fill="${b}"/><path d="M34 38 21 58l8-3 6 6 6-6 6 2zm32 6L56 58l6-2 5 5 5-5 5 3z" fill="#fff"/><path d="M0 88h100v5H0z" fill="${a}"/>`,
  candle:(a,b)=>`<circle cx="50" cy="24" r="20" fill="${b}" opacity=".3"/><path d="M50 6c12 14 10 26 0 28-10-2-12-14 0-28z" fill="${b}"/><path d="M39 40h22v42H39z" fill="${a}"/><path d="M39 50l22-7v7l-22 7zm0 16 22-7v7l-22 7z" fill="${b}"/><path d="M20 80h60l-7 12H27z" fill="${a}"/>`,
  car:(a,b,k)=>`<path d="M20 26 74 18l8 10-60 10z" fill="${b}"/><path d="M8 62h12l10-22h36l14 22h12v20H8z" fill="${a}"/><path d="M29 60l7-13h11v13zm23-13h11l8 13H52z" fill="${k}"/><circle cx="28" cy="82" r="10" fill="${b}"/><circle cx="72" cy="82" r="10" fill="${b}"/><circle cx="28" cy="82" r="4" fill="${a}"/><circle cx="72" cy="82" r="4" fill="${a}"/>`,
  ticket:(a,b,k)=>`<g transform="rotate(-14 50 50)"><path d="M6 28h88v14a8 8 0 0 0 0 16v14H6V58a8 8 0 0 0 0-16z" fill="${a}"/><path d="M68 32h3v7h-3zm0 11h3v7h-3zm0 11h3v7h-3z" fill="${k}"/><path d="M38 36l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="${b}"/></g>`,
  mitten:(a,b)=>`<path d="M30 66V34c0-24 36-24 36 0v10c2-6 6-11 12-10 8 2 7 10 3 17L68 70z" fill="${a}"/><path d="M26 68h46v20H26z" fill="${b}"/><path d="M48 32l4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="${b}"/>`,
  wreath:(a,b)=>`<circle cx="50" cy="48" r="30" fill="none" stroke="${a}" stroke-width="16" stroke-dasharray="9 2.780"/><path d="M50 78 28 66v24zm0 0 22-12v24z" fill="${b}"/><circle cx="50" cy="78" r="6" fill="${b}"/><circle cx="26" cy="32" r="4" fill="${b}"/><circle cx="74" cy="32" r="4" fill="${b}"/><circle cx="50" cy="18" r="4" fill="${b}"/>`
};
// Which drawing each starting movie gets. New movies are given one automatically.
const posterFor={
  thesantaclause3:'flake',achristmasstory:'mitten',christmaschronicles:'sleigh',christmaschronicles2:'star',
  christmasvacation:'tree',christmaswiththekranks:'suitcase',deckthehalls:'bulbs',elf:'gift',fourchristmases:'four',
  homealone:'house',homealone2:'skyline',itsawonderfullife:'town',jinglealltheway:'bag',miracleon34thstreet1994:'lamp',
  thefamilyman:'clock',ayearwithoutasantaclaus:'sun',thesantaclause2:'bell',mistletones:'notes',whitechristmas:'mountain',
  noelle:'wreath',muppetschristmascarol:'candle',thesantaclause:'chimney',goodluckcharlieitschristmas:'car',
  meetmenextchristmas:'ticket',acharliebrownchristmas:'stocking',diehard:'tower'
};
function posterStyle(name,id){
  const slug=normalize(name),names=Object.keys(posterArt);let h=0;for(const c of slug)h=(h*31+c.charCodeAt(0))>>>0;
  const art=Object.hasOwn(posterFor,slug)?posterFor[slug]:names[h%names.length];
  const c=posterColors[(id<1000?id:h)%posterColors.length];
  return{c,svg:`<svg viewBox="0 0 100 100" aria-hidden="true">${posterArt[art](c.a,c.b,c.k)}</svg>`};
}
