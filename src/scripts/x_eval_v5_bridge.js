/* ========== V6 五维销售能力评估 × 《手册 v0.1》 × 培训全链路闭环 桥接引擎 ==========
 * 加载位置：x_eval_v5_data.js 之后、x_converge27.js 之前（严格在 f_rn.js 之前）。
 * 原则：
 *  1) 脚本顶层不读取 S / UI，所有数据注入与联动均在函数内触发；
 *  2) 保持默认 A.reset() 模拟基线不变，确保原有回归测试 100% 兼容；
 *  3) 严格使用业务大白话呈现 V6 五维能力（场景化讲车/探需/顾虑应对/邀约与推进/勤奋度）与合规红线、手册错题卡/金句。
 */

const V6_DIM_META = [
  ['d1', '场景化讲车', 16],
  ['d2', '探需', 16],
  ['d3', '顾虑应对', 20],
  ['d4', '邀约与推进', 24],
  ['d5', '勤奋度', 24]
];

function v6DimStatus(score) {
  if (score == null) return { label: '样本待补', cls: '' };
  if (score >= 75) return { label: '✅ 优势强项', cls: 'ok' };
  if (score >= 60) return { label: '👍 达到店均水平', cls: 'blue' };
  return { label: '⚠️ 明显短板·重点带教', cls: 'err' };
}

function v6TalentBadgeHtml(rec) {
  if (!rec) return '';
  const t = rec.talentType || rec.quadrant || '';
  if (!t) return '';
  const cls = /双优标杆|高行为·高产出/.test(t) ? 'ok' : (/强结果|高产出·低行为/.test(t) ? 'warn' : (/高规范|高行为·低产出/.test(t) ? 'blue' : 'err'));
  return '<span class="tag ' + cls + '">' + esc(t) + '</span>';
}

function v6RedlineBadgesHtml(rec) {
  if (!rec) return '';
  const parts = [];
  if (rec.r1Cnt) parts.push('<span class="tag err">R1智驾红线 ' + rec.r1Cnt + '次</span>');
  if (rec.r4Cnt) parts.push('<span class="tag err">R4过度承诺 ' + rec.r4Cnt + '次</span>');
  if (rec.r2Cnt) parts.push('<span class="tag warn">R2竞品贬低 ' + rec.r2Cnt + '次</span>');
  if (rec.redCapped) parts.push('<span class="tag err">红线触发能力封顶≤65</span>');
  if (rec.errTotal || rec.scrTotal) {
    parts.push('<span class="tag pri">《手册 v0.1》' + (rec.errTotal || 0) + '错题 / ' + (rec.scrTotal || 0) + '金句</span>');
  }
  return parts.join(' ');
}

function v6DimGroupsHtml(rec) {
  if (!rec) return '';
  const wtLbl = w => (w == null || w === '' ? '' : (String(w).includes('%') ? String(w) : (w + '%')));
  if (rec.dimGroups && rec.dimGroups.length) {
    return '<div class="v6-dim-list">'
      + '<div class="v5-subttl">V6 五维能力结构化诊断 <span class="hint" style="font-weight:400">（业务大白话呈现：实测表现 + 与店内同事对比 + 带教建议；合规红线独立挂牌，不混入维度总分）</span></div>'
      + rec.dimGroups.map((d, di) => {
        const st = v6DimStatus(d.score);
        return '<div class="v6-dim-card">'
          + '<div class="v6-dim-hd"><div><b>' + (di + 1) + '. ' + esc(d.name) + '</b> <span class="hint">（权重 ' + esc(wtLbl(d.weightPct)) + '）</span></div>'
          + '<div class="v6-dim-sc"><span class="tag ' + st.cls + '">' + st.label + '</span><b style="color:' + v23RdyColor(d.score) + '">' + (d.score == null ? '—' : d.score + '分') + '</b></div></div>'
          + (d.desc ? '<div class="hint" style="margin-bottom:6px">' + esc(d.desc) + '</div>' : '')
          + '<div class="v6-sub-grid">'
          + (d.items || []).map(it => '<div class="v6-sub-it">'
            + '<div class="v6-sub-top"><span><b>' + esc(it.code) + ' ' + esc(it.name) + '</b> <small class="hint">(' + esc(wtLbl(it.weightPct)) + ')</small></span><b style="color:' + v23RdyColor(it.score) + '">' + (it.score == null ? '—' : it.score + '分') + '</b></div>'
            + '<div class="v6-sub-raw">' + esc(it.rawTxt || '') + (it.cmpTxt ? ' · <span style="color:#475467">' + esc(it.cmpTxt) + '</span>' : '') + '</div>'
            + (it.tip ? '<div class="v6-sub-tip">带教抓手：' + esc(it.tip) + '</div>' : '')
            + (it.note ? '<div class="hint" style="margin-top:2px;font-size:11px">' + esc(it.note) + '</div>' : '')
            + '</div>').join('')
          + '</div></div>';
      }).join('')
      + '</div>';
  }
  const dims = rec.dims || {};
  return '<div class="v6-dim-list"><div class="v5-subttl">V6 五维能力总览</div><div class="v6-sub-grid">'
    + V6_DIM_META.map(([dk, name, wt], i) => {
      const sc = dims[dk];
      const st = v6DimStatus(sc);
      return '<div class="v6-sub-it"><div class="v6-sub-top"><span><b>' + (i + 1) + '. ' + esc(name) + '</b> <small class="hint">(' + wt + '%)</small></span><b style="color:' + v23RdyColor(sc) + '">' + (sc == null ? '—' : sc + '分') + '</b></div><div class="v6-sub-raw"><span class="tag ' + st.cls + '">' + st.label + '</span></div></div>';
    }).join('')
    + '</div></div>';
}

function v6ManualCardsHtml(rec) {
  if (!rec) return '';
  const errs = rec.errs || [];
  const scrs = rec.scrs || [];
  const audit = rec.auditNote || null;
  if (!errs.length && !scrs.length && !audit) return '';
  let h = '<div class="v6-man-grid">';
  if (audit) {
    h += '<div class="v6-man-box" style="grid-column:1 / -1;border-color:#d1e9ff;background:#f5faff">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>代表性原声人工核验证据 · ' + esc(audit.badge || '原声复核') + '</b><span class="tag blue">' + esc(audit.id || '') + '</span></div>'
      + '<div style="font-size:12.5px;margin-top:5px;line-height:1.6;color:#344054">' + esc(audit.fact || '') + '</div></div>';
  }
  if (errs.length) {
    h += '<div class="v6-man-box err"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="color:#b42318">《手册 v0.1》高频错题卡（' + (rec.errTotal || errs.length) + ' 张）</b><span class="tag err">进店纠偏依据</span></div>'
      + errs.slice(0, 3).map(e => '<div style="padding:6px 0;border-top:1px dashed #fecdca">'
        + '<div style="font-size:12px;font-weight:600">' + esc(e.module || '') + (e.subClass ? ' · ' + esc(e.subClass) : '') + (e.redLine ? ' <span class="tag err">' + esc(e.redLine) + '</span>' : '') + '</div>'
        + (e.concern ? '<div class="hint" style="font-size:11.5px">客户关注：' + esc(e.concern) + '</div>' : '')
        + (e.missingAction ? '<div style="font-size:12px;color:#b42318;margin-top:2px">关键漏失：' + esc(e.missingAction) + '</div>' : '')
        + (e.summary ? '<div class="hint" style="font-size:11.5px;margin-top:2px">' + esc(e.summary) + '</div>' : '')
        + (e.evidence ? '<div style="font-size:11.5px;color:#475467;margin-top:2px">原声实录：「' + esc(e.evidence) + '」</div>' : '')
        + '</div>').join('')
      + '</div>';
  }
  if (scrs.length) {
    h += '<div class="v6-man-box ok"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="color:#067647">《手册 v0.1》高分示范金句（' + (rec.scrTotal || scrs.length) + ' 条）</b><span class="tag ok">标杆话术沉淀</span></div>'
      + scrs.slice(0, 3).map(s => '<div style="padding:6px 0;border-top:1px dashed #abefc6">'
        + '<div style="font-size:12px;font-weight:600">' + esc(s.module || '') + (s.subClass ? ' · ' + esc(s.subClass) : '') + (s.grade ? ' <span class="tag ok">' + esc(s.grade) + '</span>' : '') + '</div>'
        + (s.matchedAction ? '<div style="font-size:12px;color:#067647;margin-top:2px">命中动作：' + esc(s.matchedAction) + '</div>' : '')
        + (s.summary ? '<div class="hint" style="font-size:11.5px;margin-top:2px">' + esc(s.summary) + '</div>' : '')
        + (s.goldenScript ? '<div style="font-size:11.5px;color:#1d2939;margin-top:2px;background:#fff;padding:4px 7px;border-radius:6px;border:1px solid #d1fadf">示范话术：「' + esc(s.goldenScript) + '」</div>' : '')
        + '</div>').join('')
      + '</div>';
  }
  h += '</div>';
  return h;
}

const V5_ORIG_SNAP = { captured: false, people: null, reg: null, allr: null, roles: null };

function v5CaptureOrig() {
  if (V5_ORIG_SNAP.captured) return;
  V5_ORIG_SNAP.captured = true;
  V5_ORIG_SNAP.people = (typeof PEOPLE !== 'undefined' ? PEOPLE : []).map(p => Object.assign({}, p));
  V5_ORIG_SNAP.reg = typeof REG !== 'undefined' ? JSON.parse(JSON.stringify(REG)) : {};
  V5_ORIG_SNAP.allr = typeof ALLR !== 'undefined' ? ALLR.slice() : [];
  V5_ORIG_SNAP.roles = typeof ROLES !== 'undefined' ? ROLES.map(r => Object.assign({}, r)) : [];
}

function v5SyncRoleSelectUI() {
  const sel = document.getElementById('roleSel');
  if (!sel || typeof ROLES === 'undefined') return;
  [...sel.options].forEach(opt => {
    const r = ROLES.find(x => x.k === opt.value);
    if (r) opt.textContent = r.n;
  });
}

function v5RestoreOrig() {
  if (!V5_ORIG_SNAP.captured) return;
  if (typeof PEOPLE !== 'undefined' && Array.isArray(V5_ORIG_SNAP.people)) {
    PEOPLE.length = 0;
    V5_ORIG_SNAP.people.forEach(p => PEOPLE.push(Object.assign({}, p)));
  }
  if (typeof REG !== 'undefined' && V5_ORIG_SNAP.reg) {
    Object.keys(REG).forEach(k => { if (!V5_ORIG_SNAP.reg[k]) delete REG[k]; });
    Object.keys(V5_ORIG_SNAP.reg).forEach(k => { REG[k] = JSON.parse(JSON.stringify(V5_ORIG_SNAP.reg[k])); });
  }
  if (typeof ALLR !== 'undefined' && Array.isArray(V5_ORIG_SNAP.allr)) {
    ALLR.length = 0;
    V5_ORIG_SNAP.allr.forEach(r => ALLR.push(r));
  }
  if (typeof ROLES !== 'undefined' && Array.isArray(V5_ORIG_SNAP.roles)) {
    V5_ORIG_SNAP.roles.forEach((r, idx) => { if (ROLES[idx]) Object.assign(ROLES[idx], r); });
    if (typeof UI !== 'undefined' && UI && UI.role) {
      const cur = ROLES.find(r => r.k === UI.role.k);
      if (cur) UI.role = cur;
    }
    v5SyncRoleSelectUI();
  }
}

