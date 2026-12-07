/* JoanMotors — motor de reglas compartido entre interfaz y pruebas. Sin red ni almacenamiento. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JoanCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DESTINATION = 'JoanMotors';
  const LIMITS = Object.freeze({ bytes: 131072, rows: 200, quantity: 999, yearMin: 1980, yearMax: 2027 });
  const catalog = Object.freeze([
    {code:'JM-A001', name:'Filtro de aceite', category:'Auto', price:1290, stock:1500, icon:'filter', fits:[{brand:'Toyota',model:'Corolla',from:2014,to:2024},{brand:'Toyota',model:'Yaris',from:2018,to:2024}]},
    {code:'JM-A002', name:'Pastillas de freno · delanteras', category:'Auto', price:4599, stock:80, icon:'brake', fits:[{brand:'Toyota',model:'Corolla',from:2014,to:2024}]},
    {code:'JM-A003', name:'Filtro de aire', category:'Auto', price:1850, stock:120, icon:'filter', fits:[{brand:'Honda',model:'Civic',from:2016,to:2024}]},
    {code:'JM-A004', name:'Bujía de encendido', category:'Auto', price:975, stock:200, icon:'spark', fits:[{brand:'Toyota',model:'Corolla',from:2014,to:2024},{brand:'Honda',model:'Civic',from:2016,to:2024}]},
    {code:'JM-M001', name:'Kit de arrastre', category:'Moto', price:6250, stock:45, icon:'gear', fits:[{brand:'Yamaha',model:'FZ',from:2015,to:2024}]},
    {code:'JM-M002', name:'Pastillas de freno · moto', category:'Moto', price:2490, stock:160, icon:'brake', fits:[{brand:'Yamaha',model:'FZ',from:2015,to:2024},{brand:'Honda',model:'CB190R',from:2016,to:2024}]},
    {code:'JM-M003', name:'Bujía de encendido · moto', category:'Moto', price:850, stock:500, icon:'spark', fits:[{brand:'Honda',model:'CB190R',from:2016,to:2024}]},
    {code:'JM-M004', name:'Filtro de aire · moto', category:'Moto', price:1599, stock:0, icon:'filter', fits:[{brand:'Yamaha',model:'FZ',from:2015,to:2024}]}
  ].map(p => Object.freeze({...p, fits:Object.freeze(p.fits.map(Object.freeze))})));
  const byCode = new Map(catalog.map(p => [p.code,p]));
  class OrderError extends Error { constructor(message) { super(message); this.name='OrderError'; } }
  const fail = msg => { throw new OrderError(msg); };
  const normalize = value => String(value).normalize('NFKC').toLocaleLowerCase('es').trim();
  function text(value, label, max, required=true) {
    if (typeof value !== 'string') fail(`${label}: debe ser texto.`);
    const clean = value.normalize('NFKC').trim();
    if (required && !clean) fail(`${label}: es obligatorio.`);
    if (clean.length > max) fail(`${label}: máximo ${max} caracteres.`);
    if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/u.test(clean)) fail(`${label}: contiene caracteres de control no permitidos.`);
    return clean; // El texto se muestra con textContent; nunca se interpreta como HTML.
  }
  function integer(value,label,min,max) {
    if (typeof value !== 'number' && typeof value !== 'string') fail(`${label}: introduce un número entero.`);
    if (typeof value === 'string' && !/^[0-9]+$/.test(value.trim())) fail(`${label}: usa solo dígitos, sin signos ni decimales.`);
    const n = Number(value);
    if (!Number.isSafeInteger(n) || n < min || n > max) fail(`${label}: debe ser un entero entre ${min} y ${max}.`);
    return n;
  }
  const fields = ['codigo','cantidad','marca','modelo','anio'];
  function normalizeLine(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail('Cada ítem debe ser un objeto con los cinco campos de la plantilla.');
    if (Object.keys(raw).length !== fields.length || !fields.every(k => Object.prototype.hasOwnProperty.call(raw,k))) fail('Usa únicamente codigo, cantidad, marca, modelo y anio; no se aceptan precios ni destinatarios externos.');
    const code=text(raw.codigo,'Código',20).toUpperCase();
    const p=byCode.get(code); if (!p) fail(`Código ${code}: no existe en el catálogo JoanMotors.`);
    const quantity=integer(raw.cantidad,'Cantidad',1,LIMITS.quantity);
    const brand=text(raw.marca,'Marca',40), model=text(raw.modelo,'Modelo',60);
    const year=integer(raw.anio,'Año',LIMITS.yearMin,LIMITS.yearMax);
    const fit=p.fits.find(f => normalize(f.brand)===normalize(brand) && normalize(f.model)===normalize(model) && year>=f.from && year<=f.to);
    if (!fit) fail(`${code}: no hay compatibilidad confirmada para ${brand} ${model} ${year}. Revisa las aplicaciones del catálogo.`);
    return {codigo:code,cantidad:quantity,marca:fit.brand,modelo:fit.model,anio:year};
  }
  const lineKey = l => [l.codigo,l.marca,l.modelo,l.anio].join('|');
  function evaluate(input) {
    if (!Array.isArray(input) || !input.length) fail('Agrega al menos un repuesto al pedido.');
    if (input.length > LIMITS.rows) fail(`Máximo ${LIMITS.rows} filas por pedido.`);
    const merged=new Map();
    input.forEach((raw,i) => {
      let l; try {l=normalizeLine(raw);} catch(e) {if(e instanceof OrderError) fail(`Ítem ${i+1}: ${e.message}`); throw e;}
      const k=lineKey(l), previous=merged.get(k);
      if (previous) { previous.cantidad+=l.cantidad; if(previous.cantidad>LIMITS.quantity) fail(`${l.codigo}: las filas repetidas superan ${LIMITS.quantity} unidades para el mismo vehículo.`); }
      else merged.set(k,{...l});
    });
    const demand=new Map();
    for(const l of merged.values()) demand.set(l.codigo,(demand.get(l.codigo)||0)+l.cantidad);
    for(const [code,n] of demand) {const p=byCode.get(code); if(n>p.stock) fail(`${code}: solicitas ${n} unidades y hay ${p.stock} disponibles en la demostración.`);}
    let total=0, units=0;
    const lines=Array.from(merged.values(), l => {
      const p=byCode.get(l.codigo), subtotal=p.price*l.cantidad;
      if(!Number.isSafeInteger(subtotal)) fail('El importe excede el límite permitido.');
      total+=subtotal; units+=l.cantidad;
      return {...l,name:p.name,priceCents:p.price,subtotalCents:subtotal,stock:p.stock};
    });
    if(!Number.isSafeInteger(total)) fail('El total excede el límite permitido.');
    return {destination:DESTINATION,currency:'USD',lines,totalCents:total,units,originalRows:input.length,mergedRows:input.length-lines.length,
      explanation:[
        `Revisamos ${input.length} filas: códigos del catálogo, cantidades enteras de 1 a ${LIMITS.quantity} y años entre ${LIMITS.yearMin} y ${LIMITS.yearMax}.`,
        `Confirmamos marca, modelo y año con las aplicaciones de ejemplo de cada repuesto. Si no coinciden, el pedido se bloquea; no adivinamos compatibilidad.`,
        `Agrupamos ${input.length-lines.length} filas repetidas del mismo repuesto y vehículo. Sumamos la demanda del mismo código entre todos los vehículos antes de comprobar stock.`,
        `Calculamos cada subtotal como precio del catálogo × cantidad, usando centavos enteros. Sumamos los subtotales: ${money(total)}.`,
        `El importe corresponde solo a repuestos. No incluimos envío ni impuestos; no se han cotizado. No aplicamos descuentos ni recargos personales.`,
        `El destinatario está fijado en ${DESTINATION}. La simulación genera una confirmación local, sin red, pagos, reserva de stock ni transmisión de datos.`
      ]};
  }
  function validateContact(raw) {
    const name=text(raw.nombre,'Nombre',80), email=text(raw.email,'Correo',120), phone=text(raw.telefono,'Teléfono',30), notes=text(raw.notas||'','Notas',600,false);
    if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) fail('Correo: introduce una dirección válida.');
    if(!/^\+?[0-9 ()-]+$/.test(phone) || phone.replace(/\D/g,'').length<7 || phone.replace(/\D/g,'').length>15) fail('Teléfono: usa entre 7 y 15 dígitos; puedes incluir +, espacios, paréntesis o guiones.');
    return {nombre:name,email,telefono:phone,notas:notes};
  }
  function csvRecords(source,delimiter) {
    const rows=[]; let row=[],cell='',quoted=false,closed=false;
    const pushCell=()=>{row.push(cell);cell='';closed=false;};
    const pushRow=()=>{pushCell(); if(row.some(v=>v.trim()!=='')) rows.push(row); row=[]; if(rows.length>LIMITS.rows+1) fail(`Máximo ${LIMITS.rows} filas de datos.`);};
    for(let i=0;i<source.length;i++) {
      const c=source[i];
      if(quoted) {if(c==='"') {if(source[i+1]==='"') {cell+='"';i++;} else {quoted=false;closed=true;}} else cell+=c;}
      else if(c==='"') {if(cell || closed) fail('CSV: comillas mal colocadas.'); quoted=true;}
      else if(c===delimiter) pushCell();
      else if(c==='\n' || c==='\r') {if(c==='\r' && source[i+1]==='\n') i++;pushRow();}
      else {if(closed) fail('CSV: hay caracteres después de una comilla de cierre.');cell+=c;}
    }
    if(quoted) fail('CSV: falta cerrar una comilla.');
    if(cell || row.length || closed) pushRow();
    return rows;
  }
  function parseList(source,extension) {
    if(typeof source!=='string') fail('El contenido del archivo no es texto.');
    if(new TextEncoder().encode(source).length>LIMITS.bytes) fail('El archivo excede 128 KiB.');
    source=source.replace(/^\uFEFF/,'');
    if(!source.trim()) fail('El listado está vacío.');
    if(source.includes('\uFFFD')) fail('Usa un archivo de texto codificado en UTF-8.');
    let rows;
    if(extension==='json') {
      try {rows=JSON.parse(source);} catch(_) {fail('JSON no válido: revisa comas, comillas y corchetes.');}
    } else if(extension==='csv' || extension==='txt') {
      const header=source.split(/\r?\n/)[0];
      const sep=header.includes(';')?';':',';
      const records=csvRecords(source,sep);
      if(!records.length || records[0].length!==fields.length || records[0].some((v,i)=>v.trim().toLowerCase()!==fields[i])) fail('Encabezado requerido: codigo,cantidad,marca,modelo,anio (también se permite ;).');
      rows=records.slice(1).map((r,i)=>{if(r.length!==fields.length) fail(`Fila ${i+2}: se esperan cinco columnas.`);return Object.fromEntries(fields.map((f,j)=>[f,r[j].trim()]));});
    } else fail('Formato no admitido. Usa CSV, TXT delimitado o JSON.');
    const checked=evaluate(rows);
    return checked.lines.map(l=>({codigo:l.codigo,cantidad:l.cantidad,marca:l.marca,modelo:l.modelo,anio:l.anio}));
  }
  function money(cents) {return new Intl.NumberFormat('es',{style:'currency',currency:'USD',currencyDisplay:'code',minimumFractionDigits:2}).format(cents/100);}
  function receipt(lines,contact,now=new Date(),id) {
    const order=evaluate(lines), customer=validateContact(contact);
    return {id:id || 'JM-DEMO-'+now.getTime(),status:'SIMULADO — no enviado realmente',createdAt:now.toISOString(),...order,contact:customer};
  }
  return Object.freeze({DESTINATION,LIMITS,catalog,OrderError,text,integer,normalizeLine,lineKey,evaluate,validateContact,parseList,money,receipt});
});
