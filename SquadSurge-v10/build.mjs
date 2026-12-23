// Inline all scripts in one document so a cached script can't mix releases.
// Run node build.mjs after changing shell.html or any of the game scripts.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { Script } from 'node:vm'
const images={}
for(const file of readdirSync('dist').sort()){
  if(file.endsWith('.webp'))images[file.slice(0,-5)]='data:image/webp;base64,'+readFileSync('dist/'+file,'base64')
}
const html = readFileSync('shell.html','utf8')
  .replace(/<link rel="preload" href="bold.ttf".*?>/,'')
  .replace('url(bold.ttf)','url(data:font/ttf;base64,'+readFileSync('dist/bold.ttf','base64')+')')
const page = html.replace(/<script src="([a-z]+\.js)"><\/script>/g, (_,name) => {
  const code = readFileSync('dist/'+name,'utf8').replace('const bundledArt={}',()=> 'const bundledArt='+JSON.stringify(images))
  new Script(code, {filename:name})
  if (/<\/script/i.test(code)) throw new Error('Cannot inline '+name)
  return '<script>\n// '+name+'\n'+code+'\n</script>\n'
})
if ((page.match(/<script>/g)||[]).length !== 5) throw new Error('Incomplete game bundle')
writeFileSync('dist/index.html',page)
