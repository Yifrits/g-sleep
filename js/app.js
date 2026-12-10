const {useState,useEffect,useRef}=React,h=React.createElement;
const ICON={d:['M12 3v9','M7 6a8 8 0 1 0 10 0'],s:['M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z'],w:['M3 18h18','M7 18a5 5 0 0 1 10 0','M12 3v6','M9 6l3-3 3 3','M4 12l2 1','M20 12l-2 1']};
const icon=k=>h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},ICON[k].map(d=>h('path',{key:d,d})));
const ACTS=[['d','TERMINÉ MI DÍA','Cierra la computadora','#6ee7b7'],['s','VOY A DORMIR','Ojos cerrados','#8ab4ff'],['w','YA DESPERTÉ','Buenos días','#ffd08a']];
const LS='gsleep.v1';
/* Los datos viven solo en este dispositivo (localStorage). */
function readLocal(){
 let raw=null;
 try{raw=localStorage.getItem(LS);const l=JSON.parse(raw)||{},m={};
  Object.values(l.nights||{}).forEach(o=>{const n=clean(o);if(n)m[n.id]=n});
  return{nights:m,goal:l.goal||8,err:null}}
 catch(e){/* Si está dañado, se guarda una copia antes de que algo lo sobrescriba. */
  try{raw&&localStorage.setItem(LS+'.corrupto',raw)}catch(x){}
  return{nights:{},goal:8,err:'No se pudieron leer tus registros guardados. Importa tu último respaldo.'}}
}

function useStore(){
 const[st,set]=useState(()=>({ready:true,...readLocal()}));
 const ref=useRef(st);ref.current=st;
 useEffect(()=>{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
  const f=e=>{if(e.key===LS){const next={ready:true,...readLocal()};ref.current=next;set(next)}};
  window.addEventListener('storage',f);return()=>window.removeEventListener('storage',f)},[]);
 const persist=next=>{
  try{localStorage.setItem(LS,JSON.stringify({nights:next.nights,goal:next.goal}));next={...next,err:null}}
  catch(e){next={...next,err:'Este navegador no permite guardar. Exporta tus datos antes de salir.'}}
  ref.current=next;set(next)};
 return{...st,
  save:n=>persist({...ref.current,nights:{...ref.current.nights,[n.id]:n}}),
  remove:id=>{const m={...ref.current.nights};delete m[id];persist({...ref.current,nights:m})},
  setGoal:goal=>persist({...ref.current,goal})};
}

const fmtDay=k=>new Date(k+'T12:00').toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'});
const stat=(l,v,sub)=>h('div',{className:'card',key:l},h('div',{className:'lbl'},l),h('div',{className:'big'},v),sub&&h('div',{className:'mu'},sub));

function Today({store,list,now}){
 const[toast,setToast]=useState(null),[pop,setPop]=useState(null),lock=useRef(0);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(null),8000);return()=>clearTimeout(t)},[toast]);
 const c=cycle(list,now),n=c.n;
 const press=k=>{const t=Date.now();if(t-lock.current<1500)return;
  const cur=cycle(list,t);if(cur.next!==k)return;lock.current=t;
  const prev=k==='d'?null:cur.n;
  const nw=prev?{...prev,[k]:t}:{id:'n'+t,d:t,s:null,w:null};
  store.save(nw);setPop(k);navigator.vibrate&&navigator.vibrate(30);
  setToast({msg:k==='d'?'Día cerrado a las '+time(t):k==='s'?'Descansa. Desconexión: '+dur(disc(nw)):'Tiempo en cama: '+dur(bed(nw)),undo:()=>{prev?store.save(prev):store.remove(nw.id);setPop(null);setToast(null)}})};
 const state=c.closed?'CICLO COMPLETADO':c.next==='s'?'DESCONECTANDO':c.next==='w'?'EN CAMA':'DÍA EN CURSO';
 const hint=c.closed?'El siguiente ciclo se habilita desde el mediodía.':c.next==='s'?'Llevas '+dur(now-n.d)+' desde que cerraste el día.':c.next==='w'?'Desde las '+time(n.s)+' · '+dur(now-n.s):'Toca el primer botón cuando apagues la computadora.';
 return h(React.Fragment,null,
  h('div',{className:'card','aria-live':'polite'},h('div',{className:'lbl'},'Estado actual'),h('div',{className:'state'},store.ready?state:'CARGANDO…'),h('div',{className:'mu'},store.ready?hint:'Recuperando tus registros.')),
  ACTS.map(([k,title,sub,color])=>{const done=n&&n[k]!=null,on=store.ready&&c.next===k;
   return h('button',{key:k,className:'act'+(done?' done':on?' on':'')+(pop===k?' pop':''),style:{'--c':color},disabled:!on,onClick:()=>press(k)},icon(k),h('span',null,h('b',null,title),h('small',null,done?time(n[k])+' ✓':sub)))}),
  n&&(disc(n)!=null)&&h('div',{className:'grid'},stat('Desconexión',dur(disc(n))),stat('En cama',dur(bed(n)),bed(n)!=null?'no es sueño real':'pendiente')),
  c.next==='w'&&h('p',{className:'mu'},'¿Tocaste algo por error? Corrígelo en Historial.'),
  toast&&h('div',{className:'toast',role:'status'},h('span',null,toast.msg),h('button',{className:'ghost',onClick:toast.undo},'Deshacer')));
}

