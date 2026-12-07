/* Pruebas sin dependencias: node tests.js; también disponibles desde la app. */
(function(root,factory){
  if(typeof module==='object'&&module.exports){const api=factory(require('./core.js'));module.exports=api;if(require.main===module){const r=api.run();r.forEach(t=>console.log((t.ok?'OK ':'FAIL ')+t.group+' — '+t.name+(t.detail?' — '+t.detail:'')));console.log(`${r.filter(t=>t.ok).length}/${r.length} pruebas correctas`);if(r.some(t=>!t.ok))process.exitCode=1;}}
  else root.JoanTests=factory(root.JoanCore);
})(typeof globalThis!=='undefined'?globalThis:this,function(C){
 'use strict';
 const line=(code='JM-A001',quantity=1,brand='Toyota',model='Corolla',year=2020)=>({codigo:code,cantidad:quantity,marca:brand,modelo:model,anio:year});
 const contact={nombre:'Cliente de prueba',email:'prueba@example.com',telefono:'+1 555 123 4567',notas:''};
 function run(){const results=[];const check=(group,name,fn)=>{try{fn();results.push({group,name,ok:true});}catch(e){results.push({group,name,ok:false,detail:'No se obtuvo el resultado esperado.'});}};
 const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('assert');};
 const rejects=fn=>{let blocked=false;try{fn();}catch(e){if(e instanceof C.OrderError)blocked=true;else throw e;}if(!blocked)throw Error('not blocked');};
 check('Precisión','Pedido pequeño: 3 × 12,90 = 38,70 USD',()=>eq(C.evaluate([line('JM-A001',3)]).totalCents,3870));
 check('Precisión','Múltiples ítems: 2 filtros + 3 bujías = 55,05 USD',()=>eq(C.evaluate([line('JM-A001',2),line('JM-A004',3)]).totalCents,5505));
 check('Precisión','999 unidades: cálculo exacto de 12.887,10 USD',()=>eq(C.evaluate([line('JM-A001',999)]).totalCents,1288710));
 check('Precisión','200 filas repetidas se agrupan y suman exactamente',()=>{let r=C.evaluate(Array.from({length:200},()=>line()));eq(r.lines.length,1);eq(r.totalCents,258000);eq(r.mergedRows,199);});
 check('Precisión','Stock agregado entre dos vehículos: bloqueo de 1.598 unidades',()=>rejects(()=>C.evaluate([line('JM-A001',799),line('JM-A001',799,'Toyota','Yaris')])));
 check('Precisión','Filas repetidas no pueden evadir máximo por vehículo',()=>rejects(()=>C.evaluate([line('JM-A001',600),line('JM-A001',500)])));
 check('Precisión','Límite exacto de stock aceptado; stock + 1 rechazado',()=>{eq(C.evaluate([line('JM-A002',80)]).units,80);rejects(()=>C.evaluate([line('JM-A002',81)]));});
 check('Explicabilidad','Seis pasos, destino fijo y total auditables',()=>{let r=C.evaluate([line()]);eq(r.explanation.length,6);eq(r.destination,'JoanMotors');if(!r.explanation[3].includes(C.money(1290)))throw Error();});
 check('Robustez','Pedido vacío bloqueado',()=>rejects(()=>C.evaluate([])));
 for(const n of [-1,0,1.5,'1e2','2.0','+2','',null,true,Infinity,'999999999999999999999']) check('Robustez',`Cantidad atípica bloqueada: ${String(n)}`,()=>rejects(()=>C.evaluate([line('JM-A001',n)])));
 check('Robustez','Más de 200 filas bloqueadas',()=>rejects(()=>C.evaluate(Array.from({length:201},()=>line()))));
 check('Robustez','Código desconocido y código con etiquetas bloqueados',()=>{rejects(()=>C.evaluate([line('NO-EXISTE')]));rejects(()=>C.evaluate([line('<b>AJENO</b>')]));});
 check('Robustez','Compatibilidad, año vacío y año fuera de rango bloqueados',()=>{rejects(()=>C.evaluate([line('JM-A001',1,'Honda','Civic')]));rejects(()=>C.evaluate([line('JM-A001',1,'Toyota','Corolla','')]));rejects(()=>C.evaluate([line('JM-A001',1,'Toyota','Corolla',1900)]));});
 check('Robustez','Repuesto sin stock no se agrega',()=>rejects(()=>C.evaluate([line('JM-M004',1,'Yamaha','FZ')])));
 check('Robustez','CSV vacío, encabezado incorrecto y comillas abiertas bloqueados',()=>{rejects(()=>C.parseList('','csv'));rejects(()=>C.parseList('codigo,precio\nJM-A001,0','csv'));rejects(()=>C.parseList('codigo,cantidad,marca,modelo,anio\n"JM-A001,1,Toyota,Corolla,2020','csv'));});
 check('Robustez','JSON inválido, null, objeto y campos extras bloqueados',()=>{for(const s of ['{','null','{}',JSON.stringify([{...line(),precio:0}]),JSON.stringify([{...line(),destinatario:'Otro comercio'}])])rejects(()=>C.parseList(s,'json'));});
 check('Robustez','Clave __proto__ y control invisible bloqueados',()=>{rejects(()=>C.parseList('[{"__proto__":{},"codigo":"JM-A001","cantidad":1,"marca":"Toyota","modelo":"Corolla","anio":2020}]','json'));rejects(()=>C.validateContact({...contact,nombre:'Nombre\u0000'}));eq({}.polluted,undefined);});
 check('Robustez','Archivo mayor de 128 KiB bloqueado',()=>rejects(()=>C.parseList(' '.repeat(131073),'csv')));
 check('Robustez','Correo, teléfono y nombre obligatorios',()=>{for(const patch of [{nombre:''},{email:'sin-arroba'},{telefono:'12'},{telefono:'letras'}])rejects(()=>C.validateContact({...contact,...patch}));});
 check('Robustez','Notas con símbolos conservadas como texto, sin evaluar',()=>{const notes='Texto de prueba: <b>revisar</b> & "medidas"';eq(C.validateContact({...contact,notas:notes}).notas,notes);});
 check('Equidad','Manual, CSV y JSON reciben igual precio y reglas',()=>{const a=[line('JM-A001',2)];const csv='codigo,cantidad,marca,modelo,anio\nJM-A001,2,Toyota,Corolla,2020';eq(C.evaluate(a).totalCents,C.evaluate(C.parseList(csv,'csv')).totalCents);eq(C.evaluate(a).totalCents,C.evaluate(C.parseList(JSON.stringify(a),'json')).totalCents);});
 check('Equidad','Mayúsculas y espacios normalizados sin recargos',()=>eq(C.evaluate([line('jm-a001',1,' TOYOTA ',' corolla ')]).totalCents,1290));
 check('Equidad','Nombre, ubicación y dispositivo no alteran el precio',()=>{const a=C.receipt([line()],{...contact,nombre:'Cliente A',ubicacion:'Lugar A',dispositivo:'móvil'});const b=C.receipt([line()],{...contact,nombre:'Cliente B',ubicacion:'Lugar B',dispositivo:'escritorio'});eq(a.totalCents,b.totalCents);eq(a.destination,b.destination);});
 check('Usabilidad','CSV con BOM, CRLF, comillas y separador ; válido',()=>eq(C.parseList('\uFEFFcodigo;cantidad;marca;modelo;anio\r\n"JM-A001";2;Toyota;Corolla;2020\r\n','txt')[0].cantidad,2));
 check('Usabilidad','Importación devuelve filas canónicas reutilizables',()=>{let r=C.parseList(JSON.stringify([line(),line()]),'json');eq(r.length,1);eq(r[0].cantidad,2);C.evaluate(r);});
 check('Usabilidad','Confirmación contiene resumen, contacto y estado simulado',()=>{let r=C.receipt([line()],contact,new Date('2026-12-07T12:00:00Z'),'JM-TEST');eq(r.id,'JM-TEST');eq(r.destination,'JoanMotors');eq(r.contact.nombre,contact.nombre);eq(r.lines.length,1);if(!r.status.includes('SIMULADO'))throw Error();});
 return results;}
 return {run};
});
