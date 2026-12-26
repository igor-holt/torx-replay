"""Build the 1.1.0 packages from an explicit source inventory. Python 3.11+, standard library only."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json

root=Path(__file__).resolve().parent
dist=root/'dist'
dist.mkdir(exist_ok=True)
version='1.1.0'
prefix='TORX-Replay-'
names=['torx-replay','torx-compare','torx-regression','torx-benchmark','torx-digest-check','torx-handoff']
skills=['skills/'+n+'/SKILL.md' for n in names]+['skills/torx-regression/references/cases.json']
runtime=['server/'+p for p in ['main.mjs','tools.mjs','kernel.mjs','protocol.mjs','results/experiment.json']]
common=['LICENSE','assets/mark.png']
hosts=['.claude-plugin/plugin.json','.claude-plugin/icon.png','.claude-plugin/marketplace.json','.agents/plugins/marketplace.json',
       '.cursor-plugin/plugin.json','.grok-plugin/plugin.json','.mcp.json','gemini-extension.json']
clients=['clients/'+p for p in ['cursor.json','claude.json','vscode.json','gemini.json','codex.toml']]
sources=skills+runtime+common+hosts+clients+['plugin.json','mcp.json','README.md','package.json','runpod/README.md',
    'runpod/Containerfile','.containerignore','docs/REVIEW.md','docs/VERIFICATION.md','tests/client.py','tests/portable.test.mjs','build.py']
def files(paths):
    for p in paths:
        resolved=(root/p).resolve()
        if not resolved.is_relative_to(root) or resolved!=root/p or not resolved.is_file(): raise ValueError(p)
    return {p:(root/p).read_bytes() for p in paths}
def encode(d):
    return (json.dumps(d,ensure_ascii=False,indent=2)+'\n').encode()
def checks(data):
    return ''.join(sha256(data[p]).hexdigest()+'  '+p+'\n' for p in sorted(data)).encode()
archives={}
def archive(kind,items):
    name=f'{prefix}{kind}-{version}.zip'
    path=dist/name
    with ZipFile(path,'w') as z:
        for p,b in sorted(items.items()):
            info=ZipInfo(p,date_time=(2026,12,26,0,0,0))
            info.create_system=3
            info.external_attr=0o100644<<16
            z.writestr(info,b,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(path) as z:
        if z.testzip() or set(z.namelist())!=set(items) or len(z.namelist())!=len(items):raise ValueError(name)
        for k,v in items.items():
            if z.read(k)!=v:raise ValueError(k)
    archives[name]=path.read_bytes()

base=files(skills+common+['plugin.json','mcp.json'])
meta=json.loads(base['plugin.json'])
if meta['version']!=version:raise ValueError('Version mismatch')
intro=b"""# TORX Replay 1.1.0

Six workflows for synthetic ranking decisions, policy comparison, digest consistency, the 40-case regression, CPU benchmark inspection and review handoffs. This client connects to the three read-only tools at https://torx-replay.igorholt.chatgpt.site/api/mcp using Streamable HTTP. It requires no account key. Remote requests send synthetic controls to the hosted service. Do not send personal information, credentials or live commands.

After installing, try "Compare a synthetic grant with a veto at 95% authorization, 94.99% risk and 96% viability." Require an explicit grant in both cases. Expect proposal_only followed by deny. Execution is disabled.

The source bundle includes optional offline execution of the simulation checks. No review or listing by a marketplace is implied.

[Tools](https://torx-replay.igorholt.chatgpt.site/guide) | [Support](https://torx-replay.igorholt.chatgpt.site/support) | [Privacy](https://torx-replay.igorholt.chatgpt.site/privacy) | [Terms](https://torx-replay.igorholt.chatgpt.site/terms)
"""
base['README.md']=intro
archive('Plugin',base)
mcp=json.loads(base['mcp.json'])
mcp['mcpServers']['torx-replay']['extensions']={'com.openai':{'auth':{'type':'none'}}}
archive('OpenAI',base|{'mcp.json':encode(mcp)})
archive('Cowork',files(skills+['LICENSE','.mcp.json','.claude-plugin/plugin.json','.claude-plugin/icon.png'])|{'README.md':intro})
archive('Skills',files(skills+['LICENSE'])|{'README.md':b'Extract the six subdirectories of skills/ into the destination skills directory. Keep references/ alongside the regression skill. A compatible TORX MCP connection is required to run tools.\n'})
local={k:v for k,v in meta.items() if k!='extensions'}
local.update(name='torx-replay-portable',description='Run a local read-only synthetic ranking simulation, check a fixed 40-case suite and inspect benchmark measurements.')
local['extensions']={'com.openai':{'interface':{**{k:v for k,v in meta['extensions']['com.openai']['interface'].items() if k in ('developerName','category','logo','composerIcon','defaultPrompt')},'displayName':'TORX Replay Portable','shortDescription':'Offline policy regression','longDescription':local['description']}}}
stdio={'$schema':mcp['$schema'],'mcpServers':{'torx-replay-portable':{'type':'stdio','command':'node','args':['${PLUGIN_ROOT}/server/main.mjs','--stdio'],'cwd':'${PLUGIN_ROOT}'}}}
archive('Local',files(skills+common+runtime)|{'plugin.json':encode(local),'mcp.json':encode(stdio),'README.md':b'# TORX Replay Portable\n\nRequires Node.js 22.12 or newer. Run `node server/main.mjs --self-test` from the extracted directory. Use `node server/main.mjs --config` to generate a path-correct stdio entry. No network requests or installation hooks. Synthetic data only. Execution is disabled.\n'})
contents=files(sources)|{'dist/'+k:v for k,v in archives.items()}
contents['SHA256SUMS']=checks(contents)
archive('Universal',{'torx-replay/'+k:v for k,v in contents.items()})
(dist/'SHA256SUMS').write_bytes(checks(archives))
print(checks(archives).decode(),end='')