/* 将 V5 104 名真实顾问与 12 店指标注入 Demo 全链路 */
function v5ApplyBundle() {
  if (typeof XIAN_V5_BUNDLE === 'undefined') return toast('未找到 V5 数据包 x_eval_v5_data.js', 'err');
  v5CaptureOrig();
  reset();
  seedDemo();

  const B = XIAN_V5_BUNDLE;
  const stores = B.stores || [];
  const advs = B.advisors || [];

  const regions = [...new Set(stores.map(s => s.region || '西安'))];
  regions.forEach(regName => {
    const regStores = stores.filter(s => (s.region || '西安') === regName);
    const regAdvs = advs.filter(a => (a.region || '西安') === regName);
    if (typeof REG !== 'undefined') {
      REG[regName] = { all: regAdvs.length, nb: regAdvs.filter(a => a.isRookie).length, stores: regStores.map(s => s.name) };
    }
    if (typeof ALLR !== 'undefined' && !ALLR.includes(regName)) {
      ALLR.push(regName);
    }
  });
  if (typeof ROLES !== 'undefined' && ROLES[1]) {
    ROLES[1].n = '区域老师 · 西安战区(西安)';
    ROLES[1].name = '西安战区';
    ROLES[1].region = '西安';
    if (typeof UI !== 'undefined' && UI && UI.role && UI.role.k === ROLES[1].k) UI.role = ROLES[1];
    v5SyncRoleSelectUI();
  }
  if (typeof PEOPLE !== 'undefined') {
    PEOPLE.length = 0;
    advs.forEach(a => {
      PEOPLE.push({
        mid: a.mid,
        name: a.name,
        store: a.store,
        region: a.region || '西安',
        hire: a.hireDays,
        tier: a.tier,
        v5: true
      });
    });
  }

  S.v5Mode = true;
  S.v5Meta = B.meta;
  S.v5Stores = stores;
  S.v5Camps = B.camps || [];
  S.v5ObsDims = B.obsDims || [];
  S.v5DimKpMap = B.dimKpMap || {};
  S.v5Map = {};
  S.lrn = [];

  /* 同步将岗位画像与评估口径默认切换为 V6 五维（保证就绪度/岗位画像/双圈雷达全站口径一致；切回沙盒时会完整还原） */
  S.evalMap = JSON.parse(JSON.stringify(V5_EVAL_MAP_SEED));
  if (typeof S.profiles !== 'undefined' && Array.isArray(S.profiles)) {
    const mkPf = (id, label, dim, valName, weight, target, extraKps) => {
      const vid = dim === 'manual' ? null : (typeof dimIdByName === 'function' ? (dimIdByName(dim, valName) || (valName === '产品知识' ? dimIdByName('Ddomain', '本品知识') : null)) : null);
      return { id, label, dim, vals: vid ? [vid] : [], valNames: valName ? [valName] : [], extraKps: extraKps || [], excludeKps: [], weight, target };
    };
    S.profiles.forEach(p => {
      if (p.role === '零售顾问') {
        p.note = 'V6 五维销售能力模型：场景化讲车 16% + 探需 16% + 顾虑应对 20% + 邀约与推进 24% + 勤奋度 24%';
        p.items = [
          mkPf('PF1_1', '场景化讲车', 'Ddomain', '产品知识', 16, 80, ['XM-S06', 'XM-S08', 'XM-P10', 'XM-P15']),
          mkPf('PF1_2', '探需', 'Dab', '探需', 16, 75, ['XM-S01', 'XM-S03', 'XM-S04']),
          mkPf('PF1_3', '顾虑应对', 'Dab', '顾虑解除', 20, 75, ['XM-S11', 'XM-S07', 'XM-O03']),
          mkPf('PF1_4', '邀约与推进', 'Dab', '试乘试驾', 24, 78, ['XM-S02', 'XM-S10', 'XM-S12', 'XM-O02']),
          mkPf('PF1_5', '勤奋度', 'Dab', '客户经营', 24, 75, ['XM-C01', 'XM-C02'])
        ];
      } else {
        p.note = 'V6 五维 × 带人辅导评价模型（合 100%）';
        p.items = [
          mkPf(p.id + '_1', '带人辅导与点检', 'Dab', '带人辅导', 24, 85, ['XM-M01', 'XM-M02', 'XM-M03']),
          mkPf(p.id + '_2', '场景化讲车', 'Ddomain', '产品知识', 16, 85, ['XM-S06', 'XM-S08']),
          mkPf(p.id + '_3', '探需与顾虑应对', 'Dab', '顾虑解除', 20, 82, ['XM-S01', 'XM-S11']),
          mkPf(p.id + '_4', '邀约与推进', 'Dab', '试乘试驾', 20, 82, ['XM-S02', 'XM-S10', 'XM-S12']),
          mkPf(p.id + '_5', '团队勤奋度管理', 'Dab', '客户经营', 20, 80, ['XM-C01', 'XM-C02'])
        ];
      }
    });
  }

  const mentorByTrainee = {};
  (B.camps || []).forEach(c => {
    (c.trainees || []).forEach(t => {
      if (t.mentorMid) {
        mentorByTrainee[t.mid] = mentorByTrainee[t.mid] || [];
        mentorByTrainee[t.mid].push({
          dim: c.targetDim,
          mentorMid: t.mentorMid,
          mentorName: t.mentorName,
          scope: t.mentorScope,
          desc: t.mentor
        });
      }
    });
  });

  advs.forEach(a => {
    a.mentors = mentorByTrainee[a.mid] || [];
    S.v5Map[a.mid] = a;
    const isPilot = (hsh(a.mid) % 2 === 0);
    S.lrn.push({
      mid: a.mid,
      name: a.name,
      store: a.store,
      region: a.region || '西安',
      hire: a.hireDays,
      tier: a.tier === '零售新人' ? '零售顾问' : a.tier,
      group: isPilot ? '试点批' : '对照批',
      train: a.isRookie ? isPilot : (a.trainRate != null && a.trainRate >= 80)
    });
  });

  const map = B.dimKpMap || {};
  S.ev = { q: {}, dr: {}, co: {}, se: {} };
  S.beh = {};
  S.out = {};

  const activeKps = (S.kps || []).filter(k => k.st === '启用');
  advs.forEach(a => {
    const mid = a.mid;
    S.ev.q[mid] = {};
    S.ev.dr[mid] = {};
    S.ev.co[mid] = {};
    S.ev.se[mid] = {};
    S.beh[mid] = {};

    const trBase = a.trainRate != null ? a.trainRate : 78;
    Object.keys(map).forEach(dk => {
      const m = map[dk];
      const dimVal = (a.dims && a.dims[dk] != null) ? a.dims[dk] : (a.capScore || 65);
      const goodDim = dimVal >= 70;
      (m.kps || []).forEach((kid, idx) => {
        const qScore = Math.max(35, Math.min(98, Math.round(trBase * 0.65 + dimVal * 0.25 + ((hsh(mid + kid) % 15) - 4))));
        const drScore = Math.max(30, Math.min(96, Math.round(trBase * 0.45 + dimVal * 0.45 + ((hsh(kid + mid) % 13) - 6))));
        S.ev.q[mid][kid] = { score: qScore, n: Math.max(1, a.trainDone ? 3 : 1), ts: addDays(today, -(2 + idx)) };
        S.ev.dr[mid][kid] = { score: drScore, n: 1 + (hsh(mid + kid) % 2), ts: addDays(today, -(3 + idx)) };

        const arr = [];
        for (let w = 0; w < V23_NWK; w++) {
          const drift = (w - 6) * (goodDim ? 0.6 : -0.4);
          const rate = Math.max(8, Math.min(96, Math.round(dimVal + drift + ((hsh(mid + kid + w) % 10) - 5))));
          arr.push({ w, rate, n: Math.max(3, Math.round((a.tdN + a.slN) / 16)) });
        }
        S.beh[mid][kid] = arr;
      });
    });

    activeKps.forEach(k => {
      if (!S.ev.q[mid][k.id]) {
        const base = Math.max(40, Math.min(95, Math.round((trBase * 0.7 + (a.capScore || 65) * 0.3))));
        S.ev.q[mid][k.id] = { score: base, n: 2, ts: addDays(today, -5) };
      }
      if (!S.beh[mid][k.id]) {
        const bRate = Math.max(15, Math.min(92, Math.round(a.capScore || 65)));
        S.beh[mid][k.id] = Array.from({ length: V23_NWK }, (_, w) => ({ w, rate: bRate, n: 5 }));
      }
    });

    const fn = a.funnel || {};
    const wkLock = (fn.retailLock || 0) / 12;
    const wkDrv = (fn.drive || 0) / 12;
    const wkSch = (fn.schedule || 0) / 12;
    const wkClue = (fn.clueTotal || 0) / 12;
    S.out[mid] = Array.from({ length: V23_NWK }, (_, w) => {
      const jit = 0.85 + (hsh(mid + w + 'f') % 30) / 100;
      const lock = Math.max(0, Math.round(wkLock * jit));
      const drv = Math.max(lock, Math.round(wkDrv * jit));
      const sch = Math.max(drv, Math.round(wkSch * jit));
      const inv = Math.max(sch, Math.round(wkClue * jit));
      return { w, 邀约: inv, 到店: sch, 试驾: drv, 报价: Math.max(lock, Math.round(drv * 0.6)), 锁单: lock };
    });
  });

  (B.obsDims || []).forEach((o, i) => {
    const title = '【V5 实测洞察】' + o.targetDim + '暂未过稳定性门槛（' + (o.consistency || 0) + '%），建议观察与精准辅导';
    if (!S.topics.some(t => t.title === title)) {
      S.topics.unshift({
        id: 'TP_V5_OBS_' + (i + 1),
        title,
        desc: o.desc + '（当前候选短板 ' + o.candidateCount + ' 人，先以低分语料样本人工点检，不批量进大营）',
        src: 'V5能力评估',
        who: '系统(V5实测引擎)',
        at: today,
        scene: o.dk === 'd3' ? '外呼' : '报价',
        obj: o.targetDim,
        flow: '已采纳',
        kpId: (o.kps && o.kps[0]) || 'XM-S11',
        stats: { sess: o.candidateCount * 18, stores: 12, prov: 1, trend: 14 },
        sug: { type: '专题训', sub: '短板类', ind: 'I1', kw: o.targetDim, trig: o.targetDim, base: 45, regions: ['西安'] }
      });
    }
  });

  S.tasks = S.tasks || [];
  (B.camps || []).forEach((c, idx) => {
    const pid = 'P_V5_' + c.dk;
    const trainees = c.trainees || [];
    const avgBefore = trainees.length ? Math.round(trainees.reduce((s, t) => s + (t.dimScore || 60), 0) / trainees.length) : 58;
    const targetVal = Math.min(88, avgBefore + 14);
    const campKps = c.kps || ['XM-S08'];
    if (!S.projects.some(p => p.id === pid)) {
      const mList = trainees.map(t => t.mid);
      const cover = { tag: '全员', positions: ['门店岗位'], regions: ['西安'], mids: '', useMid: false };
      const aud = { regions: ['西安'], level: '全体' };
      const mainInd = indSnap('I5');
      S.projects.unshift({
        id: pid,
        name: c.campName,
        type: '专题训',
        sub: '短板类',
        regions: ['西安'],
        status: '评估中',
        start: addDays(today, -35),
        end: addDays(today, -5),
        created: addDays(today, -38),
        finishType: 1,
        finishDays: 30,
        owner: (c.lecturers && c.lecturers[0]) ? c.lecturers[0].name + '(西安标杆讲师)' : '西安区域培训组',
        metric: '维度能力分 / 开口率',
        unit: '分',
        base: avgBefore,
        target: targetVal,
        cur: Math.min(92, avgBefore + (idx % 2 === 0 ? 11 : 6)),
        baseSrc: 'V5能力评估(90天)',
        rel: 'A',
        kps: campKps,
        mids: mList,
        cover,
        aud,
        tpls: [mainInd.tpl],
        params: mainInd.params,
        log: [{ t: addDays(today, -38) + ' 10:00', who: 'V5评估引擎', msg: '由 V5 90天短板诊断自动生成训练营（' + mList.length + '人）' }],
        goal: { main: Object.assign({}, mainInd, { params: Object.assign({}, mainInd.params, { '离职人员': '剔除' }) }), aux: [], rel: 'A', cycle: 30, base: avgBefore, baseSrc: 'V5能力评估(90天)' },
        nodes: [{ id: 'N1', t: '学', name: c.targetDim + '专项课程', kps: campKps }],
        eff: {
          a: Math.max(8, Math.ceil(trainees.length * 0.6)),
          b: Math.max(6, Math.floor(trainees.length * 0.4)),
          noCtrl: false,
          trust: '高',
          syncAt: today,
          cut: 6,
          did: [avgBefore, avgBefore + 11, avgBefore, avgBefore + 4],
          pilot: [avgBefore - 2, avgBefore - 1, avgBefore, avgBefore + 1, avgBefore + 3, avgBefore + 6, avgBefore + 8, avgBefore + 11],
          ctrl: [avgBefore - 1, avgBefore, avgBefore, avgBefore + 1, avgBefore + 2, avgBefore + 2, avgBefore + 3, avgBefore + 4],
          inf: [],
          L: [
            { n: '第1层·能力掌握', rows: [['理论测验过关率', '84.2%', '学堂'], ['演练通关率', '71.5%', 'AI演练']] },
            { n: '第2层·实战开口', asr: true, rows: [[c.targetDim + '得分', (avgBefore + 11) + '分', 'V5语料'], ['稳定性一致性', (c.stability || 72) + '%', 'V5校验']] },
            { n: '第3层·业务转化', rows: [['试驾→锁单率', '11.4%', '北斗BI'], ['相对对照组', '+2.3pt', '同门店对照']] }
          ]
        }
      });
    }

    trainees.slice(0, 18).forEach(t => {
      campKps.slice(0, 2).forEach(kid => {
        const k = kp(kid) || { id: kid, code: kid, name: kid };
        if (!S.tasks.some(x => x.mid === t.mid && x.kpId === kid)) {
          S.tasks.unshift({
            id: 'TV5_' + c.dk + '_' + t.mid + '_' + kid,
            mid: t.mid,
            name: t.name,
            kpId: kid,
            kpCode: k.code || kid,
            kpName: k.name || kid,
            specVer: k.specVer || 1,
            level: 'L1-V6短板处方',
            reason: 'V6实测「' + c.targetDim + '」' + t.dimScore + '分（低于门店平均）' + (t.mentorName ? ' · 导师：' + t.mentorName : ''),
            due: addDays(today, 10),
            state: '未读',
            store: t.store,
            role: '零售顾问',
            line: '销售',
            ts: today
          });
        }
      });
    });
  });

  const storeList = stores.slice().sort((a, b) => (a.capAvg || 99) - (b.capAvg || 99));
  const pickedStores = [];
  stores.filter(s => s.region === '北京').forEach(bj => pickedStores.push(bj));
  storeList.filter(s => !pickedStores.some(x => x.orgId === s.orgId)).slice(0, 4).forEach(s => pickedStores.push(s));
  pickedStores.forEach((st, idx) => {
    const stAdvs = advs.filter(a => a.store === st.name);
    const weakAdvs = stAdvs.filter(a => (a.weaks || []).length > 0 || (a.r1Cnt || 0) > 0 || (a.r4Cnt || 0) > 0).sort((a, b) => (a.capScore || 99) - (b.capScore || 99));
    const focus = (weakAdvs.length ? weakAdvs : stAdvs.slice().sort((a, b) => (a.capScore || 99) - (b.capScore || 99))).slice(0, 4);
    const mainDim = (focus[0] && focus[0].weaks && focus[0].weaks[0]) ? focus[0].weaks[0].dk : 'd1';
    const kps = (map[mainDim] && map[mainDim].kps) ? map[mainDim].kps.slice(0, 3) : ['XM-S06', 'XM-S08', 'XM-P10'];
    const formalPeer = stAdvs.filter(a => !a.isRookie).slice().sort((a, b) => (b.capScore || 0) - (a.capScore || 0))[0];
    const mentor = (focus[0] && focus[0].mentors && focus[0].mentors[0])
      ? focus[0].mentors[0].mentorName
      : (formalPeer && (formalPeer.capScore || 0) >= 70 ? formalPeer.name : ((st.region || '区域') + '区标杆导师'));
    const preRate = st.d2lRate || 10.5;
    const tkId = 'WV5_' + st.orgId;
    if (!S.tickets.some(t => t.id === tkId)) {
      const tk = coachNewTicket({
        id: tkId,
        store: st.name,
        proj: 'P_V5_' + mainDim,
        src: st.hasManualV01 ? 'V6能力×《手册v0.1》触发' : 'V6能力短板自动触发',
        goal: '试驾→零售锁单转化 ' + preRate + '% → ' + +(preRate + 3.0).toFixed(1) + '%',
        goalTarget: +(preRate + 3.0).toFixed(1) + '%',
        pre: preRate,
        st: idx === 0 ? '到店' : (idx === 1 ? '陪跑' : '计划'),
        owner: mentor,
        trig: '门店能力均分 ' + st.capAvg + ' · ' + ((map[mainDim] || {}).name || '场景化讲车') + '偏低',
        kps,
        targetMids: focus.map(x => x.mid)
      });
      tk.feedback = tk.feedback || [];
      if (focus[0] && focus[0].errs && focus[0].errs[0]) {
        const e0 = focus[0].errs[0];
        tk.feedback.push({
          t: addDays(today, -2),
          who: 'V6原声质检·手册v0.1',
          kind: '日',
          title: '待改错题卡：' + focus[0].name + (e0.redLine ? '（' + e0.redLine + '）' : '（' + (e0.module || '') + '）'),
          text: e0.missingAction || e0.summary || e0.evidence || ''
        });
      } else if (focus[0] && focus[0].worstTd) {
        tk.feedback.push({
          t: addDays(today, -2),
          who: 'V6语料质检',
          kind: '日',
          title: '实测低分录音案例：' + focus[0].name + '（' + focus[0].worstTd.score + '分 · ' + focus[0].worstTd.car + '）',
          text: focus[0].worstTd.reason
        });
      }
    }
  });

  if (typeof v23RefreshAll === 'function') v23RefreshAll();
  if (typeof p27Init === 'function') p27Init(true);

  if (PEOPLE.length) ME = PEOPLE[0];
  if (UI && UI.sel) {
    UI.sel.rdy = { scope: '全国', store: '', tier: '' };
    UI.sel.ppl = {};
    UI.sel.v5Scope = '全国';
    UI.sel.v5Store = '';
    UI.sel.v5Mid = advs[0] ? advs[0].mid : '';
  }
  if (UI && UI.tab && !UI.tab.effect) UI.tab.effect = '实测闭环与开口率';
  renderBell();
  render();
  toast('已合体载入「' + ((B.meta && B.meta.city) || 'V6') + ' V6 实测闭环」（' + advs.length + ' 名顾问 · 5 维能力体系）', 'ok');
}

