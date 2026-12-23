// Serve the unbundled source so a refresh picks up each edit.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const types={'.js':'text/javascript','.png':'image/png','.webp':'image/webp','.ttf':'font/ttf','.html':'text/html'}
const port=Number(process.env.PORT || 4173)
createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  const file=path==='/' ? 'shell.html' : /^\/[a-zA-Z0-9_-]+\.(js|webp|png|ttf|html)$/.test(path) ? 'dist'+path : null
  try {
    if(!file) return res.writeHead(404).end()
    const data=await readFile(new URL(file,import.meta.url))
    res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-store'})
    res.end(data)
  } catch {res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Squad Surge ready at http://127.0.0.1:'+port+'/   (Ctrl+C to stop)'))
