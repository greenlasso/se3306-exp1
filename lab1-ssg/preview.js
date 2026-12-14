const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const file = path.join(__dirname, 'dist', 'index.html')
if (!fs.existsSync(file)) throw new Error('先运行 node build-ssg.js')
http.createServer((req, res) => {
  const url = req.url.split('?')[0]
  if (url !== '/' && url !== '/index.html') return res.writeHead(404).end()
  fs.readFile(file, (error, html) => {
    if (error) return res.writeHead(500).end()
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
    res.end(html)
  })
}).listen(8080, () => console.log('SSG http://localhost:8080'))
