// The SVG is the master. Export independent contours to retain overlapping strokes.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../../../..')
const sharp = require(path.join(root, 'web/node_modules/sharp'))
const dir = path.resolve(__dirname, '..')
const svg = fs.readFileSync(path.join(dir, 'svg/jeseul.svg'), 'utf8')
const white = svg.replace('#151519', '#FFFFFF')
const viewBox = svg.match(/viewBox="([^"]+)"/)[1]
const paths = [...svg.matchAll(/<path d="([^"]+)"|<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map(([,d,x,y,r]) =>
  d || `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 -${2*r} 0Z`)
if (paths.length !== 8) throw Error('Unexpected master contours')
fs.writeFileSync(path.join(root,'web/src/marketing/brand/jeseulMark.ts'),
  '// Generated from identity/logo/jeseul/svg/jeseul.svg by scripts/export.cjs.\nexport const JESEUL_MARK = '+JSON.stringify({viewBox,paths},null,2)+' as const;\n')
fs.writeFileSync(path.join(dir,'svg/jeseul-white.svg'),white)
fs.mkdirSync(path.join(dir,'png'),{recursive:true})
for(const [name,source] of [['jeseul',svg],['jeseul-white',white]])
  sharp(Buffer.from(source),{density:576}).png().toFile(path.join(dir,'png',name+'.png')).catch(e=>{console.error(e);process.exitCode=1})
