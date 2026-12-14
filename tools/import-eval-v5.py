#!/usr/bin/env python3
"""
将「V6 五维实测能力评估 + 《码表·手册 v0.1》132段真声质检」导出为 traningdemo 前端数据包：
- 北京五方桥店 (X5668, 11人)：V6 全量 + 132段真声《手册 v0.1》（102 错题卡 + 88 金句 + 合规红线 + 新旧效度对比）
- 北京超极合生汇店 (X3699, 9人)：V6 全量 + 3 名代表性顾问实听 ASR 核验
- 西安 12 店 (104人)：统一对齐至 V6 五维口径（场景化讲车 16% / 探需 16% / 顾虑应对 20% / 邀约与推进 24% / 勤奋度 24%）

输出: src/scripts/x_eval_v5_data.js
"""

import json
import os
import statistics
import sys

EVAL_DIR = "/Users/mi/Desktop/培训内容生产专员空间/销售能力评估"
V6_DIR = os.path.join(EVAL_DIR, "v6")
V6_DATA = os.path.join(V6_DIR, "data")
V6_SCRIPTS = os.path.join(V6_DIR, "scripts")
XIAN_CACHE = os.path.join(EVAL_DIR, ".cache_xian_90d_v5_202609_11.json")
BJ_WFQ_TRAIN_CACHE = os.path.join(EVAL_DIR, ".cache_bj_wfq_v5_202609_11.json")
BJ_CJHSH_TRAIN_CACHE = os.path.join(EVAL_DIR, ".cache_bj_cjhsh_v5_202609_11.json")
OUT_JS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "scripts", "x_eval_v5_data.js")

for p in (EVAL_DIR, V6_SCRIPTS):
    if p not in sys.path:
        sys.path.insert(0, p)

import eval_store_v6 as v6  # noqa: E402
import eval_xian_city_v5 as v5  # noqa: E402


# V6 新五维体系 ↔ 最新 49 点标准知识点映射 (x_kp_v13.js)
DIM_KP_MAP = {
    "d1": {
        "name": "场景化讲车",
        "weight": 16,
        "ability": "场景化讲车",
        "kps": ["XM-S06", "XM-S08", "XM-S09", "XM-P15", "XM-P10"],
        "subs": ["1.1", "1.2"],
    },
    "d2": {
        "name": "探需",
        "weight": 16,
        "ability": "探需",
        "kps": ["XM-S01", "XM-S02", "XM-S04", "XM-C01"],
        "subs": ["2.1"],
    },
    "d3": {
        "name": "顾虑应对",
        "weight": 20,
        "ability": "顾虑解除",
        "kps": ["XM-S11", "XM-S07", "XM-P02", "XM-P05", "XM-P08"],
        "subs": ["3.1"],
    },
    "d4": {
        "name": "邀约与推进",
        "weight": 24,
        "ability": "促单成交",
        "kps": ["XM-S10", "XM-S12", "XM-O02", "XM-O03"],
        "subs": ["4.1", "4.2", "4.3"],
    },
    "d5": {
        "name": "勤奋度",
        "weight": 24,
        "ability": "客户经营",
        "kps": ["XM-C01", "XM-C02", "XM-S01"],
        "subs": ["5.1", "5.2", "5.3"],
    },
}


def clean_jargon(txt):
    s = str(txt or "")
    for bad, good in (
        ("按店均平滑校准后", "按样本量防波动校准后"),
        ("平滑校准后", "按样本量校准后"),
        ("新口径", "近期同口径"),
    ):
        s = s.replace(bad, good)
    return s


def load_train_rate_map(*paths):
    m = {}
    for p in paths:
        if not os.path.exists(p):
            continue
        with open(p, encoding="utf-8") as f:
            c = json.load(f)
        for a in (c.get("formal_advisors") or []) + (c.get("rookie_advisors") or []):
            tr = a.get("training") or {}
            if tr.get("rate") is not None:
                m[str(a.get("x_mi_id"))] = round(float(tr["rate"]) * 100, 1)
    return m


def pick_v6_case(rec):
    if not isinstance(rec, dict):
        return None
    return {
        "id": rec.get("id") or "",
        "date": str(rec.get("date") or "")[:16],
        "car": rec.get("carModel") or "",
        "score": rec.get("score"),
        "tags": (rec.get("tags") or [])[:5],
        "reason": str(rec.get("scoreReason") or "")[:240],
    }


