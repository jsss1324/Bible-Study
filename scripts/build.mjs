import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const modules = {};

async function compile(directory, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const input = join(directory, entry.name);
    if (entry.isDirectory()) {
      await compile(input, join(destination, entry.name));
      continue;
    }
    if (!entry.name.endsWith('.ts')) continue;
    const source = await readFile(input, 'utf8');
    const compiled = stripTypeScriptTypes(source, { mode: 'strip' })
      .replace(/(from\s+['"][./][^'"]+)\.ts(['"])/g, '$1.js$2');
    const file = join(destination, entry.name.replace(/\.ts$/, '.js'));
    modules[relative(output, file).split(sep).join('/')] = compiled;
    await writeFile(file, compiled);
  }
}

await compile(join(root, 'src'), join(output, 'src'));
for (const name of ['index.html', 'styles.css']) await copyFile(join(root, name), join(output, name));

const html = await readFile(join(root, 'index.html'), 'utf8');
const css = await readFile(join(root, 'styles.css'), 'utf8');
const encoded = JSON.stringify(modules).replaceAll('<', '\\u003c');
const loader = String.raw`
const sources = ${encoded};
const urls = new Map();
function moduleUrl(name) {
  if (urls.has(name)) return urls.get(name);
  if (!Object.hasOwn(sources, name)) throw new Error('모듈을 찾을 수 없습니다: ' + name);
  const source = sources[name].replace(/(from\s+['"])(\.[^'"]+)(['"])/g, (_, before, spec, after) => {
    const path = new URL(spec, 'https://app.local/' + name).pathname.slice(1);
    return before + moduleUrl(path) + after;
  });
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  urls.set(name, url);
  return url;
}
try {
  await import(moduleUrl('src/main.js'));
} catch (error) {
  document.querySelector('#app').textContent = '웹앱을 시작할 수 없습니다.';
  console.error(error);
}
`;
const standalone = html.replace('<link rel="stylesheet" href="./styles.css">', () => '<style>' + css + '</style>')
  .replace('<script type="module" src="./src/main.js"></script>', () => '<script type="module">' + loader + '</script>');
await writeFile(join(output, 'OPEN.html'), standalone);
console.log('Built dist/ and dist/OPEN.html');
