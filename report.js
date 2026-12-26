'use strict';
// Adds buttons that download the dashboard as a PDF, or share it from a phone.
// Pages are drawn on a canvas, then wrapped in a small PDF file. No libraries needed.
(()=>{
  const W=612,H=792,SCALE=2.5,M=48; // US Letter, in points
  const RED='#c8102e',DARK='#6b0717',INK='#3b0510',MUTED='#80505a',LINE='#f2c6cd';
  const DISPLAY='"Mountains of Christmas",Georgia,serif',TEXT='"Inter Tight",Arial,sans-serif';

  function drawPages(){
    const pages=[];let c,y;
    const font=(size,weight=500,family=TEXT)=>c.font=`${weight} ${size}px ${family}`;
    const write=(text,x,at,color=INK,align='left')=>{c.fillStyle=color;c.textAlign=align;c.fillText(text,x,at)};
    const fit=(text,max)=>{if(c.measureText(text).width<=max)return text;while(text&&c.measureText(text+'…').width>max)text=text.slice(0,-1);return text.trimEnd()+'…'};
    function stripes(top,height){
      c.save();c.beginPath();c.rect(0,top,W,height);c.clip();c.fillStyle='#fff';c.fillRect(0,top,W,height);c.fillStyle=RED;
      for(let x=-height;x<W+height;x+=28){c.beginPath();c.moveTo(x,top+height);c.lineTo(x+height,top);c.lineTo(x+height+14,top);c.lineTo(x+14,top+height);c.fill()}
      c.restore();
    }
    function newPage(){
      const canvas=document.createElement('canvas');canvas.width=W*SCALE;canvas.height=H*SCALE;
      c=canvas.getContext('2d');c.scale(SCALE,SCALE);c.fillStyle='#fff';c.fillRect(0,0,W,H);
      stripes(0,16);stripes(H-16,16);pages.push(canvas);y=58;
    }
    const room=needed=>{if(y+needed>H-40)newPage()};
    const heading=(text,next)=>{room(52+next);y+=38;font(27,700,DISPLAY);write(text,M,y);y+=12};

    const done=movies.filter(m=>m.watched).sort((a,b)=>(b.rating||0)-(a.rating||0)),todo=movies.filter(m=>!m.watched);
    const rated=done.filter(m=>m.rating),minutes=done.reduce((sum,m)=>sum+(m.minutes||0),0);

    newPage();
    // Red header: title, one bulb per movie, stats
    c.fillStyle=RED;c.fillRect(0,16,W,236);
    const title=(name?name+'’s':'My')+' Movie Marathon';let size=52;
    do font(size,700,DISPLAY);while(c.measureText(title).width>W-2*M&&--size>20);
    write(fit(title,W-2*M),W/2,82,'#fff','center');
    font(12);write(new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),W/2,104,'#fff','center');
    const bulbs=Math.max(1,movies.length),gap=(W-2*M)/bulbs,r=Math.min(5.5,gap*.36);
    c.strokeStyle=DARK;c.lineWidth=1.5;c.beginPath();c.moveTo(0,130);c.quadraticCurveTo(W/2,158,W,130);c.stroke();
    movies.forEach((_,i)=>{const x=M+(i+.5)*gap,t=x/W,by=130+56*t*(1-t);
      c.fillStyle=DARK;c.fillRect(x-r*.5,by-1,r,4);c.fillStyle=i<done.length?bulbColors[i%4]:'#8f0a20';c.beginPath();c.ellipse(x,by+3+r*1.5,r,r*1.5,0,0,7);c.fill()});
    [[done.length,'watched'],[todo.length,'left'],[rated.length?(rated.reduce((s,m)=>s+m.rating,0)/rated.length).toFixed(1)+'/10':'–','average rating'],[minutes.toLocaleString('en-US'),'minutes watched']].forEach(([value,label],i)=>{
      const x=M+(i+.5)*(W-2*M)/4;font(30,700);write(String(value),x,212,'#fff','center');font(12);write(label,x,230,'#fff','center')});
    y=258;
    if(minutes){const h=Math.floor(minutes/60),m=minutes%60,parts=[h&&`${h} hour${h===1?'':'s'}`,m&&`${m} minute${m===1?'':'s'}`].filter(Boolean);
      y+=22;font(13);write(`That’s ${parts.join(' and ')} of holiday movies.`,W/2,y,MUTED,'center')}

    heading('Watched',22);
    if(!done.length){font(12);y+=14;write('Nothing yet. Time to press play!',M,y,MUTED);y+=6}
    for(const m of done){
      room(22);y+=16;font(13,600);write(fit(m.name,350),M,y);
      font(12);write(m.minutes?m.minutes+' min':'–',W-M-90,y,MUTED,'right');
      font(13,700);write(m.rating?m.rating+'/10':'Not rated',W-M,y,m.rating?RED:MUTED,'right');
      y+=6;c.fillStyle=LINE;c.fillRect(M,y,W-2*M,.75);
    }
    if(todo.length){
      heading('Still to watch',18);const col=(W-2*M+20)/2;
      for(let i=0;i<todo.length;i+=2){room(18);y+=17;
        todo.slice(i,i+2).forEach((m,j)=>{const x=M+j*col;c.strokeStyle=RED;c.lineWidth=1.2;c.strokeRect(x+.6,y-9,9.5,9.5);font(12);write(fit(m.name,col-42),x+18,y)})}
    }
    return pages;
  }

  function buildPdf(images){
    const parts=[],offsets=[],enc=new TextEncoder();let at=0;
    const add=data=>{const bytes=typeof data==='string'?enc.encode(data):data;parts.push(bytes);at+=bytes.length};
    const object=(id,...body)=>{offsets[id]=at;add(id+' 0 obj\n');body.forEach(add);add('\nendobj\n')};
    add('%PDF-1.4\n');
    object(1,'<</Type/Catalog/Pages 2 0 R>>');
    object(2,`<</Type/Pages/Count ${images.length}/Kids[${images.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
    images.forEach((img,i)=>{
      const id=3+i*3,draw=`q ${W} 0 0 ${H} 0 0 cm /Im Do Q`;
      object(id,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</Im ${id+1} 0 R>>>>/Contents ${id+2} 0 R>>`);
      object(id+1,`<</Type/XObject/Subtype/Image/Width ${img.width}/Height ${img.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.bytes.length}>>\nstream\n`,img.bytes,'\nendstream');
      object(id+2,`<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
    });
    const start=at,count=3+images.length*3;
    add(`xref\n0 ${count}\n0000000000 65535 f \n`+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`);
    return new Blob(parts,{type:'application/pdf'});
  }

  async function makeReport(){
    await Promise.all([document.fonts.load('700 40px "Mountains of Christmas"'),document.fonts.load('500 12px "Inter Tight"')]);
    const images=await Promise.all(drawPages().map(async canvas=>{
      const blob=await new Promise(done=>canvas.toBlob(done,'image/jpeg',.92));
      return{width:canvas.width,height:canvas.height,bytes:new Uint8Array(await blob.arrayBuffer())}}));
    const filename=((name?name+'s ':'My ')+'Movie Marathon.pdf').replace(/[\\/:*?"<>|]/g,'');
    return new File([buildPdf(images)],filename,{type:'application/pdf'});
  }
  function download(file){
    const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=file.name;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    notify('Report downloaded');
  }
  async function share(file){
    try{await navigator.share({files:[file]})}
    catch(e){if(e.name!=='AbortError')download(file)} // closing the share sheet is not an error
  }

  function addButton(id,label,style,action){
    const button=document.createElement('button');button.id=id;button.className=style;button.textContent=label;
    button.onclick=async()=>{button.disabled=true;
      try{await action(await makeReport())}catch(e){console.error(e);notify('Couldn’t make the report. Please try again.')}
      button.disabled=false};
    row.append(button);
  }
  const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin-top:28px';
  addButton('report','Download my report (PDF)','primary',download);
  // Only shown where the browser can share files, which includes most phones
  const canShare=(()=>{try{return navigator.canShare?.({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch{return false}})();
  if(canShare)addButton('shareReport','Share my report','secondary',share);
  document.querySelector('.watchlist footer').before(row);
})();