A.v5Load = () => {
  v5ApplyBundle();
  if (UI && UI.page !== 'effect' && UI.page !== 'coach') {
    UI.page = 'effect';
    UI.tab.effect = '实测闭环与开口率';
  }
  render();
};

A.v5ResetSandbox = () => {
  v5RestoreOrig();
  reset();
  seedDemo();
  if (UI && UI.sel) {
    UI.sel.v5Scope = '全国';
    UI.sel.v5Store = '';
    UI.sel.v5Mid = '';
  }
  render();
  toast('已切回默认示例数据沙盒', 'ok');
};

if (typeof A !== 'undefined' && A.reset) {
  const __v5OrigReset = A.reset;
  A.reset = () => {
    v5RestoreOrig();
    return __v5OrigReset();
  };
}
if (typeof A !== 'undefined' && A.clear) {
  const __v5OrigClear = A.clear;
  A.clear = () => {
    v5RestoreOrig();
    return __v5OrigClear();
  };
}

/* ---------- 1. 计算某个学员在画像项上的「外圈（学/考）vs 内圈（用/果）」 ---------- */
function v5DualItemScores(mid, item, outerVal) {
  const rec = S.v5Map && S.v5Map[mid];
  let inner = null;
  if (rec && rec.dims) {
    const lbl = (item.label || '') + ' ' + ((item.vals || []).join(' '));
    if (/顾虑|竞品|异议|风控/.test(lbl)) inner = rec.dims.d3;
    else if (/探需|挖掘|需求/.test(lbl)) inner = rec.dims.d2;
    else if (/讲车|试驾|产品|场景/.test(lbl)) inner = rec.dims.d1;
    else if (/邀约|促单|推进|锁单|金融|政策|方案/.test(lbl)) inner = rec.dims.d4;
    else if (/勤奋|拓展|跟进|经营|拓客/.test(lbl)) inner = rec.dims.d5;
    else inner = rec.capScore;
  } else if (typeof pfKps === 'function' && S.beh && S.beh[mid]) {
    const ks = pfKps(item);
    const rates = ks.map(k => {
      const arr = S.beh[mid][k.id];
      if (!arr || !arr.length) return null;
      const tail = arr.slice(-4);
      return tail.reduce((a, x) => a + x.rate, 0) / tail.length;
    }).filter(v => v != null);
    if (rates.length) inner = Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
  }
  return { outer: outerVal == null ? null : Math.round(outerVal), inner: inner == null ? null : Math.round(inner) };
}

/* 构造 V5 5 大行为维度双圈雷达数据（优先读取配置中心 S.evalMap 权重与知识点绑定） */
function v5FiveDimRadarItems(midOrList, targetBase) {
  const isV5 = !!S.v5Mode && !!S.v5Map;
  const evalMap = typeof v5EnsureEvalMap === 'function' ? v5EnsureEvalMap() : null;
  const dims = evalMap ? evalMap.map(d => [d.dk, d.name, d.weight, d.kps]) : [
    ['d1', '场景化讲车', 16, ['XM-S06', 'XM-S08', 'XM-P10', 'XM-P15']],
    ['d2', '探需', 16, ['XM-S01', 'XM-S03', 'XM-S04', 'XM-S05']],
    ['d3', '顾虑应对', 20, ['XM-S11', 'XM-S07', 'XM-P02', 'XM-P05', 'XM-P08']],
    ['d4', '邀约与推进', 24, ['XM-S02', 'XM-S09', 'XM-S10', 'XM-S12', 'XM-O02']],
    ['d5', '勤奋度', 24, ['XM-C01', 'XM-C02', 'XM-P13', 'XM-P16']]
  ];
  const cityAvgs = (S.v5Meta && S.v5Meta.cityDimsAvg) || {};

  if (typeof midOrList === 'string' && isV5 && S.v5Map[midOrList]) {
    const rec = S.v5Map[midOrList];
    return dims.map(([dk, name, wt, kps]) => {
      const qVals = (kps || []).map(kid => ((S.ev && S.ev.q && S.ev.q[midOrList] && S.ev.q[midOrList][kid]) || {}).score).filter(v => v != null);
      const outer = qVals.length ? Math.round(qVals.reduce((a, b) => a + b, 0) / qVals.length) : (rec.trainRate != null ? Math.round(rec.trainRate) : null);
      const inner = rec.dims && rec.dims[dk] != null ? Math.round(rec.dims[dk]) : null;
      const tgt = targetBase && targetBase[dk] != null ? Math.round(targetBase[dk]) : Math.round(cityAvgs[dk] || 72);
      return { dk, label: name, short: name, val: outer, innerVal: inner, target: tgt, weight: wt };
    });
  }

  /* 群体均值模式（全国 / 区域 / 门店聚合） */
  const list = Array.isArray(midOrList) ? midOrList : [];
  return dims.map(([dk, name, wt, kps]) => {
    const inners = list.map(a => a.dims ? a.dims[dk] : null).filter(v => v != null);
    const outers = list.map(a => {
      const qs = (kps || []).map(kid => ((S.ev && S.ev.q && S.ev.q[a.mid] && S.ev.q[a.mid][kid]) || {}).score).filter(v => v != null);
      return qs.length ? qs.reduce((x, y) => x + y, 0) / qs.length : null;
    }).filter(v => v != null);
    const inner = inners.length ? Math.round(inners.reduce((a, b) => a + b, 0) / inners.length) : null;
    const outer = outers.length ? Math.round(outers.reduce((a, b) => a + b, 0) / outers.length) : inner;
    const tgt = Math.round(cityAvgs[dk] || 72);
    return { dk, label: name, short: name, val: outer, innerVal: inner, target: tgt, weight: wt };
  });
}

/* ---------- 2. 学员详情页：V5 实测诊断、开口率与高低分录音案例卡 ---------- */
function v5StudentExtraHtml(mid) {
  const rec = S.v5Map && S.v5Map[mid];
  if (!rec) return '';
  const fn = rec.funnel || {};
  const op = rec.openRates || {};
  const openItems = [
    ['试驾卖点讲解', op.sellPoint, 65],
    ['客户正向互动', op.posInteract, 60],
    ['报价/金融拆解', op.pricePolicy, 55],
    ['试驾推进收口', op.closing, 55],
    ['通话明确邀约', op.callInvite, 40],
    ['通话顾虑应对', op.callObjection, 35]
  ];
  const caseHtml = (c, title, cls) => {
    if (!c) return '<div class="hint">暂无典型样本</div>';
    return '<div class="v5-case ' + cls + '"><div class="v5-case-h"><b>' + esc(title) + '</b><span class="tag ' + (cls === 'good' ? 'ok' : 'err') + '">' + esc(c.score) + ' 分 · ' + esc(c.car || '全车型') + '</span></div>'
      + '<div class="hint">' + esc(c.date) + (c.tags && c.tags.length ? ' · ' + c.tags.map(t => esc(t)).join(' / ') : '') + '</div>'
      + '<div style="font-size:12.5px;margin-top:6px;line-height:1.6">' + esc(c.reason) + '</div>'
      + (c.points && c.points.length ? '<ul class="hint" style="margin:6px 0 0 16px;line-height:1.6">' + c.points.map(pt => '<li>' + esc(pt) + '</li>').join('') + '</ul>' : '')
      + '</div>';
  };
  return '<div class="card v5-stu-card">'
    + '<div class="v5-stu-hd"><div><h3>V6 真实能力诊断与语料实证 <span class="tag pri">' + esc((rec.city || '') + ' · V6 五维') + '</span> ' + v6TalentBadgeHtml(rec) + ' ' + v6RedlineBadgesHtml(rec) + '</h3></div>'
    + '<span class="hint">同司龄对标：<b>' + esc(rec.peerGroup || '') + '</b>（' + esc(rec.tenureTier || '') + '）</span></div>'
    + '<div class="grid g4" style="margin:10px 0">'
    + '<div class="rd-stat"><div class="l">V6 行为能力总分</div><div class="n">' + (rec.capScore == null ? '—' : rec.capScore) + '<small>' + (rec.oldCap != null ? ' 原' + rec.oldCap + '→' + rec.capScore : ' 分') + '</small></div><div class="h">优势：' + esc(rec.strongest || '—') + ' · 待补：' + esc(rec.weakest || '—') + '</div></div>'
    + '<div class="rd-stat"><div class="l">业绩产出得分</div><div class="n" style="color:var(--pri)">' + (rec.perfScore == null ? '—' : rec.perfScore) + '</div><div class="h">零售锁单 ' + fn.retailLock + ' 台 · 试驾转化 ' + fn.d2lRate + '%</div></div>'
    + '<div class="rd-stat"><div class="l">线上 vs 线下线索</div><div class="n" style="font-size:18px">' + fn.clueOnline + ' / ' + fn.clueOffline + '</div><div class="h">剥离渠道泡沫线索，看自采主动性</div></div>'
    + '<div class="rd-stat"><div class="l">' + (rec.errTotal || rec.scrTotal ? '《手册 v0.1》原声质检' : '90 天学堂完成率') + '</div><div class="n" style="color:' + (rec.errTotal ? '#b42318' : ((rec.trainRate || 0) >= 80 ? '#12a36b' : '#e8830c')) + '">' + (rec.errTotal || rec.scrTotal ? rec.errTotal + '错 / ' + rec.scrTotal + '金' : (rec.trainRate == null ? '—' : rec.trainRate + '%')) + '</div><div class="h">' + (rec.errTotal || rec.scrTotal ? 'R1红线 ' + (rec.r1Cnt || 0) + ' · R4红线 ' + (rec.r4Cnt || 0) : '已完 ' + rec.trainDone + ' / ' + rec.trainAssigned + ' 项任务') + '</div></div>'
    + '</div>'
    + v6DimGroupsHtml(rec)
    + '<div class="v5-subttl">语料关键词开口率（实测 ' + rec.tdN + ' 组试驾 + ' + rec.slN + ' 通通话）</div>'
    + '<div class="v5-open-grid">' + openItems.map(it => {
      const v = it[1];
      const bad = v != null && v < it[2];
      return '<div class="v5-open-it"><div style="display:flex;justify-content:space-between;font-size:12px"><span>' + it[0] + '</span><b style="color:' + (bad ? '#e5484d' : '#12a36b') + '">' + (v == null ? '样本不足' : v + '%') + '</b></div>'
        + '<div class="rd-bar"><i style="width:' + (v || 0) + '%;background:' + (bad ? '#e5484d' : '#12a36b') + '"></i></div><div class="hint" style="font-size:11px">参考标尺 ' + it[2] + '%</div></div>';
    }).join('') + '</div>'
    + (rec.weaks && rec.weaks.length ? '<div class="v5-subttl">重点待补维度 & 分维匹配导师</div><div class="v5-weak-list">'
      + rec.weaks.map(w => '<span class="tag err">' + esc(w.dname) + ' · ' + w.score + '分（低于标尺 ' + w.rawGap + '分）</span>').join(' ')
      + (rec.mentors && rec.mentors.length ? rec.mentors.map(m => '<span class="tag ok" style="margin-left:6px">导师：' + esc(m.desc) + '</span>').join('') : '')
      + '</div>' : '<div class="hint" style="margin-top:8px">行为检验：当前 <b>5 维均达标（0 明显短板）</b>。</div>')
    + v6ManualCardsHtml(rec)
    + (rec.pains && rec.pains.length ? '<div class="hint" style="margin-top:8px">高频语料痛点：' + rec.pains.map(p => '<span class="tag warn">' + esc(p[0]) + ' (' + p[1] + '次)</span>').join(' ') + '</div>' : '')
    + '<div class="grid g2" style="margin-top:12px">' + caseHtml(rec.bestTd, '试驾高分标杆案例', 'good') + caseHtml(rec.worstTd, '试驾低分待改进案例', 'bad') + '</div>'
    + '</div>';
}

