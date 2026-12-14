# 本机证据

打开三个本地服务，按报告顺序截图。将截图放在本目录，建议使用 PNG。
在 Chrome 的 Lighthouse 面板中选择 Desktop 和 Performance，执行 Analyze page load。
在报告菜单选择保存为 JSON，依次命名为 csr.json、ssr.json、ssg.json。
保持三个服务运行，从实验根目录执行 `node measure.mjs`，将 table.md 的数据填入主报告。
原始 JSON 可能包含本机信息，默认忽略，不必上传。
