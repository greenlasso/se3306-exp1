# AI 首轮核心逻辑草稿

下列片段分别用于三个运行环境，未组合成可运行文件。

```js
const posts = Array.from({length: 10}, (_, i) => ({
  title: '文章标题 ' + (i+1), body: '这是第 ' + (i+1) + ' 篇文章。'
}))
function list() {
  return '<h1>文章列表</h1>' + posts.map(p =>
    '<article><h2>' + p.title + '</h2><p>' + p.body + '</p></article>'
  ).join('')
}
// CSR 入口
document.getElementById('app').innerHTML = list()
// SSR 路由（在 Node 入口使用上面的 posts 和 list）
app.get('/', (req,res) => res.send('<!doctype html><body>' + list() + '</body>'))
// SSG 脚本（在 Node 入口使用上面的 posts 和 list）
fs.mkdirSync('dist', {recursive:true})
fs.writeFileSync('dist/index.html', '<!doctype html><body>' + list() + '</body>')
```
