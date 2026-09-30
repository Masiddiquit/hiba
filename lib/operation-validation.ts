import { validateCustomer } from '../customer-validation.ts';
import { validUuid } from './access.ts';
export function operationInput(form:FormData) {
  const value=(key:string)=>String(form.get(key)??'');
  const operation=value('operation'),target=value('target');
  if(!validUuid(target)) throw new Error('Open a valid customer or store.');
  const uuid=(key:string)=>{const v=value(key);if(!validUuid(v))throw new Error('Choose a valid record.');return v;};
  const date=(key:string)=>{const v=value(key);if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw new Error('Enter a valid date.');return v;};
  const integer=(key:string,min:number,max:number)=>{const v=Number(value(key));if(!Number.isInteger(v)||v<min||v>max)throw new Error('Check the numeric fields.');return v;};
  const confirm=()=>{if(value('confirmed')!=='true')throw new Error('Check the confirmation before continuing.');return true;};
  let payload:Record<string,string|number|boolean>={};
  switch(operation){
    case 'customer.update': payload={...validateCustomer({name:value('name'),primaryPhone:value('primary_phone'),lineCount:Number(value('line_count'))}),revision:integer('revision',1,2147483647)};break;
    case 'customer.archive': case 'customer.restore': confirm();break;
    case 'cycle.start': confirm();payload={line_on:date('line_on')};break;
    case 'payment.confirm': payload={period_start:date('period_start'),period_end:date('period_end'),pos_confirmed:confirm()};break;
    case 'gift.claim': payload={payment_id:uuid('payment_id'),gift_id:uuid('gift_id'),handed_over:confirm()};break;
    case 'reversal.request': {const reason=value('reason').trim();if(reason.length<3||reason.length>300)throw new Error('Explain the correction in 3–300 characters.');payload={payment_id:uuid('payment_id'),reason};break;}
    case 'reversal.approve': confirm();payload={payment_id:uuid('payment_id')};break;
    case 'gift.create': {const name=value('name').trim();if(!name||name.length>120)throw new Error('Enter a gift name (1–120 characters).');payload={name};break;}
    case 'gift.availability': if(!['true','false'].includes(value('available')))throw new Error('Choose availability.');payload={gift_id:uuid('gift_id'),available:value('available')==='true'};break;
    case 'program.save': payload={cycle_length:integer('cycle_length',1,24),primary_gift_id:uuid('primary_gift_id'),backup_gift_id:value('backup_gift_id')?uuid('backup_gift_id'):''};break;
    default:throw new Error('This action is not supported.');
  }
  return {target,operation,payload,program:['gift.create','gift.availability','program.save'].includes(operation)};
}
