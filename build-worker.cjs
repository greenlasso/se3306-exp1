const fs = require('fs')
const path = require('path')
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const files = {'/csr':read('lab1-csr/dist/index.html'),'/ssg':read('lab1-ssg/dist/index.html')}
for (const name of fs.readdirSync(path.join(__dirname,'lab1-csr/dist/assets'))) {
  files['/assets/'+name] = read('lab1-csr/dist/assets/'+name)
}
const entry = read('lab1-ssr/page.js').replace('module.exports = function page','function page') +
  '\nconst files = '+JSON.stringify(files)+'\n' + `
export default {
  async fetch(request) {
    const path = new URL(request.url).pathname.replace(/\\/$/,'')
    if (!path) return Response.redirect(new URL('/csr', request.url),302)
    const ssr = path === '/ssr'
    if (!ssr && !Object.hasOwn(files,path)) return new Response('Not found',{status:404})
    const type = path.endsWith('.css') ? 'text/css' : path.endsWith('.js') ? 'text/javascript' : 'text/html'
    return new Response(ssr ? page(new Date().toISOString()) : files[path], {
      headers: {'content-type':type+'; charset=utf-8','cache-control':'no-store'}
    })
  }
}
`
const dist = path.join(__dirname,'dist/server')
fs.mkdirSync(dist,{recursive:true})
fs.writeFileSync(path.join(dist,'package.json'), '{"type":"module"}')
fs.writeFileSync(path.join(dist,'index.js'),entry)
