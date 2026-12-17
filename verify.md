更新于 2026-12-17 17:28 上海时间。本节只放验证结果，命令都可复制重跑。

| 项 | 结果 | 命令 / 证据 |
|---|---|---|
| 引擎单测 | 27 / 27 通过 | node tests/*.test.cjs → tests/unit_result.json |
| 交互测试（本地） | 21 / 21 通过 | node tests/ui.cjs http://localhost:PORT/ → tests/ui_result.json |
| 交互测试（线上） | 21 / 21 通过 | node tests/ui.cjs https://wulinjun007.github.io/chat-27-agri-repeat-procurement/ |
| 试跑 t1（splink 5.0.0 + DuckDB） | 实测通过 | trials/t1_result.json |
| 试跑 t2（RapidFuzz 3.14.7） | 实测通过 | trials/t2_result.json |
| 试跑 t3（duckdb 2.0.1） | 实测通过 | trials/t3_result.json |
| 部署 | main 0331acf · gh-pages 0331acf（Pages 只从 gh-pages 提供，含 .nojekyll）。这是本次更新前的最终提交；更新本行会产生新提交，以仓库最新提交为准 | GitHub 连接器 pushFiles（整批一次提交，未逐文件上传） |

### curl HEAD

```
# curl -sI，2026-12-17 17:27 上海时间
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/.nojekyll
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/index.html
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/app.js
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/styles.css
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/report.md
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/README.md
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/LICENSE
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/iterations/ROUND_LOG.md
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/media/branches.svg
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/media/hero-ai.svg
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/media/sketch-ai.svg
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/media/repos/01.svg
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/samples/verified-repos.json
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/lib/agri.js
200 https://wulinjun007.github.io/chat-27-agri-repeat-procurement/data/records.js
```

### 说明

- 插图为二进制 JPEG，连接器只能推送文本，所以把压缩后的图以 data URI 包进 media/hero-ai.svg、media/sketch-ai.svg（仍是同一张 AI 生成图）；原图与截图保留在本地 /workspace/chat-sites/27-agri-repeat-procurement/，没有上传。
- GitHub 读取（仓库核验）走连接器，无法直接套 shell 的 flock，改为同一单元内串行、每次间隔 ≥1.1 秒；推送期间由后台进程持有 /tmp/sidebiz-github.lock 与 /tmp/sidebiz-push.lock，浏览器测试套 /tmp/sidebiz-browser.lock。
- trials/node_modules 未推送；重跑请先 npm i。