def build_v6_store_rows(org_id, short_name, full_name, region, city, beidou_fn, v6_fn, train_map, manual_fn=None, audits_fn=None):
    bd = json.load(open(os.path.join(V6_DATA, beidou_fn), encoding="utf-8"))
    cal_raw = json.load(open(os.path.join(V6_DATA, v6_fn), encoding="utf-8"))
    frontline = cal_raw["frontline"]
    scored, perf_med, cap_med, store_dim_avgs = v6.score_store(short_name, org_id, bd, frontline)

    man_map = {}
    if manual_fn and os.path.exists(os.path.join(V6_DATA, manual_fn)):
        man_map = {str(x["mid"]): x for x in json.load(open(os.path.join(V6_DATA, manual_fn), encoding="utf-8"))}

    audit_map = {}
    if audits_fn and os.path.exists(os.path.join(V6_DATA, audits_fn)):
        for au in json.load(open(os.path.join(V6_DATA, audits_fn), encoding="utf-8")):
            nm = str(au.get("name") or "").split("（")[0].strip()
            if nm:
                audit_map[nm] = au

    raw_by_mid = {str(a["x_mi_id"]): a for a in frontline}
    sc_store = (bd.get("scopes") or {}).get("store") or {}
    sc_city = (bd.get("scopes") or {}).get("city") or {}
    blended_d2l = 0.6 * (sc_store.get("retail_d2l_rate") or 0.14) + 0.4 * (sc_city.get("retail_d2l_rate") or 0.14)
    store_c2s = sc_store.get("clue_to_schedule_rate") or 0.10
    store_avg_mlock = statistics.mean([a["true_retail_lock_cnt"] / a["activeMonths"] for a in frontline]) if frontline else 1.0
    med_mdrv = statistics.median([(v6.to_num(a.get("drive_repeat_cnt")) or 0) / a["activeMonths"] for a in frontline]) if frontline else 1.0
    med_mvc = statistics.median([(v6.to_num(a.get("clue_call_connect_valid_num")) or 0) / a["activeMonths"] for a in frontline]) if frontline else 1.0
    med_mfol = statistics.median([(v6.to_num(a.get("follow_repeat_cnt")) or 0) / a["activeMonths"] for a in frontline]) if frontline else 1.0
    med_moff = statistics.median([(v6.to_num(a.get("new_offline_clue_cnt")) or 0) / a["activeMonths"] for a in frontline]) if frontline else 1.0

    def mean_of(fn, default):
        vals = [fn(a) for a in frontline if fn(a) is not None]
        return statistics.mean(vals) if vals else default

    b_scene = mean_of(lambda a: a["td_qc"].get("scene_explain_rate"), 0.60)
    b_inter = mean_of(lambda a: a["td_qc"].get("interactive_experience_rate"), 0.55)
    b_noi = mean_of(lambda a: a["corpus"]["sl"]["noiRate"], 0.65)
    b_sl_obj = mean_of(lambda a: a["corpus"]["sl"]["objRate"], 0.35)
    b_inv = mean_of(lambda a: a["corpus"]["sl"]["invRate"], 0.50)
    b_close = mean_of(lambda a: a["corpus"]["td"]["closeRate"], 0.50)

    def r10_val(k_pass, n, prior, k_sh):
        if not n:
            return None
        sh, _ = v6.shrink_rate(k_pass, n, prior, k_sh)
        return v6.excel_round(v6.piecewise_linear(sh - prior, [(-0.20, 3.0), (-0.08, 5.5), (0.00, 7.0), (0.08, 8.5), (0.16, 9.5), (0.25, 10.0)]), 1)

    manual_meta = None
    advisors_out = []
    for row in scored:
        mid = str(row["mid"])
        raw = raw_by_mid.get(mid) or {}
        am = raw.get("activeMonths") or row.get("activeMonths") or 3.0
        edp = row.get("edp") or {}
        tm = edp.get("tenureMonths")
        is_rookie = bool(tm is not None and tm < 2.0)
        hire_days = max(15, round((tm or 6.0) * 30.4))
        qc = row.get("tdQc") or {}
        qc_n = qc.get("valid_drive_recording_cnt") or 0
        c_td = row.get("tdMeta") or {}
        c_sl = row.get("slMeta") or {}

        dims_arr = list(row["dims"])
        old_dims = list(dims_arr)
        old_cap = row["capScore"]
        new_cap = row["capScore"]
        err_total = 0
        scr_total = 0
        r1_cnt = r4_cnt = r2_cnt = 0
        red_capped = False
        errs_out = []
        scrs_out = []

        dim_groups = json.loads(json.dumps(row.get("dimGroups") or []))
        for g in dim_groups:
            for it in g.get("items") or []:
                it["rawTxt"] = clean_jargon(it.get("rawTxt"))
                it["cmpTxt"] = clean_jargon(it.get("cmpTxt"))
                it["tip"] = clean_jargon(it.get("tip"))
                it["note"] = clean_jargon(it.get("note"))

        # 若该顾问已跑通《码表·手册 v0.1》12段真声质检（五方桥店 11 人），按 build_wufangqiao_manual_v01.py 口径融合升级
        if mid in man_map:
            m_rec = man_map[mid]
            valid_ds = [d for d in (m_rec.get("test_drive", []) + m_rec.get("sales", [])) if d.get("isValid", True)]
            errs = [e for d in valid_ds for e in d.get("errorCases", [])]
            scrs = [s for d in valid_ds for s in d.get("scriptCandidates", [])]
            r1_cnt = sum(1 for e in errs if str(e.get("redLine", "")).startswith("R1"))
            r4_cnt = sum(1 for e in errs if str(e.get("redLine", "")).startswith("R4"))
            r2_cnt = sum(1 for e in errs if str(e.get("redLine", "")).startswith("R2"))
            red_capped = (r1_cnt >= 2 or r4_cnt >= 3)

            def mod_stats(mod_name):
                return [e for e in errs if e.get("module") == mod_name], [s for s in scrs if s.get("module") == mod_name]

            def clamp10(v, lo=2.0, hi=10.0):
                return v6.excel_round(max(lo, min(hi, v)), 1)

            s11 = r10_val((qc.get("scene_explain_rate") or 0) * qc_n, qc_n, b_scene, 20.0) or 7.0
            s12 = r10_val((qc.get("interactive_experience_rate") or 0) * qc_n, qc_n, b_inter, 20.0) or 7.0
            s21 = r10_val(c_sl.get("noiPass", 0), c_sl.get("noiN", 0), b_noi, 15.0) or 7.0
            s31 = r10_val(c_sl.get("objPass", 0), c_sl.get("objN", 0), b_sl_obj, 15.0) or 7.0
            s41 = r10_val(c_sl.get("invPass", 0), c_sl.get("invN", 0), b_inv, 15.0) or 7.0
            c2s = raw.get("clue_to_schedule_rate")
            s42 = 0.0 if not c2s else v6.excel_round(v6.piecewise_linear(v6.safe_div(c2s, store_c2s), v6.CONV_KNOTS), 1)
            s43 = r10_val(c_td.get("closePass", 0), c_td.get("closeN", 0), b_close, 15.0) or 7.0

            e3, g3 = mod_stats("产品介绍")
            w_e3 = sum(1.3 if str(e.get("subClass", "")).startswith(("3.3", "3.5")) else 0.9 for e in e3)
            w_g3 = sum(0.9 if s.get("grade") == "S" else 0.6 for s in g3)
            m_s3 = clamp10(7.2 + w_g3 - w_e3)
            new_d1 = v6.excel_round((0.30 * s11 + 0.40 * s12 + 0.30 * m_s3) * 10.0, 1)

            e1, g1 = mod_stats("需求分析")
            w_e1 = sum(1.1 if str(e.get("subClass", "")).startswith("1.2") else 0.8 for e in e1)
            w_g1 = sum(1.2 if s.get("grade") == "S" else 0.9 for s in g1)
            m_s1 = clamp10(7.0 + w_g1 - w_e1)
            new_d2 = v6.excel_round((0.35 * s21 + 0.65 * m_s1) * 10.0, 1)

            e2, g2 = mod_stats("异议处理")
            e2_biz = [e for e in e2 if not e.get("redLine")]
            m_s2 = clamp10(7.2 + sum(0.9 if s.get("grade") == "S" else 0.7 for s in g2) - sum(0.9 for _ in e2_biz))
            new_d3 = v6.excel_round((0.30 * s31 + 0.70 * m_s2) * 10.0, 1)

            e4, g4 = mod_stats("邀约推进")
            m_s4 = clamp10(7.2 + len(g4) * 0.9 - len(e4) * 0.9)
            new_d4 = v6.excel_round((0.20 * s41 + 0.35 * s42 + 0.25 * s43 + 0.20 * m_s4) * 10.0, 1)

            old_cap = v6.excel_round(sum(v * w for (_, _, w, _), v in zip(v6.DIMS, old_dims) if v is not None) / sum(w for (_, _, w, _), v in zip(v6.DIMS, old_dims) if v is not None), 1)
            dims_arr = [new_d1, new_d2, new_d3, new_d4, old_dims[4]]
            new_cap = v6.excel_round(sum(v * w for (_, _, w, _), v in zip(v6.DIMS, dims_arr)), 1)

            err_total = len(errs)
            scr_total = len(scrs)
            errs_out = [
                {
                    "subClass": e.get("subClass") or "",
                    "concern": e.get("concern") or "",
                    "redLine": e.get("redLine") or "",
                    "missingAction": e.get("missingAction") or "",
                    "summary": e.get("summary") or "",
                    "evidence": e.get("summaryEvidence") or "",
                    "module": e.get("module") or "",
                }
                for e in errs[:10]
            ]
            scrs_out = [
                {
                    "grade": s.get("grade") or "A",
                    "subClass": s.get("subClass") or "",
                    "concern": s.get("concern") or "",
                    "matchedAction": s.get("matchedAction") or "",
                    "summary": s.get("summary") or "",
                    "goldenScript": s.get("goldenScript") or "",
                    "module": s.get("module") or "",
                }
                for s in scrs[:10]
            ]
            # 把实听真声子卡追加进对应维度展示，不写任何黑话
            for g, nd, mod_it in [
                (dim_groups[0], new_d1, {"code": "1.3", "name": "真声抽样·场景讲车（手册v0.1）", "weightPct": "占本维 30%", "score": m_s3, "rawTxt": f"12段实听发现错题 {len(e3)} 条、S/A金句 {len(g3)} 条", "cmpTxt": f"实战表现 {m_s3} / 10 分", "tip": (e3[0].get("summary") if e3 else "讲车场景化呈现与版本差异对比清晰"), "note": "基于 132 段逐字 ASR 人工+大模型核验"}),
                (dim_groups[1], new_d2, {"code": "2.2", "name": "真声抽样·需求深探（手册v0.1）", "weightPct": "占本维 65%", "score": m_s1, "rawTxt": f"12段实听发现错题 {len(e1)} 条、S/A金句 {len(g1)} 条", "cmpTxt": f"实战表现 {m_s1} / 10 分", "tip": (e1[0].get("summary") if e1 else "能顺势接住客户信号并深挖家庭与用车痛点"), "note": "基于 132 段逐字 ASR 人工+大模型核验"}),
                (dim_groups[2], new_d3, {"code": "3.2", "name": "真声抽样·顾虑拆解（手册v0.1）", "weightPct": "占本维 70%", "score": m_s2, "rawTxt": f"业务错题 {len(e2_biz)} 条、S/A金句 {len(g2)} 条" + (f"（另检出红线 R1×{r1_cnt} / R4×{r4_cnt}）" if (r1_cnt or r4_cnt) else ""), "cmpTxt": f"实战表现 {m_s2} / 10 分", "tip": (e2[0].get("summary") if e2 else "顾虑回应有共情、有实测或政策依据"), "note": "合规红线独立亮牌警示，不混入业务能力分"}),
                (dim_groups[3], new_d4, {"code": "4.4", "name": "真声抽样·邀约推进（手册v0.1）", "weightPct": "占本维 20%", "score": m_s4, "rawTxt": f"12段实听发现错题 {len(e4)} 条、S/A金句 {len(g4)} 条", "cmpTxt": f"实战表现 {m_s4} / 10 分", "tip": (e4[0].get("summary") if e4 else "试驾和通话结尾都能顺势给出下一步明确节点"), "note": "基于 132 段逐字 ASR 人工+大模型核验"}),
            ]:
                g["score"] = nd
                g["items"].append(mod_it)

        dims_dict = {f"d{i+1}": dims_arr[i] for i in range(5)}
        valid_pairs = [(v6.DIMS[i][1], dims_arr[i]) for i in range(5) if dims_arr[i] is not None]
        strongest = max(valid_pairs, key=lambda t: t[1])[0] if valid_pairs else ""
        weakest = min(valid_pairs, key=lambda t: t[1])[0] if valid_pairs else ""

        clue_tot = int(raw.get("new_clue_cnt") or 0)
        calls = int(raw.get("clue_call_num") or 0)
        vcalls = int(raw.get("clue_call_connect_valid_num") or 0)
        drv = int(raw.get("drive_repeat_cnt") or 0)
        sch = int(raw.get("pdc_schedule_not_wi_net_cnt") or 0)
        trl = int(raw.get("true_retail_lock_cnt") or 0)
        d2l_pct = round((raw.get("retail_d2l_rate") or 0) * 100, 1)

        # 生成与 V6 对齐的开口率探针 & 短板清单
        open_rates = {
            "sellPoint": round((qc.get("scene_explain_rate") or 0) * 100, 1) if qc.get("scene_explain_rate") is not None else None,
            "posInteract": round((qc.get("interactive_experience_rate") or 0) * 100, 1) if qc.get("interactive_experience_rate") is not None else None,
            "pricePolicy": round((raw.get("finance_sale_rate") or 0) * 100, 1) if raw.get("finance_sale_rate") is not None else None,
            "closing": round((c_td.get("closeRate") or 0) * 100, 1) if c_td.get("closeRate") is not None else None,
            "callInvite": round((c_sl.get("invRate") or 0) * 100, 1) if c_sl.get("invRate") is not None else None,
            "callObjection": round((c_sl.get("objRate") or 0) * 100, 1) if c_sl.get("objRate") is not None else None,
            "noiOpen": round((c_sl.get("noiRate") or 0) * 100, 1) if c_sl.get("noiRate") is not None else None,
        }

        au = audit_map.get(row["name"])
        advisors_out.append({
            "mid": mid,
            "name": row["name"],
            "orgId": org_id,
            "store": short_name,
            "region": region,
            "city": city,
            "format": "园区销售/零售中心" if "销售" in short_name else "商超体验/旗舰店",
            "schemaTag": "V6+手册v0.1(132段真声)" if mid in man_map else ("V6全量质检+真声核验" if au else "V6全量质检"),
            "isRookie": is_rookie,
            "hireDays": hire_days,
            "tenureMonths": tm,
            "tenureTier": edp.get("tenureTier") or "成熟期(≥12月)",
            "peerGroup": "爬坡期(<6月)" if (tm is not None and tm < 6.0) else "成长/成熟期(≥6月)",
            "tier": "零售新人" if is_rookie else ("零售主管" if "主管" in str(edp.get("posName") or "") else "零售顾问"),
            "dims": dims_dict,
            "oldDims": {f"d{i+1}": old_dims[i] for i in range(5)},
            "perfScore": row["perfScore"],
            "capScore": new_cap,
            "oldCap": old_cap,
            "talentType": row["talentType"],
            "strongest": strongest,
            "weakest": weakest,
            "weaks": [],  # 下方统一按门店均值校准写入明显短板
            "trainRate": train_map.get(mid, 96.0),
            "tdQc": {
                "validCnt": qc_n,
                "safetyRate": round((qc.get("safety_reminder_rate") or 0) * 100, 1) if qc.get("safety_reminder_rate") is not None else None,
                "sceneRate": round((qc.get("scene_explain_rate") or 0) * 100, 1) if qc.get("scene_explain_rate") is not None else None,
                "interRate": round((qc.get("interactive_experience_rate") or 0) * 100, 1) if qc.get("interactive_experience_rate") is not None else None,
                "sRate": round((qc.get("recording_valid_s_rate") or 0) * 100, 1) if qc.get("recording_valid_s_rate") is not None else None,
            },
            "funnel": {
                "clueTotal": clue_tot,
                "clueOnline": int(raw.get("new_online_clue_cnt") or 0),
                "clueOffline": int(raw.get("new_offline_clue_cnt") or 0),
                "calls": calls,
                "validCalls": vcalls,
                "effPhoneRate": round((raw.get("effect_phone_rate") or 0) * 100, 1),
                "schedule": sch,
                "drive": drv,
                "lockAll": int(raw.get("lock_cnt") or 0),
                "retailLock": trl,
                "d2lRate": d2l_pct,
                "c2sRate": round((raw.get("clue_to_schedule_rate") or 0) * 100, 1),
                "finRate": round((raw.get("finance_sale_rate") or 0) * 100, 1),
                "optPayRate": 0.0,
                "paidAsp": round(raw.get("l_extra_asp") or 0),
            },
            "tdN": c_td.get("complete") or 0,
            "slN": c_sl.get("newSchemaCnt") or 0,
            "openRates": open_rates,
            "dimGroups": dim_groups,
            "lowItems": row.get("lowItems") or [],
            "errTotal": err_total,
            "scrTotal": scr_total,
            "r1Cnt": r1_cnt,
            "r4Cnt": r4_cnt,
            "r2Cnt": r2_cnt,
            "redCapped": red_capped,
            "errs": errs_out,
            "scrs": scrs_out,
            "auditNote": au,
            "bestTd": pick_v6_case(c_td.get("best")),
            "worstTd": pick_v6_case(c_td.get("worst")),
        })

    # 若包含《手册 v0.1》重算结果，同步刷新门店维均、象限和明显短板（低于店均 ≥ 4 分）
    if man_map:
        perf_med_new = statistics.median([r["perfScore"] for r in advisors_out])
        cap_med_new = statistics.median([r["capScore"] for r in advisors_out])
        store_d2l = sc_store.get("retail_d2l_rate") or 0.14
        for r in advisors_out:
            hc = r["capScore"] >= cap_med_new
            hp = (r["perfScore"] >= perf_med_new) or (r["funnel"]["retailLock"] >= round(store_avg_mlock * 3) and (r["funnel"]["d2lRate"] / 100.0) >= store_d2l)
            r["talentType"] = "双优标杆" if (hc and hp) else ("强结果·动作待规范" if hp else ("高规范·转化待突破" if hc else "双低重点帮扶"))
        manual_meta = {
            "sampleCount": 132,
            "advisorCount": len(man_map),
            "errorTotal": sum(r["errTotal"] for r in advisors_out),
            "scriptTotal": sum(r["scrTotal"] for r in advisors_out),
            "r1Total": sum(r["r1Cnt"] for r in advisors_out),
            "r4Total": sum(r["r4Cnt"] for r in advisors_out),
            "oldCapPerfR": v6.excel_round(statistics.mean([r["perfScore"] for r in advisors_out]), 1),
        }

    # 按 V6 门店均值更新每个人的「明显短板」（较店均低 ≥ 4 分，或最低维）
    dim_avgs_final = {}
    for i, (dk, dname, _, _) in enumerate(v6.DIMS):
        vals = [r["dims"][dk] for r in advisors_out if r["dims"].get(dk) is not None]
        dim_avgs_final[dk] = round(sum(vals) / len(vals), 1) if vals else 70.0

    for r in advisors_out:
        wlist = []
        for dk, dname, _, _ in v6.DIMS:
            v = r["dims"].get(dk)
            avg = dim_avgs_final[dk]
            if v is not None and (avg - v) >= 4.0:
                wlist.append({
                    "dk": dk, "dname": dname, "score": v,
                    "rawGap": round(v - avg, 1),
                    "kps": DIM_KP_MAP[dk]["kps"],
                })
        wlist.sort(key=lambda x: x["rawGap"])
        r["weaks"] = wlist[:2]

    # 按新 V6 capScore 排序并给能力榜/业绩榜排名
    advisors_out.sort(key=lambda r: (r["capScore"], r["perfScore"]), reverse=True)
    for idx, r in enumerate(advisors_out, 1):
        r["capRank"] = idx
    for idx, r in enumerate(sorted(advisors_out, key=lambda x: x["perfScore"], reverse=True), 1):
        r["perfRank"] = idx

    perf_avg = round(sum(r["perfScore"] for r in advisors_out) / len(advisors_out), 1) if advisors_out else 0
    cap_avg = round(sum(r["capScore"] for r in advisors_out) / len(advisors_out), 1) if advisors_out else 0

    store_obj = {
        "orgId": org_id,
        "name": short_name,
        "fullName": full_name,
        "region": region,
        "city": city,
        "format": "园区销售/零售中心" if "销售" in short_name else "商超体验/旗舰店",
        "v6Flagship": True,
        "hasManualV01": bool(man_map),
        "formalN": sum(1 for r in advisors_out if not r["isRookie"]),
        "rookieN": sum(1 for r in advisors_out if r["isRookie"]),
        "perfAvg": perf_avg,
        "capAvg": cap_avg,
        "dimAvgs": dim_avgs_final,
        "d2lRate": round((sc_store.get("retail_d2l_rate") or 0) * 100, 1),
        "c2sRate": round((sc_store.get("clue_to_schedule_rate") or 0) * 100, 1),
        "onlineClues": sc_store.get("new_online_clue_cnt") or 0,
        "offlineClues": sc_store.get("new_offline_clue_cnt") or 0,
        "retailLock": sc_store.get("true_retail_lock_cnt") or 0,
    }
    return store_obj, advisors_out, manual_meta


