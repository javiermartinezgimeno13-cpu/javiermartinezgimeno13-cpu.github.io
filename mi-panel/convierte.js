// Convierte los datos del panel personal anterior en paneles, listas y apuntes. Los identificadores son fijos: repetirlo no duplica nada.
function convierte(V){const P={},L={},F={};let o=Date.now();const h=hoy(),di=(id,n,c,vs)=>P['v-'+id]={nombre:tr(n),c,o:o++,v2:1,bloques:vs};
  const li=(id,n,cs)=>{const i='v-'+id;L[i]={nombre:tr(n),campos:camposTr(cs),o:o++};return i},fi=(l,id,v,t)=>{const x=normaFila(L[l],v);if(Object.keys(x).length)F[l+'-'+id]={l,v:x,o:t??o++}};
  const vis=(b,k)=>vista({...vistaTr(b),id:'v-'+k},{L}),op=(a,...x)=>[...new Set([...a,...x.filter(Boolean)])].slice(0,14),con=(p,vs)=>vs.map((b,i)=>vis(b,p+i));
  const aj=V.ajustes.find(x=>x.id==='dinero')||{},ca=V.ajustes.find(x=>x.id==='cartera')||{},ks=['gastos','inversion','reserva'],N={gastos:'Gastos',inversion:'Inversión',reserva:'Reserva',fuera:'Fuera'},D0={gastos:60,inversion:20,reserva:20},pc=aj.pct||D0;
  // Dinero
  const cat=[...V.categorias].sort((a,b)=>(a.orden||0)-(b.orden||0)),cn=id=>cat.find(c=>c.id===id)?.nombre;
  {const a=li('ingresos','Ingresos',[{n:'Concepto',t:'texto'},{n:'Importe',t:'dinero'},{n:'Fecha',t:'fecha'}]),g=li('gastos','Gastos',[{n:'Concepto',t:'texto'},{n:'Importe',t:'dinero'},{k:'categoria',n:'Categoría',t:'opcion',op:op(cat.map(c=>c.nombre))},{n:'Fecha',t:'fecha'}]),m=li('mov','Movimientos',[{n:'Concepto',t:'texto'},{n:'Importe',t:'dinero'},{n:'Sale de',t:'opcion',op:ks.map(k=>N[k])},{n:'Va a',t:'opcion',op:[...ks,'fuera'].map(k=>N[k])},{n:'Fecha',t:'fecha'}]);
   const tr_=[];let ul='';for(const x of[...V.ingresos].sort((a,b)=>(a.fecha||'')<(b.fecha||'')?-1:1)){const p=ks.map(k=>+(x.pct||D0)[k]||0),j=JSON.stringify(p),t=o++;if(j!==ul){tr_.push({t:tr_.length?t:0,p});ul=j}fi(a,x.id,{concepto:x.concepto,importe:x.importe,fecha:x.fecha},t)}
   const act=ks.map(k=>+pc[k]||0);if(JSON.stringify(act)!==ul)tr_.push({t:tr_.length?o++:0,p:act});
   for(const x of V.gastos)fi(g,x.id,{concepto:cn(x.cat)||x.cat,importe:x.importe,categoria:cn(x.cat),fecha:x.mes===h.slice(0,7)?h:masDias(masMes(x.mes,1)+'-01',-1)});
   for(const x of V.movimientos)fi(m,x.id,{concepto:x.nota,importe:x.importe,sale_de:tr(N[x.de]||''),va_a:tr(N[x.a]||'Fuera'),fecha:x.fecha});
   const vs=[{t:'cifra',l:a,tit:'Ingresado'},{t:'cifra',l:g,tit:'Gastado'},{t:'partes',l:a,w:2},{t:'reparto',l:a,l2:m,gl:g,gi:0,w:2,rep:ks.map(k=>({n:N[k],p:+pc[k]||0,i:+(aj.inicial||{})[k]||0})),tr:tr_},{t:'rosca',l:g,tit:'En qué gastas',w:2},{t:'lista',l:g,w:2},{t:'lista',l:a},{t:'lista',l:m}];
   const lim=cat.filter(c=>+c.presupuesto>0);if(lim.length){const q=li('limites','Límites al mes',[{n:'Categoría',t:'texto'},{n:'Límite',t:'dinero'}]);lim.forEach(c=>fi(q,c.id,{categoria:c.nombre,limite:c.presupuesto}));vs.push({t:'lista',l:q,w:4})}
   di('dinero','Dinero','rosa',con('din',vs))}
  // Inversiones
  {const p=li('pos','Posiciones',[{n:'Nombre',t:'texto'},{n:'Tipo',t:'opcion',op:['Fondo','ETF','Acción','Bono','Depósito','Cripto','Otro']},{n:'Aportado',t:'dinero'},{n:'Valor',t:'dinero'},{n:'Actualizado',t:'fecha'}]),q=li('hist','Historial',[{n:'Fecha',t:'fecha'},{n:'Valor',t:'dinero'},{n:'Aportado',t:'dinero'}]);
   for(const x of V.posiciones)fi(p,x.id,{nombre:x.nombre,tipo:tr(x.tipo||''),aportado:x.aportado,valor:x.valor,actualizado:x.visto});
   for(const[f,x]of Object.entries(ca.puntos||{}))fi(q,f,{fecha:f,valor:x.v,aportado:x.a});
   di('inversiones','Inversiones','azul',con('inv',[{t:'cifra',l:p,y:'valor',p:'todo',tit:'Valor de la cartera'},{t:'cifra',l:p,y:'aportado',p:'todo',tit:'Total aportado'},{t:'rosca',l:p,y:'valor',x:'tipo',p:'todo',w:2},{t:'cartera',l:p,l2:q},{t:'linea',l:q,a:'ultimo',y:'valor',y2:'aportado',w:4,tit:'Evolución de tu cartera'}]))}
  const fe=x=>!x.fecha?undefined:x.aprox?masDias(masMes(x.fecha.slice(0,7),1)+'-01',-1):x.fecha,nt=x=>[x.nota,x.aprox?tr('Fecha aproximada: solo se sabe el mes.'):''].filter(Boolean).join('\n');
  // Estudios
  {const t=li('tareas','Fechas y tareas',[{n:'Qué',t:'texto'},{n:'Tipo',t:'opcion',op:op(['Examen','Entrega','Tarea','Hito'],...V.tareas.map(x=>x.tipo))},{n:'Asignatura',t:'texto'},{n:'Fecha',t:'fecha'},{n:'Nota',t:'texto'},{n:'Hecho',t:'si'}]);
   for(const x of V.tareas)fi(t,x.id,{que:x.titulo,tipo:tr(x.tipo||''),asignatura:x.asignatura,fecha:fe(x),nota:nt(x),hecho:!!x.hecho});
   di('estudios','Estudios','violeta',con('est',[{t:'tiempo',l:t,w:4},{t:'tareas',l:t},{t:'calendario',l:t}]))}
  // Futuro
  {const E=['Idea','Preparando','Enviada','En proceso','Oferta','Aceptada','Descartada'],f=li('futuro','Opciones de futuro',[{n:'Nombre',t:'texto'},{n:'Tipo',t:'opcion',op:op(['Máster','Prácticas','Trabajo','Curso','Certificado'],...V.futuro.map(x=>x.tipo))},{n:'Estado',t:'opcion',op:op(E,...V.futuro.map(x=>x.estado))},{n:'Plazo',t:'fecha'},{n:'Nota',t:'texto'}]);
   for(const x of V.futuro)fi(f,x.id,{nombre:x.nombre,tipo:tr(x.tipo||''),estado:tr(x.estado||''),plazo:fe(x),nota:nt(x)});
   const vs=[{t:'tablero',l:f,x:'estado'},{t:'tiempo',l:f,w:4,tit:'Próximos plazos'}];if(V.futuro.some(x=>x.docs?.length)){const d=li('docs','Documentos y pasos',[{n:'Qué',t:'texto'},{n:'Para',t:'texto'},{n:'Hecho',t:'si'}]);for(const x of V.futuro)(x.docs||[]).forEach((q,i)=>fi(d,x.id+'-'+i,{que:q.t,para:x.nombre,hecho:!!q.ok}));vs.push({t:'tareas',l:d})}else vs.push({t:'lista',l:f});
   di('futuro','Futuro','ambar',con('fut',vs))}
  // Hábitos y objetivos
  {const a=li('habitos','Hábitos',[{n:'Hábito',t:'texto'},{n:'Veces por semana',t:'numero'},{n:'Días',t:'dias'}]),b=li('objetivos','Objetivos',[{n:'Objetivo',t:'texto'},{n:'Llevo',t:'numero'},{n:'Meta',t:'numero'},{n:'Unidad',t:'texto'}]);
   for(const x of[...V.habitos].sort((a,b)=>(a.orden||0)-(b.orden||0)))fi(a,x.id,{habito:x.nombre,veces_por_semana:x.meta,dias:x.dias||[]});for(const x of V.objetivos)fi(b,x.id,{objetivo:x.nombre,llevo:x.actual,meta:x.meta,unidad:x.unidad});
   di('habitos','Hábitos','verde',con('hab',[{t:'habitos',l:a,w:4},{t:'progreso',l:b,w:4}]))}
  // Papeleo
  {const p=li('papeleo','Papeleo',[{n:'Nombre',t:'texto'},{n:'Tipo',t:'opcion',op:['Suscripción','Documento','Compra','Viaje']},{n:'Importe',t:'dinero'},{n:'Se paga',t:'opcion',op:['Cada mes','Cada 3 meses','Cada año']},{n:'Fecha',t:'fecha'},{n:'Hecho',t:'si'}]);L[p].rep='se_paga';L[p].ga='v-gastos';
   for(const x of V.papeleo)fi(p,x.id,{nombre:x.nombre,tipo:tr(x.tipo||''),importe:x.importe,se_paga:x.tipo==='Suscripción'?tr({mensual:'Cada mes',trimestral:'Cada 3 meses',anual:'Cada año'}[x.cada]||''):undefined,fecha:x.fecha,hecho:!!x.hecho});
   di('papeleo','Papeleo','naranja',con('pap',[{t:'fechas',l:p},{t:'calendario',l:p},{t:'tabla',l:p}]))}
  return{P,L,F}}