/* ---------- 3. 统一把「全国 / 区域 / 门店 / 个人能力评分与双圈雷达」合并进效果视图 ---------- */
function v5BuildSandboxRows(scopeReg, scopeStore, peerFlt, qKw) {
  return (S.lrn || []).filter(l => {
    if (scopeReg && scopeReg !== '全国' && l.region !== scopeReg) return false;
    if (scopeStore && l.store !== scopeStore) return false;
    if (peerFlt === '试点批' && l.group !== '试点批') return false;
    if (peerFlt === '对照批' && l.group !== '对照批') return false;
    if (peerFlt === '爬坡期(<6月)' && l.hire > 180) return false;
    if (peerFlt === '成长/成熟期(≥6月)' && l.hire <= 180) return false;
    if (qKw && !l.name.toLowerCase().includes(qKw) && !String(l.mid).includes(qKw) && !l.store.toLowerCase().includes(qKw)) return false;
    return true;
  }).map(l => {
    const r = v23Readiness(l.mid, l.tier);
    const out = outSum(l.mid, Math.max(0, V23_NWK - 4), V23_NWK - 1);
    const d2l = out.试驾 ? +(out.锁单 / out.试驾 * 100).toFixed(1) : 0;
    const itemScores = r.items.map(i => v5DualItemScores(l.mid, i.item, i.mean));
    const inVals = itemScores.map(x => x.inner).filter(v => v != null);
    const innerAvg = inVals.length ? +(inVals.reduce((a, b) => a + b, 0) / inVals.length).toFixed(1) : r.val;
    return {
      mid: l.mid, name: l.name, store: l.store, region: l.region, tier: l.tier, group: l.group, hireDays: l.hire,
      peerGroup: l.hire <= 180 ? '爬坡期(<6月)' : '成长/成熟期(≥6月)',
      capScore: innerAvg, rdyVal: r.val, capZ: r.val != null ? +((r.val - 70) / 12).toFixed(2) : 0,
      perfScore: Math.min(99, Math.round(out.锁单 * 10 + d2l * 2)),
      trainRate: l.train ? 92 : 65,
      weaks: r.items.filter(i => i.mean != null && i.mean < i.item.target).map(i => ({ dname: i.item.label, score: Math.round(i.mean) })),
      funnel: { retailLock: out.锁单, drive: out.试驾, d2lRate: d2l, clueOnline: Math.round(out.邀约 * 0.4), clueOffline: Math.round(out.邀约 * 0.6), clueTotal: out.邀约 },
      dims: null, subs: null, isSandbox: true
    };
  });
}

