// Serves a production build like GitHub Pages serves a project site. The integration and e2e tests use it.
// - The app is available under a base path, for example /pages/.
// - A file that does not exist gives index.html with status 404. The deploy workflows copy
//   index.html to 404.html. GitHub Pages then shows the app for each deep link.
// - A URL outside the base path gives a plain 404.
// Usage: node scripts/serve-pages.mjs <build folder> <base path> <port>
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { URL } from 'node:url';

const [buildFolder, basePath, port] = process.argv.slice(2);

if (!buildFolder || !basePath?.startsWith('/') || !basePath.endsWith('/') || !port) {
  console.error('Usage: node scripts/serve-pages.mjs <build folder> <base path> <port>');
  console.error('The base path starts and ends with "/", for example /pages/.');
  process.exit(1);
}

const buildRoot = resolve(buildFolder);
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

async function findFile(requestPath) {
  const relativePath = decodeURIComponent(requestPath.slice(basePath.length));
  const filePath = resolve(buildRoot, relativePath);

  // Do not serve files outside the build folder, for example with "../" in the URL.
  if (filePath !== buildRoot && !filePath.startsWith(buildRoot + sep)) {
    return undefined;
  }

  try {
    const fileStats = await stat(filePath);
    return fileStats.isDirectory() ? join(filePath, 'index.html') : filePath;
  } catch {
    return undefined;
  }
}

async function sendFile(response, filePath, statusCode) {
  const fileContent = await readFile(filePath);
  const contentType = contentTypes[extname(filePath)] ?? 'application/octet-stream';
  response.writeHead(statusCode, { 'Content-Type': contentType });
  response.end(fileContent);
}

const server = createServer((request, response) => {
  const requestPath = new URL(request.url ?? '/', 'http://localhost').pathname;

  if (!requestPath.startsWith(basePath)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  findFile(requestPath)
    .then((filePath) =>
      filePath
        ? sendFile(response, filePath, 200)
        : sendFile(response, join(buildRoot, 'index.html'), 404),
    )
    .catch((error) => {
      console.error(error);
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Server error');
    });
});

server.listen(Number(port), () => {
  console.log(`Serves ${buildRoot} at http://localhost:${port}${basePath}`);
});
