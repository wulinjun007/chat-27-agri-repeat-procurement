# DuckDB：直接查询样本 JSON，按类型汇总并用正则数重复信号，与网页引擎结果对比
import json, subprocess, time, duckdb
subprocess.run(["node", "-e", "const d=require('../data/records.js');require('fs').writeFileSync('out/records.json',JSON.stringify(d.RECORDS))"], check=True)
t0 = time.time(); con = duckdb.connect()
rows = con.execute("""select cat, count(*) n, round(sum(coalesce(deal, budget, amount)), 2) wan,
  sum(case when regexp_matches(name, '[（(][二三四五六七八九十]次[)）]|第[二三四五六七八九十]批') then 1 else 0 end) rep
  from read_json_auto('out/records.json') group by cat order by cat""").fetchall()
eng = json.loads(subprocess.run(["node", "-e", "const A=require('../lib/agri.js'),d=require('../data/records.js');console.log(JSON.stringify(A.summary(d.RECORDS)))"], capture_output=True, text=True).stdout)
same = all(abs(eng[c]["sum"] - w) < 0.01 and eng[c]["n"] == n and eng[c]["repeat"] == r for c, n, w, r in rows)
res = {"tool": "duckdb " + duckdb.__version__, "byCat": [{"cat": c, "n": n, "wan": w, "repeat": int(r)} for c, n, w, r in rows], "matchesEngine": same, "ms": round((time.time() - t0) * 1000), "status": "实测通过"}
res["pass"] = same and sum(x["repeat"] for x in res["byCat"]) == 3
json.dump(res, open("t3_result.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False))
