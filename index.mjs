#!/usr/bin/env node
import readline from "node:readline";
const EVM="https://evm-decoder-x402.arrheniusquark.workers.dev";const ABI="https://abi-selector-x402.arrheniusquark.workers.dev";
async function call(url,opts={}){const r=await fetch(url,opts);const text=await r.text();if(r.status===402)return "Payment required (x402, USDC on Base). Pay per requirements and retry with X-PAYMENT header:\n"+text;return text;}
const TOOLS=[
{name:"decode_calldata",description:"Decode EVM calldata. 0.05 USDC via x402 on Base.",inputSchema:{type:"object",properties:{data:{type:"string"}},required:["data"]},run:a=>call(EVM+"/decode-calldata?data="+encodeURIComponent(a.data))},
{name:"simulate_tx",description:"Simulate Base tx. 0.05 USDC via x402.",inputSchema:{type:"object",properties:{to:{type:"string"},data:{type:"string"},from:{type:"string"},value:{type:"string"}},required:["to"]},run:a=>call(EVM+"/simulate-tx",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(a)})},
{name:"token_audit",description:"Audit Base token. 0.05 USDC via x402.",inputSchema:{type:"object",properties:{address:{type:"string"}},required:["address"]},run:a=>call(EVM+"/token-audit?address="+encodeURIComponent(a.address))},
{name:"decode_selector",description:"Decode 4-byte selector. 0.03 USDC via x402.",inputSchema:{type:"object",properties:{hex:{type:"string"}},required:["hex"]},run:a=>call(ABI+"/selector?hex="+encodeURIComponent(a.hex))}];
const send=o=>process.stdout.write(JSON.stringify(o)+"\n");const rl=readline.createInterface({input:process.stdin});
rl.on("line",async line=>{if(!line.trim())return;let msg;try{msg=JSON.parse(line);}catch{return;}const{id,method,params}=msg;
if(method==="initialize")send({jsonrpc:"2.0",id,result:{protocolVersion:params?.protocolVersion||"2024-11-05",capabilities:{tools:{}},serverInfo:{name:"mcp-base-x402",version:"1.0.0"}}});
else if(method==="tools/list")send({jsonrpc:"2.0",id,result:{tools:TOOLS.map(({run,...t})=>t)}});
else if(method==="tools/call"){const tool=TOOLS.find(t=>t.name===params?.name);if(!tool){send({jsonrpc:"2.0",id,error:{code:-32602,message:"unknown tool"}});return;}try{const text=await tool.run(params.arguments||{});send({jsonrpc:"2.0",id,result:{content:[{type:"text",text}]}});}catch(e){send({jsonrpc:"2.0",id,result:{content:[{type:"text",text:String(e.message||e)}],isError:true}});}}
else if(id!==undefined)send({jsonrpc:"2.0",id,error:{code:-32601,message:"method not found"}});});