function Chart({title,days,get,unit,color,goal}){
 const[sel,setSel]=useState(null);
 const vals=days.map(d=>d.n?get(d.n):null),have=vals.filter(v=>v!=null);
 const v=vals.map(x=>x==null?null:x/unit);
 const max=Math.max(...v.filter(x=>x!=null),goal||0,unit===H?4:30)*1.15,W=320,Hh=130,bw=W/days.length,y=x=>Hh-x/max*Hh;
 const label=x=>unit===H?x.toFixed(1)+' h':Math.round(x)+' min';
 const i=sel!=null&&sel<days.length?sel:null;
 return h('div',{className:'card'},h('div',{className:'lbl'},title),
  h('div',{className:'mu'},i!=null?fmtDay(days[i].key)+': '+(vals[i]==null?'sin dato':dur(vals[i])):have.length?'Promedio '+dur(mean(have))+' · toca una barra':'Sin datos en este periodo'),
  h('svg',{className:'chart',viewBox:`0 0 ${W} ${Hh+18}`,role:'img','aria-label':title},
   h('line',{x1:0,x2:W,y1:Hh,y2:Hh,stroke:'#1f2b42'}),
   have.length>0&&h('text',{x:0,y:10,fill:'#8c9bb5',fontSize:10},label(max)),
   v.map((x,j)=>h('g',{key:days[j].key,onClick:()=>setSel(j)},h('rect',{x:j*bw,y:0,width:bw,height:Hh,fill:'transparent'}),
     x!=null&&h('rect',{x:j*bw+bw*.18,y:y(x),width:bw*.64,height:Math.max(2,Hh-y(x)),rx:Math.min(4,bw*.3),fill:color,opacity:i==null||i===j?1:.45}))),
   goal&&h('line',{x1:0,x2:W,y1:y(goal),y2:y(goal),stroke:'#eef3fb',strokeDasharray:'4 4',opacity:.55}),
   [0,Math.floor((days.length-1)/2),days.length-1].map((j,p)=>h('text',{key:j,x:p===0?0:p===1?(j+.5)*bw:W,y:Hh+14,fill:'#8c9bb5',fontSize:10,textAnchor:['start','middle','end'][p]},days[j].key.slice(8)+'/'+days[j].key.slice(5,7)))));
}

