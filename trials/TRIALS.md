排名前三是 Splink（86）、RapidFuzz（80）、DuckDB（78），三个都在本机跑过。结果文件在 trials/t*_result.json。

试跑用的标题集是 23 条：13 条对话样本，加 10 条我构造的测试标题（标“构造（测试用，非真实公告）”）。构造标题模拟“首次招标 / 二次招标 / 续签”，另有 2 条同乡镇但无关的干扰项。人工标注了哪些属于同一采购序列，一共 9 对。

| 试跑 | 仓库 | 做了什么 | 结果 | 状态 |
|---|---|---|---|---|
| t1 | moj-analytical-services/splink 5.0.0 + DuckDB | 去掉括号和批次后，按“同省”分块，名称用 Jaro-Winkler、采购主体精确匹配，EM 训练后预测 | 召回 1.0（9/9），精确 0.818：把“明水县通泉乡农村道路维修采购”误判成农机采购的同一序列（2 对）。第一版没估先验、阈值 0.9 时 0 条命中；按“同省同主体”估先验、阈值改成 0.5（建议值）后才有结果 | 实测通过 |
| t2 | rapidfuzz/RapidFuzz 3.14.7 | 同省 + 去掉括号、批次、“采购/项目/服务”后 token_set_ratio ≥ 85（建议值） | 召回 0.889（8/9），精确 1.0；漏了“安阳县玉米飞防服务”和“安阳县玉米病虫害飞防服务项目”这一对 | 实测通过 |
| t3 | duckdb/duckdb 2.0.1 | 直接 SQL 读样本 JSON，按类型汇总金额并用正则数重复信号 | 与网页引擎的汇总完全一致：农机 5 条 2794.73 万、无人机 4 条（3 条有金额）627 万、信息化 4 条 20768 万，重复信号 3 条；73ms | 实测通过 |

复制运行（在 trials/ 目录下）：

~~~bash
python3 -m venv venv && venv/bin/pip install splink rapidfuzz duckdb pandas
node make_titles.cjs            # 生成 out/titles.json（23 条，含 10 条构造标题）
venv/bin/python t1_splink.py
venv/bin/python t2_rapidfuzz.py
venv/bin/python t3_duckdb.py
~~~

结论：样本只有 23 条时，规则（RapidFuzz）比概率模型（Splink）更稳；Splink 要等公告上千条、能做分块和训练时才划算（推断）。两者都会把“同一乡镇的不同采购”拉到一起，所以最后一步仍要人工看品目。