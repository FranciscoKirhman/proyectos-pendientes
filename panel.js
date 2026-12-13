'use strict';
const states=[
 ['pendiente','Pendientes','#b1bdde'],
 ['en curso','En curso','#78c8ff'],
 ['bloqueado','Bloqueados','#ffc47e'],
 ['verificado','Verificados','#83ebcb']
];
const single={pendiente:'Pendiente','en curso':'En curso',bloqueado:'Bloqueado',verificado:'Verificado'};
const rank={Alta:0,Media:1,Exploratoria:2,'Sin definir':3};
const find=id=>document.getElementById(id), q=find('search'), sort=find('sort');
const fmt=new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'America/Santiago'});
const clean=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const colorFor=s=>states.find(x=>x[0]===s)?.[2]??states[0][2];
let rows=[],active='todos',expanded=new Set();
function setFilter(s){active=active===s?'todos':s; render()}
function button(s,label,color,legend=false,count=0){
 const b=el('button',legend?'':'chip'); b.type='button';b.style.setProperty('--tone',color);b.setAttribute('aria-pressed',String(active===s));
 if(s!=='todos'){const d=el('span','dot');d.setAttribute('aria-hidden','true');b.append(d)}
 b.append(document.createTextNode(label));if(legend)b.append(el('b','',String(count)));b.onclick=()=>setFilter(s);return b;
}
function renderOverview(){
 const ring=find('ring'),legend=find('legend'),chips=find('chips');legend.replaceChildren();chips.replaceChildren(button('todos','Todos','#b4d4ff'));
 for(const a of ring.querySelectorAll('.ring-segment'))a.remove();
 let offset=0;const total=rows.length;find('total').textContent=total;
 for(const [s,label,color] of states){
  const n=rows.filter(x=>x.status===s).length;legend.append(button(s,label,color,true,n));chips.append(button(s,label,color));
  if(n){const c=document.createElementNS('http://www.w3.org/2000/svg','circle'), len=100*n/total;
   for(const [k,v] of Object.entries({cx:60,cy:60,r:50,fill:'none',stroke:color,'stroke-width':10,pathLength:100,'stroke-dasharray':Math.max(0,len-1.7)+' '+(100-Math.max(0,len-1.7)),'stroke-dashoffset':-offset,opacity:active==='todos'||active===s?1:.25,class:'ring-segment'}))c.setAttribute(k,v);
   c.addEventListener('click',()=>setFilter(s));ring.append(c);offset+=len;
  }
 }
}
function card(x){
 const c=el('details','card');c.id='proyecto-'+x.id;c.open=expanded.has(x.id);c.style.setProperty('--tone',colorFor(x.status));
 c.addEventListener('toggle',()=>c.open?expanded.add(x.id):expanded.delete(x.id));
 const h=el('summary'), badges=el('div','badges');badges.append(el('span','badge',single[x.status]),el('span','badge priority'+(x.priority==='Alta'?' high':''),x.priority==='Sin definir'?'Prioridad por definir':'Prioridad '+x.priority.toLowerCase()));
 const title=el('div','summary-row'), plus=el('span','expander','+');plus.setAttribute('aria-hidden','true');title.append(el('h3','',x.name),plus);
 const meta=el('div','metadata');meta.append(el('span','',x.category),el('span','','· '+x.owner),el('time','','· '+fmt.format(new Date(x.updated))));meta.lastChild.dateTime=x.updated;
 h.append(badges,title,meta);const detail=el('div','card-info'), dl=el('dl');for(const [k,v] of [['Quién trabajó',x.worked],['En qué quedó',x.summary],['Siguiente paso',x.next]])dl.append(el('dt','',k),el('dd','',v));
 detail.append(dl);c.append(h,detail);return c;
}
function renderCards(){
 const term=clean(q.value.trim()), list=rows.filter(x=>(active==='todos'||x.status===active)&&clean([x.name,x.category,x.owner,x.worked,x.summary,x.next].join(' ')).includes(term));
 const comparisons={priority:(a,b)=>rank[a.priority]-rank[b.priority]||Date.parse(b.updated)-Date.parse(a.updated),updated:(a,b)=>Date.parse(b.updated)-Date.parse(a.updated),name:(a,b)=>a.name.localeCompare(b.name,'es-CL')};
 list.sort(comparisons[sort.value]);find('result').textContent=list.length===1?'1 proyecto':list.length+' proyectos';find('cards').replaceChildren(...list.map(card));
 if(!list.length)find('cards').append(el('p','hint','No hay coincidencias. Prueba otra búsqueda o estado.'));
}
function render(){renderOverview();renderCards()}
function focusItem(id){
 active='todos';q.value='';expanded.add(id);render();const c=find('proyecto-'+id);c.scrollIntoView({block:'center'});c.querySelector('summary').focus({preventScroll:true});
}
q.addEventListener('input',renderCards);sort.addEventListener('change',renderCards);
fetch('./projects.json?v=2').then(r=>{if(!r.ok)throw Error('No se pudo cargar');return r.json()}).then(data=>{
 rows=data;find('snapshot').textContent='Corte: 13 dic 2026, 15:12';
 for(const id of [2,6,7]){const x=rows.find(row=>row.id===id);if(!x)continue;const b=el('button','focus-button');b.type='button';b.append(el('small','','ALTA'),el('b','',x.name));b.onclick=()=>focusItem(id);find('focus').append(b)}
 render();
}).catch(()=>{find('snapshot').textContent='Sin conexión';find('result').textContent='No se pudo cargar el tablero. Recarga para reintentar.'});