function Progress({store,list,now}){
 const[span,setSpan]=useState(7);
 const days=[];for(let i=span;i>=1;i--){const d=new Date(nightKey(now)+'T12:00');d.setDate(d.getDate()-i+1);const key=dayKey(d.getTime());
  const same=list.filter(n=>nightKey(first(n))===key);days.push({key,n:same.find(full)||same.find(n=>bed(n)!=null)||same[same.length-1]})}
 const ns=days.map(d=>d.n).filter(Boolean),pick=f=>ns.map(f).filter(x=>x!=null);
 const d=clock(pick(n=>n.d)),s=clock(pick(n=>n.s)),w=clock(pick(n=>n.w)),beds=pick(bed);
 const hits=beds.filter(x=>x>=store.goal*H-3e4).length;
 const reg=(c,k)=>pick(n=>n[k]).length>=3&&c?'±'+Math.round(c.sd)+' min':'—';
 return h(React.Fragment,null,
  h('h2',{className:'state',style:{marginBottom:10}},'MI PROGRESO'),
  h('div',{className:'row',style:{marginBottom:12}},[7,30].map(x=>h('button',{key:x,className:'ghost'+(span===x?' sel':''),onClick:()=>setSpan(x)},'Últimos '+x+' días'))),
  h('div',{className:'grid'},
   stat('Desconexión media',dur(mean(pick(disc)))),stat('Media en cama',dur(mean(beds))),
   stat('Fin del día',hm(d&&d.avg),'hora promedio'),stat('Intento dormir',hm(s&&s.avg),'hora promedio'),
   stat('Despertar',hm(w&&w.avg),'hora promedio'),stat('Registros completos',ns.length?Math.round(ns.filter(full).length/ns.length*100)+'%':'—',ns.filter(full).length+' de '+ns.length+' noches'),
   stat('Regularidad cierre',reg(d,'d'),'menos es mejor'),stat('Regularidad despertar',reg(w,'w'),'mínimo 3 datos')),
  h('div',{className:'card'},h('div',{className:'row between'},h('div',null,h('div',{className:'lbl'},'Objetivo cumplido'),h('div',{className:'big'},beds.length?Math.round(hits/beds.length*100)+'%':'—'),h('div',{className:'mu'},hits+' de '+beds.length+' noches')),
    h('div',{className:'row'},h('button',{className:'ghost','aria-label':'Bajar objetivo',disabled:!store.ready,onClick:()=>store.setGoal(Math.max(4,store.goal-.25))},'−'),h('b',null,dur(store.goal*H)),h('button',{className:'ghost','aria-label':'Subir objetivo',disabled:!store.ready,onClick:()=>store.setGoal(Math.min(12,store.goal+.25))},'+'))),
   h('p',{className:'mu'},'El objetivo es de tiempo en cama, no de sueño real.')),
  h(Chart,{title:'Tiempo de desconexión',days,get:disc,unit:6e4,color:'#6ee7b7'}),
  h(Chart,{title:'Tiempo en cama (línea: objetivo)',days,get:bed,unit:H,color:'#8ab4ff',goal:store.goal}));
}

const toInput=t=>t==null?'':dayKey(t)+'T'+time(t);
function Night({n,store,start}){
 const[edit,setEdit]=useState(!!start),[f,setF]=useState(null),[err,setErr]=useState(null),[del,setDel]=useState(false);
 const open=()=>{setF({d:toInput(n.d),s:toInput(n.s),w:toInput(n.w)});setErr(null);setEdit(true)};
 const save=()=>{const x={id:n.id};for(const k of['d','s','w'])x[k]=!f[k]?null:f[k]===toInput(n[k])?n[k]:new Date(f[k]).getTime();
  const e=invalid(x,Date.now());if(e)return setErr(e);store.save(x);setEdit(false)};
 return h('div',{className:'card'},h('b',{style:{textTransform:'capitalize'}},fmtDay(nightKey(first(n)))),!full(n)&&h('span',{className:'mu'},' · incompleto'),
  edit&&f?h('div',{style:{marginTop:10}},ACTS.map(([k,t])=>h('label',{key:k,className:'lbl'},t,h('input',{type:'datetime-local',value:f[k],onChange:e=>setF({...f,[k]:e.target.value})}))),
    err&&h('p',{style:{color:'var(--bad)',marginBottom:8}},err),h('div',{className:'row'},h('button',{className:'ghost sel',onClick:save},'Guardar'),h('button',{className:'ghost',onClick:()=>setEdit(false)},'Cancelar')))
  :h(React.Fragment,null,h('dl',null,[['Fin del día',time(n.d)],['A dormir',time(n.s)],['Despertar',time(n.w)],['Desconexión',dur(disc(n))],['En cama',dur(bed(n))]].map(([a,b])=>h(React.Fragment,{key:a},h('dt',null,a),h('dd',null,b)))),
    h('div',{className:'row'},h('button',{className:'ghost',onClick:open},'Corregir'),
     h('button',{className:'ghost bad',onClick:()=>del?store.remove(n.id):setDel(true)},del?'Confirmar eliminación':'Eliminar'),del&&h('button',{className:'ghost',onClick:()=>setDel(false)},'Cancelar'))));
}

