'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { operationInput } from '@/lib/operation-validation';
import type { FormState } from '@/lib/form-state';
export async function runOperation(_previous:FormState,form:FormData):Promise<FormState>{
  let input;
  try{input=operationInput(form);}catch(e){return {error:e instanceof Error?e.message:'Check your entries.'};}
  try{
    const client=await createClient();
    const {data,error}=await client.auth.getUser();
    if(error||!data.user)return {error:'Please sign in again.'};
    const response=input.program?await client.rpc('program_command',{target_store:input.target,operation:input.operation,payload:input.payload}):await client.rpc('customer_command',{target_customer:input.target,operation:input.operation,payload:input.payload});
    if(response.error){
      const code=response.error.code;
      if(code==='42501')return {error:'Your role, store assignment or subscription does not permit this action.'};
      if(code==='40001')return {error:'Someone updated this customer. Refresh the page before saving again.'};
      if(code==='23505')return {error:'This customer, bill period or pending reward already exists. Refresh to see the current record.'};
      if(code==='22023')return {error:response.error.message};
      return {error:'Unable to save. Check the selected gifts and fields, then refresh and try again.'};
    }
  }catch{return {error:'Connection interrupted. Refresh to check whether your action saved before retrying.'};}
  revalidatePath('/dashboard','layout');
  return {success:'Saved. The record and activity history are updated.'};
}
