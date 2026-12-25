function parseBoard(bytes){
 if(bytes[0]===0x23&&bytes[1]===0xe2&&bytes[2]===0x63&&bytes[3]===0x28)
  bytes=bytes.map(c=>c===13||c===10||c===0?c:~((c>>6&3)|(c<<2))&255);
 const L=new TextDecoder().decode(bytes).split(/\r?\n/).map(s=>s.trim()),parts=[],lines=[];
 const ring=p=>p.forEach((a,i)=>{const b=p[(i+1)%p.length];lines.push([a[0],a[1],b[0],b[1]])});
 const W=s=>s.split(/\s+/);
 if(L[0]==='BVRAW_FORMAT_3'){
  let p,n;const out=[];
  for(const s of L){const[k,...v]=W(s),t=v.join(' ');
   if(k==='PART_NAME')p={name:t,side:'T',pins:[]};
   else if(k==='PART_SIDE'&&p)p.side=t[0]==='B'?'B':t[0]==='T'?'T':'A';
   else if(k==='PIN_ID')n={x:0,y:0,net:''};
   else if(k==='PIN_ORIGIN'&&n){n.x=+v[0];n.y=-v[1]}
   else if(k==='PIN_NET'&&n)n.net=t;
   else if(k==='PIN_END'&&p&&n){p.pins.push(n);n=null}
   else if(k==='PART_END'&&p){parts.push(p);p=null}
   else if(k==='OUTLINE_POINTS')for(let i=0;i+1<v.length;i+=2)out.push([+v[i],-v[i+1]]);
   else if(k==='OUTLINE_SEGMENTED')for(let i=0;i+3<v.length;i+=4)lines.push([+v[i],-v[i+1],+v[i+2],-v[i+3]])}
  ring(out);
 }else{
  const two=L.some(s=>s.startsWith('BRDOUT:')),out=[],nets={},raw=[],pins=[],nails={};let mode='';
  for(const s of L){if(!s)continue;
   const m=s.match(/^(str_length|var_data|Format|Parts|Pins1?|Nails|BRDOUT|NETS|PARTS|PINS|NAILS):/);
   if(m){mode=m[1];continue}
   const v=W(s);
   if(mode==='Format'||mode==='BRDOUT')out.push([+v[0],-v[1]]);
   else if(mode==='NETS')nets[v[0]]=v.slice(1).join(' ');
   else if(mode==='PARTS')raw.push({name:v[0],first:+v[5],side:v[6]==='1'?'T':v[6]==='2'?'B':'A'});
   else if(mode==='PINS')pins.push({x:+v[0],y:-v[1],net:nets[v[2]]||''});
   else if(mode==='Parts'){const t=+v[1];raw.push({name:v[0],end:+v[2],side:t===1||(t>=4&&t<8)?'T':t===2||t>=8?'B':'A'})}
   else if(mode.startsWith('Pins'))pins.push({x:+v[0],y:-v[1],probe:v[2],net:v[4]||''});
   else if(mode==='Nails')nails[v[0]]=v[4]||''}
  let start=0;
  raw.forEach((p,i)=>{const a=two?p.first:start,b=two?(raw[i+1]?raw[i+1].first:pins.length):p.end;start=p.end;
   const q=pins.slice(a,b);q.forEach(n=>n.net=n.net||nails[n.probe]||'');parts.push({name:p.name,side:p.side,pins:q})});
  ring(out);
 }
 const good=parts.filter(p=>p.pins.length&&p.pins.every(n=>isFinite(n.x)&&isFinite(n.y)));
 if(!good.length)throw new Error('این فرمت پشتیبانی نمی‌شود یا فایل رمزدار است');
 for(const p of good){const X=p.pins.map(n=>n.x),Y=p.pins.map(n=>n.y),r=8;
  p.x1=Math.min(...X)-r;p.x2=Math.max(...X)+r;p.y1=Math.min(...Y)-r;p.y2=Math.max(...Y)+r}
 return{parts:good,lines}
}
if(typeof module!=='undefined')module.exports=parseBoard;
