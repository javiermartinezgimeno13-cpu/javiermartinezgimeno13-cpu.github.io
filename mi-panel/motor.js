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
const VIS_ES={cifra:'Cifra',linea:'Línea',barras:'Barras',rosca:'Rosca',fechas:'Cuenta atrás',tareas:'Tareas',habitos:'Hábitos',progreso:'Progreso',tablero:'Tablero',calendario:'Calendario',tabla:'Tabla',reparto:'Reparto',cartera:'Cartera',lista:'Lista',nota:'Nota'},VIS=lz(VIS_ES);
function encaja(l){
  const c=l.campos,n=c.filter(esN),f=c.some(x=>x.t==='fecha'),o=c.filter(x=>x.t==='opcion'),s=c.some(x=>x.t==='si'),d=c.some(x=>x.t==='dias'),r=[];
  const est=o.some(x=>RE_EST.test(x.n)),meta=n.length>1&&n.some(x=>RE_META.test(x.n));
  const di=c.filter(x=>x.t==='dinero');if(di.some(x=>RE_VAL.test(x.n))&&di.some(x=>RE_APO.test(x.n)))r.push(['cartera',95]);else if(di.length>1)r.push(['cartera',12]);if(di.length&&f)r.push(['reparto',RE_ING.test(l.nombre)?86:10]);
  if(d)r.push(['habitos',100]);if(meta)r.push(['progreso',92]);if(est)r.push(['tablero',90]);if(s)r.push(['tareas',88]);
  if(f&&n.length)r.push(['linea',84]);if(f)r.push(['fechas',n.length?20:82],['calendario',n.length?22:74]);
  if(o.length&&n.length)r.push(['rosca',80]);if(n.length)r.push(['cifra',76],['barras',f||o.length?70:62]);
  if(o.length&&!est)r.push(['tablero',30]);if(o.length&&!n.length)r.push(['rosca',36],['barras',34]);if(n.length>1&&!meta)r.push(['progreso',28]);
  r.push(['lista',50],['tabla',18]);if(!n.length)r.push(['cifra',24]);
  return r.sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
const ANCHO={cifra:1,rosca:1,progreso:2,linea:2,barras:2,fechas:2,tareas:2,habitos:2,lista:2,tablero:4,nota:2,calendario:2,tabla:4,reparto:2,cartera:4};
function automaticas(lid,l){ // conjunto inicial de vistas para una lista
  const e=encaja(l),v=[],n=prim(l,esN);if(['habitos','progreso','cartera'].includes(e[0]))return[e[0]].map(t=>vista({t,l:lid,w:4},{L:{...S.L,[lid]:l}}));if(n&&!e.includes('habitos')&&e[0]!=='progreso')v.push('cifra');
  for(const t of e)if(v.length<4&&!v.includes(t)&&t!=='lista'&&t!=='cifra'&&t!=='tabla'&&t!=='reparto'&&t!=='cartera'&&!(t==='calendario'&&n)&&!(t==='barras'&&v.length>2)&&!(t==='fechas'&&v.includes('tareas'))&&!(['tablero','rosca','barras','progreso','fechas'].includes(t)&&e.indexOf(t)>4))v.push(t);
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
  const c=campo(l,r.y);r.tit=String(b.tit||(t==='cifra'?(r.a==='cuenta'?l.nombre:c?.n||l.nombre):t==='linea'?tr('Evolución'):t==='rosca'||t==='barras'?(campo(l,r.x)?tr('Por {x}',{x:campo(l,r.x).n.toLowerCase()}):VIS[t]):t==='fechas'?tr('Lo próximo'):t==='calendario'?tr('Calendario'):t==='reparto'?tr('Reparto'):t==='cartera'?tr('Cartera'):l.nombre)).slice(0,60);return r}
// Reparte el ancho para que ninguna fila deje huecos
function encajaAncho(ws,n){const r=ws.map(w=>Math.min(w,n));let u=0;r.forEach((w,i)=>{if(u+w>n){r[i-1]+=n-u;u=0}u+=w;if(u===n)u=0});if(u&&r.length)r[r.length-1]+=n-u;return r}

// ---- Cálculo ----
function rango(p,atras=0){const h=hoy();if(p==='mes'){const m=masMes(h.slice(0,7),-atras);return[m+'-01',masDias(masMes(m,1)+'-01',-1)]}if(p==='semana'){const l=masDias(lunes(h),-7*atras);return[l,masDias(l,6)]}if(p==='anio'){const a=+h.slice(0,4)-atras;return[a+'-01-01',a+'-12-31']}return null}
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
  v:[{t:'reparto',li:0,li2:2,gli:1,w:2,rep:[{n:'Gastos',p:60},{n:'Inversión',p:20},{n:'Reserva',p:20}]},{t:'rosca',li:1,tit:'En qué gastas'},{t:'cifra',li:1,tit:'Gastado'},{t:'lista',li:0},{t:'lista',li:1},{t:'lista',li:2,w:4}]},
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
function repCalc(b,st=S){const L=st.L[b.l],r=b.rep.map(x=>({n:x.n,p:x.p,ent:x.i||0,sal:0})),fs=l=>Object.values(st.F).filter(f=>f.l===l);
  for(const f of fs(b.l))if(typeof f.v[b.y]==='number')parte(f.v[b.y],tramo(b,f.o)).forEach((x,i)=>{if(r[i])r[i].ent+=x});
  const m=st.L[b.l2];if(m){const y=m.campos.find(c=>c.t==='dinero')?.k,[de,a]=m.campos.filter(c=>c.t==='opcion').map(c=>c.k);for(const f of fs(b.l2)){const n=f.v[y];if(typeof n!=='number')continue;const x=r.find(q=>mismo(q.n,f.v[de])),z=r.find(q=>mismo(q.n,f.v[a]));if(x===z)continue;if(x)x.sal+=n;if(z)z.ent+=n}}
  const g=st.L[b.gl];if(g){const y=g.campos.find(c=>c.t==='dinero')?.k;for(const f of fs(b.gl))if(typeof f.v[y]==='number')r[b.gi].sal+=f.v[y]}
  return r.map(x=>({...x,ent:r2(x.ent),sal:r2(x.sal),q:r2(x.ent-x.sal)}))}
