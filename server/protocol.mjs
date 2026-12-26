// Entry points for the portable distribution. No journal, identity or live action methods.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { tools as original, call } from './tools.mjs'
import { obj } from './kernel.mjs'

function pinned(path, sha) {
  const bytes = readFileSync(new URL(path, import.meta.url))
  if (createHash('sha256').update(bytes).digest('hex') !== sha) throw Error('TORX reference data changed. Reinstall a trusted distribution.')
  return JSON.parse(bytes)
}
const vectorHash = '4f797ea72b628d4057bccf538798dddc2d3fba664ab16d1f76689524bb93b125'
const vectors = pinned('../skills/torx-regression/references/cases.json', vectorHash)
pinned('./results/experiment.json','f2c64ae554f2a0f9bfb672388185556fa1ad700acd7b6989db2bfbde12624456')
if (vectors.length !== 40 || new Set(vectors.map(x=>x.id)).size !== 40) throw Error('Incomplete suite')

export const tools = [...original,{
  name:'torx_regression', title:'Check 40 recorded synthetic decisions',
  description:'Run the fixed offline 40-case suite, check paired and repeated decisions against pinned digests, and report non-status changes. No live execution.',
  inputSchema:{type:'object',properties:{includeDigests:{type:'boolean',description:'Return the full digest ledger. Defaults to false.'}},additionalProperties:false},
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
}]
export async function regression(args={}) {
  obj(args,['includeDigests'],[])
  if (Object.hasOwn(args,'includeDigests') && typeof args.includeDigests !== 'boolean') throw TypeError('Expected a boolean')
  const counts = {deny:0,require_approval:0,proposal_only:0}
  const failures=[], ledger=[], changedWithoutStatus=[]
  const inputSet=new Set(), decisionSet=new Set()
  const first=await Promise.all(vectors.map(x=>call('torx_replay',x.input)))
  const second=[]
  for (let i=vectors.length-1;i>=0;i--) second[i]=await call('torx_replay',vectors[i].input)
  for (let i=0; i<vectors.length; i+=2) {
    const pair=vectors.slice(i,i+2)
    const result=await call('torx_compare',{before:pair[0].input,after:pair[1].input})
    if (!result.changed && result.diff.decisionChanged) changedWithoutStatus.push(pair[0].pair)
    const valid=[result.before,result.after].flatMap((d,k)=>d.status==='proposal_only'?[k]:[])
    if (result.advice.executionAuthorized!==false || !isDeepStrictEqual(valid,result.advice.eligible) ||
        result.advice.selected!==(valid[0]??null) || result.advice.mode!=='advisory') failures.push({pair:pair[0].pair,fields:['advice']})
    for (const [j,side] of ['before','after'].entries()) {
      const d=result[side], v=pair[j], fields=[]
      if (v.side!==side || v.pair!==1+i/2) fields.push('fixtureOrder')
      for (const [key,expected] of Object.entries(v.expected)) if (!isDeepStrictEqual(d[key],expected)) fields.push(key)
      if (!isDeepStrictEqual(first[i+j],d)||!isDeepStrictEqual(second[i+j],d)) fields.push('repeat')
      if (d.effective.apply!==false || d.executionAuthorized!==false ||
          (d.status==='proposal_only'? d.proposal?.mode!=='simulation' : d.proposal!==null)) fields.push('isolation')
      if (fields.length) failures.push({id:v.id,fields})
      counts[d.status]++
      inputSet.add(d.inputDigest)
      decisionSet.add(d.decisionDigest)
      ledger.push({id:v.id,inputDigest:d.inputDigest,decisionDigest:d.decisionDigest})
    }
  }
  return {suite:'torx-rank-40',fixtureSha256:vectorHash,pass:!failures.length,failures,
    cases:vectors.length,observations:vectors.length*3,comparisons:vectors.length/2,counts,
    inputDigests:inputSet.size,decisionDigests:decisionSet.size,changedWithoutStatus,
    executionAuthorized:false,...(args.includeDigests?{ledger}:{})}
}
export const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05','2026-07-28']
const serverInfo={name:'torx-replay-portable',title:'TORX Replay Portable',version:'1.1.0'}
const capabilities={tools:{listChanged:false}}
export const error=(code,message,id=null)=>({jsonrpc:'2.0',id,error:{code,message}})
export async function rpc(m) {
  if(!m || typeof m!=='object'||Array.isArray(m)||m.jsonrpc!=='2.0'||typeof m.method!=='string')return error(-32600,'Invalid Request')
  if(!Object.hasOwn(m,'id'))return null
  const {id,method,params:p={}}=m
  if(typeof id!=='string'&&!Number.isSafeInteger(id))return error(-32600,'Invalid Request')
  if(!p||typeof p!=='object'||Array.isArray(p))return error(-32602,'Invalid params',id)
  const ok=result=>({jsonrpc:'2.0',id,result})
  if(method==='server/discover')return ok({supportedVersions:['2026-07-28'],capabilities,serverInfo})
  if(method==='initialize')return ok({protocolVersion:versions.includes(p.protocolVersion)?p.protocolVersion:versions[0],capabilities,serverInfo})
  if(method==='ping')return ok({})
  if(method==='tools/list')return ok({tools})
  if(method!=='tools/call')return error(-32601,'Method not found',id)
  if(!tools.some(t=>t.name===p.name))return error(-32602,'Unknown tool',id)
  const args=Object.hasOwn(p,'arguments')?p.arguments:{}
  try {
    const value=p.name==='torx_regression'?await regression(args):await call(p.name,args)
    return ok({content:[{type:'text',text:JSON.stringify(value)}],structuredContent:value,isError:false})
  } catch (e) {
    const text=e instanceof TypeError?'Invalid synthetic controls. See tools/list for allowed values.':'Internal replay error. No decision issued.'
    return ok({content:[{type:'text',text}],isError:true})
  }
}