function v5EffectTabHtml() {
  const isV5 = !!S.v5Mode && !!S.v5Map;
  const bossRole = UI.role.type === 'boss';
  const regionLocked = UI.role.type === 'region' ? UI.role.region : '';
  const sel = UI.sel || (UI.sel = {});
  const curScope = regionLocked || sel.v5Scope || '全国';
  const curStore = sel.v5Store || '';
  const curPeer = sel.v5Peer || '';
  const curFocus = sel.v5Focus || '';
  const curSort = sel.v5Sort || 'cap';
  const qKw = (sel.v5Q || '').trim().toLowerCase();
  const radarMode = sel.v5RadarMode || (isV5 ? 'v5' : 'profile');

  const banner = '<div class="src" style="flex-wrap:wrap;align-items:center;background:' + (isV5 ? '#f0fdf4;border-color:#bbf7d0' : '#fff7ed;border-color:#fed7aa') + '">'
    + '<b>' + (isV5 ? 'V6 五维实测 · ' + Object.keys(S.v5Map).length + ' 人' : '示例数据模式') + '</b>'
    + '<span style="flex:1;min-width:240px">' + (isV5 ? '已接入「' + esc((S.v5Meta && S.v5Meta.city) || 'V6 实测') + '」：场景化讲车 / 探需 / 顾虑应对 / 邀约与推进 / 勤奋度 + 《手册 v0.1》102 错题与 88 金句。' : '当前基于示例数据展示全国/区域/门店视角与双圈能力雷达；点右侧可一键切入 V6 实测数据（含北京五方桥/超极合生汇/西安 12 店）。') + '</span>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (isV5 ? '<button class="btn sm" data-act="go" data-p="config" data-t="岗位画像">配置画像与评估映射</button><button class="btn sm" data-act="v5ResetSandbox">切回示例沙盒</button>' : '<button class="btn sm pri" data-act="v5Load">载入 V6 实测数据</button>') + '</div>'
    + '</div>';

  /* 构建区域 / 门店下拉选项 */
  const allRegs = [...new Set((S.lrn || []).map(l => l.region).concat(ALLR || []))].filter(Boolean);
  const allStores = isV5
    ? (S.v5Stores || []).filter(s => curScope === '全国' || (s.region || '西安') === curScope).map(s => s.name)
    : [...new Set((S.lrn || []).filter(l => curScope === '全国' || l.region === curScope).map(l => l.store))];
  const validStore = allStores.includes(curStore) ? curStore : '';

  /* 筛选当前范围的人员集合 */
  let rows = [];
  if (isV5) {
    rows = Object.values(S.v5Map).filter(a => {
      if (curScope !== '全国' && (a.region || '西安') !== curScope) return false;
      if (validStore && a.store !== validStore) return false;
      if (curPeer === '爬坡期(<6月)' && a.peerGroup !== '爬坡期(<6月)') return false;
      if (curPeer === '成长/成熟期(≥6月)' && a.peerGroup !== '成长/成熟期(≥6月)') return false;
      const lr = (S.lrn || []).find(l => l.mid === a.mid);
      if (curPeer === '试点批' && (!lr || lr.group !== '试点批')) return false;
      if (curPeer === '对照批' && (!lr || lr.group !== '对照批')) return false;
      if (qKw && !a.name.toLowerCase().includes(qKw) && !String(a.mid).includes(qKw) && !a.store.toLowerCase().includes(qKw)) return false;
      return true;
    });
  } else {
    rows = v5BuildSandboxRows(curScope, validStore, curPeer, qKw);
  }

  /* 三维归因判定函数 */
  const isTalkNotUse = a => (a.trainRate || 0) >= 80 && ((a.capScore != null && a.capScore < 70) || (a.weaks || []).length > 0);
  const isUseNoEff = a => (a.capScore != null && a.capScore >= 70) && ((a.funnel && a.funnel.d2lRate) || 0) < 9.0;
  const isFoamClue = a => {
    const fn = a.funnel || {};
    const tot = fn.clueTotal || 1;
    return (fn.clueOnline / tot) >= 0.45 && (fn.d2lRate || 0) < 9.0;
  };

  if (curFocus === 'weak') rows = rows.filter(a => (a.weaks || []).length > 0);
  else if (curFocus === 'talkNotUse') rows = rows.filter(isTalkNotUse);
  else if (curFocus === 'useNoEff') rows = rows.filter(isUseNoEff);
  else if (curFocus === 'zeroWeak') rows = rows.filter(a => !(a.weaks || []).length && !a.isRookie);

  /* 排序 */
  const sortVal = a => {
    if (curSort === 'perf') return a.perfScore == null ? -1 : a.perfScore;
    if (/^d[1-5]$/.test(curSort)) return (a.dims && a.dims[curSort] != null) ? a.dims[curSort] : -1;
    return a.capScore == null ? -1 : a.capScore;
  };
  rows = rows.slice().sort((a, b) => sortVal(b) - sortVal(a));

  const formalRows = rows.filter(a => !a.isRookie);
  const statBase = formalRows.length ? formalRows : rows;
  const avgNum = fn => {
    const vs = statBase.map(fn).filter(v => v != null && !isNaN(v));
    return vs.length ? +(vs.reduce((s, x) => s + x, 0) / vs.length).toFixed(1) : null;
  };
  const talkNotUseN = statBase.filter(isTalkNotUse).length;
  const useNoEffN = statBase.filter(isUseNoEff).length;
  const foamClueN = statBase.filter(isFoamClue).length;
  const capAvg = avgNum(a => a.capScore);
  const perfAvg = avgNum(a => a.perfScore);

  /* 统一视角筛选条 */
  const viewLabel = validStore ? '门店视角 · ' + validStore : (curScope !== '全国' ? '区域视角 · ' + curScope : '全国视角');
  const scopeBar = '<div class="card v5-scope-bar">'
    + '<div class="v5-scope-top">'
    + '<span class="tag pri">' + esc(viewLabel) + '</span>'
    + '<div class="v5-scope-pills">'
    + '<button type="button" class="kp-view ' + (curScope === '全国' && !validStore ? 'on' : '') + '" data-act="v5ScopePick" data-reg="全国" data-store="">全国总览</button>'
    + allRegs.map(r => '<button type="button" class="kp-view ' + (curScope === r && !validStore ? 'on' : '') + '" data-act="v5ScopePick" data-reg="' + esc(r) + '" data-store="">' + esc(r) + '</button>').join('')
    + '</div>'
    + '<span style="flex:1"></span>'
    + '<span class="hint">当前范围：<b>' + rows.length + '</b> 人' + (isV5 ? '（正式 ' + formalRows.length + ' + 新人 ' + (rows.length - formalRows.length) + '）' : '') + '</span>'
    + '</div>'
    + '<div class="filg" style="margin-top:8px">'
    + (regionLocked ? '' : '<div class="fi2"><label>区域</label><select data-wc="v5Flt" data-k="v5Scope"><option value="全国">全国</option>' + allRegs.map(r => '<option value="' + esc(r) + '" ' + (curScope === r ? 'selected' : '') + '>' + esc(r) + '</option>').join('') + '</select></div>')
    + '<div class="fi2"><label>门店</label><select data-wc="v5Flt" data-k="v5Store"><option value="">全部门店 (' + allStores.length + '家)</option>' + allStores.map(s => '<option value="' + esc(s) + '" ' + (validStore === s ? 'selected' : '') + '>' + esc(s) + '</option>').join('') + '</select></div>'
    + '<div class="fi2"><label>司龄 / 批次</label><select data-wc="v5Flt" data-k="v5Peer"><option value="">全部人群</option>' + ['爬坡期(<6月)', '成长/成熟期(≥6月)', '试点批', '对照批'].map(x => '<option value="' + x + '" ' + (curPeer === x ? 'selected' : '') + '>' + x + '</option>').join('') + '</select></div>'
    + '<div class="fi2"><label>能力聚焦</label><select data-wc="v5Flt" data-k="v5Focus"><option value="">全部</option><option value="weak" ' + (curFocus === 'weak' ? 'selected' : '') + '>有短板预警</option><option value="talkNotUse" ' + (curFocus === 'talkNotUse' ? 'selected' : '') + '>会背不用 (态度/执行)</option><option value="useNoEff" ' + (curFocus === 'useNoEff' ? 'selected' : '') + '>用了没效 (话术待改)</option><option value="zeroWeak" ' + (curFocus === 'zeroWeak' ? 'selected' : '') + '>0短板标杆</option></select></div>'
    + '<div class="fi2"><label>排序</label><select data-wc="v5Flt" data-k="v5Sort"><option value="cap" ' + (curSort === 'cap' ? 'selected' : '') + '>能力总分</option><option value="perf" ' + (curSort === 'perf' ? 'selected' : '') + '>业绩产出</option>' + (isV5 ? '<option value="d1" ' + (curSort === 'd1' ? 'selected' : '') + '>场景化讲车</option><option value="d2" ' + (curSort === 'd2' ? 'selected' : '') + '>探需</option><option value="d3" ' + (curSort === 'd3' ? 'selected' : '') + '>顾虑应对</option><option value="d4" ' + (curSort === 'd4' ? 'selected' : '') + '>邀约与推进</option><option value="d5" ' + (curSort === 'd5' ? 'selected' : '') + '>勤奋度</option>' : '') + '</select></div>'
    + (bossRole ? '' : '<div class="fi2"><label>搜顾问 / 门店</label><input data-wc="v5Flt" data-k="v5Q" value="' + esc(sel.v5Q || '') + '" placeholder="姓名 / MID / 门店"></div>')
    + '</div></div>';

  /* 区域 & 门店对比总表（在「全国」或「区域」视角且未锁定单店时展示，支持点击钻取门店） */
  let storeCmpHtml = '';
  if (!validStore) {
    const storeRows = isV5
      ? (S.v5Stores || []).filter(st => curScope === '全国' || (st.region || '西安') === curScope).map(st => {
          const stAdvs = (rows || []).filter(a => a.store === st.name && !a.isRookie);
          const weakN = stAdvs.filter(a => (a.weaks || []).length > 0).length;
          return {
            name: st.name, sub: (st.region || '') + ' · ' + (st.format || ''), hasManual: !!st.hasManualV01, n: st.formalN + st.rookieN,
            cap: st.capAvg, perf: st.perfAvg, d: st.dimAvgs || {}, d2l: st.d2lRate, weakN
          };
        }).sort((a, b) => (b.cap || 0) - (a.cap || 0))
      : allStores.map(sn => {
          const stRows = rows.filter(r => r.store === sn);
          const avg = fn => { const vs = stRows.map(fn).filter(v => v != null); return vs.length ? +(vs.reduce((x, y) => x + y, 0) / vs.length).toFixed(1) : '—'; };
          return { name: sn, sub: pp2(sn), hasManual: false, n: stRows.length, cap: avg(x => x.capScore), perf: avg(x => x.perfScore), d: {}, d2l: avg(x => x.funnel.d2lRate), weakN: stRows.filter(x => (x.weaks || []).length > 0).length };
        });

    storeCmpHtml = '<div class="card"><h3>门店能力与转化对比 <span class="hint">点任意门店行直接钻取单店视角（含 V6 五大能力均分）</span></h3>'
      + '<div class="tw"><table class="t nw"><tr><th>门店</th><th>区域 / 业态</th><th>人数</th><th>能力均分</th><th>业绩均分</th>'
      + (isV5 ? '<th>场景化讲车</th><th>探需</th><th>顾虑应对</th><th>邀约与推进</th><th>勤奋度</th>' : '')
      + '<th>试驾→锁单</th><th>短板人数</th><th>操作</th></tr>'
      + storeRows.map(s => '<tr><td><a class="link" data-act="v5PickStore" data-store="' + esc(s.name) + '"><b>' + esc(s.name) + '</b></a>' + (s.hasManual ? ' <span class="tag pri">手册v0.1</span>' : '') + '</td><td class="hint">' + esc(s.sub) + '</td><td>' + s.n + '</td><td><b style="color:' + v23RdyColor(s.cap) + '">' + (s.cap == null ? '—' : s.cap) + '</b></td><td>' + (s.perf == null ? '—' : s.perf) + '</td>'
        + (isV5 ? ['d1', 'd2', 'd3', 'd4', 'd5'].map(dk => '<td>' + (s.d[dk] == null ? '—' : s.d[dk]) + '</td>').join('') : '')
        + '<td>' + s.d2l + '%</td><td>' + (s.weakN ? '<span class="tag warn">' + s.weakN + ' 人</span>' : '<span class="tag ok">0</span>') + '</td>'
        + '<td><a class="link" data-act="v5PickStore" data-store="' + esc(s.name) + '">进入门店 ›</a></td></tr>').join('')
      + '</table></div></div>';
  }

  /* 核心合并区：人员能力评分总表（左） × 实时双圈能力雷达与 17 项子指标拆解（右） */
  let workbenchHtml = '';
  if (bossRole) {
    /* 老板视图：严格脱敏，只展示群体双圈雷达与 5 维能力评分卡 */
    const grpRadar = isV5 ? v5FiveDimRadarItems(statBase) : v5FiveDimRadarItems([]);
    workbenchHtml = '<div class="card"><h3>群体双圈能力雷达与 5 维能力评分 <span class="hint">老板视角只看全国 / 区域 / 门店群体聚合，不展示个人姓名与 MID</span></h3>'
      + '<div class="v5-wb-grid">'
      + '<div><div class="rd-radar">' + v23Radar(grpRadar, { w: 320, h: 290 })
      + '<div class="rd-legend">' + grpRadar.map(it => '<div><i style="background:' + v23RdyColor(it.innerVal != null ? it.innerVal : it.val) + '"></i>' + esc(it.label) + ' <span class="hint">学/考 ' + (it.val == null ? '—' : it.val) + ' · 实战 ' + (it.innerVal == null ? '—' : it.innerVal) + ' · 全城标尺 ' + it.target + '</span></div>').join('') + '</div></div></div>'
      + '<div><div class="tw"><table class="t"><tr><th>能力维度</th><th>权重</th><th>理论学/考均值</th><th>实战能力均值</th><th>全城标尺</th><th>状态</th></tr>'
      + grpRadar.map(it => {
        const diff = it.innerVal != null ? +(it.innerVal - it.target).toFixed(1) : null;
        return '<tr><td><b>' + esc(it.label) + '</b></td><td>' + it.weight + '%</td><td>' + (it.val == null ? '—' : it.val) + '</td><td><b>' + (it.innerVal == null ? '—' : it.innerVal) + '</b></td><td>' + it.target + '</td><td>' + (diff == null ? '—' : (diff >= 0 ? '<span class="tag ok">+' + diff + '</span>' : '<span class="tag warn">' + diff + '</span>')) + '</td></tr>';
      }).join('') + '</table></div></div></div></div>';
  } else {
    const activeMid = rows.some(r => r.mid === sel.v5Mid) ? sel.v5Mid : (rows[0] ? rows[0].mid : '');
    const activeRow = rows.find(r => r.mid === activeMid) || null;
    const isGroupView = !activeRow;

    let radarItems = [];
    if (activeRow) {
      if (isV5 && radarMode === 'v5') {
        radarItems = v5FiveDimRadarItems(activeRow.mid);
      } else {
        const rr = v23Readiness(activeRow.mid, activeRow.tier === '零售新人' ? '零售顾问' : activeRow.tier);
        radarItems = rr.items.map(i => {
          const dual = v5DualItemScores(activeRow.mid, i.item, i.mean);
          return { label: i.item.label, short: i.item.label.replace(/\(.*?\)/g, '').slice(0, 6), val: dual.outer, innerVal: dual.inner, target: i.item.target, weight: i.item.weight };
        });
      }
    }

    const subHtml = activeRow ? (v6DimGroupsHtml(activeRow) + v6ManualCardsHtml(activeRow)) : '';

    const rightPanel = activeRow
      ? '<div class="v5-radar-box">'
        + '<div class="v5-radar-hd"><div><b>' + esc(activeRow.name) + '</b> <span class="hint">' + esc(activeRow.store) + ' · ' + esc(activeRow.peerGroup || '') + '</span> ' + v6TalentBadgeHtml(activeRow) + '</div>'
        + '<div style="display:flex;gap:6px;align-items:center">'
        + (isV5 ? '<div class="kgx-seg"><button type="button" class="' + (radarMode === 'v5' ? 'on' : '') + '" data-act="v5RadarMode" data-v="v5">V6 5维</button><button type="button" class="' + (radarMode === 'profile' ? 'on' : '') + '" data-act="v5RadarMode" data-v="profile">岗位画像</button></div>' : '')
        + '<a class="link" data-act="v23Stu" data-mid="' + activeRow.mid + '">完整档案 ›</a></div></div>'
        + '<div class="v5-radar-kpis">'
        + '<span>V6 能力分 <b>' + (activeRow.capScore == null ? '—' : activeRow.capScore) + '</b>' + (activeRow.oldCap != null ? ' <small class="hint">(原' + activeRow.oldCap + '→' + activeRow.capScore + ')</small>' : '') + '</span>'
        + '<span>业绩分 <b style="color:var(--pri)">' + (activeRow.perfScore == null ? '—' : activeRow.perfScore) + '</b></span>'
        + '<span>试驾转化 <b>' + activeRow.funnel.d2lRate + '%</b></span>'
        + '<span>' + (activeRow.errTotal || activeRow.scrTotal ? '手册 <b>' + activeRow.errTotal + '错/' + activeRow.scrTotal + '金</b>' : '完课率 <b>' + (activeRow.trainRate == null ? '—' : activeRow.trainRate + '%') + '</b>') + '</span>'
        + '</div>'
        + (v6RedlineBadgesHtml(activeRow) ? '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' + v6RedlineBadgesHtml(activeRow) + '</div>' : '')
        + '<div class="rd-radar" style="margin-top:8px">' + v23Radar(radarItems, { w: 290, h: 260 })
        + '<div class="rd-legend">' + radarItems.map(i => {
          const gap = i.val != null && i.innerVal != null && (i.val - i.innerVal >= 15);
          return '<div><i style="background:' + (gap ? '#e5484d' : v23RdyColor(i.innerVal != null ? i.innerVal : i.val)) + '"></i>' + esc(i.label) + ' <span class="hint">学/考 ' + (i.val == null ? '—' : i.val) + ' · 实战 ' + (i.innerVal == null ? '—' : i.innerVal) + (gap ? ' <b style="color:#c8323a">凹角!</b>' : '') + '</span></div>';
        }).join('') + '</div></div>'
        + (activeRow.weaks && activeRow.weaks.length ? '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span class="hint">待补短板：</span>' + activeRow.weaks.map(w => '<span class="tag err">' + esc(w.dname) + ' ' + w.score + '分</span>').join('') + (activeRow.mentors && activeRow.mentors.length ? '<span class="tag ok">导师：' + esc(activeRow.mentors[0].mentorName) + '</span>' : '') + '</div>' : '<div class="hint" style="margin-top:8px">当前 5 维均达标（0 明显短板）</div>')
        + subHtml
        + '</div>'
      : '<div class="hint">当前筛选范围内暂无匹配人员，请放宽门店或聚焦条件。</div>';

    const leftTable = '<div class="tw" style="max-height:680px;overflow:auto"><table class="t nw stk">'
      + '<tr><th>顾问 / 门店</th><th>V6能力</th><th>业绩分</th>' + (isV5 ? '<th>场景化讲车</th><th>探需</th><th>顾虑应对</th><th>邀约与推进</th><th>勤奋度</th>' : '') + '<th>象限 / 红线</th></tr>'
      + (rows.length ? rows.slice(0, 60).map(a => {
        const on = a.mid === activeMid;
        const tnu = isTalkNotUse(a);
        const w0 = (a.weaks && a.weaks[0]) ? a.weaks[0].dname : '';
        const red = (a.r1Cnt || 0) > 0 ? ('R1×' + a.r1Cnt) : ((a.r4Cnt || 0) > 0 ? ('R4×' + a.r4Cnt) : '');
        return '<tr class="' + (on ? 'v5-row-on' : '') + '" data-act="v5PickMid" data-mid="' + a.mid + '" style="cursor:pointer">'
          + '<td><b>' + esc(a.name) + '</b>' + (a.isRookie ? ' <span class="tag blue">新人</span>' : '') + '<div class="hint">' + esc(a.store) + '</div></td>'
          + '<td><b style="color:' + v23RdyColor(a.capScore) + '">' + (a.capScore == null ? '—' : a.capScore) + '</b><div class="hint">' + (a.oldCap != null ? '原' + a.oldCap + '→' + a.capScore : (a.strongest ? '优:' + esc(a.strongest) : '')) + '</div></td>'
          + '<td>' + (a.perfScore == null ? '—' : a.perfScore) + '<div class="hint">' + a.funnel.d2lRate + '%</div></td>'
          + (isV5 ? ['d1', 'd2', 'd3', 'd4', 'd5'].map(dk => '<td>' + (a.dims && a.dims[dk] != null ? a.dims[dk] : '—') + '</td>').join('') : '')
          + '<td>' + (red ? '<span class="tag err">' + red + '</span> ' : '') + (w0 ? '<span class="tag warn">' + esc(w0) + '</span>' : (tnu ? '<span class="tag warn">会背不用</span>' : (a.talentType ? v6TalentBadgeHtml(a) : '<span class="tag ok">达标</span>'))) + '</td></tr>';
      }).join('') : '<tr><td colspan="9" class="hint">无匹配人员</td></tr>')
      + '</table></div>';

    workbenchHtml = '<div class="card"><h3>V6 能力评分总表 × 同屏双圈雷达透视 <span class="hint">点左侧任意顾问，右侧实时切换双圈雷达（蓝外圈=学/考 · 橙内圈=实战）与 V6 五维诊断 / 手册错题金句</span></h3>'
      + '<div class="v5-wb-grid"><div>' + leftTable + '</div><div>' + rightPanel + '</div></div></div>';
  }

  /* 若尚未切换 V5，展示合并后的双模式结构 + 沙盒雷达 + 开口率摘要 */
  if (!isV5) {
    return banner + scopeBar
      + '<div class="grid g4" style="margin-bottom:14px">'
      + '<div class="rd-stat"><div class="l">当前视角范围</div><div class="n">' + rows.length + ' <small>人</small></div><div class="h">' + esc(viewLabel) + '</div></div>'
      + '<div class="rd-stat"><div class="l">能力均值 / 业绩均分</div><div class="n">' + (capAvg == null ? '—' : capAvg) + ' <small>/ ' + (perfAvg == null ? '—' : perfAvg) + '</small></div><div class="h">实时随区域/门店联动</div></div>'
      + '<div class="rd-stat"><div class="l">会背不用预警</div><div class="n" style="color:#e8830c">' + talkNotUseN + ' <small>人</small></div><div class="h">完课高但行为滞后</div></div>'
      + '<div class="rd-stat"><div class="l">一键升级真数据</div><div class="n" style="font-size:16px;padding-top:6px"><button class="btn sm pri" data-act="v5Load">载入 V6 14 店真数据</button></div><div class="h">含手册 v0.1 错题金句与原声</div></div>'
      + '</div>'
      + storeCmpHtml + workbenchHtml;
  }

  /* V5/V6 模式下：按当前选定范围实时聚合语料开口率（读 S.evalProbes 可配置探针） */
  v5EnsureEvalMap();
  const avgOpenScoped = (key, kps) => {
    const vs = statBase.map(a => a.openRates ? a.openRates[key] : null).filter(v => v != null);
    if (vs.length) return +(vs.reduce((s, x) => s + x, 0) / vs.length).toFixed(1);
    /* 自定义关键词探针：依据关联知识点的近 4 周行为出现率聚合 */
    const kids = kps || [];
    if (!kids.length) return null;
    const bvs = statBase.map(a => {
      const ks = kids.map(kid => {
        const arr = S.beh && S.beh[a.mid] && S.beh[a.mid][kid];
        return arr && arr.length ? arr[arr.length - 1].rate : null;
      }).filter(v => v != null);
      return ks.length ? ks.reduce((x, y) => x + y, 0) / ks.length : null;
    }).filter(v => v != null);
    return bvs.length ? +(bvs.reduce((s, x) => s + x, 0) / bvs.length).toFixed(1) : null;
  };
  const openDefs = (S.evalProbes || []).map(pr => [pr.key, pr.name, pr.base, (pr.kps && pr.kps[0]) || 'XM-S11', pr]);
  const selOpen = openDefs.some(d => d[0] === sel.v5OpenKey) ? sel.v5OpenKey : (openDefs[3] ? openDefs[3][0] : (openDefs[0] && openDefs[0][0]) || 'closing');
  const curDef = openDefs.find(d => d[0] === selOpen) || openDefs[0];
  const focusAdvs = statBase
    .map(a => {
      let rate = a.openRates && a.openRates[selOpen] != null ? a.openRates[selOpen] : null;
      if (rate == null && curDef && curDef[4] && curDef[4].kps && curDef[4].kps.length) {
        const ks = curDef[4].kps.map(kid => {
          const arr = S.beh && S.beh[a.mid] && S.beh[a.mid][kid];
          return arr && arr.length ? arr[arr.length - 1].rate : null;
        }).filter(v => v != null);
        if (ks.length) rate = +(ks.reduce((x, y) => x + y, 0) / ks.length).toFixed(1);
      }
      return { a, rate };
    })
    .filter(x => x.rate != null && x.a.tdN >= 10)
    .sort((x, y) => x.rate - y.rate)
    .slice(0, 8);
  const pilots = statBase.filter(a => ((S.lrn || []).find(l => l.mid === a.mid) || {}).group === '试点批');
  const ctrls = statBase.filter(a => ((S.lrn || []).find(l => l.mid === a.mid) || {}).group === '对照批');
  const avgOf = (list, fn) => list.length ? (list.reduce((s, x) => s + (fn(x) || 0), 0) / list.length).toFixed(1) : '—';

  return banner + scopeBar
    + '<div class="grid g4" style="margin-bottom:14px">'
    + '<div class="rd-stat"><div class="l">当前实测范围</div><div class="n">' + (validStore ? '1 店' : (S.v5Stores || []).length + ' 店') + ' <small>' + rows.length + ' 人</small></div><div class="h">正式 ' + formalRows.length + ' + 新人 ' + (rows.length - formalRows.length) + '</div></div>'
    + '<div class="rd-stat"><div class="l">能力均值 / 业绩均分</div><div class="n">' + (capAvg == null ? '—' : capAvg) + ' <small>/ ' + (perfAvg == null ? '—' : perfAvg) + '</small></div><div class="h">行为能力与业绩双轨独立</div></div>'
    + '<div class="rd-stat"><div class="l">会背不用预警 (态度/执行)</div><div class="n" style="color:#e8830c">' + talkNotUseN + '<small> 人</small></div><div class="h">完课率 ≥80% 但能力 &lt;70 分或有短板</div></div>'
    + '<div class="rd-stat"><div class="l">用了没效 / 话术待改版</div><div class="n" style="color:#e5484d">' + useNoEffN + '<small> 人</small></div><div class="h">行为能力 ≥70 分但试驾→锁单 &lt;9%</div></div>'
    + '</div>'
    + storeCmpHtml
    + workbenchHtml
    + '<div class="rd-grid">'
    + '<div class="card"><h3>① 语料关键词开口率探针 <span class="hint">可在「配置中心 → 评价口径」增改关键词与绑定知识点 · 点击动作下钻未开口名单</span></h3>'
    + openDefs.map(d => {
      const val = avgOpenScoped(d[0], d[4] && d[4].kps);
      const bad = val != null && val < d[2];
      const on = selOpen === d[0];
      return '<div class="v5-probe-row ' + (on ? 'on' : '') + '" data-act="v5PickOpen" data-k="' + d[0] + '">'
        + '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + esc(d[1]) + '</b><span style="color:' + (bad ? '#e5484d' : '#12a36b') + ';font-weight:700">' + (val == null ? '—' : val + '%') + ' <small class="hint">/ 基线 ' + d[2] + '%</small></span></div>'
        + (d[4] && d[4].keywords ? '<div class="hint" style="font-size:11px;margin-top:2px">关键词：' + esc(d[4].keywords) + ' · 绑定 ' + (d[4].kps || []).length + ' 个知识点</div>' : '')
        + '<div class="rd-bar" style="margin-top:5px"><i style="width:' + Math.min(100, val || 0) + '%;background:' + (bad ? '#e5484d' : '#12a36b') + '"></i></div>'
        + '</div>';
    }).join('')
    + '</div>'
    + '<div class="card"><h3>未开口重点问责与辅导名单 · ' + esc(curDef[1]) + '</h3>'
    + (bossRole ? '<div class="hint">老板视角仅看群体开口率均值，不展示个人明细。</div>' : (
      '<div class="hint" style="margin-bottom:8px">筛选当前范围内有效试驾 ≥10 组但该动作开口率最低的顾问，点姓名即可联动上方雷达：</div>'
      + '<div class="tw"><table class="t"><tr><th>顾问</th><th>门店</th><th>开口率</th><th>试驾转化</th><th>90天培训</th><th>操作</th></tr>'
      + (focusAdvs.length ? focusAdvs.map(x => { const a = x.a; return '<tr><td><a class="link" data-act="v5PickMid" data-mid="' + a.mid + '"><b>' + esc(a.name) + '</b></a></td><td>' + esc(a.store) + '</td><td><b style="color:#e5484d">' + x.rate + '%</b></td><td>' + a.funnel.d2lRate + '%</td><td>' + (a.trainRate == null ? '—' : a.trainRate + '%') + '</td><td><button class="btn sm" data-act="v5SendPack" data-mid="' + a.mid + '" data-kp="' + curDef[3] + '">派补学</button></td></tr>'; }).join('') : '<tr><td colspan="6" class="hint">当前范围无满足样本门槛的未开口人员</td></tr>')
      + '</table></div>'))
    + '</div></div>'
    + '<div class="card"><h3>② 三维归因矩阵（跟随当前范围实时计算：分清态度、话术与渠道泡沫线索）</h3>'
    + '<div class="grid g4">'
    + '<div class="v5-attr-box warn"><b>1. 学了不用（态度/执行）</b><div class="n">' + talkNotUseN + ' 人</div><div class="hint">学堂任务完成率 ≥80%，但实战行为滞后。动作：推入店周报与 30 秒打卡点检。</div></div>'
    + '<div class="v5-attr-box err"><b>2. 用了没效（内容/话术）</b><div class="n">' + useNoEffN + ' 人</div><div class="hint">行为能力 ≥70 分但试驾锁单率 &lt;9%。动作：回流「课题池」拆解竞品与报价话术。</div></div>'
    + '<div class="v5-attr-box blue"><b>3. 渠道泡沫线索剥离（免责）</b><div class="n">' + foamClueN + ' 人</div><div class="hint">线上线索占比 ≥45% 拉低表面转化。剥离后单看线下自采线索转化，不让培训背黑锅。</div></div>'
    + '<div class="v5-attr-box ok"><b>4. 同城对照（内占比/转化）</b><div class="n">' + avgOf(pilots, x => x.funnel.d2lRate) + '% vs ' + avgOf(ctrls, x => x.funnel.d2lRate) + '%</div><div class="hint">试点批试驾转化率 &amp; 能力均值（' + avgOf(pilots, x => x.capScore) + ' vs ' + avgOf(ctrls, x => x.capScore) + '）同池对比。</div></div>'
    + '</div></div>'
    + '<div class="card"><h3>③ V6 分维专项带教营 × 入店导师配对</h3>'
    + '<div class="tw"><table class="t"><tr><th>训练营 / 课题</th><th>目标维度</th><th>带教准入与方向</th><th>当前范围入营人数</th><th>代表导师（限带 ≤4 人）</th><th>操作</th></tr>'
    + (S.v5Camps || []).map(c => {
      const scopedTr = (c.trainees || []).filter(t => !validStore || t.store === validStore);
      const mSample = scopedTr.filter(t => t.mentorName).slice(0, 2).map(t => t.mentorName + '(' + t.mentorScope + ')').join('、') || '讲师团统筹';
      const stTxt = c.stability != null ? ('通过 · ' + c.stability + '%') : '低于店均≥4分触发';
      return '<tr><td><b>' + esc(c.campName) + '</b></td><td>' + esc(c.targetDim) + '</td><td><span class="tag ok">' + esc(stTxt) + '</span>' + (c.desc ? '<div class="hint" style="font-size:11px;margin-top:2px">' + esc(c.desc) + '</div>' : '') + '</td><td><b>' + scopedTr.length + '</b> 人（总 ' + c.trainees.length + '）</td><td>' + esc(mSample) + '</td><td><a class="link" data-act="go" data-p="projects">去项目详情 ›</a></td></tr>';
    }).join('')
    + (S.v5ObsDims || []).map(o => '<tr><td><b>' + esc(o.campName) + '</b></td><td>' + esc(o.targetDim) + '</td><td><span class="tag warn">未达60% · 列为观察项</span></td><td>' + o.candidateCount + ' 人待观察</td><td class="hint">不盲目进大营，先转课题人工点检</td><td><a class="link" data-act="go" data-p="topics">去课题池 ›</a></td></tr>').join('')
    + '</table></div></div>';
}

