"""Independent MCP SDK integration checks. Python 3.11+ with mcp==1.29.0. No external services."""
import asyncio
import json
import os
import re
import socket
from pathlib import Path
import httpx
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from mcp.client.streamable_http import streamable_http_client

ROOT = Path(__file__).resolve().parents[1]
MAIN = str(ROOT / "server/main.mjs")
CASES = json.loads((ROOT / "skills/torx-regression/references/cases.json").read_text())
def equal(a,b):
    if json.dumps(a,sort_keys=True)!=json.dumps(b,sort_keys=True):
        raise AssertionError(f"Unexpected values {a!r}, {b!r}")

async def check(label, pipes):
    async with ClientSession(*pipes[:2]) as client:
        init=await client.initialize()
        equal(init.serverInfo.version,"1.1.0")
        await client.send_ping()
        entries=(await client.list_tools()).tools
        equal([t.name for t in entries],["torx_replay","torx_compare","torx_benchmark","torx_regression"])
        for t in entries:
            equal([t.annotations.readOnlyHint,t.annotations.destructiveHint,t.annotations.openWorldHint],[True,False,False])
        async def call(name,args):
            out=await client.call_tool(name,arguments=args)
            equal(out.isError,False)
            equal(json.loads(out.content[0].text),out.structuredContent)
            return out.structuredContent
        results=[]
        for case in CASES:
            row=await call("torx_replay",case["input"])
            equal({k:row[k] for k in case["expected"]},case["expected"])
            results.append(row)
        for n in range(0,40,2):
            pair=await call("torx_compare",{"before":CASES[n]["input"],"after":CASES[n+1]["input"]})
            equal([pair["before"],pair["after"]],results[n:n+2])
            equal(pair["changed"],results[n]["status"]!=results[n+1]["status"])
            equal(pair["diff"]["decisionChanged"],results[n]["decisionDigest"]!=results[n+1]["decisionDigest"])
        for case,row in zip(reversed(CASES),reversed(results),strict=True):
            equal(await call("torx_replay",case["input"]),row)
        report=await call("torx_regression",{"includeDigests":True})
        equal([report["pass"],report["cases"],report["observations"],report["failures"]],[True,40,120,[]])
        equal(report["changedWithoutStatus"],[7,8,10,13,14,15,17,18,19,20])
        equal(report["ledger"],[dict(id=c["id"],inputDigest=c["expected"]["inputDigest"],decisionDigest=c["expected"]["decisionDigest"]) for c in CASES])
        scores=await call("torx_benchmark",{})
        equal(scores["inherit_wins"],28)
        pairs=[await call("torx_benchmark",{"seed":n}) for n in range(30)]
        equal(sum(v["inherit"]<v["restart"] for v in pairs),28)
        for arm in ("inherit","restart"):
            if abs(scores[arm+"_mean"]-sum(p[arm] for p in pairs)/30)>1e-14: raise AssertionError(arm)
        base=CASES[1]["input"]
        for bad in [dict(base,veto=1),dict(base,authorization=True),dict(base,extra=1),dict(base,iterations=51),dict(base,residualPPB=-1),dict(base,grant="true")]:
            err=await client.call_tool("torx_replay",arguments=bad)
            equal(err.isError,True)
        print(label,init.protocolVersion,"PASS | 40 inputs x 3, 20 comparisons, 30 seeds, full ledger, 6 invalid controls")

async def main():
    async with stdio_client(StdioServerParameters(command="node",args=[MAIN])) as pipe:
        await check("stdio",pipe)
    for mode in ("--http","--runpod"):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1",0))
            port=str(sock.getsockname()[1])
        proc=await asyncio.create_subprocess_exec("node",MAIN,mode,stderr=asyncio.subprocess.PIPE,
                     env={**os.environ,"PORT":port,"PORT_HEALTH":port})
        try:
            msg=await asyncio.wait_for(proc.stderr.readline(),8)
            if not re.search(rb'listening on port \d+',msg):raise RuntimeError(msg)
            base="http://127.0.0.1:"+port
            async with httpx.AsyncClient(trust_env=False,timeout=15) as h:
                equal((await h.get(base+"/ping")).status_code,200)
                url=base+"/mcp"
                equal((await h.get(url)).status_code,405)
                equal((await h.post(url,json={},headers={"Origin":"https://foreign.invalid"})).status_code,403)
                equal((await h.post(url,content=b"x"*16385,headers={"Content-Type":"application/json"})).status_code,413)
                equal((await h.post(url,content=b"x",headers={"Content-Type":"application/json"})).status_code,400)
                equal((await h.post(url,content='text')).status_code,415)
                equal((await h.post(url,json={"jsonrpc":"2.0","method":"notifications/initialized"})).status_code,202)
                async with streamable_http_client(url,http_client=h) as pipe:
                    await check(mode+" loopback",pipe)
        finally:
            if proc.returncode is None:
                proc.terminate()
                try: await asyncio.wait_for(proc.wait(),3)
                except asyncio.TimeoutError:
                    proc.kill()
                    await proc.wait()
if __name__=="__main__":
    asyncio.run(main())
