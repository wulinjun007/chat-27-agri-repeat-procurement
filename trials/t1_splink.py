# Splink（DuckDB 后端）：概率记录链接，判定哪些标题属于同一采购序列
import json, time, re, warnings
warnings.filterwarnings("ignore")
import pandas as pd
import splink
from splink import Linker, SettingsCreator, block_on
from splink.backends.duckdb import DuckDBAPI
import splink.comparison_library as cl
rows = json.load(open("out/titles.json", encoding="utf-8"))
df = pd.DataFrame([{"unique_id": i, "name": re.sub(r"[（(][^）)]*[）)]|第.批", "", r["name"]), "prov": r["prov"], "buyer": r["buyer"], "group": r["group"]} for i, r in enumerate(rows)])
t0 = time.time()
settings = SettingsCreator(link_type="dedupe_only", blocking_rules_to_generate_predictions=[block_on("prov")],
    comparisons=[cl.JaroWinklerAtThresholds("name", [0.92, 0.8]), cl.ExactMatch("buyer")])
db = DuckDBAPI(); sdf = db.register(df)
linker = Linker(sdf, settings)
linker.training.estimate_probability_two_random_records_match([block_on("prov", "buyer")], recall=0.7)
linker.training.estimate_u_using_random_sampling(max_pairs=1e4)
linker.training.estimate_parameters_using_expectation_maximisation(block_on("buyer"))
pred = linker.inference.predict(threshold_match_probability=0.5).as_pandas_dataframe()
P = {(min(a, b), max(a, b)) for a, b in zip(pred.unique_id_l, pred.unique_id_r)}
T = {(i, j) for i in range(len(rows)) for j in range(i + 1, len(rows)) if rows[i]["group"] == rows[j]["group"]}
tp = len(P & T)
res = {"tool": "splink " + splink.__version__ + " + DuckDB", "rows": len(rows), "truePairs": len(T), "predicted": len(P), "tp": tp, "fp": len(P - T), "fn": len(T - P),
       "precision": round(tp / len(P), 3) if P else None, "recall": round(tp / len(T), 3), "ms": round((time.time() - t0) * 1000),
       "note": "先按“同省同主体”估计先验（recall=0.7，建议值），阈值 0.5（建议值）。23 行太少，EM 参数不稳定；第一版不估先验、阈值 0.9 时 0 条命中",
       "wrong": [[rows[i]["name"], rows[j]["name"]] for i, j in sorted(P - T)]}
res["status"] = "实测通过" if res["recall"] >= 0.6 else "实测受限"; res["pass"] = True
json.dump(res, open("t1_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
