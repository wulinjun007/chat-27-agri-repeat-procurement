# chat-27-agri-repeat-procurement

农业重复采购筛选台：把一段 Grok 对话里的农机、植保无人机、农业信息化采购样本（13 条）整理成统一字段，标出“二次 / 三次 / 第二批”这类重复信号，并按农时推算该盯公告的月份。

- 在线：https://wulinjun007.github.io/chat-27-agri-repeat-procurement/
- 报告：report.md（网页 #report）
- 数据来源：用户 Grok 对话，未独立核验。没有抓取任何政府采购网站；没有原文链接。
- 月份、机会排序都是推断；单价 15–25 元/亩来自对话，作为建议值使用。

## 运行
直接打开 index.html。测试：

~~~bash
node tests/agri.test.cjs                    # 引擎单测
node tests/ui.cjs http://127.0.0.1:8727/    # 交互测试，需要 Playwright
~~~

试跑脚本见 trials/TRIALS.md。

许可：MIT（代码）。对话摘录的样本数据仅供参考。
