const posts = [
  ['浏览器收到的第一份 HTML', '在 Network 里打开文档响应，查看正文是否随首个请求返回。'],
  ['从空容器到文章列表', '浏览器执行入口脚本后，十篇文章才会出现在页面中。'],
  ['为什么源码和元素不同', '查看源代码显示原始文档，元素面板展示脚本修改后的 DOM。'],
  ['服务器何时拼接页面', '路由处理函数可以在收到请求后读取数据，生成当次响应。'],
  ['把渲染提前到构建时', '构建脚本将正文写入文件，静态服务器只需要读取成品。'],
  ['刷新能否看到新内容', '比较页面上的时间，区分重新请求文档与重新生成文档。'],
  ['首次内容绘制 FCP', '文字或图像首次出现时，用户才知道页面开始显示内容。'],
  ['最大内容绘制 LCP', '视口中最大的候选内容完成绘制时，记录对应的时间。'],
  ['搜索引擎能读到什么', '关闭脚本后仍可见的正文，也能被只解析 HTML 的爬虫读取。'],
  ['如何选择渲染方式', '先判断内容更新频率与个性化需求，再考虑首屏和交互成本。']
]

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c])
}

function render(mode, time) {
  const [label, phase] = {
    CSR: ['客户端渲染', '浏览器执行时间'],
    SSR: ['服务端渲染', '请求生成时间'],
    SSG: ['静态站点生成', '构建写入时间']
  }[mode]
  const articles = posts.map(([title, body], i) => `
    <article>
      <span>${String(i + 1).padStart(2, '0')}</span>
      <div><h2>${escapeHTML(title)}</h2><p>${escapeHTML(body)}</p></div>
    </article>`).join('')
  return `<header><b>SE3306 <i>/</i> 前端实验室</b><small>实验 01 · 渲染对比</small></header>
  <section class="banner" aria-label="渲染信息">
    <div><strong>${mode}</strong><em>${label}</em></div>
    <div class="clock">${phase} · UTC<time datetime="${time}">${time.replace('T',' ').slice(0,-1)}</time></div>
  </section>
  <div class="heading"><h1>文章列表</h1><small>共 ${posts.length} 篇</small>
    ${mode === 'SSR' ? '<button type="button" onclick="location.reload()">刷新当前时间 ↻</button>' : ''}
  </div>
  <section class="grid" aria-label="文章列表">${articles}
  </section>`
}

module.exports = function page(time) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="data:,">
  <title>SSG · 文章列表 | SE3306</title>
  <style>
* { box-sizing: border-box }
body { margin:0; background:#f5f6f2; color:#162e30; font:16px/1.5 system-ui,"Microsoft YaHei",sans-serif }
main { width:min(1120px,92%); margin:0 auto 40px }
header,.banner,.heading,.banner>div:first-child { display:flex; align-items:center; gap:16px }
header,.banner { justify-content:space-between }
header { padding:20px 0 }
i { margin:0 8px; color:#11816d }
small,p { color:#48605e }
.banner { background:#0d393a; border-radius:18px; padding:22px 32px; color:white;
  background-image:repeating-radial-gradient(circle at 56% 185%,transparent 0 14px,#ffffff0d 15px 16px) }
strong { font:700 clamp(42px,6vw,68px)/1.1 system-ui; letter-spacing:-.04em; color:#a5f1cd }
em { font:600 19px system-ui }
.clock { font-size:13px; color:#c3e7dc }
time { display:block; font:600 16px/1.8 monospace; color:white }
.heading { padding:20px 0 14px; min-height:74px }
h1,h2,p { margin:0 }
h1 { font-size:24px }
button { margin-left:auto; font:inherit; font-size:14px; padding:7px 14px; border:1px solid #0f6559; color:#10594e; border-radius:20px; background:white; cursor:pointer }
button:hover,button:focus-visible { color:white; background:#10594e }
.grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px }
article { display:flex; gap:16px; padding:17px 20px; background:white; border:1px solid #dbe3dc; border-radius:12px }
span { color:#08745f; font:bold 16px/1.65 monospace }
h2 { font-size:17px }
p { font-size:14px; margin-top:4px }
@media(max-width:860px) {
  .grid { grid-template-columns:1fr }
  .banner { flex-direction:column; align-items:flex-start; padding:22px }
  .heading,header { gap:8px; flex-wrap:wrap }
  article { padding:16px; gap:12px }
}
  </style>
</head>
<body>
  <main>${render('SSG', time)}</main>
</body>
</html>`
}