def convert_xian_to_v6(cache):
    """把西安 12 店 104 人统一映射到 V6 五维体系（场景化讲车/探需/顾虑应对/邀约与推进/勤奋度），使用业务白话。"""
    formal = cache["formal_advisors"]
    rookie = cache["rookie_advisors"]
    cal = v5.calibrate_city_v5(
        formal, rookie, cache["dcc_list"], cache["obs_list"], cache["city_data"], cache["beidou_splits"]
    )
    all_xian = [(a, False) for a in formal] + [(r, True) for r in rookie]

    # 先按 V6 五维把每个人旧维/子指标重映射为 d1~d5
    store_raw_groups = {}
    mapped = []
    for a, is_rookie in all_xian:
        sc = a.get("scores") or {}
        ts = a.get("track_summary") or {}
        td = a.get("td") or {}
        sl = a.get("sl") or {}
        td_n = td.get("completeN") or 0
        sl_n = sl.get("completeN") or 0
        edp = a.get("edp") or {}
        tr = a.get("training") or {}
        mid = str(a.get("x_mi_id"))
        store_nm = a.get("shortShop") or v5.short_shop_name(a.get("x_org_name") or "")

        def sc10(key, fallback=7.0):
            it = sc.get(key)
            if isinstance(it, (list, tuple)) and it[0] is not None:
                return round(float(it[0]), 1)
            return fallback

        s41, s42 = sc10("4.1"), sc10("4.2")
        s44 = sc10("4.4")
        s21, s22, s23 = sc10("2.1"), sc10("2.2"), sc10("2.3")
        s31 = sc10("3.1")
        s11, s12, s13 = sc10("1.1"), sc10("1.2"), sc10("1.3")

        d1 = round((0.40 * s41 + 0.60 * s42) * 10.0, 1)
        d2 = round((0.50 * s21 + 0.50 * s23) * 10.0, 1)
        d3 = round(s31 * 10.0, 1)
        d4 = round((0.25 * s23 + 0.40 * s22 + 0.35 * s44) * 10.0, 1)
        d5 = round((0.35 * s11 + 0.25 * s12 + 0.40 * s13) * 10.0, 1)
        cap_v6 = round(0.16 * d1 + 0.16 * d2 + 0.20 * d3 + 0.24 * d4 + 0.24 * d5, 1)
        perf_v6 = ts.get("perfScore") or 65.0

        row = {
            "mid": mid,
            "name": a.get("x_staff_name") or "",
            "orgId": a.get("x_org_id") or "",
            "store": store_nm,
            "region": "西安",
            "city": "西安市",
            "format": a.get("format") or "",
            "schemaTag": "V6口径映射(90天语料)",
            "isRookie": is_rookie,
            "hireDays": max(15, round((edp.get("tenureMonths") or (1.5 if is_rookie else 8.0)) * 30.4)),
            "tenureMonths": round(edp["tenureMonths"], 1) if edp.get("tenureMonths") is not None else None,
            "tenureTier": edp.get("tenureTier") or ("爬坡期(<6月)" if is_rookie else "成长期(6-12月)"),
            "peerGroup": a.get("peerGroup") or ("爬坡期(<6月)" if is_rookie else "成长/成熟期(≥6月)"),
            "tier": "零售新人" if is_rookie else ("零售主管" if (edp.get("groupName") == "主管" or "主管" in str(edp.get("posName") or "")) else "零售顾问"),
            "dims": {"d1": d1, "d2": d2, "d3": d3, "d4": d4, "d5": d5},
            "perfScore": perf_v6,
            "capScore": cap_v6,
            "talentType": a.get("talentType") or "稳健达标",
            "trainRate": round((tr.get("rate") or 0) * 100, 1) if tr.get("assigned") else None,
            "funnel": {
                "clueTotal": a.get("new_clue_cnt") or 0,
                "clueOnline": a.get("new_online_clue_cnt") or 0,
                "clueOffline": a.get("new_offline_clue_cnt") or 0,
                "calls": a.get("clue_call_num") or 0,
                "validCalls": a.get("clue_call_connect_valid_num") or 0,
                "effPhoneRate": round((a.get("effect_phone_rate") or 0) * 100, 1),
                "schedule": a.get("pdc_schedule_not_wi_net_cnt") or 0,
                "drive": a.get("drive_repeat_cnt") or 0,
                "lockAll": a.get("lock_cnt") or 0,
                "retailLock": a.get("true_retail_lock_cnt") or 0,
                "d2lRate": round((a.get("retail_d2l_rate") or 0) * 100, 1),
                "c2sRate": round((a.get("clue_to_schedule_rate") or 0) * 100, 1),
                "finRate": round((a.get("finance_sale_rate") or 0) * 100, 1),
                "optPayRate": round((a.get("opt_pay_rate") or 0) * 100, 1),
                "paidAsp": round(a.get("l_paid_asp") or 0),
            },
            "tdN": td_n,
            "slN": sl_n,
            "openRates": {
                "sellPoint": round((td.get("spPass") or 0) / td_n * 100, 1) if td_n else None,
                "posInteract": round((td.get("posPass") or 0) / td_n * 100, 1) if td_n else None,
                "pricePolicy": round((td.get("pricePass") or 0) / td_n * 100, 1) if td_n else None,
                "closing": round((td.get("closePass") or 0) / td_n * 100, 1) if td_n else None,
                "callInvite": round((sl.get("invPass") or 0) / sl["invEval"] * 100, 1) if sl.get("invEval") else None,
                "callObjection": round((sl.get("objPass") or 0) / sl["objTrig"] * 100, 1) if sl.get("objTrig") else None,
            },
            "_subScores": (s41, s42, s21, s23, s31, s22, s44, s11, round((s11 + s12) / 2, 1), s13),
            "_counts": (td, sl, a),
            "bestTd": pick_v6_case(td.get("best")),
            "worstTd": pick_v6_case(td.get("worst")),
            "errTotal": 0, "scrTotal": 0, "r1Cnt": 0, "r4Cnt": 0, "r2Cnt": 0, "errs": [], "scrs": [],
        }
        mapped.append(row)
        store_raw_groups.setdefault(store_nm, []).append(row)

    # 算门店均分并为西安每人生成业务白话 dimGroups & 短板
    stores_out = []
    for oid, st in cache["city_data"]["stores"].items():
        nm = v5.short_shop_name(st.get("x_org_name") or oid)
        group = store_raw_groups.get(nm) or []
        dim_avgs = {}
        for dk, _, _, _ in v6.DIMS:
            vals = [r["dims"][dk] for r in group if r["dims"].get(dk) is not None]
            dim_avgs[dk] = round(sum(vals) / len(vals), 1) if vals else 70.0
        perf_avg = round(sum(r["perfScore"] for r in group) / len(group), 1) if group else 65.0
        cap_avg = round(sum(r["capScore"] for r in group) / len(group), 1) if group else 70.0
        stores_out.append({
            "orgId": oid,
            "name": nm,
            "fullName": st.get("x_org_name") or "",
            "region": "西安",
            "city": "西安市",
            "format": st.get("format") or "",
            "v6Flagship": False,
            "formalN": sum(1 for r in group if not r["isRookie"]),
            "rookieN": sum(1 for r in group if r["isRookie"]),
            "perfAvg": perf_avg,
            "capAvg": cap_avg,
            "dimAvgs": dim_avgs,
            "d2lRate": round((st.get("retail_d2l_rate") or 0) * 100, 1),
            "c2sRate": round((st.get("clue_to_schedule_rate") or 0) * 100, 1),
            "onlineClues": st.get("new_online_clue_cnt") or 0,
            "offlineClues": st.get("new_offline_clue_cnt") or 0,
            "retailLock": st.get("true_retail_lock_cnt") or st.get("retail_lock_cnt") or 0,
        })

    store_avg_map = {s["name"]: s for s in stores_out}
    for r in mapped:
        st_info = store_avg_map.get(r["store"]) or {}
        d_avgs = st_info.get("dimAvgs") or {}
        s41, s42, s21, s23, s31, s22, s44, s11, s52, s13 = r.pop("_subScores")
        td, sl, raw_a = r.pop("_counts")
        td_n = max(1, td.get("completeN") or 0)
        inv_n = max(1, sl.get("invEval") or 0)
        obj_n = max(1, sl.get("objTrig") or 0)
        r["dimGroups"] = [
            {
                "idx": 0, "key": "d1", "name": "场景化讲车", "weightPct": "16%", "score": r["dims"]["d1"],
                "desc": "试驾中结合客户用车场景讲清卖点，并引导动手体验",
                "items": [
                    {"code": "1.1", "name": "试驾讲解有画面感", "weightPct": "占本维 40%", "score": s41, "rawTxt": f"{td.get('completeN',0)} 场完整试驾里 {td.get('spPass',0)} 场做到位，达成率 {round((td.get('spPass',0))/td_n*100,1)}%", "cmpTxt": f"门店均线 {round(d_avgs.get('d1',70),1)} 分", "tip": "试驾中少背干参数，多结合通勤/家庭情景打比方" if s41 < 7 else "场景化卖点拆解自然到位"},
                    {"code": "1.2", "name": "车内互动与体感确认", "weightPct": "占本维 60%", "score": s42, "rawTxt": f"{td.get('completeN',0)} 场试驾里 {td.get('posPass',0)} 场客户正向互动", "cmpTxt": f"门店均线 {round(d_avgs.get('d1',70),1)} 分", "tip": "试驾途中有意识让客户上手体验并追问体感" if s42 < 7 else "车内体感互动频次充分"},
                ],
            },
            {
                "idx": 1, "key": "d2", "name": "探需", "weightPct": "16%", "score": r["dims"]["d2"],
                "desc": "电话开场不劝退，顺势聊出客户真实用车需求与关注点",
                "items": [
                    {"code": "2.1", "name": "电话沟通与需求挖掘", "weightPct": "占本维 100%", "score": round((s21 + s23) / 2, 1), "rawTxt": f"有效接通占比 {round((raw_a.get('effect_phone_rate') or 0)*100,1)}% · 通话记录 {sl.get('completeN',0)} 通", "cmpTxt": f"门店均线 {round(d_avgs.get('d2',70),1)} 分", "tip": "前 10 秒少问“还看吗”，用具体权益和试驾邀请开场" if r["dims"]["d2"] < 70 else "破冰与需求问询稳健"},
                ],
            },
            {
                "idx": 2, "key": "d3", "name": "顾虑应对", "weightPct": "20%", "score": r["dims"]["d3"],
                "desc": "客户说太忙/看竞品/有顾虑时能否接住话头并给出解法",
                "items": [
                    {"code": "3.1", "name": "电话异议与推脱化解", "weightPct": "占本维 100%", "score": s31, "rawTxt": f"{sl.get('objTrig',0)} 通遇顾虑电话里成功化解 {sl.get('objPass',0)} 通", "cmpTxt": f"门店均线 {round(d_avgs.get('d3',70),1)} 分", "tip": "遇到“忙/不急”不要顺势挂断，给加微发对比或上门试驾方案" if s31 < 7 else "异议共情与化解节奏稳"},
                ],
            },
            {
                "idx": 3, "key": "d4", "name": "邀约与推进", "weightPct": "24%", "score": r["dims"]["d4"],
                "desc": "既看电话里能不能约进店，也看试驾后能不能引回展厅锁单",
                "items": [
                    {"code": "4.1", "name": "电话主动约时间+给理由", "weightPct": "占本维 25%", "score": s23, "rawTxt": f"{sl.get('invEval',0)} 通电话评估里 {sl.get('invPass',0)} 通明确邀约（{round((sl.get('invPass',0))/inv_n*100,1)}%）", "cmpTxt": f"门店均线 {round(d_avgs.get('d4',70),1)} 分", "tip": "每通有效电话必给具体二选一时段到店邀约" if s23 < 7 else "明确到店邀约到位"},
                    {"code": "4.2", "name": "线上线索→到店排程率", "weightPct": "占本维 40%", "score": s22, "rawTxt": f"收到线索后成功约排程占比 {round((raw_a.get('clue_to_schedule_rate') or 0)*100,1)}%", "cmpTxt": f"同城/店内持续跟进对比", "tip": "加强新线索首触及时性与二选一锁约" if s22 < 7 else "排程邀约转化率稳定"},
                    {"code": "4.3", "name": "试驾后回店推进收口", "weightPct": "占本维 35%", "score": s44, "rawTxt": f"{td.get('completeN',0)} 场完整试驾里 {td.get('closePass',0)} 场推进到选配/报价", "cmpTxt": f"门店均线 {round(d_avgs.get('d4',70),1)} 分", "tip": "试驾下车后把客户带回展厅算落地价、定复访节点" if s44 < 7 else "试驾回店收口顺畅"},
                ],
            },
            {
                "idx": 4, "key": "d5", "name": "勤奋度", "weightPct": "24%", "score": r["dims"]["d5"],
                "desc": "90 天月均试驾接待、有效外呼跟进和线下主动获客投入量",
                "items": [
                    {"code": "5.1", "name": "月均试驾接待量", "weightPct": "占本维 35%", "score": s11, "rawTxt": f"平均每月带客户试驾 {raw_a.get('monthlyDrive',0)} 次", "cmpTxt": f"门店均线 {round(d_avgs.get('d5',70),1)} 分", "tip": "展厅主动邀约试驾增加接触面" if s11 < 7 else "试驾接待量饱满"},
                    {"code": "5.2", "name": "月均有效电话与跟进", "weightPct": "占本维 25%", "score": s52, "rawTxt": f"每月有效电话 {raw_a.get('monthlyValidCalls',0)} 通、跟进 {raw_a.get('monthlyFollows',0)} 次", "cmpTxt": "日常节奏跟踪", "tip": "固定早晚黄金时段做线索二触回访" if s52 < 7 else "外呼与跟进频次稳健"},
                    {"code": "5.3", "name": "月均线下主动拓客", "weightPct": "占本维 40%", "score": s13, "rawTxt": f"平均每月线下主动拓客 {raw_a.get('monthlyOfflineClue',0)} 条", "cmpTxt": "展厅/外拓主动获客", "tip": "增加展厅自然流截流与老客转介绍" if s13 < 7 else "线下主动拓客积极"},
                ],
            },
        ]
        valid_pairs = [(v6.DIMS[i][1], r["dims"][f"d{i+1}"]) for i in range(5)]
        r["strongest"] = max(valid_pairs, key=lambda t: t[1])[0]
        r["weakest"] = min(valid_pairs, key=lambda t: t[1])[0]
        r["weaks"] = [
            {"dk": dk, "dname": dname, "score": r["dims"][dk], "rawGap": round(r["dims"][dk] - (d_avgs.get(dk) or 70), 1), "kps": DIM_KP_MAP[dk]["kps"]}
            for dk, dname, _, _ in v6.DIMS
            if (d_avgs.get(dk, 70) - r["dims"][dk]) >= 5.0
        ][:2]

    return stores_out, mapped


