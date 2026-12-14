import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))

const children = []
const run = (cwd, file, ...args) => {
  const proc = spawn(process.execPath, [file, ...args], { cwd, stdio: 'inherit' })
  children.push(proc)
}
const read = async (port, path='/') => {
  const res = await fetch('http://127.0.0.1:' + port + path)
  assert.equal(res.status, 200)
  return res.text()
}
try {
  run('lab1-csr', 'node_modules/vite/bin/vite.js', '--host','127.0.0.1','--strictPort')
  run('lab1-ssr', 'server.js')
  run('lab1-ssg', 'preview.js')
  for (let i=0; i<60; i++) {
    try { await Promise.all([5173,3000,8080].map(p => read(p))); break }
    catch { await wait(200) }
  }
  assert.ok(children.every(c => c.exitCode === null), '服务已退出，请检查端口占用')
  const [csr, ssr, ssg] = await Promise.all([5173,3000,8080].map(p => read(p)))
  assert.match(csr, /<div id="app"><\/div>/)
  assert.ok(!csr.includes('浏览器收到的第一份 HTML'))
  assert.match(await read(5173, '/src/main.js'), /浏览器收到的第一份 HTML/)
  assert.equal(ssg, readFileSync('lab1-ssg/dist/index.html', 'utf8'))
  const articles = html => html.match(/<article>[\s\S]*?<\/article>/g)
  assert.equal(articles(ssr).length, 10)
  assert.deepEqual(articles(ssr),articles(ssg))
  await wait(150)
  assert.notEqual(ssr, await read(3000))
  assert.equal(ssg, await read(8080))
  console.table([csr,ssr,ssg].map((html,i)=>({mode:['CSR','SSR','SSG'][i], bytes:Buffer.byteLength(html),articles:articles(html)?.length || 0})))
  console.log('PASS')
  await import('./build-worker.cjs')
  const entry = await import('./dist/server/index.js')
  const get = async path => {
    const res = await entry.default.fetch(new Request('https://example.org/' + path))
    assert.equal(res.status,200)
    return res.text()
  }
  const built = await get('csr')
  for (const [,path] of built.matchAll(/"(\/assets\/[^"]+)"/g)) assert.ok((await get(path.slice(1))).length)
  assert.equal(await get('ssg'),ssg)
  assert.deepEqual(articles(await get('ssr')),articles(ssr))
  console.log('Worker PASS')
  if (process.argv.includes('--serve')) {
    console.log('CSR http://127.0.0.1:5173/   SSR http://127.0.0.1:3000/   SSG http://127.0.0.1:8080/')
    console.log('Press Ctrl+C to stop.')
    await new Promise(resolve => process.once('SIGINT', resolve))
  }
} finally {
  children.forEach(c => c.kill())
}