A.v5ScopePick = el => {
  UI.sel = UI.sel || {};
  UI.sel.v5Scope = el.dataset.reg || '全国';
  UI.sel.v5Store = el.dataset.store || '';
  render();
};

A.v5PickStore = el => {
  UI.sel = UI.sel || {};
  UI.sel.v5Store = el.dataset.store || '';
  render();
  const main = $('#main');
  if (main) main.scrollTop = 0;
};

A.v5Flt = el => {
  UI.sel = UI.sel || {};
  const k = el.dataset.k;
  UI.sel[k] = el.value;
  if (k === 'v5Scope') UI.sel.v5Store = '';
  render();
};

A.v5PickMid = el => {
  UI.sel = UI.sel || {};
  UI.sel.v5Mid = el.dataset.mid;
  render();
};

A.v5RadarMode = el => {
  UI.sel = UI.sel || {};
  UI.sel.v5RadarMode = el.dataset.v || 'v5';
  render();
};

A.v5PickOpen = el => {
  UI.sel = UI.sel || {};
  UI.sel.v5OpenKey = el.dataset.k;
  render();
};

A.v5SendPack = el => {
  const mid = el.dataset.mid;
  const kid = el.dataset.kp || 'XM-S11';
  const rec = (S.v5Map && S.v5Map[mid]) || pp(mid);
  const k = kp(kid) || { id: kid, code: kid, name: kid };
  S.tasks = S.tasks || [];
  if (S.tasks.some(t => t.mid === mid && t.kpId === kid && !['已复测', '已关闭'].includes(t.state))) {
    return toast((rec.name || mid) + ' 已有「' + k.name + '」的在途补学任务', 'warn');
  }
  S.tasks.unshift({
    id: 'TV5_ONE_' + mid + '_' + kid + '_' + Date.now(),
    mid,
    name: rec.name || mid,
    kpId: kid,
    kpCode: k.code || kid,
    kpName: k.name || kid,
    specVer: k.specVer || 1,
    level: 'L1-开口率补学',
    reason: '语料开口率低于基线，定向强化「' + k.name + '」',
    due: addDays(today, 7),
    state: '未读',
    store: rec.store || '',
    role: '零售顾问',
    line: '销售',
    ts: today
  });
  toast('已向 ' + (rec.name || mid) + ' 派发「' + k.name + '」补学任务', 'ok');
};

/* ---------- 4. 能力评估元素 & 语料探针 配置化底座 (S.evalMap / S.evalProbes) ---------- */
const V5_EVAL_MAP_SEED = [
  { dk: 'd1', name: '场景化讲车', weight: 16, kps: ['XM-S06', 'XM-S08', 'XM-P10', 'XM-P15', 'XM-P09', 'XM-P12', 'XM-O05'], subs: [
    { code: '1.1', name: '关键卖点覆盖率', weight: '55%', src: '试驾原声质检' },
    { code: '1.2', name: '主动场景化延伸占比', weight: '45%', src: '试驾原声质检' }
  ] },
  { dk: 'd2', name: '探需', weight: 16, kps: ['XM-S01', 'XM-S03', 'XM-S04', 'XM-S05', 'XM-P01'], subs: [
    { code: '2.1', name: '试驾有效探需率', weight: '50%', src: '试驾原声质检' },
    { code: '2.2', name: '首通有效探需率', weight: '50%', src: '通话原声质检' }
  ] },
  { dk: 'd3', name: '顾虑应对', weight: 20, kps: ['XM-S11', 'XM-S07', 'XM-P02', 'XM-P05', 'XM-P08', 'XM-O03', 'XM-O04'], subs: [
    { code: '3.1', name: '试驾异议与报价金融清晰度', weight: '55%', src: '试驾原声质检' },
    { code: '3.2', name: '通话顾虑有效回应率', weight: '45%', src: '通话原声质检' }
  ] },
  { dk: 'd4', name: '邀约与推进', weight: 24, kps: ['XM-S02', 'XM-S09', 'XM-S10', 'XM-S12', 'XM-O02', 'XM-C03'], subs: [
    { code: '4.1', name: '试驾推进与促单锁单', weight: '50%', src: '试驾原声+BI转化' },
    { code: '4.2', name: '通话明确到店邀约率', weight: '50%', src: '通话原声+BI邀约' }
  ] },
  { dk: 'd5', name: '勤奋度', weight: 24, kps: ['XM-C01', 'XM-C02', 'XM-P13', 'XM-P16'], subs: [
    { code: '5.1', name: '月均有效通联+线下拓客', weight: '55%', src: 'CRM 行为流水' },
    { code: '5.2', name: '客户线索跟进深度', weight: '45%', src: 'CRM+北斗BI' }
  ] }
];

const V5_EVAL_PROBES_SEED = [
  { key: 'sellPoint', name: '试驾·核心卖点场景讲解', keywords: '底盘, 悬架, 辅助驾驶, 智驾, 智能座舱, 续航, 空间', base: 65, kps: ['XM-S06', 'XM-P15', 'XM-P10'] },
  { key: 'posInteract', name: '试驾·客户正向互动认同', keywords: '您感受下, 体验怎么样, 体感确认', base: 60, kps: ['XM-S09'] },
  { key: 'pricePolicy', name: '试驾·报价/金融政策拆解', keywords: '落地价, 置换补贴, 低息, 免息, 月供, 权益', base: 55, kps: ['XM-O02', 'XM-O03', 'XM-O04'] },
  { key: 'closing', name: '试驾·试驾后推进收口', keywords: '选配确认, 锁单, 复访约定, 对比试驾', base: 55, kps: ['XM-S10', 'XM-S12'] },
  { key: 'callInvite', name: '通话·明确到店时段邀约', keywords: '周六上午, 预约试驾, 发送定位, 具体到店时间', base: 40, kps: ['XM-S02'] },
  { key: 'callObjection', name: '通话·竞品/价格顾虑应对', keywords: '同价位, 总拥有成本, 竞品对比, 价值锚点', base: 35, kps: ['XM-S11', 'XM-S07'] }
];

function v5EnsureEvalMap() {
  if (!S.evalMap || !S.evalMap.length) {
    S.evalMap = JSON.parse(JSON.stringify(V5_EVAL_MAP_SEED));
  }
  if (!S.evalProbes || !S.evalProbes.length) {
    S.evalProbes = JSON.parse(JSON.stringify(V5_EVAL_PROBES_SEED));
  }
  return S.evalMap;
}

/* 通用弹窗：按 8 大领域分组勾选 49 点标准知识点 */
function v5RenderKpPickerHtml(selectedIds, ruleIds) {
  const selSet = new Set(selectedIds || []);
  const ruleSet = new Set(ruleIds || []);
  const activeKps = (S.kps || []).filter(k => k.st === '启用');
  const groups = [...new Set(activeKps.map(k => k.group || '其他'))];
  return '<div class="hint" style="margin-bottom:8px">已选 <b id="v5_kpp_cnt">' + selSet.size + '</b> / ' + activeKps.length + ' 个知识点' + (ruleSet.size ? '（带「规则」标记的为当前能力项/知识域自动命中）' : '') + '</div>'
    + '<div style="max-height:420px;overflow:auto;display:flex;flex-direction:column;gap:8px">'
    + groups.map(g => {
      const list = activeKps.filter(k => (k.group || '其他') === g);
      return '<div style="border:1px solid #eef0f4;border-radius:8px;padding:8px 10px">'
        + '<div style="font-weight:600;font-size:12.5px;margin-bottom:6px;color:#344054">' + esc(g) + ' · ' + list.length + '</div>'
        + '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 10px">'
        + list.map(k => '<label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer"><input type="checkbox" class="v5_kpp_cb" value="' + esc(k.id) + '" ' + (selSet.has(k.id) ? 'checked' : '') + ' onchange="document.getElementById(\'v5_kpp_cnt\').textContent=document.querySelectorAll(\'.v5_kpp_cb:checked\').length"><span>' + esc((k.code || k.id) + ' ' + k.name) + (ruleSet.has(k.id) ? ' <span class="tag blue" style="font-size:10px;padding:0 5px">规则</span>' : '') + '</span></label>').join('')
        + '</div></div>';
    }).join('')
    + '</div>';
}

