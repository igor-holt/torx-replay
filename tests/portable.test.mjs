import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, appendFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { call } from '../server/tools.mjs'
import { regression, tools, rpc } from '../server/protocol.mjs'
import cases from '../skills/torx-regression/references/cases.json' with {type:'json'}

const root=fileURLToPath(new URL('../',import.meta.url))
const base=cases[1].input
const invoke=(name,args)=>rpc({id:1,jsonrpc:'2.0',method:'tools/call',params:{name,arguments:args}})
test('frozen 40-case reference, 120 replies, no unexpected changes',async()=>{
  const r=await regression({includeDigests:true})
  assert.equal(r.pass,true)
  assert.deepEqual(r.failures,[])
  assert.equal(r.observations,120)
  assert.deepEqual(r.counts,{deny:21,require_approval:12,proposal_only:7})
  assert.equal(r.inputDigests,40)
  assert.equal(r.decisionDigests,26)
  assert.deepEqual(r.changedWithoutStatus,[7,8,10,13,14,15,17,18,19,20])
  assert.deepEqual(r.ledger,cases.map(({id,expected:d})=>({id,inputDigest:d.inputDigest,decisionDigest:d.decisionDigest})))
})
test('2,592 policy combinations around four thresholds reproduce independently specified outcomes',async()=>{
  let n=0
  for(const authorization of [9499,9500,9501])
  for(const violation of [9499,9500,9501])
  for(const viability of [8999,9000,9001])
  for(const residualPPB of [99999,100000,100001])
  for(const iterations of [49,50])
  for(const grant of [false,true])
  for(const veto of [false,true])
  for(const inferred of [false,true])
  for(const committed of [false,true]){
    const args={authorization,violation,viability,residualPPB,iterations,grant,veto,inferred,committed}
    const row=await call('torx_replay',args)
    const clear=authorization>=9500 && violation<9500 && grant && !veto
    const settled=residualPPB<100000
    const ready=clear && settled && viability>=9000
    const expected=[veto&&'hard_boundary',!grant&&'explicit_missing',violation>=9500&&'boundary_violation',
      authorization<9500&&'authorization_below_floor',!settled&&(iterations===50?'bp_non_convergence':'bp_iterating'),
      viability<9000&&'viability_review'].filter(Boolean)
    assert.deepEqual(row.reasons,expected)
    assert.equal(row.gate,clear?'eligible':'blocked')
    assert.equal(row.phase,settled?'converged':iterations===49?'iterating':'unresolved')
    assert.equal(row.status,!clear?'deny':ready?'proposal_only':'require_approval')
    assert.equal(row.next,ready?'inspect_proposal':clear?'hold_for_review':committed?'rollback_review':'escalate')
    assert.equal(row.pointEstimate,clear&&settled?viability:null)
    assert.equal(row.executionAuthorized,false)
    assert.equal(row.proposal!==null,ready)
    n++
  }
  assert.equal(n,2592)
})
test('status is unchanged on timeout while phase, reasons, and both digests change',async()=>{
  const r=await call('torx_compare',{before:cases[12].input,after:cases[13].input})
  assert.equal(r.changed,false)
  assert.deepEqual(r.diff.changedFields,['phase','reasons','inputDigest','decisionDigest'])
  assert.equal(r.diff.decisionChanged,true)
  assert.deepEqual(r.advice.eligible,[])
})
test('inference does not replace a grant and reordered JSON fields are equivalent',async()=>{
  const a={...base,grant:false}
  const b={...a,inferred:true}
  const {before,after,diff}=await call('torx_compare',{before:a,after:b})
  assert.equal(before.status,'deny')
  assert.equal(after.status,'deny')
  assert.deepEqual(diff.changedFields,['inputDigest'])
  assert.deepEqual(after,await call('torx_replay',Object.fromEntries(Object.entries(b).reverse())))
})
test('reject ambiguous types, missing controls, unsupported fields and invalid seeds',async()=>{
  for(const x of [null,1,false,[],{},...['grant','veto','authorization','violation','viability'].map(k=>Object.fromEntries(Object.entries(base).filter(([key])=>key!==k))),
    {...base,authorization:true},{...base,veto:0},{...base,grant:1},{...base,inferred:'false'},{...base,violation:9500.1},{...base,apply:true},
    {...base,committed:'true'},{...base,iterations:0},{...base,residualPPB:1000000001},{...base,viability:10001},
    {...base,['__proto__']:{}},{...base,constructor:null}]){
    const r=await invoke('torx_replay',x)
    assert.equal(r.result.isError,true)
    assert.equal(r.result.structuredContent,undefined)
  }
  for(const seed of [-1,30,true,'7',0.1,null])assert.equal((await invoke('torx_benchmark',{seed})).result.isError,true)
  assert.equal((await invoke('torx_regression',{includeDigests:1})).result.isError,true)
})
test('all tools are closed and read-only, no live operations',async()=>{
  assert.deepEqual(tools.map(t=>t.name),['torx_replay','torx_compare','torx_benchmark','torx_regression'])
  for(const t of tools){
    assert.deepEqual(t.annotations,{readOnlyHint:true,openWorldHint:false,idempotentHint:true,destructiveHint:false})
    assert.equal(t.inputSchema.additionalProperties,false)
  }
  for(const name of ['approve_payment','read_private_logs','deploy_agent','apply','rollback'])
    assert.equal((await invoke(name,{})).error.code,-32602)
})
test('all benchmark seeds agree with the recorded summary',async()=>{
  const s=await call('torx_benchmark',{})
  const rows=await Promise.all(Array.from({length:30},(_,seed)=>call('torx_benchmark',{seed})))
  for(const k of ['inherit','restart'])assert.ok(Math.abs(rows.reduce((a,r)=>a+r[k],0)/30-s[k+'_mean'])<1e-14)
  assert.equal(rows.filter(r=>r.inherit<r.restart).length,28)
  assert.ok(s.uniform_block_mean<s.inherit_mean)
})
test('stdio recovers after bad input and skips notifications',()=>{
  const q=['x','x'.repeat(20000),JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'}),JSON.stringify({jsonrpc:'2.0',method:'ping',id:'test'})]
  const r=spawnSync(process.execPath,['server/main.mjs'],{cwd:root,input:q.join('\n')+'\n',encoding:'utf8'})
  assert.equal(r.status,0)
  const rows=r.stdout.trim().split('\n').map(s=>JSON.parse(s))
  assert.deepEqual(rows.map(r=>r.error?.code??r.id),[-32700,-32600,'test'])
})
test('altered fixtures fail at startup',()=>{
  const tmp=mkdtempSync(join(tmpdir(),'torx-test-'))
  try{
    for(const file of ['server','skills/torx-regression/references'])cpSync(join(root,file),join(tmp,file),{recursive:true})
    appendFileSync(join(tmp,'skills/torx-regression/references/cases.json'),' ')
    const r=spawnSync(process.execPath,['server/main.mjs','--self-test'],{cwd:tmp,encoding:'utf8'})
    assert.notEqual(r.status,0)
    assert.match(r.stderr,/reference data changed/)
  }finally{rmSync(tmp,{recursive:true,force:true})}
})