def main():
    train_map = load_train_rate_map(BJ_WFQ_TRAIN_CACHE, BJ_CJHSH_TRAIN_CACHE)

    wfq_store, wfq_advs, manual_meta = build_v6_store_rows(
        "X5668", "五方桥汽车城销售服务中心", "北京市朝阳区五方桥汽车城销售服务中心", "北京", "北京市",
        "cache_X5668_beidou.json", "cache_X5668_v6_cal.json", train_map, manual_fn="wufangqiao_manual_v01_results.json"
    )
    cj_store, cj_advs, _ = build_v6_store_rows(
        "X3699", "超极合生汇汽车体验店", "北京市昌平区超极合生汇汽车体验店", "北京", "北京市",
        "cache_X3699_beidou.json", "cache_X3699_v6.json", train_map, audits_fn="audits_X3699.json"
    )

    with open(XIAN_CACHE, encoding="utf-8") as f:
        xian_cache = json.load(f)
    xian_stores, xian_advs = convert_xian_to_v6(xian_cache)

    stores_out = [wfq_store, cj_store] + xian_stores
    advisors_out = wfq_advs + cj_advs + xian_advs
    formal_rows = [r for r in advisors_out if not r["isRookie"]]

    def avg_dim(dk):
        vals = [r["dims"][dk] for r in formal_rows if r["dims"].get(dk) is not None]
        return round(sum(vals) / len(vals), 1) if vals else 70.0

    def avg_open(key):
        vals = [r["openRates"].get(key) for r in formal_rows if (r.get("openRates") or {}).get(key) is not None]
        return round(sum(vals) / len(vals), 1) if vals else 0.0

    # 生成训练营/重点带教清单（按北京五方桥 + 超极合生汇 + 西安真实短板构建）
    camps_out = []
    for dk, dname, _, _ in v6.DIMS:
        trainees = [r for r in formal_rows if any(w["dk"] == dk for w in (r.get("weaks") or []))]
        if not trainees:
            continue
        camp_lects = sorted([r for r in formal_rows if not any(w["dk"] == dk for w in (r.get("weaks") or [])) and (r["dims"].get(dk) or 0) >= 74], key=lambda x: x["dims"].get(dk) or 0, reverse=True)
        store_mentor_map = {}
        for r in camp_lects:
            store_mentor_map.setdefault(r["store"], r)
        t_rows = []
        for r in trainees[:24]:
            m = store_mentor_map.get(r["store"]) or (camp_lects[0] if camp_lects else None)
            t_rows.append({
                "mid": r["mid"], "name": r["name"], "store": r["store"],
                "dimScore": r["dims"].get(dk),
                "mentorMid": m["mid"] if m else "",
                "mentorName": m["name"] if m else "",
                "mentorScope": "同店标杆" if (m and m["store"] == r["store"]) else "跨店标杆",
                "mentor": f"{m['name']}({dname}{m['dims'].get(dk)}分)" if m else "",
            })
        camps_out.append({
            "campName": f"V6《{dname}》专项带教营",
            "targetDim": dname,
            "dk": dk,
            "desc": f"聚焦「{dname}」低于门店均值 ≥4 分的一线顾问，配同店高分标杆导师 1v1 实战纠偏",
            "kps": DIM_KP_MAP[dk]["kps"],
            "lecturers": [{"mid": x["mid"], "name": x["name"], "store": x["store"]} for x in camp_lects[:4]],
            "trainees": t_rows,
        })

    bundle = {
        "meta": {
            "evalModel": "V6",
            "city": "北京 2 店(五方桥/超极合生汇) + 西安 12 店",
            "period": "2026-09-01 ~ 2026-11-30 (90天 V6双轨 + 132段手册v0.1质检)",
            "storeCount": len(stores_out),
            "formalCount": len(formal_rows),
            "rookieCount": sum(1 for r in advisors_out if r["isRookie"]),
            "cityPerfMed": round(statistics.median([r["perfScore"] for r in formal_rows]), 1),
            "cityCapMed": round(statistics.median([r["capScore"] for r in formal_rows]), 1),
            "cityPerfAvg": round(sum(r["perfScore"] for r in formal_rows) / len(formal_rows), 1),
            "cityCapAvg": round(sum(r["capScore"] for r in formal_rows) / len(formal_rows), 1),
            "cityDimsAvg": {dk: avg_dim(dk) for dk, _, _, _ in v6.DIMS},
            "cityOpenRates": {
                "sellPoint": avg_open("sellPoint"),
                "posInteract": avg_open("posInteract"),
                "pricePolicy": avg_open("pricePolicy"),
                "closing": avg_open("closing"),
                "callInvite": avg_open("callInvite"),
                "callObjection": avg_open("callObjection"),
            },
            "manualV01": manual_meta,
        },
        "dimKpMap": DIM_KP_MAP,
        "stores": stores_out,
        "advisors": advisors_out,
        "camps": camps_out,
        "obsDims": [],
    }

    js = (
        "/* 自动生成：V6 五维实测能力评估 + 《手册 v0.1》132段真声质检（含五方桥 + 超极合生汇 + 西安12店）\n"
        " * 生成命令：python3 tools/import-eval-v5.py\n"
        " * 注意：本文件仅声明常量 XIAN_V5_BUNDLE，不在顶层访问 S / UI。\n"
        " */\n"
        "const XIAN_V5_BUNDLE=" + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"成功导出 V6 数据包 {OUT_JS} ({len(js)/1024:.1f} KB)")
    print("门店:", len(stores_out), "正式:", len(formal_rows), "总人:", len(advisors_out), "训练营:", len(camps_out))
    if manual_meta:
        print("五方桥《手册v0.1》:", manual_meta)


if __name__ == "__main__":
    main()