/* ---------- 岗位画像扩展操作（增删维度 / 一键升级5维 / 手动关联知识点） ---------- */
A.pfAddDim = () => {
  const f = UI.sel.pff || {};
  const tier = f.tier || V23_TIER[0];
  const p = pfOf(tier);
  const abList = (dimOf('Dab') || { values: [] }).values.filter(v => v.status !== 'off');
  const pick = abList.find(v => !p.items.some(it => (it.vals || []).includes(v.id))) || abList[0];
  p.items.push({
    id: 'PF_' + Date.now().toString(36).slice(-4),
    dim: pick ? 'Dab' : 'manual',
    vals: pick ? [pick.id] : [],
    valNames: pick ? [pick.name] : [],
    extraKps: [],
    excludeKps: [],
    weight: 0,
    target: 75,
    label: pick ? pick.name : '自定义能力维度'
  });
  render();
  toast('已新增画像维度，请调整权重（合计需=100）', 'ok');
};

A.pfDelDim = el => {
  const f = UI.sel.pff || {};
  const tier = f.tier || V23_TIER[0];
  const p = pfOf(tier);
  if (p.items.length <= 1) return toast('至少保留 1 个画像维度', 'err');
  p.items.splice(+el.dataset.i, 1);
  render();
};

A.pfChgDim = el => {
  const f = UI.sel.pff || {};
  const tier = f.tier || V23_TIER[0];
  const p = pfOf(tier);
  const it = p.items[+el.dataset.i];
  if (!it) return;
  const k = el.dataset.k;
  if (k === 'label') {
    it.label = el.value.trim() || it.label;
    return;
  }
  if (k === 'dim') {
    it.dim = el.value;
    if (it.dim === 'manual') {
      it.vals = [];
      it.valNames = [];
    } else {
      const d = dimOf(it.dim);
      const first = d && d.values.find(v => v.status !== 'off');
      it.vals = first ? [first.id] : [];
      it.valNames = first ? [first.name] : [];
      if (!it.label || it.label === '自定义能力维度') it.label = first ? first.name : it.label;
    }
    render();
    return;
  }
  if (k === 'val') {
    const vid = el.value;
    const d = dimOf(it.dim);
    const vObj = d && d.values.find(v => v.id === vid);
    it.vals = vid ? [vid] : [];
    it.valNames = vObj ? [vObj.name] : [];
    if (vObj) it.label = vObj.name;
    render();
  }
};

A.pfUpgrade5Dim = () => {
  const f = UI.sel.pff || {};
  const tier = f.tier || V23_TIER[0];
  const p = pfOf(tier);
  const mk = (id, label, dim, valName, weight, target, extraKps) => {
    const vid = dim === 'manual' ? null : (dimIdByName(dim, valName) || (valName === '产品知识' ? dimIdByName('Ddomain', '本品知识') : null));
    return {
      id, label, dim, vals: vid ? [vid] : [], valNames: valName ? [valName] : [],
      extraKps: extraKps || [], excludeKps: [], weight, target
    };
  };
  if (tier === '零售顾问') {
    p.items = [
      mk('PF1_1', '场景化讲车', 'Ddomain', '产品知识', 16, 80, ['XM-S06', 'XM-S08', 'XM-P10', 'XM-P15']),
      mk('PF1_2', '探需', 'Dab', '探需', 16, 75, ['XM-S01', 'XM-S03', 'XM-S04']),
      mk('PF1_3', '顾虑应对', 'Dab', '顾虑解除', 20, 75, ['XM-S11', 'XM-S07', 'XM-O03']),
      mk('PF1_4', '邀约与推进', 'Dab', '试乘试驾', 24, 78, ['XM-S02', 'XM-S10', 'XM-S12', 'XM-O02']),
      mk('PF1_5', '勤奋度', 'Dab', '客户经营', 24, 75, ['XM-C01', 'XM-C02'])
    ];
  } else {
    p.items = [
      mk('PFM_1', '带人辅导与点检', 'Dab', '带人辅导', 24, 85, ['XM-M01', 'XM-M02', 'XM-M03']),
      mk('PFM_2', '场景化讲车', 'Ddomain', '产品知识', 16, 85, ['XM-S06', 'XM-S08']),
      mk('PFM_3', '探需与顾虑应对', 'Dab', '顾虑解除', 20, 82, ['XM-S01', 'XM-S11']),
      mk('PFM_4', '邀约与推进', 'Dab', '试乘试驾', 20, 82, ['XM-S02', 'XM-S10', 'XM-S12']),
      mk('PFM_5', '团队勤奋度管理', 'Dab', '客户经营', 20, 80, ['XM-C01', 'XM-C02'])
    ];
  }
  render();
  toast('已为「' + tier + '」一键升级为 V6 5 维画像（权重合计 100），点「保存」生效', 'ok');
};

