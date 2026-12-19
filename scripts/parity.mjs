import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const cell = text => String(text ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
const code = value => `\`${cell(value)}\``;
const list = (values, format = code) => values.length ? values.map(format).join(', ') : 'None';
const endpoint = value => code(`${value.method} ${value.path}`);
const command = value => code(`ultrametric ${value}`);

export function cliLeaves(cli) {
  const leaves = [];
  const walk = (node, parent) => {
    const name = node === cli.data ? '' : `${parent} ${node.name}`.trim();
    if (!node.commands.length && name) leaves.push(name);
    for (const child of node.commands) walk(child, name);
  };
  walk(cli.data, '');
  return leaves;
}

export function renderParity(parity, cli) {
  if (parity.schemaVersion !== 1) throw new Error('Unsupported parity contract.');
  const leaves = new Set(cliLeaves(cli));
  const named = [...parity.rows.flatMap(row => row.cli), ...parity.localCliCommands.map(entry => entry.command)];
  for (const name of named) if (!leaves.has(name)) throw new Error(`Parity names an unknown CLI command: ${name}`);
  for (const name of leaves) if (!named.includes(name)) throw new Error(`CLI command missing from parity: ${name}`);
  for (const row of parity.rows) if (row.view && !row.http.length) throw new Error(`View action without HTTP: ${row.action}`);

  let page = '---\ntitle: "API parity"\ndescription: "Each user action with its HTTP operation, MCP tool and CLI command."\n---\n\n';
  page += `This table is generated from the API's interface map for version \`${parity.apiVersion}\` and the generated CLI command tree. The API tests fail when an HTTP operation or MCP tool is missing from the map; the docs check fails when a CLI command is missing.\n\n`;
  page += 'Views are the cards and forms your agent displays: the cap table view, the signing form, the data room, the process step map and the knowledge view. Each view action calls an MCP tool that has an HTTP operation. The plugin connects your agent to the same MCP tools. Request schemas are in the [MCP tools](/mcp/tools) and [CLI commands](/cli/commands) references.\n\n';
  const areas = [...new Set(parity.rows.map(row => row.area))];
  for (const area of areas) {
    page += `## ${area}\n\n| Action | View control | HTTP | MCP tool | CLI command |\n| --- | --- | --- | --- | --- |\n`;
    for (const row of parity.rows.filter(item => item.area === area)) {
      page += `| ${cell(row.action)}${row.note ? `. ${cell(row.note)}` : ''} | ${cell(row.view ?? '')} | ${list(row.http, endpoint)} | ${list(row.mcp)} | ${list(row.cli, command)} |\n`;
    }
    page += '\n';
  }
  page += '## Gaps\n\n';
  page += 'Every view action and every MCP tool has an HTTP operation. These actions lack an MCP tool or a CLI command.\n\n| Action | Missing |\n| --- | --- |\n';
  for (const row of parity.rows) {
    const missing = [!row.mcp.length && 'MCP tool', !row.cli.length && 'CLI command'].filter(Boolean);
    if (missing.length) page += `| ${cell(row.action)} | ${missing.join(', ')} |\n`;
  }
  page += '\n## HTTP operations that are not user actions\n\n| HTTP | Purpose |\n| --- | --- |\n';
  for (const entry of parity.serviceEndpoints) page += `| ${endpoint(entry)} | ${cell(entry.purpose)} |\n`;
  page += '\n## CLI commands without a service operation\n\nThese commands run locally or read public ranking data from ultrametric.ai.\n\n| CLI command | Purpose |\n| --- | --- |\n';
  for (const entry of parity.localCliCommands) page += `| ${command(entry.command)} | ${cell(entry.purpose)} |\n`;
  return page;
}

export async function renderFromContracts() {
  const [parity, cli] = await Promise.all(['contracts/api-parity.json', 'contracts/cli-commands.json'].map(async path => JSON.parse(await readFile(path, 'utf8'))));
  return renderParity(parity, cli);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await writeFile('api/parity.mdx', await renderFromContracts());
  console.log('Rendered api/parity.mdx.');
}
