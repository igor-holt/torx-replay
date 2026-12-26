#!/usr/bin/env node
import { createServer } from 'node:http'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { rpc, error, regression, versions } from './protocol.mjs'

const limit = 16384
async function parse(frame) {
  let message
  try {
    message=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(frame))
  } catch {
    return error(-32700,'Parse error')
  }
  return rpc(message)
}

async function stdio() {
  let tail=Buffer.alloc(0), discarded=false
  for await(const chunk of process.stdin) {
    let pos=0
    while(pos<chunk.length) {
      const end=chunk.indexOf(10,pos)
      const part=chunk.subarray(pos,end<0?chunk.length:end)
      if(!discarded && tail.length+part.length<=limit)tail=Buffer.concat([tail,part])
      else discarded=true
      if(end<0)break
      const msg=discarded?error(-32600,'Frame too large'):await parse(tail)
      if(msg!==null && !process.stdout.write(JSON.stringify(msg)+'\n'))await once(process.stdout,'drain')
      tail=Buffer.alloc(0)
      discarded=false
      pos=end+1
    }
  }
}

async function http(external) {
  const port=Number(process.env.PORT??8080)
  if(!Number.isSafeInteger(port)||port<0||port>65535)throw Error('Invalid PORT')
  if (external && (port===0 || Number(process.env.PORT_HEALTH??port)!==port))
    throw Error('Set PORT and PORT_HEALTH to the same nonzero port')
  const server=createServer({maxHeaderSize:8192,headersTimeout:10000,requestTimeout:15000},async (req,res)=>{
    const reply=(status,message,extra={})=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store',...extra})
      res.end(message===undefined?undefined:JSON.stringify(message))
    }
    try {
      if(req.method==='GET'&&req.url==='/ping')return reply(200,{status:'ok',executionAuthorized:false})
      if(req.url!=='/mcp')return reply(404,{error:'Unknown path'})
      const h=req.headers
      if(!external && !['localhost','127.0.0.1'].some(x=>h.host===x+':'+server.address().port))return reply(403,{error:'Invalid host'})
      if(h.origin!==undefined && (external||h.origin!=='http://'+h.host))return reply(403,{error:'Cross-origin requests refused'})
      if(req.method!=='POST')return reply(405,undefined,{Allow:'POST'})
      if(!/^application\/json(?:\s*;|$)/i.test(h['content-type']??''))return reply(415,{error:'JSON required'})
      if(h['mcp-protocol-version']&&!versions.includes(h['mcp-protocol-version']))return reply(400,{error:'Unsupported MCP version'})
      if(Number(h['content-length'])>limit)return reply(413,{error:'Request too large'},{Connection:'close'})
      const chunks=[]
      let size=0
      for await(const part of req){
        size+=part.length
        if(size>limit)return reply(413,{error:'Request too large'},{Connection:'close'})
        chunks.push(part)
      }
      const response=await parse(Buffer.concat(chunks))
      if(response===null)return reply(202)
      return reply([-32600,-32700].includes(response.error?.code)?400:200,response)
    }catch{
      if(!res.headersSent)reply(500,error(-32603,'Internal error'))
      else res.destroy()
    }
  })
  server.maxConnections=64
  server.setTimeout(20000,s=>s.destroy())
  server.listen(port,external?'0.0.0.0':'127.0.0.1')
  await once(server,'listening')
  console.error('TORX Replay listening on port '+server.address().port)
  for (const sig of ['SIGTERM','SIGINT']) process.once(sig,()=>server.close())
}
const args=process.argv.slice(2)
if(args.length>1)throw Error('Choose a single mode')
switch(args[0]??'--stdio') {
  case '--stdio':await stdio();break
  case '--http':await http(false);break
  case '--runpod':await http(true);break
  case '--self-test':{
    const result=await regression()
    console.log(JSON.stringify(result,null,2))
    if(!result.pass)process.exitCode=1
    break
  }
  case '--config':console.log(JSON.stringify({mcpServers:{'torx-replay-portable':{command:process.execPath,args:[fileURLToPath(import.meta.url),'--stdio']}}},null,2));break
  default:throw Error('Modes: --stdio, --config, --self-test, --http, --runpod')
}
