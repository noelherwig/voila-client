// Prints the base href for GitHub Pages.
// GitHub serves a "<user>.github.io" repository from the domain root. It serves all other
// repositories from /<repo>/.
const name = process.env.REPOSITORY_NAME;
if (!name) {
  console.error('REPOSITORY_NAME is not set.');
  process.exit(1);
}

process.stdout.write(name.toLowerCase().endsWith('.github.io') ? '/' : `/${name}/`);
