# Spartan MCP Server

The official Spartan MCP server (`@spartan-ng/mcp`) gives the Spartan documentation, components
and blocks to AI assistants. `.mcp.json` starts it from `node_modules`.

## Tools

### Components

| Tool                              | Action                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `spartan_components_list`         | Lists the Spartan components with their documentation URLs.                  |
| `spartan_components_get`          | Gets the documentation of a component: Brain API, Helm API and examples.     |
| `spartan_components_dependencies` | Lists the components and packages that a component needs.                    |
| `spartan_accessibility_check`     | Describes the ARIA support, keyboard navigation and screen reader behaviour. |

### Blocks

| Tool                          | Action                                                                |
| ----------------------------- | --------------------------------------------------------------------- |
| `spartan_blocks_list`         | Lists the blocks, for example sidebars, login forms and signup forms. |
| `spartan_blocks_get`          | Gets the documentation and code examples of a block.                  |
| `spartan_blocks_dependencies` | Lists the components and packages that a block needs.                 |

### Documentation

| Tool               | Action                                                                      |
| ------------------ | --------------------------------------------------------------------------- |
| `spartan_docs_get` | Gets a documentation topic, for example `installation`, `theming` or `cli`. |
| `spartan_meta`     | Lists the documentation topics, components and blocks.                      |

### Health

| Tool                          | Action                                                     |
| ----------------------------- | ---------------------------------------------------------- |
| `spartan_health_command`      | Gives the command for the Spartan CLI health check.        |
| `spartan_health_instructions` | Gives the instructions for the Spartan CLI health check.   |
| `spartan_health_check`        | Checks the availability of the Spartan documentation site. |

### Cache

| Tool                           | Action                                                      |
| ------------------------------ | ----------------------------------------------------------- |
| `spartan_cache_status`         | Shows the cache status: version, components and statistics. |
| `spartan_cache_clear`          | Clears the cached documentation of the current version.     |
| `spartan_cache_rebuild`        | Gets new documentation from spartan.ng for all items.       |
| `spartan_cache_switch_version` | Changes to a different Spartan version.                     |
| `spartan_cache_list_versions`  | Lists the cached Spartan versions.                          |

## Workflow

1. Look in `libs/ui` for the installed components.
2. Find a component with `spartan_components_list` or `spartan_blocks_list`.
3. Get the API and the examples with `spartan_components_get` or `spartan_blocks_get`.
4. Find the dependencies with `spartan_components_dependencies`.
5. Run `pnpm ng g @spartan-ng/cli:ui <name>`.
6. Check the accessibility with `spartan_accessibility_check`.
7. Get the health check command with `spartan_health_command`, then run it.

## Resources (spartan:// URIs)

| URI                                   | Contents                              |
| ------------------------------------- | ------------------------------------- |
| `spartan://components/list`           | All components                        |
| `spartan://component/{name}/api`      | Brain and Helm API of a component     |
| `spartan://component/{name}/examples` | Code examples of a component          |
| `spartan://component/{name}/full`     | The full documentation of a component |

## Prompts

| Prompt                      | Purpose                                               |
| --------------------------- | ----------------------------------------------------- |
| `spartan-get-started`       | Start with a component                                |
| `spartan-compare-apis`      | Compare the Brain API and the Helm API of a component |
| `spartan-implement-feature` | Implement a feature with a component                  |
| `spartan-troubleshoot`      | Find the cause of a problem with a component          |
| `spartan-list-components`   | List all components with their categories             |