A.pfPickKps = el => {
  const f = UI.sel.pff || {};
  const tier = f.tier || V23_TIER[0];
  const p = pfOf(tier);
  const idx = +el.dataset.i;
  const it = p.items[idx];
  if (!it) return;
  const ruleIds = (typeof pfRuleKps === 'function' ? pfRuleKps(it) : []).map(k => k.id);
  const curIds = (typeof pfKps === 'function' ? pfKps(it) : []).map(k => k.id);
  openDlg('关联知识点 · ' + esc(tier) + ' · ' + esc(it.label), v5RenderKpPickerHtml(curIds, ruleIds),
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="pfPickKpsSave" data-i="' + idx + '">确认关联</button>', true);
};

A.pfPickKpsSave = el => {
  const f = UI.sel.pff || {};
  const tier = f.tier || V23_TIER[0];
  const p = pfOf(tier);
  const it = p.items[+el.dataset.i];
  if (!it) return;
  const picked = [...document.querySelectorAll('.v5_kpp_cb:checked')].map(x => x.value);
  const ruleSet = new Set((typeof pfRuleKps === 'function' ? pfRuleKps(it) : []).map(k => k.id));
  it.extraKps = picked.filter(id => !ruleSet.has(id));
  it.excludeKps = [...ruleSet].filter(id => !picked.includes(id));
  closeDlg();
  if (typeof v23RefreshAll === 'function') v23RefreshAll();
  render();
  toast('已更新「' + it.label + '」关联的 ' + picked.length + ' 个知识点', 'ok');
};

/* ---------- 配置中心 → 评价口径：能力评估元素映射 & 关键词探针 ---------- */
function v5EvalMapConfigHtml() {
  const map = v5EnsureEvalMap();
  const wSum = map.reduce((s, d) => s + (+d.weight || 0), 0);
  const probes = S.evalProbes || [];
  const activeKps = (S.kps || []).filter(k => k.st === '启用');
  return '<div class="card"><h3>④ V6 能力评估元素与知识点映射 <span class="tag ' + (wSum === 100 ? 'ok' : 'err') + '">权重合计 ' + wSum + '%</span> <span class="hint">决定 V6 五维能力与 49 个知识点的双向归属</span></h3>'
    + '<div class="tw"><table class="t nw"><tr><th>能力评估维度</th><th>权重(%)</th><th>挂接 BI / 语料量化子指标</th><th>关联知识点 (49点)</th><th>操作</th></tr>'
    + map.map((d, i) => '<tr>'
      + '<td><b>' + esc(d.name) + '</b><div class="hint">' + esc(d.dk) + '</div></td>'
      + '<td><input type="number" min="0" max="100" value="' + d.weight + '" style="width:66px;border:1px solid var(--bd);border-radius:6px;padding:3px 6px" data-wc="emWeight" data-i="' + i + '"></td>'
      + '<td style="white-space:normal;min-width:240px">' + d.subs.map(s => '<span class="tag" style="margin:0 4px 4px 0">' + esc(s.code + ' ' + s.name + ' (' + s.weight + ' · ' + s.src + ')') + '</span>').join('') + '</td>'
      + '<td style="white-space:normal;min-width:220px">' + (d.kps.length ? d.kps.map(id => { const k = kp(id); return '<a class="link" data-act="kpOpen" data-id="' + id + '">' + esc(k ? k.code + ' ' + k.name : id) + '</a>'; }).join('、') : '<span class="tag err">未关联知识点</span>') + '</td>'
      + '<td><button class="btn sm" data-act="emPickKps" data-i="' + i + '">调整知识点</button></td>'
      + '</tr>').join('')
    + '</table></div></div>'
    + '<div class="card"><h3>⑤ 语料关键词探针配置 <span class="hint">业务可随时新增必讲关键词并绑定知识点，自动同步至「实测闭环与开口率」</span></h3>'
    + '<div class="tw"><table class="t nw"><tr><th>探针动作名称</th><th>必讲关键词组</th><th>基线(%)</th><th>关联知识点</th><th>操作</th></tr>'
    + probes.map((pr, idx) => '<tr>'
      + '<td><b>' + esc(pr.name) + '</b></td>'
      + '<td style="white-space:normal;max-width:260px">' + esc(pr.keywords) + '</td>'
      + '<td>' + pr.base + '%</td>'
      + '<td style="white-space:normal;max-width:220px">' + (pr.kps || []).map(id => { const k = kp(id); return '<span class="tag blue">' + esc(k ? k.code + ' ' + k.name : id) + '</span>'; }).join(' ') + '</td>'
      + '<td><button class="btn sm" data-act="emProbePickKps" data-i="' + idx + '">绑知识点</button> ' + (idx >= 6 ? '<button class="btn sm err" data-act="emProbeDel" data-i="' + idx + '">删</button>' : '<span class="hint">内置</span>') + '</td>'
      + '</tr>').join('')
    + '</table></div>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;padding-top:10px;border-top:1px dashed #e5e6eb">'
    + '<input type="text" id="em_pr_name" placeholder="新探针名，如：试驾·1299服务包讲解" style="width:210px">'
    + '<input type="text" id="em_pr_kw" placeholder="关键词，逗号分隔（如：1299, 347家网点）" style="width:250px">'
    + '<input type="number" id="em_pr_base" value="50" min="1" max="100" style="width:76px" title="基线%">'
    + '<select id="em_pr_kp" style="max-width:220px">' + activeKps.map(k => '<option value="' + esc(k.id) + '">' + esc((k.code || k.id) + ' ' + k.name) + '</option>').join('') + '</select>'
    + '<button class="btn sm pri" data-act="emProbeAdd">+ 新增关键词探针</button>'
    + '</div></div>';
}

A.emWeight = el => {
  const map = v5EnsureEvalMap();
  const d = map[+el.dataset.i];
  if (!d) return;
  const v = +el.value;
  if (!(v >= 0 && v <= 100)) return toast('权重需在 0–100 之间', 'err');
  d.weight = v;
  render();
};

A.emPickKps = el => {
  const map = v5EnsureEvalMap();
  const idx = +el.dataset.i;
  const d = map[idx];
  if (!d) return;
  openDlg('配置评估维度关联知识点 · ' + esc(d.name), v5RenderKpPickerHtml(d.kps, []),
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="emPickKpsSave" data-i="' + idx + '">保存映射</button>', true);
};

A.emPickKpsSave = el => {
  const map = v5EnsureEvalMap();
  const d = map[+el.dataset.i];
  if (!d) return;
  d.kps = [...document.querySelectorAll('.v5_kpp_cb:checked')].map(x => x.value);
  closeDlg();
  if (typeof v23RefreshAll === 'function') v23RefreshAll();
  render();
  toast('已更新「' + d.name + '」关联的 ' + d.kps.length + ' 个知识点', 'ok');
};

A.emProbePickKps = el => {
  v5EnsureEvalMap();
  const idx = +el.dataset.i;
  const pr = (S.evalProbes || [])[idx];
  if (!pr) return;
  openDlg('配置探针关联知识点 · ' + esc(pr.name), v5RenderKpPickerHtml(pr.kps || [], []),
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="emProbePickKpsSave" data-i="' + idx + '">保存关联</button>', true);
};

A.emProbePickKpsSave = el => {
  const pr = (S.evalProbes || [])[+el.dataset.i];
  if (!pr) return;
  pr.kps = [...document.querySelectorAll('.v5_kpp_cb:checked')].map(x => x.value);
  closeDlg();
  render();
  toast('已更新探针「' + pr.name + '」关联的知识点', 'ok');
};

A.emProbeAdd = () => {
  v5EnsureEvalMap();
  const name = ($('#em_pr_name') && $('#em_pr_name').value || '').trim();
  const keywords = ($('#em_pr_kw') && $('#em_pr_kw').value || '').trim();
  const base = +($('#em_pr_base') && $('#em_pr_base').value) || 50;
  const kpId = ($('#em_pr_kp') && $('#em_pr_kp').value) || 'XM-O05';
  if (!name || !keywords) return toast('请填写探针名称和关键词', 'err');
  S.evalProbes.push({
    key: 'custom_' + Date.now().toString(36).slice(-5),
    name, keywords, base: Math.max(1, Math.min(100, base)), kps: kpId ? [kpId] : []
  });
  render();
  toast('已新增关键词探针「' + name + '」，已同步到实测开口率看板', 'ok');
};

A.emProbeDel = el => {
  v5EnsureEvalMap();
  const idx = +el.dataset.i;
  if (idx < 6) return;
  S.evalProbes.splice(idx, 1);
  render();
};

/* ---------- 知识点详情页双向关联卡（展示所属岗位画像 + 评估维度/探针 + 快捷调整） ---------- */
function v5KpEvalStripHtml(k) {
  if (!k) return '';
  const map = v5EnsureEvalMap();
  const probes = S.evalProbes || [];
  const hitDims = map.filter(d => (d.kps || []).includes(k.id));
  const hitProbes = probes.filter(p => (p.kps || []).includes(k.id));
  const hitProfiles = (S.profiles || []).map(p => {
    const items = (p.items || []).filter(it => (typeof pfKps === 'function' ? pfKps(it) : []).some(x => x.id === k.id));
    return items.length ? { role: p.role, items } : null;
  }).filter(Boolean);

  return '<div class="kc-eval-strip">'
    + '<div class="kc-eval-info">'
    + '<div><b>岗位画像命中：</b>' + (hitProfiles.length ? hitProfiles.map(hp => '<span class="tag blue">' + esc(hp.role) + ' · ' + esc(hp.items.map(i => i.label + '(' + i.weight + '%)').join('/')) + '</span>').join(' ') : '<span class="hint">暂未进入岗位画像</span>') + '</div>'
    + '<div><b>能力评估元素：</b>' + (hitDims.length ? hitDims.map(d => '<span class="tag pri">' + esc(d.name) + ' (' + d.weight + '%) · ' + d.subs.map(s => s.code + s.name).slice(0, 2).join('、') + '</span>').join(' ') : '<span class="hint">未挂接 V5 评估维度</span>')
    + (hitProbes.length ? ' ' + hitProbes.map(pr => '<span class="tag ok">探针：' + esc(pr.name) + '</span>').join(' ') : '') + '</div>'
    + '</div>'
    + '<div style="display:flex;gap:6px;flex:none">'
    + '<button type="button" class="btn sm" data-act="kpEvalBind" data-id="' + esc(k.id) + '">配置评估关联</button>'
    + '</div></div>';
}

A.kpEvalBind = el => {
  const kid = el.dataset.id;
  const k = kp(kid);
  if (!k) return;
  const map = v5EnsureEvalMap();
  const probes = S.evalProbes || [];
  const advProf = typeof pfOf === 'function' ? pfOf('零售顾问') : null;
  const body = '<div class="hint" style="margin-bottom:10px">为知识点 <b>' + esc((k.code || k.id) + ' · ' + k.name) + '</b> 配置关联的能力评估维度、语料探针与岗位画像：</div>'
    + '<div style="margin-bottom:10px"><b>① 关联能力评估维度（计入外圈学/考映射）</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">'
    + map.map(d => '<label style="display:inline-flex;align-items:center;gap:5px;border:1px solid #e4e7ec;padding:5px 10px;border-radius:8px;cursor:pointer"><input type="checkbox" class="kp_em_dim" value="' + esc(d.dk) + '" ' + ((d.kps || []).includes(kid) ? 'checked' : '') + '> ' + esc(d.name) + ' (' + d.weight + '%)</label>').join('')
    + '</div></div>'
    + '<div style="margin-bottom:10px"><b>② 关联语料关键词探针</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">'
    + probes.map(pr => '<label style="display:inline-flex;align-items:center;gap:5px;border:1px solid #e4e7ec;padding:5px 10px;border-radius:8px;cursor:pointer"><input type="checkbox" class="kp_em_pr" value="' + esc(pr.key) + '" ' + ((pr.kps || []).includes(kid) ? 'checked' : '') + '> ' + esc(pr.name) + '</label>').join('')
    + '</div></div>'
    + (advProf ? '<div><b>③ 纳入「零售顾问」岗位画像维度</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">'
      + (advProf.items || []).map((it, idx) => {
        const hit = (typeof pfKps === 'function' ? pfKps(it) : []).some(x => x.id === kid);
        return '<label style="display:inline-flex;align-items:center;gap:5px;border:1px solid #e4e7ec;padding:5px 10px;border-radius:8px;cursor:pointer"><input type="checkbox" class="kp_em_pf" value="' + idx + '" ' + (hit ? 'checked' : '') + '> ' + esc(it.label) + ' (' + it.weight + '%)</label>';
      }).join('')
      + '</div></div>' : '');
  openDlg('配置评估与画像关联', body,
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="kpEvalBindSave" data-id="' + esc(kid) + '">保存关联</button>', true);
};

A.kpEvalBindSave = el => {
  const kid = el.dataset.id;
  const map = v5EnsureEvalMap();
  const dimChecked = new Set([...document.querySelectorAll('.kp_em_dim:checked')].map(x => x.value));
  map.forEach(d => {
    d.kps = (d.kps || []).filter(id => id !== kid);
    if (dimChecked.has(d.dk)) d.kps.push(kid);
  });
  const prChecked = new Set([...document.querySelectorAll('.kp_em_pr:checked')].map(x => x.value));
  (S.evalProbes || []).forEach(pr => {
    pr.kps = (pr.kps || []).filter(id => id !== kid);
    if (prChecked.has(pr.key)) pr.kps.push(kid);
  });
  const advProf = typeof pfOf === 'function' ? pfOf('零售顾问') : null;
  if (advProf) {
    const pfChecked = new Set([...document.querySelectorAll('.kp_em_pf:checked')].map(x => +x.value));
    (advProf.items || []).forEach((it, idx) => {
      const ruleHit = (typeof pfRuleKps === 'function' ? pfRuleKps(it) : []).some(x => x.id === kid);
      it.extraKps = (it.extraKps || []).filter(id => id !== kid);
      it.excludeKps = (it.excludeKps || []).filter(id => id !== kid);
      if (pfChecked.has(idx) && !ruleHit) it.extraKps.push(kid);
      if (!pfChecked.has(idx) && ruleHit) it.excludeKps.push(kid);
    });
  }
  closeDlg();
  if (typeof v23RefreshAll === 'function') v23RefreshAll();
  render();
  toast('已保存该知识点的评估元素与岗位画像关联', 'ok');
};

/* ---------- 5. 零售通手机端：我的双圈能力雷达预警 & V5 实测处方页（取代旧 3 秒速查） ---------- */
function v5RnHeroCardHtml() {
  if (typeof ME === 'undefined' || !ME) return '';
  const isV5 = !!S.v5Mode && !!S.v5Map && !!S.v5Map[ME.mid];
  const rec = isV5 ? S.v5Map[ME.mid] : null;
  let items = [];
  if (rec) {
    items = v5FiveDimRadarItems(ME.mid);
  } else if (typeof v23Readiness === 'function' && S.profiles && S.profiles.length && S.lrn && S.lrn.length) {
    const l = (typeof lrnOf === 'function' ? lrnOf(ME.mid) : null) || S.lrn[0];
    if (l) {
      const rr = v23Readiness(l.mid, l.tier);
      items = rr.items.map(i => {
        const dual = v5DualItemScores(l.mid, i.item, i.mean);
        return { label: i.item.label, short: i.item.label.slice(0, 4), val: dual.outer, innerVal: dual.inner, target: i.item.target };
      });
    }
  }
  const concave = items.filter(i => i.val != null && i.innerVal != null && (i.val - i.innerVal >= 15));
  const miniSvg = items.length && typeof v23Radar === 'function'
    ? v23Radar(items.map(x => Object.assign({}, x, { short: '' })), { w: 112, h: 100, r: 38 })
    : '';
  let headline = '我的双圈能力雷达';
  let sub = '蓝外圈=学/考 · 橙内圈=实战开口';
  if (rec) {
    const w0 = (rec.weaks && rec.weaks[0]) ? rec.weaks[0] : null;
    const mentor = (rec.mentors && rec.mentors[0]) ? rec.mentors[0].mentorName : '';
    const opClose = rec.openRates && rec.openRates.closing != null ? rec.openRates.closing : null;
    headline = w0 ? ('短板预警：' + w0.dname + ' ' + w0.score + '分') : ('V6 能力 ' + rec.capScore + '分 · 试驾转化 ' + rec.funnel.d2lRate + '%');
    sub = (rec.r1Cnt ? '合规红线 R1 触发 ' + rec.r1Cnt + '次 · ' : '') + (concave.length ? '凹角「' + concave.map(c => c.label).join('、') + '」学了待落地' : (opClose != null && opClose < 55 ? '试驾收口开口率 ' + opClose + '%（低于基线 55%）' : '实战与学考保持同步')) + (mentor ? ' · 带教：' + mentor : '');
  } else if (concave.length) {
    headline = '发现 ' + concave.length + ' 个“会背不用”凹角';
    sub = concave.map(c => c.label).join('、') + '：理论已过关，现场开口待强化';
  }
  return '<div class="rn-v5-hero">'
    + (miniSvg ? '<div class="rn-v5-radar" data-act="rgo" data-p="v5diag">' + miniSvg + '</div>' : '')
    + '<div class="rn-v5-info">'
    + '<div class="rn-v5-top"><b>' + esc(headline) + '</b><span class="tag ' + (concave.length || (rec && rec.weaks && rec.weaks.length) ? 'err' : 'ok') + '">' + (rec ? '90天实测' : '双圈雷达') + '</span></div>'
    + '<div class="rn-v5-sub">' + esc(sub) + '</div>'
    + '<div class="rn-v5-acts"><button type="button" class="rb" style="padding:4px 10px;font-size:12px" data-act="rgo" data-p="v5diag">看诊断与录音</button><button type="button" class="rb gh" style="padding:4px 10px;font-size:12px" data-act="rgo" data-p="adapt">去能力提升</button></div>'
    + '</div></div>';
}

function v5RnDiagHtml() {
  const isV5 = !!S.v5Mode && !!S.v5Map && !!S.v5Map[ME.mid];
  const rec = isV5 ? S.v5Map[ME.mid] : null;
  let items = [];
  if (rec) items = v5FiveDimRadarItems(ME.mid);
  else if (typeof v23Readiness === 'function' && S.profiles && S.profiles.length && S.lrn && S.lrn.length) {
    const l = (typeof lrnOf === 'function' ? lrnOf(ME.mid) : null) || S.lrn[0];
    if (l) {
      const rr = v23Readiness(l.mid, l.tier);
      items = rr.items.map(i => {
        const dual = v5DualItemScores(l.mid, i.item, i.mean);
        return { label: i.item.label, short: i.item.label.slice(0, 6), val: dual.outer, innerVal: dual.inner, target: i.item.target };
      });
    }
  }
  const concave = items.filter(i => i.val != null && i.innerVal != null && (i.val - i.innerVal >= 15));
  const myTasks = (S.tasks || []).filter(t => t.mid === ME.mid && !['已复测', '已关闭'].includes(t.state));
  const op = rec && rec.openRates ? rec.openRates : {};
  const openRows = rec ? [
    ['试驾卖点讲解', op.sellPoint, 65],
    ['客户正向互动', op.posInteract, 60],
    ['报价/金融拆解', op.pricePolicy, 55],
    ['试驾推进收口', op.closing, 55],
    ['通话明确邀约', op.callInvite, 40],
    ['通话顾虑应对', op.callObjection, 35]
  ] : [];

  return rnav('我的双圈能力诊断', true) + '<div class="rx-wrap">'
    + '<div class="rx-card"><div class="rx-card-h"><b>' + esc(ME.name) + ' · ' + esc(ME.store) + '</b><span class="tag pri">' + (rec ? 'V6能力 ' + rec.capScore + ' 分' : '双圈对比') + '</span></div>'
    + (rec && (v6RedlineBadgesHtml(rec) || rec.talentType) ? '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' + v6TalentBadgeHtml(rec) + ' ' + v6RedlineBadgesHtml(rec) + '</div>' : '')
    + '<div class="hint" style="margin-top:4px">蓝外圈 = 学/考掌握度 · 橙内圈 = 实战开口/行为 · 灰虚线 = 标尺</div>'
    + (items.length && typeof v23Radar === 'function' ? '<div style="margin-top:6px">' + v23Radar(items, { w: 300, h: 236, r: 76 }) + '</div>' : '')
    + (concave.length ? '<div class="tag err" style="display:block;white-space:normal;line-height:1.6;padding:6px 10px">凹角预警：<b>' + esc(concave.map(c => c.label).join('、')) + '</b> 理论已达标但现场开口不足，建议立刻演练并找带教实操复核。</div>' : '')
    + '</div>'
    + (rec && ((rec.errs && rec.errs.length) || (rec.scrs && rec.scrs.length)) ? '<div class="rx-card"><b>我的《手册 v0.1》错题卡与示范金句</b>' + v6ManualCardsHtml(rec) + '</div>' : '')
    + (myTasks.length ? '<div class="rx-card"><b>为什么给你派发这些补学任务</b>' + myTasks.slice(0, 4).map(t => '<div style="margin-top:8px;padding-top:8px;border-top:1px solid #f0f1f4;display:flex;justify-content:space-between;gap:8px;align-items:center"><div style="min-width:0"><div style="font-size:13px;font-weight:600">' + esc(t.kpName || t.kpCode) + '</div><div class="hint">' + esc(t.reason) + '</div></div><button type="button" class="rb" style="width:auto;padding:5px 10px;font-size:12px;flex:none" data-act="rxGoTaskKp" data-id="' + esc(t.kpId) + '">去补练</button></div>').join('') + '</div>' : '')
    + (rec && openRows.length ? '<div class="rx-card"><b>我的语料关键词开口率</b>' + openRows.map(r => '<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>' + r[0] + '</span><b style="color:' + (r[1] != null && r[1] < r[2] ? '#e5484d' : '#12a36b') + '">' + (r[1] == null ? '样本不足' : r[1] + '%') + ' <small class="hint">/ 基线 ' + r[2] + '%</small></b></div><div class="rd-bar"><i style="width:' + (r[1] || 0) + '%;background:' + (r[1] != null && r[1] < r[2] ? '#e5484d' : '#12a36b') + '"></i></div></div>').join('') + '</div>' : '')
    + (rec && (rec.bestTd || rec.worstTd) ? '<div class="rx-card"><b>我的试驾录音对照样本</b>'
      + (rec.worstTd ? '<div style="margin-top:8px;padding:8px;border-radius:8px;background:#fffbfa;border:1px solid #fecdca"><div style="font-size:12.5px;font-weight:600;color:#b42318">待改进案例 · ' + esc(rec.worstTd.score) + ' 分（' + esc(rec.worstTd.car || '试驾') + '）</div><div class="hint" style="margin-top:4px;line-height:1.5">' + esc(rec.worstTd.reason) + '</div></div>' : '')
      + (rec.bestTd ? '<div style="margin-top:8px;padding:8px;border-radius:8px;background:#f6fef9;border:1px solid #abefc6"><div style="font-size:12.5px;font-weight:600;color:#067647">高分标杆 · ' + esc(rec.bestTd.score) + ' 分（' + esc(rec.bestTd.car || '试驾') + '）</div><div class="hint" style="margin-top:4px;line-height:1.5">' + esc(rec.bestTd.reason) + '</div></div>' : '')
      + '</div>' : '')
    + '</div>';
}
