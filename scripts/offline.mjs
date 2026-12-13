import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync(file, 'utf8')
const license = read('node_modules/three/LICENSE')
const page = read('dist/index.html')
  .replace(
    /<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/,
    (_, file) => '<style>' + read('dist/' + file) + '</style>',
  )
  .replace(
    /<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/,
    (_, file) =>
      '<script type="module">\n/*!\n' +
      license +
      '\n*/\n' +
      read('dist/' + file).replace(/<\/script/gi, '<\\/script') +
      '\n</script>',
  )
if (page.includes('./assets/') || page.length < 300000)
  throw Error('Standalone build missing resources')
writeFileSync('dist/After-the-Tide.html', page)
writeFileSync('dist/THREE-LICENSE.txt', license)
