const express = require('express')
const page = require('./page')
const app = express()
app.disable('x-powered-by')
app.disable('etag')

// 在路由内生成时间和 HTML，避免进程启动时就固定页面。
app.get(['/', '/api', '/api/index'], (req, res) => {
  const time = new Date().toISOString()
  res.set('Cache-Control', 'no-store').type('html').send(page(time))
})

if (require.main === module) {
  const port = Number(process.env.PORT || 3000)
  app.listen(port, () => console.log('SSR http://localhost:' + port))
}
module.exports = app
