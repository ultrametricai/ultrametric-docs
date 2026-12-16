# Contribute to the documentation

Write for a person using Ultrametric through their agent. Describe the task, inputs, commands or tools, expected result, and recovery steps. Put a limitation where it affects the user's next action.

Keep review notes, test transcripts, release coordination, and source audits outside this repository. Do not add placeholders for unavailable integrations. Document a setup flow only when its commands or connection contract exist.

## Check a change

```sh
npm run check
```

The check covers navigation, local links, generated-file hashes, and reader-facing content rules. It does not render the site. Use the current [Mintlify CLI instructions](https://www.mintlify.com/docs/cli/install) for a local preview when the CLI is available.

## Maintain references

The CLI and MCP references are generated from their owning implementations. Update the generator as well as the source metadata when changing a reference. Process guides remain in the service; do not copy the catalog here.

Maintainers with source access can run:

```sh
npm run generate -- /path/to/prepared-cli /path/to/prepared-api /path/to/private-source-pins.json
npm run verify:examples -- /path/to/prepared-cli /path/to/prepared-api
```

For a CLI-only update, use the extracted published npm package with its runtime dependencies installed. This retains the existing MCP references:

```sh
npm run generate -- --cli-only /path/to/unpacked-npm-release
npm run verify:examples -- --cli-only /path/to/unpacked-npm-release
```

The CLI reference version comes from the executable and must match the package version. Use a published release when updating the live command reference.

Keep the reviewed source-pin file and prepared source copies outside this repository. In source-based mode, the generator checks source and build fingerprints before exporting contracts. The example verifier uses synthetic data and blocks external requests and context writes.

`api/parity.mdx` is rendered from `contracts/api-parity.json`, which comes from `npm run contract:parity` in the API repository, and `contracts/cli-commands.json`. Run `npm run parity` after updating either file. The check fails when a CLI command is missing from the parity contract or the page is stale.

`contracts/generated.json` records the generated-file hashes. MCP tool schemas remain available for exact tool inputs and outputs. Document consumer access through MCP and CLI. Keep agent skill setup in the CLI install page. Do not generate HTTP API pages or OpenAPI downloads.

## Site content

`.mintignore` excludes repository maintenance files from the published site. Every MDX page must be reachable through `docs.json`. Keep normal product draft states, such as an unfinished document, distinct from editorial notes about the documentation itself.
