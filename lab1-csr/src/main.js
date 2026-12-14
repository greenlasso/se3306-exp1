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

// 只有固定模板和已转义文本进入 HTML。
document.getElementById('app').innerHTML = '<main>' + render('CSR', new Date().toISOString()) + '</main>'
