'use strict'
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const files = { '/':'editor.html', '/editor.html':'editor.html', '/style.css':'style.css', '/editor.js':'editor.js', '/tools.js':'tools.js' }
const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript'}
const server=http.createServer((req,res)=>{
  const key=req.url.split('?')[0]
  if(!Object.hasOwn(files,key) || !['GET','HEAD'].includes(req.method)){
    res.writeHead(404).end('Not found')
    return
  }
  const name=files[key]
  fs.readFile(path.join(__dirname,name),(err,data)=>{
    if(err){res.writeHead(500).end('Could not open file');return}
    res.writeHead(200,{'Content-Type':types[path.extname(name)]+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'})
    res.end(data)
  })
})
if(require.main===module){
  server.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>{
    console.log('Writing desk at http://127.0.0.1:'+server.address().port)
  })
}
module.exports=server