function History({store,list}){
 const[filter,setFilter]=useState(false),[msg,setMsg]=useState(null),[json,setJson]=useState(null);
 const shown=[...list].reverse().filter(n=>!filter||!full(n));
 const dump=()=>JSON.stringify({app:'gsleep',goal:store.goal,nights:list},null,1);
 const exp=()=>{try{const url=URL.createObjectURL(new Blob([dump()],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='gsleep-respaldo.json';document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),1000);setMsg('Respaldo exportado.')}catch(e){setJson(dump());setMsg('No se descargó. Copia el texto de abajo.')}};
 const imp=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{const o=JSON.parse(await file.text());const have=new Set(list.map(n=>n.id));let k=0;
   for(const r of o.nights){const n=clean(r);if(n&&!have.has(n.id)&&!invalid(n,Date.now())){store.save(n);have.add(n.id);k++}}
   setMsg(k+' registros importados. Los existentes no se tocaron.')}catch(x){setMsg('Ese archivo no es un respaldo de G SLEEP.')}};
 return h(React.Fragment,null,h('h2',{className:'state',style:{marginBottom:10}},'HISTORIAL'),
  h('div',{className:'row',style:{marginBottom:12}},h('button',{className:'ghost'+(!filter?' sel':''),onClick:()=>setFilter(false)},'Todos'),h('button',{className:'ghost'+(filter?' sel':''),onClick:()=>setFilter(true)},'Incompletos')),
  shown.length?shown.map(n=>h(Night,{key:n.id,n,store})):h('div',{className:'card mu'},filter?'No hay días incompletos.':'Aún no hay noches. Tu primer registro aparecerá aquí.'),
  h('div',{className:'card'},h('div',{className:'lbl',style:{marginBottom:8}},'Respaldo'),h('p',{className:'mu',style:{marginBottom:10}},'Tus registros se guardan solo en este dispositivo. Exporta un respaldo de vez en cuando.'),h('div',{className:'row'},h('button',{className:'ghost',onClick:exp},'Exportar JSON'),
    h('label',{className:'ghost',style:{cursor:'pointer'}},'Importar JSON',h('input',{type:'file',accept:'.json,application/json',onChange:imp,style:{display:'none'}}))),
   msg&&h('p',{className:'mu',style:{marginTop:8}},msg),json&&h('textarea',{readOnly:true,value:json,rows:6,style:{width:'100%',marginTop:8,background:'var(--bg)',color:'var(--tx)'},onFocus:e=>e.target.select()})));
}

function App(){
 const store=useStore(),[tab,setTab]=useState('hoy'),[now,setNow]=useState(Date.now());
 useEffect(()=>{const f=()=>setNow(Date.now()),t=setInterval(f,15000);document.addEventListener('visibilitychange',f);return()=>{clearInterval(t);document.removeEventListener('visibilitychange',f)}},[]);
 const list=Object.values(store.nights).sort((a,b)=>first(a)-first(b));
 const t=Math.max(now,Date.now());
 return h('div',{className:'app'},
  h('header',null,h('h1',null,'G SLEEP'),h('p',null,'ONE TAP SLEEP TRACKER')),
  h('p',{className:'date'},(s=>s[0].toUpperCase()+s.slice(1))(new Date(t).toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))),
  store.err&&h('div',{className:'card warn',role:'alert'},store.err),
  tab==='hoy'?h(Today,{store,list,now:t}):tab==='prog'?h(Progress,{store,list,now:t}):h(History,{store,list}),
  h('nav',null,[['hoy','HOY'],['prog','MI PROGRESO'],['hist','HISTORIAL']].map(([k,l])=>h('button',{key:k,className:tab===k?'sel':'',onClick:()=>{setTab(k);window.scrollTo(0,0)}},l))));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));
