// Writes ar.html, the Arabic address of the site (https://www.jouhari.ae/ar), from index.html.
// Run after every edit to index.html: node build-ar.mjs  (Vercel also runs it on each deploy).
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('.', import.meta.url);
let html = readFileSync(new URL('index.html', dir), 'utf8');
const URL_EN = 'https://www.jouhari.ae/';
const URL_AR = 'https://www.jouhari.ae/ar';

function pick(name, lang) {
  const line = html.split('\n').find((l) => l.trim().startsWith('var ' + name + ' = {'));
  if (!line) throw new Error('missing ' + name);
  const m = line.match(new RegExp(lang + ':("(?:[^"\\\\]|\\\\.)*")'));
  if (!m) throw new Error('missing ' + name + '.' + lang);
  return JSON.parse(m[1]);
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const T = { en: esc(pick('TITLE', 'en')), ar: esc(pick('TITLE', 'ar')) };
const D = { en: esc(pick('DESC', 'en')), ar: esc(pick('DESC', 'ar')) };

function swap(from, to) {
  const n = html.split(from).length - 1;
  if (n !== 1) throw new Error('expected one match, found ' + n + ': ' + from.slice(0, 70));
  html = html.replace(from, () => to);
}
swap('<html lang="en" dir="ltr">', '<html lang="ar" dir="rtl">');
swap('<title>' + T.en + '</title>', '<title>' + T.ar + '</title>');
swap('<meta name="description" content="' + D.en + '">', '<meta name="description" content="' + D.ar + '">');
swap('<link rel="canonical" href="' + URL_EN + '">', '<link rel="canonical" href="' + URL_AR + '">');
swap('<meta property="og:title" content="' + T.en + '">', '<meta property="og:title" content="' + T.ar + '">');
swap('<meta property="og:description" content="' + D.en + '">', '<meta property="og:description" content="' + D.ar + '">');
swap('<meta property="og:url" content="' + URL_EN + '">', '<meta property="og:url" content="' + URL_AR + '">');
swap('<meta property="og:locale" content="en_AE">', '<meta property="og:locale" content="ar_AE">');
swap('<meta property="og:locale:alternate" content="ar_AE">', '<meta property="og:locale:alternate" content="en_AE">');
swap('<meta name="twitter:title" content="' + T.en + '">', '<meta name="twitter:title" content="' + T.ar + '">');
swap('<meta name="twitter:description" content="' + D.en + '">', '<meta name="twitter:description" content="' + D.ar + '">');
swap('<style>', '<script>window.AJ_LANG="ar";</script>\n<style>');

writeFileSync(new URL('ar.html', dir), html);
console.log('ar.html written (' + html.length + ' chars)');
