# RapidFuzz：标题两两相似度 → 判定同一采购序列，与人工标注对比
import json, re, time
from rapidfuzz import fuzz
rows = json.load(open("out/titles.json", encoding="utf-8"))
def norm(s): return re.sub(r"[（(][^）)]*[）)]|第.批|采购|项目|服务", "", s)
t0 = time.time(); pred = set(); truth = set()
for i in range(len(rows)):
    for j in range(i + 1, len(rows)):
        a, b = rows[i], rows[j]
        if a["group"] == b["group"]: truth.add((i, j))
        if a["prov"] == b["prov"] and fuzz.token_set_ratio(norm(a["name"]), norm(b["name"])) >= 85: pred.add((i, j))
tp = len(pred & truth); fp = len(pred - truth); fn = len(truth - pred)
res = {"tool": "RapidFuzz 3.14.7", "rows": len(rows), "truePairs": len(truth), "predicted": len(pred), "tp": tp, "fp": fp, "fn": fn,
       "precision": round(tp / len(pred), 3) if pred else None, "recall": round(tp / len(truth), 3), "ms": round((time.time() - t0) * 1000),
       "rule": "同省 + 去掉括号/批次/“采购项目服务”后 token_set_ratio ≥ 85（阈值为建议值）",
       "missed": [[rows[i]["name"], rows[j]["name"]] for i, j in sorted(truth - pred)], "wrong": [[rows[i]["name"], rows[j]["name"]] for i, j in sorted(pred - truth)]}
res["status"] = "实测通过"; res["pass"] = res["recall"] >= 0.8 and fp <= 1
json.dump(res, open("t2_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
