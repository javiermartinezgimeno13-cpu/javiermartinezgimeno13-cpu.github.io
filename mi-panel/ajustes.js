// Idioma, región y apariencia. Se guarda en este dispositivo.
const IDI={es:'Español',en:'English',fr:'Français',ca:'Valencià / Català'},LOCS={es:'es-ES',en:'en-GB',fr:'fr-FR',ca:'ca-ES'},MON=['EUR','USD','GBP','CHF','MXN','ARS','COP','CLP','PEN','UYU','BRL','CAD','AUD','JPY','MAD','SEK','PLN'];
const AJ0={idioma:'',moneda:'EUR',semana:1,tema:'oscuro',tono:'neutro',acento:'rosa',tarjeta:'degradado',esquinas:'redondas',texto:'normal',espacio:'comodo',letra:'moderna',avisos:0,antes:1,hora:9,habitos:0,horaH:20};
const TON={neutro:null,puro:'puro',noche:'#2f5bea',bosque:'#12805a',ciruela:'#a13a92',arena:'#c8862f'},TXT={pequeno:.92,normal:1,grande:1.14,enorme:1.3};
const LET={moderna:"Geist,system-ui,sans-serif",sistema:"system-ui,-apple-system,Roboto,sans-serif",redonda:"ui-rounded,'SF Pro Rounded',Nunito,system-ui,sans-serif",clasica:"ui-serif,Georgia,'Times New Roman',serif"};
const ESTILOS=[['Estudio',{tema:'oscuro',tono:'neutro',acento:'rosa',tarjeta:'degradado',esquinas:'redondas',letra:'moderna'}],['Papel',{tema:'claro',tono:'neutro',acento:'azul',tarjeta:'liso',esquinas:'redondas',letra:'moderna'}],['Noche',{tema:'oscuro',tono:'noche',acento:'cian',tarjeta:'degradado',esquinas:'redondas',letra:'redonda'}],['Arena',{tema:'claro',tono:'arena',acento:'naranja',tarjeta:'degradado',esquinas:'suaves',letra:'clasica'}],['Bosque',{tema:'oscuro',tono:'bosque',acento:'lima',tarjeta:'liso',esquinas:'suaves',letra:'moderna'}],['Tinta',{tema:'oscuro',tono:'puro',acento:'gris',tarjeta:'borde',esquinas:'rectas',letra:'sistema'}]];
if(typeof window!=='undefined')window.VERSION='1.0';let AJ={...AJ0};{let g={};try{g=JSON.parse(localStorage.getItem('mis-paneles-ajustes')||'{}')||{}}catch{}for(const k in AJ0)if(typeof g[k]===typeof AJ0[k])AJ[k]=g[k];
 if(!IDI[AJ.idioma]){const n=(typeof navigator==='undefined'?['es']:navigator.languages||['es']).map(x=>x.slice(0,2));AJ.idioma=n.find(x=>IDI[x])||(n.some(x=>['gl','eu','pt'].includes(x))?'es':'en')}if(!MON.includes(AJ.moneda))AJ.moneda='EUR'}
const LG=()=>AJ.idioma,LC=()=>LOCS[AJ.idioma];
const DIC={en:{},fr:{},ca:{}};
function tr(s,v){let t=LG()==='es'?s:DIC[LG()][s];if(t===undefined){(tr.falta=tr.falta||new Set()).add(s);t=s}
  return v?t.replace(/\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}/g,(_,k,a,b)=>a===undefined?v[k]??'':(LG()==='fr'?Math.abs(v[k])<2:v[k]===1)?a:b):t}
const lz=o=>new Proxy(o,{get:(t,k)=>typeof t[k]==='string'?tr(t[k]):t[k]});
const COL={rosa:'#f0479c',azul:'#4a8bf0',ambar:'#c98a08',violeta:'#8d78ee',verde:'#0aa58c',naranja:'#e76624',rojo:'#e5544f',lima:'#7da81a',cian:'#0e9fc6',gris:'#8b8f98'},PAL=Object.values(COL).slice(0,6);
const NCOL=lz({rosa:'Rosa',azul:'Azul',ambar:'Ámbar',violeta:'Violeta',verde:'Verde',naranja:'Naranja',rojo:'Rojo',lima:'Lima',cian:'Cian',gris:'Gris'});
const colOk=c=>typeof c==='string'&&(Object.hasOwn(COL,c)||/^#[0-9a-f]{6}$/i.test(c)),col=c=>Object.hasOwn(COL,c)?COL[c]:colOk(c)?c:COL.rosa;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mez=(a,b,p)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*p).toString(16).padStart(2,'0')).join('')};
const lum=h=>{const[r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},sobre=h=>lum(h)>.179?'#101010':'#ffffff';
const cs=c=>`--c:${col(c)};--on:${sobre(col(c))}`;
const OSC={bg:'#101010',sur:'#181818',s2:'#232323',s3:'#1d1d1d',hov:'#2a2a2a',line:'#2c2c2c',bor:'#3d3d3d',bor2:'#6b6b6b',inp:'#121212',pop:'#1e1e1e',bar:'#2e2e2e'},CLA={bg:'#f4f4f5',sur:'#ffffff',s2:'#e9e9ec',s3:'#ffffff',hov:'#ededf0',line:'#e2e2e6',bor:'#d3d3d9',bor2:'#84848c',inp:'#ffffff',pop:'#ffffff',bar:'#e3e3e8'};
let V={};const mqo=typeof matchMedia==='function'?matchMedia('(prefers-color-scheme: dark)'):{matches:true};
function tema(a){const os=a.tema==='auto'?mqo.matches:a.tema!=='claro',b={...(os?OSC:CLA)},t=TON[a.tono];
  if(t==='puro')Object.assign(b,os?{bg:'#000000',sur:'#0b0b0b',s2:'#1a1a1a',s3:'#121212',inp:'#000000',pop:'#131313'}:{bg:'#ffffff',sur:'#ffffff'});else if(t)for(const k in b)b[k]=mez(b[k],t,os?.13:['sur','s3','inp','pop'].includes(k)?.025:.11);
  return{...b,os,ink:os?'#f5f5f5':'#161616',soft:os?'#acacac':'#5b5b62',inv:os?'#ffffff':'#161616',invt:os?'#101010':'#ffffff',...(os?{good:'#7fe3b8',goodb:'#143528',warn:'#ffcf7a',warnb:'#3b2c10',bad:'#ffaca5',badb:'#421b19',avb:'#2b1f0d',avl:'#574118',som:'#000000aa'}:{good:'#0b6241',goodb:'#d9f3e6',warn:'#6f4a00',warnb:'#fcecc7',bad:'#9c2318',badb:'#fde2df',avb:'#fdf4df',avl:'#ecd49b',som:'#1c1c2826'})}}
function aplicaAj(){V=tema(AJ);const r=document.documentElement,s=r.style;for(const k in V)if(k!=='os')s.setProperty('--'+k,V[k]);s.colorScheme=V.os?'dark':'light';r.lang=LG();
  s.setProperty('--fu',LET[AJ.letra]||LET.moderna);s.fontSize=(TXT[AJ.texto]||1)*100+'%';for(const k of['tarjeta','esquinas','espacio'])r.dataset[k]=AJ[k];r.dataset.os=V.os?1:0;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',V.bg);document.title=tr('Mi panel');window.NATIVO?.tema?.(V)}
function ponAj(x){Object.assign(AJ,x);try{localStorage.setItem('mis-paneles-ajustes',JSON.stringify(AJ))}catch(e){console.error(e)}window.LOCAL?.avisaAj?.();aplicaAj()}
