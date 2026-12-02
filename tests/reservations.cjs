const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, '..', 'reservas-restaurante.html'), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
function submit(patch) {
  let handler, saved;
  const status = {classList:{add(){}}, textContent:''}, button = {};
  const form = {elements:{date:{}}, reportValidity:()=>true, addEventListener:(_, fn)=>handler=fn, querySelector:()=>button};
  class Clock extends Date { constructor(...args) {super(...(args.length ? args : ['2026-11-27T21:00:00Z']));} static now(){return new Clock().getTime();} }
  const data = {name:'Cliente de prueba', phone:'70000000', email:'', date:'2026-11-28', time:'11:00', guests:'2', note:'', ...patch};
  vm.runInNewContext(script, {URL,URLSearchParams,Date:Clock,Intl,location:{href:'http://localhost/reservas-restaurante.html',search:''},document:{querySelector:s=>s==='#reservation-form'?form:s==='#reserve-status'?status:{}},localStorage:{getItem:()=>null,setItem:(_,v)=>saved=JSON.parse(v)},NexoSector:{day:()=> '2026-11-27',seed:()=>({next:10,reservations:[]})},FormData:class{constructor(){return Object.entries(data)}}});
  handler({preventDefault(){}});
  return {saved,status,button};
}
for (const patch of [{name:'   '},{phone:'   '},{guests:'9'},{guests:'1.5'},{date:'2026-11-26'},{date:'2027-02-30'},{time:'03:00'},{date:'2026-11-27',time:'14:00'}]) {
  const r=submit(patch); assert.equal(r.saved,undefined); assert(r.status.textContent);
}
const success=submit({});
assert.equal(success.saved.reservations.length,1);
assert.equal(success.saved.reservations[0].status,'Pendiente de confirmar');
assert.equal(success.button.disabled,true);
console.log('PASS reservas web: 8 entradas invalidas rechazadas y solicitud valida guardada.');
