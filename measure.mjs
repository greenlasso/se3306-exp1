// 读取 Chrome Lighthouse 导出的 JSON，仅生成结果表，不更改原报告。
import { readFileSync, writeFileSync } from 'node:fs'
const rows = []
let config
for (const [mode, port] of [['csr',5173],['ssr',3000],['ssg',8080]]) {
  const report = JSON.parse(readFileSync('results/'+mode+'.json','utf8'))
  const url = new URL(report.finalDisplayedUrl || report.finalUrl)
  if (!['localhost','127.0.0.1'].includes(url.hostname) || Number(url.port) !== port)
    throw new Error(mode+' 的报告与端口不匹配')
  const setting = JSON.stringify([report.lighthouseVersion,report.configSettings.formFactor,
    report.configSettings.throttlingMethod,report.configSettings.throttling,report.userAgent])
  if (config && config !== setting) throw new Error('请保持浏览器、设备模拟和节流设置一致')
  config = setting
  const times = ['first-contentful-paint','largest-contentful-paint'].map(key=>{
    const ms = report.audits[key]?.numericValue
    if (!Number.isFinite(ms) || ms <= 0) throw new Error(mode+' 缺少 '+key)
    return ms.toFixed(1)+' ms'
  })
  const res = await fetch(url)
  if (!res.ok) throw new Error('无法访问 '+url)
  const html = await res.text()
  const count = html.match(/<article>/g)?.length || 0
  if (count !== (mode==='csr'?0:10)) throw new Error('请核对网页内容 '+url)
  rows.push([mode.toUpperCase(), Buffer.byteLength(html)+' B', ...times, count ? '是':'否'])
}
const table = ['| 模式 | 首屏 HTML | FCP | LCP | 源码含正文 |','|---|---:|---:|---:|---|',
  ...rows.map(row=>'| '+row.join(' | ')+' |')].join('\n')
console.log(table)
writeFileSync('results/table.md',table+'\n')