// Cada día que cambia una cartera se guarda su valor en el historial
function historia(A,N){for(const p of Object.values(N.P))for(const b of p.bloques){if(b.t!=='cartera'||!N.L[b.l2])continue;const mia=X=>JSON.stringify(Object.entries(X.F).filter(([,f])=>f.l===b.l).map(([i,f])=>[i,f.v[b.y],f.v[b.z]]).sort());if(mia(A)===mia(N)||!Object.keys(A.L).includes(b.l))continue;
  const h=N.L[b.l2],d=fecha(h)?.k,y=h.campos.find(c=>c.t==='dinero'&&RE_VAL.test(c.n))?.k,z=h.campos.find(c=>c.t==='dinero'&&RE_APO.test(c.n))?.k;if(!d||!y)continue;const fs=Object.values(N.F).filter(f=>f.l===b.l),t=hoy(),ya=Object.entries(N.F).find(([,f])=>f.l===b.l2&&f.v[d]===t);
  const v={...(ya?.[1].v||{}),[d]:t,[y]:calcula(fs,N.L[b.l],b.y,'suma')};if(z)v[z]=calcula(fs,N.L[b.l],b.z,'suma');N.F[ya?ya[0]:'h'+b.l2+t.replace(/-/g,'')]={l:b.l2,v,o:ya?.[1].o??Date.now()}}}
// Listas con pagos que se repiten: la fecha pasada salta a la siguiente
function renueva(N){const h=hoy();for(const[i,l]of Object.entries(N.L)){if(!l.rep)continue;const c=campo(l,l.rep),d=fecha(l);if(!c?.op||!d)continue;for(const f of Object.values(N.F)){if(f.l!==i||!f.v[d.k]||f.v[d.k]>=h)continue;const n=[1,3,12][c.op.indexOf(f.v[c.k])];if(!n)continue;const o=dt(f.v[d.k]);let k=0,x=o;while(iso(x)<h&&k<2400){k+=n;x=new Date(o.getFullYear(),o.getMonth()+k,1);x.setDate(Math.min(o.getDate(),new Date(x.getFullYear(),x.getMonth()+1,0).getDate()))}f.v[d.k]=iso(x)}}}
