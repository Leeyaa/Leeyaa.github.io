const fs = require('node:fs');
const path = require('node:path');

// Serve only the two libraries used by Mist, including their license notices.
hexo.extend.generator.register('local-assets', () => {
  const fa = '@fortawesome/fontawesome-free';
  const files = [fa + '/css/all.min.css', fa + '/LICENSE.txt', 'animate.css/animate.min.css'];
  for (const font of fs.readdirSync(path.join(hexo.base_dir, 'node_modules', fa, 'webfonts'))) {
    if (font.endsWith('.woff2')) files.push(fa + '/webfonts/' + font);
  }
  return files.map(file => ({
    path: 'lib/' + file.replace(fa, 'font-awesome'),
    data: fs.readFileSync(path.join(hexo.base_dir, 'node_modules', file))
  }));
});
