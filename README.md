# mcp-base-x402

MCP (Model Context Protocol) wrapper for paid Base/EVM x402 tools. Exposes the live x402 services below as MCP tools for AI agents; each call is paid per request in USDC on Base via the x402 protocol — no API key, no account.

## Endpoints

- **evm-decoder-x402:** https://evm-decoder-x402.arrheniusquark.workers.dev/ — 0.05 USDC/request, Base x402
- **abi-selector-x402:** https://abi-selector-x402.arrheniusquark.workers.dev/ — 0.03 USDC/request, Base x402

- **Network:** Base (eip155:8453)
- **Asset:** USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- **Payee:** `0xC52A58dd1b94c5d66347ab57760B493bE8598310`

## Tools

| Tool | Description | Upstream |
|---|---|---|
| `decode_calldata` | Decode EVM calldata to function + args | evm-decoder-x402 `POST /decode-calldata` |
| `simulate_tx` | Simulate a Base transaction / read contract storage slots | evm-decoder-x402 `POST /storage` |
| `token_audit` | Audit token contract calldata/logs and storage | evm-decoder-x402 `/decode-calldata`, `/decode-log`, `/storage` |
| `decode_selector` | Decode ABI function/error selectors | abi-selector-x402 `POST /selector`, `POST /error` |

## How payment works

1. The MCP server calls the upstream endpoint unpaid; it returns `402 Payment Required` with x402 payment requirements.
2. The client signs the USDC payment authorization for Base and retries with the `X-PAYMENT` header.
3. The paid retry returns the tool result as JSON.

Companion repos: [evm-decoder-x402](https://github.com/arrheniusquark-sudo/evm-decoder-x402) · [abi-selector-x402](https://github.com/arrheniusquark-sudo/abi-selector-x402)

[![arrheniusquark-sudo/mcp-base-x402 MCP server](https://glama.ai/mcp/servers/@arrheniusquark-sudo/mcp-base-x402/badges/score.svg)](https://glama.ai/mcp/servers/@arrheniusquark-sudo/mcp-base-x402)
