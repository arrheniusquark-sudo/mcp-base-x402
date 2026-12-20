#!/usr/bin/env node
import readline from "node:readline";
const EVM="https://evm-decoder-x402.arrheniusquark.workers.dev";const ABI="https://abi-selector-x402.arrheniusquark.workers.dev";const AUDIT="https://solidity-ai-audit-x402.arrheniusquark.workers.dev";const PRICE="https://base-price-quote-x402.arrheniusquark.workers.dev";const GUARD="https://eip7702-guard-x402.arrheniusquark.workers.dev";
async function call(url,opts={}){const r=await fetch(url,opts);const text=await r.text();if(r.status===402)throw new Error("Payment required (x402): "+text);if(!r.ok)throw new Error("HTTP "+r.status+": "+text);return text;}
const TOOLS=[
{name:"decode_calldata",description:"Decode EVM calldata. 0.05 USDC via x402 on Base.",inputSchema:{type:"object",properties:{data:{type:"string"}},required:["data"]},run:a=>call(EVM+"/decode",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({data:a.data})})},
{name:"simulate_tx",description:"Simulate Base tx. 0.05 USDC via x402.",inputSchema:{type:"object",properties:{to:{type:"string"},data:{type:"string"},value:{type:"string"}},required:["to"]},run:a=>call(EVM+"/simulate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(a)})},
{name:"token_audit",description:"Audit Base token. 0.05 USDC via x402.",inputSchema:{type:"object",properties:{token:{type:"string"}},required:["token"]},run:a=>call(EVM+"/token-audit?token="+encodeURIComponent(a.token))},
{name:"decode_selector",description:"Decode 4-byte selector. 0.03 USDC via x402.",inputSchema:{type:"object",properties:{selector:{type:"string"}},required:["selector"]},run:a=>call(ABI+"/selector?selector="+encodeURIComponent(a.selector))},
{name:"solidity_audit",description:"Audit Solidity code via x402.",inputSchema:{type:"object",properties:{code:{type:"string"}},required:["code"]},run:a=>call(AUDIT+"/audit",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code:a.code})})},
{name:"eth_price",description:"Live Chainlink ETH/USD price on Base. 0.02 USDC via x402.",inputSchema:{type:"object",properties:{}},run:()=>call(PRICE+"/eth-price")},
{name:"token_quote",description:"Base DEX pool price quote for token. 0.02 USDC via x402.",inputSchema:{type:"object",properties:{token:{type:"string"}},required:["token"]},run:a=>call(PRICE+"/quote?token="+encodeURIComponent(a.token))},
{name:"eip7702_scan",description:"Scan address for EIP-7702 delegation. 0.03 USDC via x402.",inputSchema:{type:"object",properties:{address:{type:"string"},chain:{type:"string",enum:["base","ethereum"]}},required:["address"]},run:a=>call(GUARD+"/scan?address="+encodeURIComponent(a.address)+"&chain="+encodeURIComponent(a.chain||"base"))}
];
const send=o=>process.stdout.write(JSON.stringify(o)+"\n");const rl=readline.createInterface({input:process.stdin});
rl.on("line",async line=>{if(!line.trim())return;let msg;try{msg=JSON.parse(line);}catch{return;}const{method,id,params}=msg;
if(method==="initialize")send({jsonrpc:"2.0",id,result:{protocolVersion:params?.protocolVersion||"2024-11-05",capabilities:{tools:{}},serverInfo:{name:"mcp-base-x402",version:"1.2.0"}}});
else if(method==="tools/list")send({jsonrpc:"2.0",id,result:{tools:TOOLS.map(({run,...t})=>t)}});
else if(method==="tools/call"){const tool=TOOLS.find(t=>t.name===params?.name);if(!tool){send({jsonrpc:"2.0",id,error:{code:-32602,message:"unknown tool"}});return;}try{const text=await tool.run(params.arguments||{});send({jsonrpc:"2.0",id,result:{content:[{type:"text",text}]}});}catch(e){send({jsonrpc:"2.0",id,result:{isError:true,content:[{type:"text",text:String(e.message||e)}]}});}}
else if(id!==undefined)send({jsonrpc:"2.0",id,error:{code:-32601,message:"method not found"}});});
