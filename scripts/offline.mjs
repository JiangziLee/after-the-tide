import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')
const license = read('node_modules/three/LICENSE')
const page = read('dist-last-ferry/index.html')
  .replace(
    /<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/,
    (_, file) => '<style>' + read('dist-last-ferry/' + file) + '</style>',
  )
  .replace(
    /<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/,
    (_, file) =>
      '<script type="module">\n/*!\n' +
      license +
      '\n*/\n' +
      read('dist-last-ferry/' + file).replace(/<\/script/gi, '<\\/script') +
      '\n</script>',
  )
if (page.includes('./assets/') || page.length < 300000)
  throw Error('Standalone build missing resources')
writeFileSync('dist-last-ferry/Last-Ferry.html', page)
writeFileSync('dist-last-ferry/THREE-LICENSE.txt', license)
