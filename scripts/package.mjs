import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const font = readFileSync(new URL('assets/fusion.woff2', root)).toString('base64');
const css = read('style.css').replace(
  /url\(["']?assets\/fusion\.woff2["']?\)/,
  'url(data:font/woff2;base64,' + font + ')'
);
const licenses = [
  'OFL.txt',
  'LICENSES/ark-pixel/OFL.txt',
  'LICENSES/cubic-11/OFL.txt',
  'LICENSES/galmuri/LICENSE.txt',
]
  .map((p) => read('assets/' + p))
  .join('\n');
const source = read('index.html')
  .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, () => '<style>' + css + '</style>')
  .replace(/<script src="(src\/[^"]+)"><\/script>/g, (_, path) => '<script>\n' + read(path) + '\n</script>')
  .replace('</body>', () => '<script type="text/plain" id="font-licenses">' + licenses + '</script>\n</body>');
if (!source.includes('data:font/woff2') || source.includes('script src=')) throw Error('Incomplete bundle');
mkdirSync(new URL('release/', root), { recursive: true });
writeFileSync(new URL('release/移动堡垒.html', root), source);
