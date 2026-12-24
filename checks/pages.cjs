const fs = require('node:fs');
const assert = require('node:assert/strict');
const archive = fs.readdirSync('public/archives', { recursive: true })
  .filter(file => file.endsWith('index.html'))
  .map(file => fs.readFileSync('public/archives/' + file, 'utf8')).join('\n');
for (const file of fs.readFileSync(__dirname + '/original-paths.txt','utf8').trim().split(/\r?\n/)) {
  const html = fs.readFileSync('public/' + file,'utf8');
  assert(html.includes('Hexo 8.') && html.includes('https://leeyaa.github.io/'), file);
  if (/^20\d\d\//.test(file)) {
    assert(html.includes('post-body') && html.length > 8000, file);
    assert(archive.includes('href="/' + encodeURI(file.replace('index.html','')) + '"'), file);
  }
  for (const [,url] of html.matchAll(/(?:href|src)="(\/[^/"][^"]*)"/g)) {
    const target = decodeURIComponent(url.split(/[?#]/)[0]);
    assert(fs.existsSync('public' + target), file + ' -> ' + target);
  }
}
console.log('Original URLs and archive verified');
