// Motor: listas con campos propios, filas y paneles. Sin interfaz.
const $=i=>document.getElementById(i),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),hoy=()=>iso(new Date());
const dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c||1)},masDias=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)},dif=s=>Math.round((dt(s)-dt(hoy()))/864e5);
const masMes=(m,n)=>{const d=dt(m+'-01');d.setMonth(d.getMonth()+n);return iso(d).slice(0,7)},lunes=s=>masDias(s,-((dt(s).getDay()+(AJ.semana?6:0))%7));
const esF=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&iso(dt(s))===s;
const fF=s=>dt(s).toLocaleDateString(LC(),{day:'numeric',month:'short',year:s.slice(0,4)===hoy().slice(0,4)?undefined:'numeric'}),mC=m=>dt(m+'-01').toLocaleDateString(LC(),{month:'short'}).replace('.','');
const falta=s=>{const n=dif(s);return n===0?tr('Hoy'):n===1?tr('Mañana'):n===-1?tr('Ayer'):n<0?tr('Hace {n} días',{n:-n}):tr('{n} días',{n})};
const nf=(n,d=2)=>(+n||0).toLocaleString(LC(),{maximumFractionDigits:d,useGrouping:'always'}),eur=n=>(+n||0).toLocaleString(LC(),{style:'currency',currency:AJ.moneda,currencyDisplay:'narrowSymbol',useGrouping:'always',maximumFractionDigits:Math.abs(n)>=10000?0:2});
const r2=n=>Math.round((n+Number.EPSILON)*100)/100,nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function numero(t){if(typeof t==='number')return Number.isFinite(t)?t:NaN;t=String(t??'').replace(/[\s€$£%]/g,'');if(!t)return null;if(LG()==='en'){t=t.replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.')}else if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(LG()!=='en'&&/^-?\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return/^-?\d*\.?\d+$/.test(t)?+t:NaN}

const RE_EST=/estado|fase|etapa|situaci|status|stage|phase|statut|[ée]tat\b|[ée]tape|\bestat\b/i,RE_VAL=/valor|value|valeur/i,RE_APO=/aportad|invertid|contribut|invested|coste?\b|vers[ée]|investi\b|aportat|invertit/i,RE_ING=/ingres|income|earning|revenu|salari|sueldo|n[oó]mina|cobro/i,RE_META=/meta|objetivo|total|l[ií]mite?|target|goal|\bbut\b|objecti[fu]/i;
const TIPOS=lz({texto:'Texto',dinero:'Dinero',numero:'Número',fecha:'Fecha',opcion:'Opción de una lista',si:'Casilla (hecho o no)',dias:'Días marcados (hábitos)'});
const esN=c=>c.t==='dinero'||c.t==='numero';
let S={P:{},L:{},F:{}};// paneles, listas, filas
const CX={P:'paneles',L:'listas',F:'filas'};
const orden=o=>Object.entries(o).map(([id,x])=>({...x,id})).sort((a,b)=>(a.o||0)-(b.o||0)||(a.id<b.id?-1:1));
const filas=l=>orden(S.F).filter(f=>f.l===l);
const campo=(l,k)=>l?.campos.find(c=>c.k===k),prim=(l,f)=>l?.campos.find(f);
const fecha=l=>prim(l,c=>c.t==='fecha');
const muestra=(c,v)=>v===undefined||v===null||v===''?'':c.t==='dinero'?eur(v):c.t==='numero'?nf(v)+(c.u?' '+c.u:''):c.t==='fecha'?fF(v):c.t==='si'?(v?tr('Sí'):tr('No')):c.t==='dias'?tr('{n} días',{n:v.length}):String(v);
function norma(c,v){ // deja el valor en el formato del campo, o undefined si no vale
  if(v===null||v===undefined||v==='')return undefined;
  if(esN(c)){const n=numero(v);return n===null||Number.isNaN(n)?undefined:n}
  if(c.t==='fecha')return typeof v==='string'&&esF(v.slice(0,10))?v.slice(0,10):undefined;
  if(c.t==='si')return v===true||v==='true'||v==='sí'||v==='si'||v===1;
  if(c.t==='dias')return Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&esF(x)))].sort().slice(-800):undefined;
  const t=String(v).trim().slice(0,2000);if(!t)return undefined;
  if(c.t==='opcion')return(c.op||[]).find(o=>o.toLowerCase()===t.toLowerCase())||t.slice(0,40);
  return t}
