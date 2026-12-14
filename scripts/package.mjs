import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const dataUrl = (path, type) => 'data:' + type + ';base64,' + readFileSync(new URL(path, root)).toString('base64');
// Keep the licensed font and its notices in the project only.
const css = read('style.css').replace(/@font-face\s*\{[^}]*fusion\.woff2[^}]*\}\s*/, '');
const source = read('index.html')
  .replaceAll('assets/icon.png', dataUrl('assets/icon.png', 'image/png'))
  .replace('assets/favicon.ico', dataUrl('assets/favicon.ico', 'image/x-icon'))
  .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, () => '<style>' + css + '</style>')
  .replace(/<script src="(src\/[^"]+)"><\/script>/g, (_, path) => '<script>\n' + read(path) + '\n</script>');
if (source.includes('fusion.woff2') || source.includes('script src=') || source.includes('href="assets/')) {
  throw Error('Incomplete bundle');
}
const bytes = Buffer.byteLength(source);
if (bytes > 1_000_000) throw Error(`Bundle exceeds 1 MB (${bytes} bytes)`);
mkdirSync(new URL('release/', root), { recursive: true });
writeFileSync(new URL('release/移动堡垒.html', root), source);
