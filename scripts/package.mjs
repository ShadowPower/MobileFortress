import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const dataUrl = (path, type) => 'data:' + type + ';base64,' + readFileSync(new URL(path, root)).toString('base64');
const css = read('style.css').replace(
  /url\(["']?assets\/fusion\.woff2["']?\)/,
  'url(' + dataUrl('assets/fusion.woff2', 'font/woff2') + ')'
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
  .replaceAll('assets/icon.png', dataUrl('assets/icon.png', 'image/png'))
  .replace('assets/favicon.ico', dataUrl('assets/favicon.ico', 'image/x-icon'))
  .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, () => '<style>' + css + '</style>')
  .replace(/<script src="(src\/[^"]+)"><\/script>/g, (_, path) => '<script>\n' + read(path) + '\n</script>')
  .replace('</body>', () => '<script type="text/plain" id="font-licenses">' + licenses + '</script>\n</body>');
if (!source.includes('data:font/woff2') || source.includes('script src=') || source.includes('href="assets/')) {
  throw Error('Incomplete bundle');
}
mkdirSync(new URL('release/', root), { recursive: true });
writeFileSync(new URL('release/移动堡垒.html', root), source);
