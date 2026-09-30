import { test } from 'node:test';
import assert from 'node:assert/strict';
import { operationInput } from './lib/operation-validation.ts';
import { csvCell } from './lib/csv.ts';
const id='12345678-1234-1234-1234-123456789012';
function form(operation:string,fields:Record<string,string>={}){const f=new FormData();for(const [k,v] of Object.entries({target:id,operation,...fields}))f.set(k,v);return f;}
test('rejects unknown commands and malformed IDs',()=>{assert.throws(()=>operationInput(form('billing.activate')));assert.throws(()=>operationInput(form('cycle.start',{target:'bad'})));});
test('customer editing strips actor, entitlement, and role spoofing',()=>{const r=operationInput(form('customer.update',{name:'Ada',primary_phone:'+1 (212) 555-0100',line_count:'2',revision:'1',role:'owner',access_until:'2099',actor_id:id}));assert.deepEqual(r.payload,{name:'Ada',primary_phone:'+12125550100',line_count:2,revision:1});});
test('payment and handover require explicit confirmations',()=>{assert.throws(()=>operationInput(form('payment.confirm',{period_start:'2026-09-01',period_end:'2026-10-01'})));assert.throws(()=>operationInput(form('gift.claim',{payment_id:id,gift_id:id})));});
test('dates must actually exist and cycle bounds are checked',()=>{assert.throws(()=>operationInput(form('cycle.start',{confirmed:'true',line_on:'2026-02-31'})));assert.throws(()=>operationInput(form('program.save',{cycle_length:'25',primary_gift_id:id})));});
test('program and customer operations route to separate RPCs',()=>{assert.equal(operationInput(form('gift.create',{name:'Cable'})).program,true);assert.equal(operationInput(form('cycle.start',{confirmed:'true',line_on:'2026-09-30'})).program,false);});
test('CSV escapes quotes and spreadsheet formulas',()=>{assert.equal(csvCell('a"b'),'"a""b"');assert.equal(csvCell('=SUM(A1)'),'"\'=SUM(A1)"');assert.equal(csvCell('+12125550100'),'"\'+12125550100"');assert.equal(csvCell('plain'),'"plain"');});
