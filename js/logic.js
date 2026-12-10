/* Instantes en epoch ms: restar es correcto al cruzar medianoche. */
const H=36e5, pad=n=>String(n).padStart(2,'0');
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
/* La "noche" va de mediodía a mediodía: pulsar a la 01:57 cuenta para el día anterior. */
const nightKey=t=>{const d=new Date(t);if(d.getHours()<12)d.setDate(d.getDate()-1);return dayKey(d.getTime())};
const first=n=>n.d??n.s??n.w;
const disc=n=>n.d!=null&&n.s!=null?n.s-n.d:null;
const bed=n=>n.s!=null&&n.w!=null?n.w-n.s:null;
const full=n=>n.d!=null&&n.s!=null&&n.w!=null;
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const mins=t=>{const d=new Date(t);return d.getHours()*60+d.getMinutes()};
/* Media y desviación circulares: 23:50 y 00:10 promedian 00:00, no 12:00. */
function clock(ts){if(!ts.length)return null;let x=0,y=0;for(const t of ts){const a=mins(t)/1440*2*Math.PI;x+=Math.cos(a);y+=Math.sin(a)}
 x/=ts.length;y/=ts.length;const R=Math.min(1,Math.hypot(x,y));if(R<1e-6)return null;
 return{avg:(Math.round(Math.atan2(y,x)/(2*Math.PI)*1440)+1440)%1440,sd:Math.sqrt(-2*Math.log(R))*1440/(2*Math.PI)}}
const dur=ms=>{if(ms==null)return'—';const m=Math.round(ms/6e4);return m<60?m+' min':Math.floor(m/60)+' h '+pad(m%60)+' min'};
const hm=m=>m==null?'—':pad(Math.floor(m/60))+':'+pad(m%60);
const time=t=>t==null?'—':hm(mins(t));
/* Ciclo vigente y siguiente paso permitido. */
function cycle(list,now){const n=list.length?list[list.length-1]:null;
 if(!n)return{n:null,next:'d'};
 const open=n.w==null&&(n.s!=null?now-n.s<20*H:n.d!=null&&now-n.d<12*H);
 if(open)return{n,next:n.s==null?'s':'w'};
 if(nightKey(first(n))===nightKey(now))return{n,next:n.w!=null?null:'d',closed:n.w!=null};
 return{n:null,next:'d'}}
function invalid(n,now){const v=[n.d,n.s,n.w].filter(x=>x!=null);
 if(!v.length)return'Deja al menos una hora.';
 if(v.some(x=>x>now+6e4))return'No puede haber horas en el futuro.';
 for(let i=1;i<v.length;i++)if(v[i]<=v[i-1])return'El orden debe ser: fin del día, dormir, despertar. Revisa las fechas.';
 if(v[v.length-1]-v[0]>36*H)return'El ciclo supera 36 horas. Revisa las fechas.';
 return null}
function clean(o){if(!o||typeof o.id!=='string'||!/^n\d+$/.test(o.id))return null;const n={id:o.id};
 for(const k of['d','s','w'])n[k]=Number.isFinite(o[k])&&o[k]>0&&o[k]<4e12?o[k]:null;
 return first(n)==null?null:n}
