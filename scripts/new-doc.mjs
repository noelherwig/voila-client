// Makes a new ADR or RFC from its template and adds it to the index of its folder.
// Usage: pnpm adr:new "Use X for Y"   |   pnpm rfc:new "Add offline support"
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [kind, ...titleParts] = process.argv.slice(2);
const title = titleParts.join(' ').trim();

if (!['adr', 'rfc'].includes(kind) || !title) {
  console.error('Usage: pnpm adr:new "Title"  or  pnpm rfc:new "Title"');
  process.exit(1);
}

const dir = resolve(import.meta.dirname, '..', 'docs', kind);
const numbers = readdirSync(dir)
  .map((file) => /^(\d{4})-/.exec(file)?.[1])
  .filter(Boolean)
  .map(Number);
const number = String(Math.max(0, ...numbers) + 1).padStart(4, '0');
const slug = title
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const fileName = `${number}-${slug}.md`;
const filePath = join(dir, fileName);

if (existsSync(filePath)) {
  console.error(`${fileName} already exists.`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const content = readFileSync(join(dir, 'template.md'), 'utf8')
  .replace('YYYY-MM-DD', today)
  .replace(/^# .*$/m, `# ${title}`);
writeFileSync(filePath, content);

const indexPath = join(dir, 'README.md');
const endMarker = `<!-- ${kind}-index:end -->`;
const entry = `- [${kind.toUpperCase()}-${number}](./${fileName}): ${title}`;
// Put the entry directly after the last entry. Keep one empty line before the end marker.
writeFileSync(
  indexPath,
  readFileSync(indexPath, 'utf8').replace(
    new RegExp(`\\n+${endMarker}`),
    `\n${entry}\n\n${endMarker}`,
  ),
);

console.log(`Created docs/${kind}/${fileName}`);
