# CLAUDE.md

Angular and Spartan NG single-page app on GitHub Pages. The files below contain all the project
rules. Claude Code loads them with this file.

- Project overview, setup and commands: @README.md
- Workflow and writing rules: @CONTRIBUTING.md
- Code rules: @docs/code-style.md
- Test rules: @docs/testing.md
- Structure, layers and tooling: @docs/architecture.md
- E2E rules: `e2e/CLAUDE.md`. Claude Code loads it when you work in `e2e/`.

## Rules for Claude

- Follow the rules in the files above. When a rule changes, change it in its file. Do not copy a
  rule into this file.
- Read the related ADRs in `docs/adr/` before you change the tooling or the structure.
- This is a plain Angular CLI project, not Nx. When the Spartan documentation or skills show
  `npx nx generate @spartan-ng/cli:…`, use `pnpm ng g @spartan-ng/cli:…`.
- Use the Angular CLI MCP server (`get_best_practices`) before you write Angular code.
- Use the Angular CLI MCP server (`search_documentation`) for questions about the Angular API.
- Use the Spartan MCP server (`spartan_components_list`, `spartan_components_get`) before you
  write UI.
- Use the Playwright MCP server to examine the running app when you write e2e steps.
- Do not read `.env` files.
