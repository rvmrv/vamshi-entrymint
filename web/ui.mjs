import {start,actors,hash,keccak256} from './engine.mjs';
const key=document.body.dataset.key;
const $=id=>document.getElementById(id);
const panel=$('panel'),status=$('status');
const select=(id,label,items,selected=0)=>'<label>'+label+'<select id="'+id+'">'+items.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
const btn=(id,label,secondary=false)=>'<button id="'+id+'" '+(secondary?'class="light"':'')+'>'+label+'</button>';
const field=(label,value)=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>';
const bar=(label,n,max)=>'<div class="line"><b>'+label+'</b><b>'+n+'</b></div><progress aria-label="'+label+'" value="'+n+'" max="'+max+'"></progress>';
const text=(id,value)=>{$(id).textContent=value};
const forms={
 'member-pass':select('holder','Member',['Ari','Bea','Cam'])+btn('grant','Curator · Issue pass')+btn('revoke','Revoke',true)+btn('move','Try a transfer',true),
};
let app,busy=false,activeBatch='';
const show=(...ids)=>{for(const el of panel.querySelectorAll('button'))el.hidden=!ids.includes(el.id)};
function describe(args){return (args[0]===actors[0]||actors.includes(args[0])?'Revoked':'Issued')+' pass #'+args[2]+' · '+['','Ari','Bea','Cam'][Math.max(actors.indexOf(args[0]),actors.indexOf(args[1]))]}
function log(){
 $('download').disabled=!app.history.length;
 const rows=app.history.slice(-25).reverse().map(({name,args,gas},i)=>{
  const div=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
  b.textContent='#'+(app.history.length-i)+'  '+name+' · '+gas+' gas';
  p.textContent=args.map(x=>{
    const a=actors.indexOf(x);
    if(a>=0)return x.slice(0,6)+'…'+x.slice(-4);
    return String(x).length>18?x.slice(0,8)+'…'+x.slice(-6):x;
  }).join(' / ');
  const detail=document.createElement('p');detail.textContent=describe(args);
  div.append(detail,b,p);return div;
 });
 $('log').replaceChildren(...rows.length?rows:['Contract ready. No events yet.']);
}
async function perform(fn){
 if(busy)return;
 busy=true;panel.inert=true;$('restart').disabled=true;
 status.className='';
 try{const msg=await fn();await render();status.textContent=msg||'Ready to explore.'}
 catch(e){status.className='error';status.textContent='Blocked · '+e.message}
 finally{busy=false;panel.inert=false;$('restart').disabled=false}
}
function bind(id,fn,event='click'){$(id).addEventListener(event,()=>perform(fn))}
const index=id=>Number($(id).value);
async function reset(){
 app=await start(key);
 const {send,read}=app;
 panel.innerHTML='<div id="summary"></div>'+forms[key];
 switch(key){
 case 'member-pass':
  bind('holder',()=>{},'change');
  for(const id of ['grant','revoke','move'])bind(id,async()=>{
   const i=index('holder')+1,a=actors[i],token=await read('passOf',a);
   if(id==='grant')await send(0,id,a);
   else if(id==='revoke')await send(0,id,a,token);
   else await send(i,'transferFrom',a,actors[4],token);
   return 'Membership updated.';
  });break;
 }
 return 'Local contract ready.';
}
async function render(){
 const {read,history}=app,summary=$('summary');
 log();
 switch(key){
 case 'member-pass':{
  const i=index('holder')+1,token=await read('passOf',actors[i]);
  summary.innerHTML=field('Member access · '+await read('issued')+' issued',token?'Active · Pass #'+token:'No active pass')+'<code>'+actors[i]+'</code>';
  show(...(token?['move','revoke']:['grant']));break;
 }
 }
}
bind('restart',reset);
perform(reset);
function download(data){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,(_,v)=>typeof v==='bigint'?String(v):v,2)],{type:'application/json'}));
 a.href=url;a.download='vamshi-entrymint-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('download').onclick=()=>download({project:'EntryMint',network:'Local VM',events:app.history.map(e=>({...e,description:describe(e.args)}))});