function normaFila(l,v){const o={};for(const c of l.campos){let x=v?.[c.k];if(x===undefined)x=v?.[c.n];x=norma(c,x);if(x!==undefined)o[c.k]=x}return o}
const llano=t=>String(t).normalize('NFC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const slug=t=>String(t||'campo').normalize('NFD').replace(/[^\w ]/g,'').trim().toLowerCase().replace(/\s+/g,'_').slice(0,24)||'campo';
function normaCampos(a){const u=new Set(),r=[];for(const c of Array.isArray(a)?a.slice(0,12):[]){if(!c||!TIPOS[c.t])continue;let k=slug(c.k||c.n),b=k,i=2;while(u.has(k))k=b+i++;u.add(k);
  const x={k,n:String(c.n||k).slice(0,40),t:c.t};if(c.t==='opcion')x.op=[...new Set((Array.isArray(c.op)?c.op:[]).map(o=>String(o).trim().slice(0,40)).filter(Boolean))].slice(0,14);if(c.u&&c.t==='numero')x.u=String(c.u).slice(0,12);r.push(x)}
  if(!r.length)r.push({k:'nombre',n:tr('Nombre'),t:'texto'});return r}

// ---- Qué vistas encajan con unos datos, de mejor a peor ----
const VIS_ES={cifra:'Cifra',linea:'Línea',barras:'Barras',rosca:'Rosca',fechas:'Cuenta atrás',tareas:'Tareas',habitos:'Hábitos',progreso:'Progreso',tablero:'Tablero',calendario:'Calendario',tabla:'Tabla',reparto:'Reparto',partes:'Evolución del reparto',cartera:'Cartera',tiempo:'Línea de tiempo',lista:'Lista',nota:'Nota'},VIS=lz(VIS_ES);
function encaja(l){
  const c=l.campos,n=c.filter(esN),f=c.some(x=>x.t==='fecha'),o=c.filter(x=>x.t==='opcion'),s=c.some(x=>x.t==='si'),d=c.some(x=>x.t==='dias'),r=[];
  const est=o.some(x=>RE_EST.test(x.n)),meta=n.length>1&&n.some(x=>RE_META.test(x.n));
  const di=c.filter(x=>x.t==='dinero');if(di.some(x=>RE_VAL.test(x.n))&&di.some(x=>RE_APO.test(x.n)))r.push(['cartera',95]);else if(di.length>1)r.push(['cartera',12]);if(di.length&&f)r.push(['reparto',RE_ING.test(l.nombre)?86:10],['partes',RE_ING.test(l.nombre)?60:9]);
  if(d)r.push(['habitos',100]);if(meta)r.push(['progreso',92]);if(est)r.push(['tablero',90]);if(s)r.push(['tareas',88]);
  if(f&&n.length)r.push(['linea',84]);if(f)r.push(['fechas',n.length?20:82],['calendario',n.length?22:74],['tiempo',n.length?19:60]);
  if(o.length&&n.length)r.push(['rosca',80]);if(n.length)r.push(['cifra',76],['barras',f||o.length?70:62]);
  if(o.length&&!est)r.push(['tablero',30]);if(o.length&&!n.length)r.push(['rosca',36],['barras',34]);if(n.length>1&&!meta)r.push(['progreso',28]);
  r.push(['lista',50],['tabla',18]);if(!n.length)r.push(['cifra',24]);
  return r.sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
const ANCHO={cifra:1,rosca:1,progreso:2,linea:2,barras:2,fechas:2,tareas:2,habitos:2,lista:2,tablero:4,nota:2,calendario:2,tabla:4,reparto:2,cartera:4,partes:2,tiempo:4};
function automaticas(lid,l){ // conjunto inicial de vistas para una lista
  const e=encaja(l),v=[],n=prim(l,esN);if(['habitos','progreso','cartera'].includes(e[0]))return[e[0]].map(t=>vista({t,l:lid,w:4},{L:{...S.L,[lid]:l}}));if(n&&!e.includes('habitos')&&e[0]!=='progreso')v.push('cifra');
  for(const t of e)if(v.length<4&&!v.includes(t)&&t!=='lista'&&t!=='cifra'&&t!=='tabla'&&t!=='reparto'&&t!=='cartera'&&t!=='partes'&&t!=='tiempo'&&!(t==='calendario'&&n)&&!(t==='barras'&&v.length>2)&&!(t==='fechas'&&v.includes('tareas'))&&!(['tablero','rosca','barras','progreso','fechas'].includes(t)&&e.indexOf(t)>4))v.push(t);
  if(!v.includes('tareas')&&!v.includes('habitos'))v.push('lista');return v.map(t=>vista({t,l:lid},{L:{...S.L,[lid]:l}}))}
const CALC=lz({suma:'Suma',media:'Media',ultimo:'Último valor',cuenta:'Número de apuntes',max:'Máximo',min:'Mínimo'}),PER=lz({mes:'Este mes',semana:'Esta semana',anio:'Este año',todo:'Todo'});
function vista(b,st=S){ // completa y corrige la configuración de una vista
  const t=VIS[b.t]?b.t:'lista',r={id:b.id||nid(),t};if(colOk(b.c))r.c=b.c;r.w=[1,2,4].includes(+b.w)?+b.w:ANCHO[t];
  if(t==='nota'){r.tit=String(b.tit||tr('Nota')).slice(0,60);r.txt=String(b.txt||'').slice(0,2000);return r}
  const l=st.L[b.l];r.l=b.l;if(!l)return{...r,tit:String(b.tit||tr('Vista')).slice(0,60)};
  const ok=(k,f)=>{const c=campo(l,k);return c&&f(c)?k:undefined},n=l.campos.filter(esN),gx=c=>['opcion','texto','fecha'].includes(c.t),est=l.campos.filter(c=>c.t==='opcion');
  r.y=ok(b.y,esN)||n[0]?.k;if(t==='progreso'){r.z=ok(b.z,esN);if(!r.z||r.z===r.y){const m=n.find(c=>RE_META.test(c.n))||n[1];r.z=m?.k;if(r.z===r.y)r.y=n.find(c=>c.k!==r.z)?.k}}
  for(const k of['l2','gl'])if(b[k]&&(!st.L[b[k]]?.falta))r[k]=b[k];
  if(t==='cartera'){const di=l.campos.filter(c=>c.t==='dinero');r.y=ok(b.y,esN)||(di.find(c=>RE_VAL.test(c.n))||di[1])?.k;r.z=ok(b.z,esN)||(di.find(c=>RE_APO.test(c.n)&&c.k!==r.y)||di.find(c=>c.k!==r.y))?.k}
  if(t==='reparto'){r.y=l.campos.find(c=>c.t==='dinero')?.k;r.rep=(Array.isArray(b.rep)&&b.rep.length>1?b.rep:[{n:tr('Gastos'),p:60},{n:tr('Inversión'),p:20},{n:tr('Reserva'),p:20}]).slice(0,8).map(x=>({n:String(x.n||'').slice(0,40),p:+x.p||0,i:+x.i||0}));r.tr=Array.isArray(b.tr)&&b.tr.length?b.tr:[{t:0,p:r.rep.map(x=>x.p)}];r.gi=Math.min(r.rep.length-1,Math.max(0,+b.gi||0))}
  if(t==='linea'&&b.y2&&ok(b.y2,esN))r.y2=b.y2;
  if(['barras','rosca'].includes(t))r.x=ok(b.x,gx)||(est[0]||(t==='barras'&&fecha(l))||prim(l,c=>c.t==='texto'))?.k;
  if(t==='tablero')r.x=ok(b.x,c=>c.t==='opcion')||(est.find(c=>RE_EST.test(c.n))||est[0])?.k;
  if(['cifra','linea','barras','rosca'].includes(t)){r.a=CALC[b.a]?b.a:r.y?'suma':'cuenta';if(!r.y)r.a='cuenta'}
  if(['cifra','rosca','barras'].includes(t))r.p=PER[b.p]?b.p:fecha(l)&&t!=='barras'&&r.a==='suma'?'mes':'todo';
  if(t==='cifra'){const m=numero(b.m);if(m>0)r.m=m}
  const c=campo(l,r.y);r.tit=String(b.tit||(t==='cifra'?(r.a==='cuenta'?l.nombre:c?.n||l.nombre):t==='linea'?tr('Evolución'):t==='rosca'||t==='barras'?(campo(l,r.x)?tr('Por {x}',{x:campo(l,r.x).n.toLowerCase()}):VIS[t]):t==='fechas'?tr('Lo próximo'):t==='calendario'?tr('Calendario'):t==='reparto'?tr('Reparto'):t==='cartera'?tr('Cartera'):t==='partes'?tr('Evolución de tu dinero'):t==='tiempo'?tr('Calendario de lo que viene'):l.nombre)).slice(0,60);return r}
// Reparte el ancho para que ninguna fila deje huecos
function encajaAncho(ws,n){const r=ws.map(w=>Math.min(w,n));let u=0;r.forEach((w,i)=>{if(u+w>n){r[i-1]+=n-u;u=0}u+=w;if(u===n)u=0});if(u&&r.length)r[r.length-1]+=n-u;return r}

// ---- Cálculo ----
let MS=null;// mes elegido arriba; null = el actual
const perT=p=>p==='mes'&&MS?mMay(dt(MS+'-01').toLocaleDateString(LC(),{month:'long',year:'numeric'})):PER[p],mMay=t=>t[0].toUpperCase()+t.slice(1);
function rango(p,atras=0){const h=hoy();if(p==='mes'){const m=masMes(MS||h.slice(0,7),-atras);return[m+'-01',masDias(masMes(m,1)+'-01',-1)]}if(p==='semana'){const l=masDias(lunes(h),-7*atras);return[l,masDias(l,6)]}if(p==='anio'){const a=+h.slice(0,4)-atras;return[a+'-01-01',a+'-12-31']}return null}
function calcula(fs,l,k,a){if(a==='cuenta')return fs.length;let v=fs.filter(f=>typeof f.v[k]==='number');if(a==='ultimo'){const d=fecha(l);if(d)v=[...v].sort((x,y)=>(x.v[d.k]||'')<(y.v[d.k]||'')?-1:1);return v.length?v[v.length-1].v[k]:0}
  v=v.map(f=>f.v[k]);if(!v.length)return 0;const s=v.reduce((x,y)=>x+y,0);return r2(a==='media'?s/v.length:a==='max'?Math.max(...v):a==='min'?Math.min(...v):s)}
const enP=(fs,l,p,at)=>{const r=rango(p,at),d=fecha(l);return r&&d?fs.filter(f=>f.v[d.k]>=r[0]&&f.v[d.k]<=r[1]):fs};
const grupos=(fs,l,b)=>{const c=campo(l,b.x),m=new Map();if(!c)return[];for(const f of fs){let k=f.v[c.k];if(k===undefined)k=tr('Sin {x}',{x:c.n.toLowerCase()});if(c.t==='fecha')k=k.slice(0,7);if(!m.has(k))m.set(k,[]);m.get(k).push(f)}
  let r=[...m].map(([k,x])=>[k,calcula(x,l,b.y,b.a)]);if(c.t==='fecha')return r.filter(x=>/^\d/.test(x[0])).sort((a,z)=>a[0]<z[0]?-1:1).slice(-12);
  r=r.sort((a,z)=>z[1]-a[1]);if(r.length>6&&['suma','cuenta'].includes(b.a))r=[...r.slice(0,5),[tr('Resto'),r2(r.slice(5).reduce((s,x)=>s+x[1],0))]];return r.slice(0,12)};
const fmtB=(l,b)=>v=>b.a==='cuenta'?nf(v,0):muestra(campo(l,b.y)||{t:'numero'},v);
function resumen(l,f,quita=[]){const t=prim(l,c=>c.t==='texto'&&f.v[c.k]!==undefined)||prim(l,c=>f.v[c.k]!==undefined&&c.t!=='dias'),n=l.campos.find(c=>esN(c)&&c!==t&&f.v[c.k]!==undefined&&!quita.includes(c.k));
  return{t:t?muestra(t,f.v[t.k]):tr('Sin nombre'),s:l.campos.filter(c=>c!==t&&c!==n&&c.t!=='si'&&c.t!=='dias'&&!quita.includes(c.k)&&f.v[c.k]!==undefined&&!(t&&c.t==='opcion'&&f.v[c.k]===f.v[t.k])).map(c=>muestra(c,f.v[c.k])).join(' · '),n:n?muestra(n,f.v[n.k]):''}}

// ---- Plantillas ----
const PLA=[
 {n:'Gastos',c:'rosa',d:'En qué se va tu dinero',l:{nombre:'Gastos',campos:[{n:'Concepto',t:'texto'},{n:'Importe',t:'dinero'},{n:'Categoría',t:'opcion',op:['Comida','Transporte','Ocio','Casa','Otros']},{n:'Fecha',t:'fecha'}]},f:h=>[['Súper',42.3,'Comida',-1],['Cena',18.5,'Ocio',-2],['Bus',12,'Transporte',-4],['Luz',38,'Casa',-6],['Súper',55.1,'Comida',-9],['Cine',9,'Ocio',-12],['Súper',47.8,'Comida',-33],['Regalo',30,'Otros',-38],['Luz',41,'Casa',-41],['Súper',61,'Comida',-64],['Tren',24,'Transporte',-70],['Concierto',35,'Ocio',-96]].map(([a,b,c,d])=>({concepto:a,importe:b,categoria:c,fecha:masDias(h,d)}))},
 {n:'Exámenes y entregas',c:'azul',d:'Con cuenta atrás',l:{nombre:'Fechas',campos:[{n:'Qué',t:'texto'},{n:'Asignatura',t:'texto'},{n:'Fecha',t:'fecha'},{n:'Hecho',t:'si'}]},f:h=>[['Entrega de prácticas','Historia',3],['Examen parcial','Estadística',11],['Presentación','Inglés',18],['Examen final','Economía',32]].map(([a,b,d])=>({que:a,asignatura:b,fecha:masDias(h,d),hecho:false}))},
 {n:'Reparto de ingresos',c:'cian',d:'Qué parte va a cada cosa',ls:[{nombre:'Ingresos',campos:[{n:'Concepto',t:'texto'},{n:'Importe',t:'dinero'},{n:'Fecha',t:'fecha'}],f:h=>[['Nómina',1200,-24],['Clases',150,-6]].map(([a,b,d])=>({concepto:a,importe:b,fecha:masDias(h,d)}))},
  {nombre:'Gastos',campos:[{n:'Concepto',t:'texto'},{n:'Importe',t:'dinero'},{n:'Categoría',t:'opcion',op:['Comida','Transporte','Ocio','Casa','Otros']},{n:'Fecha',t:'fecha'}],f:h=>[['Súper',62.4,'Comida',-2],['Luz',38,'Casa',-6],['Cena',24.5,'Ocio',-9],['Súper',71.2,'Comida',-15]].map(([a,b,c,d])=>({concepto:a,importe:b,categoria:c,fecha:masDias(h,d)}))},
  {nombre:'Movimientos',campos:[{n:'Concepto',t:'texto'},{n:'Importe',t:'dinero'},{n:'Sale de',t:'opcion',op:['Gastos','Inversión','Reserva']},{n:'Va a',t:'opcion',op:['Gastos','Inversión','Reserva','Fuera']},{n:'Fecha',t:'fecha'}],f:h=>[{concepto:'Aportación al fondo',importe:100,sale_de:'Inversión',va_a:'Fuera',fecha:masDias(h,-4)}]}],
  v:[{t:'cifra',li:0,tit:'Ingresado'},{t:'cifra',li:1,tit:'Gastado'},{t:'partes',li:0,w:2},{t:'reparto',li:0,li2:2,gli:1,w:2,rep:[{n:'Gastos',p:60},{n:'Inversión',p:20},{n:'Reserva',p:20}]},{t:'rosca',li:1,tit:'En qué gastas',w:2},{t:'lista',li:1,w:2},{t:'lista',li:0},{t:'lista',li:2}]},
 {n:'Cartera de inversión',c:'azul',d:'Peso y ganancia de cada posición',ls:[{nombre:'Posiciones',campos:[{n:'Nombre',t:'texto'},{n:'Tipo',t:'opcion',op:['Fondo','ETF','Acción','Bono','Depósito','Cripto','Otro']},{n:'Aportado',t:'dinero'},{n:'Valor',t:'dinero'}],f:()=>[['Fondo mundial','Fondo',1200,1310],['Renta fija','Fondo',500,508],['Empresa A','Acción',300,276]].map(([a,b,c,d])=>({nombre:a,tipo:b,aportado:c,valor:d}))},
  {nombre:'Historial',campos:[{n:'Fecha',t:'fecha'},{n:'Valor',t:'dinero'},{n:'Aportado',t:'dinero'}],f:h=>[[-120,1520,1500],[-90,1640,1600],[-60,1755,1700],[-30,1935,1900],[0,2094,2000]].map(([d,a,b])=>({fecha:masDias(h,d),valor:a,aportado:b}))}],
  v:[{t:'cifra',li:0,y:'valor',p:'todo',tit:'Valor de la cartera'},{t:'cifra',li:0,y:'aportado',p:'todo',tit:'Total aportado'},{t:'rosca',li:0,y:'valor',x:'tipo',p:'todo',w:2},{t:'cartera',li:0,li2:1},{t:'linea',li:1,a:'ultimo',y:'valor',y2:'aportado',w:4,tit:'Evolución de tu cartera'}]},
 {n:'Hábitos',c:'verde',d:'Marca cada día',l:{nombre:'Hábitos',campos:[{n:'Hábito',t:'texto'},{n:'Veces por semana',t:'numero'},{n:'Días',t:'dias'}]},f:h=>[['Leer 20 minutos',5,[0,1,2,4,5,7,8,9]],['Entrenar',3,[1,3,6,8,10]],['Dormir 8 horas',6,[0,1,3,4,5,6,8]]].map(([a,b,d])=>({habito:a,veces_por_semana:b,dias:d.map(x=>masDias(h,-x))}))},
 {n:'Entrenamiento',c:'naranja',d:'Tu progreso en una línea',l:{nombre:'Entrenos',campos:[{n:'Ejercicio',t:'texto'},{n:'Peso',t:'numero',u:'kg'},{n:'Tipo',t:'opcion',op:['Pierna','Pecho','Espalda']},{n:'Fecha',t:'fecha'}]},v:[{t:'cifra',a:'max',p:'todo',tit:'Mejor marca'},{t:'cifra',a:'cuenta',p:'mes',tit:'Entrenos este mes'},{t:'linea',a:'max'},{t:'barras',a:'cuenta',x:'tipo'},{t:'lista'}],f:h=>[['Sentadilla',60,'Pierna',-75],['Sentadilla',65,'Pierna',-58],['Press banca',50,'Pecho',-44],['Sentadilla',72,'Pierna',-30],['Remo',55,'Espalda',-20],['Press banca',57,'Pecho',-9],['Sentadilla',80,'Pierna',-2]].map(([a,b,c,d])=>({ejercicio:a,peso:b,tipo:c,fecha:masDias(h,d)}))},
 {n:'Objetivos',c:'violeta',d:'Cuánto te falta',l:{nombre:'Objetivos',campos:[{n:'Objetivo',t:'texto'},{n:'Llevo',t:'numero'},{n:'Meta',t:'numero'}]},f:()=>[['Libros leídos',7,12],['Kilómetros corridos',84,200],['Ahorro para el viaje',620,900]].map(([a,b,c])=>({objetivo:a,llevo:b,meta:c}))},
 {n:'Proyecto',c:'ambar',d:'Tareas por fases',l:{nombre:'Tareas del proyecto',campos:[{n:'Tarea',t:'texto'},{n:'Estado',t:'opcion',op:['Pendiente','En curso','Hecho']},{n:'Fecha límite',t:'fecha'}]},f:h=>[['Reunir ideas','Hecho',-3],['Pedir presupuestos','En curso',4],['Elegir materiales','En curso',8],['Reservar fecha','Pendiente',15]].map(([a,b,d])=>({tarea:a,estado:b,fecha_limite:masDias(h,d)}))}];

// Plantilla en el idioma de la persona: se traducen nombres y opciones, y se conservan las claves
const camposTr=cs=>normaCampos(cs).map(c=>({...c,n:tr(c.n),...(c.op?{op:c.op.map(o=>tr(o))}:{})}));
const valTr=v=>Object.fromEntries(Object.entries(v).map(([k,x])=>[k,typeof x==='string'&&!esF(x)?tr(x):x]));
const vistaTr=v=>({...v,...(v.tit?{tit:tr(v.tit)}:{}),...(v.rep?{rep:v.rep.map(x=>({...x,n:tr(x.n)}))}:{})});

// ---- Reparto y cartera ----
const listasB=b=>[b.l,b.l2,b.gl].filter(Boolean),mismo=(a,b)=>llano(a||'')===llano(b||'');
function parte(n,p){const r=p.map(x=>r2(n*x/100)),q=r2(n-r.reduce((a,b)=>a+b,0));const i=p.findLastIndex(x=>x>0);if(i>=0)r[i]=r2(r[i]+q);return r}
const tramo=(b,o)=>{let p=b.tr[0].p;for(const x of b.tr)if(x.t<=(o||0))p=x.p;return p};
function repCalc(b,st=S,hasta){const L=st.L[b.l],r=b.rep.map(x=>({n:x.n,p:x.p,ent:x.i||0,sal:0})),fs=l=>{const d=fecha(st.L[l]);return Object.values(st.F).filter(f=>f.l===l&&!(hasta&&d&&f.v[d.k]>hasta))};
  for(const f of fs(b.l))if(typeof f.v[b.y]==='number')parte(f.v[b.y],tramo(b,f.o)).forEach((x,i)=>{if(r[i])r[i].ent+=x});
  const m=st.L[b.l2];if(m){const y=m.campos.find(c=>c.t==='dinero')?.k,[de,a]=m.campos.filter(c=>c.t==='opcion').map(c=>c.k);for(const f of fs(b.l2)){const n=f.v[y];if(typeof n!=='number')continue;const x=r.find(q=>mismo(q.n,f.v[de])),z=r.find(q=>mismo(q.n,f.v[a]));if(x===z)continue;if(x)x.sal+=n;if(z)z.ent+=n}}
  const g=st.L[b.gl];if(g){const y=g.campos.find(c=>c.t==='dinero')?.k;for(const f of fs(b.gl))if(typeof f.v[y]==='number')r[b.gi].sal+=f.v[y]}
  return r.map(x=>({...x,ent:r2(x.ent),sal:r2(x.sal),q:r2(x.ent-x.sal)}))}
// Cada día que cambia una cartera se guarda su valor en el historial
function historia(A,N){for(const p of Object.values(N.P))for(const b of p.bloques){if(b.t!=='cartera'||!N.L[b.l2])continue;const mia=X=>JSON.stringify(Object.entries(X.F).filter(([,f])=>f.l===b.l).map(([i,f])=>[i,f.v[b.y],f.v[b.z]]).sort());if(mia(A)===mia(N)||!Object.keys(A.L).includes(b.l))continue;
  const h=N.L[b.l2],d=fecha(h)?.k,y=h.campos.find(c=>c.t==='dinero'&&RE_VAL.test(c.n))?.k,z=h.campos.find(c=>c.t==='dinero'&&RE_APO.test(c.n))?.k;if(!d||!y)continue;const fs=Object.values(N.F).filter(f=>f.l===b.l),t=hoy(),ya=Object.entries(N.F).find(([,f])=>f.l===b.l2&&f.v[d]===t);
  const v={...(ya?.[1].v||{}),[d]:t,[y]:calcula(fs,N.L[b.l],b.y,'suma')};if(z)v[z]=calcula(fs,N.L[b.l],b.z,'suma');N.F[ya?ya[0]:'h'+b.l2+t.replace(/-/g,'')]={l:b.l2,v,o:ya?.[1].o??Date.now()}}}
// Pagos (l.rep = campo de periodicidad, l.ga = lista de gastos a la que se suman). Devuelve cuántos gastos ha añadido
function sumaFecha(f,n){const o=dt(f),x=new Date(o.getFullYear(),o.getMonth()+n,1);x.setDate(Math.min(o.getDate(),new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return iso(x)}
function renueva(N){const h=hoy();let nu=0;for(const[i,l]of Object.entries(N.L)){const c=l.rep&&campo(l,l.rep),d=fecha(l),si=prim(l,c=>c.t==='si'),im=prim(l,c=>c.t==='dinero'),g=l.ga!==i&&N.L[l.ga];if(!c&&!g)continue;
  const gi=g&&im&&g.campos.find(x=>x.t==='dinero'),gd=g&&fecha(g),gt=g&&prim(g,x=>x.t==='texto'),go=g&&prim(g,x=>x.t==='opcion');
  for(const[id,f]of Object.entries(N.F)){if(f.l!==i||f.ej)continue;const v=f.v,hecho=!!(si&&v[si.k]),n=c?.op&&d&&v[d.k]?[1,3,12][c.op.indexOf(v[c.k])]:0,desde=iso(new Date(f.o||Date.now())).slice(0,7)+'-01';
    const fin=x=>iso(new Date(dt(x).getFullYear(),dt(x).getMonth()+1,0)),mas=(o,k)=>{const D=o===fin(o)&&f.di>+o.slice(8)?f.di:+o.slice(8),x=sumaFecha(o.slice(0,8)+'01',k),u=fin(x),y=x.slice(0,8)+pad(Math.min(D,+u.slice(8)));if(+y.slice(8)<D)f.di=D;return y};
    const paga=(vence,cuando)=>{if(!gi||!(v[im.k]>0))return;const k='pg-'+id+'-'+(vence||'x');if(N.F[k])return;const q={[gi.k]:v[im.k]};if(gt)q[gt.k]=resumen(l,f).t;if(gd)q[gd.k]=cuando;if(go){let o=(n&&go.op.find(x=>/suscrip|subscr|abonn/.test(llano(x))))||go.op.find(x=>mismo(x,l.nombre));if(!o&&go.op.length<14){o=l.nombre;go.op=[...go.op,o]}if(o)q[go.k]=o}N.F[k]={l:l.ga,v:q,o:Date.now()+nu};nu++};
    if(n){let x=v[d.k],k=0;const o=x;
      if(hecho){if(!(f.pg>=x))paga(x,x<h?x:h);f.pg=x;k++;x=mas(o,n*k);v[si.k]=false}
      while(x<=h&&k<2400){if(!(f.pg>=x)){if(x>=desde)paga(x,x);f.pg=x}if(x===h)break;k++;x=mas(o,n*k)}v[d.k]=x}
    else if(g){const ve=d&&v[d.k]||'';if(hecho&&!f.pg){paga(ve,ve&&ve<h?ve:h);f.pg=ve||h}else if(!hecho&&f.pg&&!c?.op?.includes(v[c?.k])){for(const k in N.F)if(k.startsWith('pg-'+id+'-'))delete N.F[k];delete f.pg}}}}
  return nu}

// ---- Iconos de línea y grupos del menú ----
const ICL={casa:'<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',dinero:'<path d="M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12"/><path d="M16 13.8h.01" stroke-width="3"/>',subida:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',birrete:'<path d="M12 5L2 10l10 5 10-5z"/><path d="M6 12.2V17c3.5 2.7 8.500 2.700 12 0v-4.800"/>',maletin:'<rect x="3" y="7.500" width="18" height="12.500" rx="2"/><path d="M8.500 7.500V5.500a1.500 1.500 0 0 1 1.500-1.500h4a1.500 1.500 0 0 1 1.500 1.500v2M3 13h18"/>',check:'<path d="M4.500 12.500l5 5L20 7"/>',papel:'<path d="M6 3h8l5 5v13H6z"/><path d="M13.500 3v5.500H19M9 13h6M9 17h6"/>',pesa:'<path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/>',avion:'<path d="M21 3L3 10.500l7 3.500 3.500 7z"/><path d="M10 14l4.500-4.500"/>',libro:'<path d="M12 6c-2.500-1.800-5.500-2-9-1.500v14c3.500-.5 6.500-.3 9 1.500 2.500-1.800 5.500-2 9-1.500v-14C17.500 4 14.500 4.200 12 6zM12 6v14"/>',diana:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12h.01" stroke-width="3"/>',carro:'<path d="M3 4h2.500l2.300 11h10l2-8H6.300"/><path d="M9.500 19.500h.01M16.500 19.500h.01" stroke-width="3"/>',corazon:'<path d="M12 20S3.500 15 3.500 9a4.500 4.500 0 0 1 8.500-2 4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/>',hoja:'<path d="M5 19c0-9 5-14 15-14 0 10-5 15-13 14M5 19c2-5 5-8 9-10"/>',peli:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.500v5l4.500-2.500z"/>',lista:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',barras:'<path d="M5 20v-7M12 20V5M19 20V10" stroke-width="2.600"/>'};
const REIC=[[/dinero|gasto|ingres|presupuest|ahorr|money|expens|income|budget|saving|argent|depens|revenu|epargn|diners|despes|estalvi|suscrip|subscr|abonn|\brepart/,'dinero','Finanzas'],[/inver|cartera|invest|portfolio|portef|bolsa|accion/,'subida','Finanzas'],[/estudi|examen|exam|univers|studies|etudes|asignat|deadline|entrega|lliuram/,'birrete','Carrera'],[/futuro|future|avenir|\bfutur|trabajo|candidat|job|emploi|practic|applic|master|feina/,'maletin','Carrera'],[/proyecto|project|projet/,'barras','Carrera'],[/habit/,'check','Personal'],[/papel|paper|document/,'papel','Personal'],[/entren|train|gym|deport|sport|\bpeso\b|weight|poids/,'pesa','Personal'],[/viaj|trip|travel|voyag|viatg/,'avion','Personal'],[/lectur|libro|book|livre|llibre|read/,'libro','Personal'],[/objetiv|goal|objecti|meta/,'diana','Personal'],[/compra|shop|course/,'carro','Personal'],[/salud|health|sante|salut|cumple|birth|anniv|anivers/,'corazon','Personal'],[/plant|jardin|garden/,'hoja','Personal'],[/serie|peli|film|movie/,'peli','Personal'],[/hora|hour|heure|tiempo/,'reloj','Personal'],[/recet|recip|recett|menu/,'lista','Personal']];
const autoIc=p=>{const q=llano(p.nombre||'');return REIC.find(([r])=>r.test(q))||[0,'lista','Otros paneles']};
const icoP=(p,t=20)=>{const k=p.ic?.startsWith('i:')?p.ic.slice(2):p.ic?null:autoIc(p)[1];return k&&ICL[k]?`<svg viewBox="0 0 24 24" width="${t}" height="${t}" class="lin" aria-hidden="true">${ICL[k]}</svg>`:`<span class="emoj" aria-hidden="true">${esc(p.ic)}</span>`};
const grupoP=p=>p.gr||tr(autoIc(p)[2]);

// Paneles traídos del panel anterior antes del cambio de aspecto: se les añaden las vistas nuevas una sola vez, sin tocar los apuntes
function alDia(N){const lp=N.L['v-papeleo'];if(lp&&lp.ga===undefined&&N.L['v-gastos'])lp.ga='v-gastos';const P=N.P,pon=(id,f)=>{const p=P['v-'+id];if(p&&!p.v2&&p.bloques.some(b=>String(b.id).startsWith('v-'))){p.v2=1;f(p.bloques,(b,k)=>vista({...vistaTr(b),id:'v-'+k},N))}};
  pon('dinero',(B,v)=>{const i=B.findIndex(b=>b.t==='reparto'),r=B[i];if(!r)return;const g=B.find(b=>b.t==='cifra'&&b.l===r.gl);if(g)B.splice(B.indexOf(g),1);const x=[v({t:'cifra',l:r.l,tit:'Ingresado'},'din20')];if(g)x.push(g);if(!B.some(b=>b.t==='partes'))x.push(v({t:'partes',l:r.l,w:2},'din21'));B.unshift(...x);for(const b of B)if(b.t==='rosca')b.w=2});
  pon('estudios',(B,v)=>{const l=B.find(b=>b.t==='tareas')?.l;if(!l||B.some(b=>b.t==='tiempo'))return;const j=B.findIndex(b=>b.t==='fechas');if(j>=0)B.splice(j,1);const q=B.findIndex(b=>b.t==='rosca');if(q>=0)B.splice(q,1);B.unshift(v({t:'tiempo',l,w:4},'est20'))});
  pon('futuro',(B,v)=>{const j=B.findIndex(b=>b.t==='fechas');if(j>=0&&!B.some(b=>b.t==='tiempo'))B[j]=v({t:'tiempo',l:B[j].l,w:4,tit:'Próximos plazos'},'fut20')})}
