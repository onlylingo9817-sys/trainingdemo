/* ========== 2027 方案交互层（内容变更发布、AI 变更包、基线克隆、过期接任、零售通速查与 30 秒实操） ==========
 * 加载位置：x_plan27_core.js 之后、f_rn.js 之前。
 * 原则：顶层不访问 S / UI。
 */

/* ---------- 1. 三档变更发布弹窗 (L0 / L1 / L2 + L2 锚题前置硬门禁) ---------- */
A.cPubChange=el=>{
  const c=content(el.dataset.id);if(!c)return;
  if(!usableC(c))return toast('请先审核定稿再执行变更发布','err');
  const aff=typeof p27AffectedAnchors==='function'?p27AffectedAnchors(c.id):[];
  const vis=c.visibility||(isPub(c)?'RETAIL_LIVE':'PROJECT_ONLY');
  openDlg('变更发布 · '+c.title+' (v'+(c.ver||1)+')',
    '<div class="hint" style="margin-bottom:10px">2027 简化状态机：发布时只需回答一个问题，系统自动处理版本、项目提醒与精准补学。</div>'
    +'<div class="f"><label><b>*</b>发布级别</label><div class="in">'
    +'<label style="display:block;margin-bottom:6px"><input type="radio" name="p27Lv" value="L0"> <b>L0 静默修正</b>（错别字/排版修正：不打扰一线、不重审锚题、不触发补学）</label>'
    +'<label style="display:block;margin-bottom:6px"><input type="radio" name="p27Lv" value="L1" checked> <b>L1 重要更新</b>（话术打磨/补充案例：一线标「新版」，项目提示可同步）</label>'
    +'<label style="display:block;margin-bottom:6px"><input type="radio" name="p27Lv" value="L2"> <b>L2 口径大改</b>（参数/价格/政策/安全变更：触发对应车型/年款顾问精准补学）</label>'
    +'</div></div>'
    +'<div class="f"><label><b>*</b>可见范围</label><div class="in">'
    +'<label style="margin-right:16px"><input type="radio" name="p27Vis" value="RETAIL_LIVE" '+(vis==='RETAIL_LIVE'?'checked':'')+'> 一线零售通可见（生效并上架）</label>'
    +'<label><input type="radio" name="p27Vis" value="PROJECT_ONLY" '+(vis==='PROJECT_ONLY'?'checked':'')+'> 仅学习项目可引用</label>'
    +'</div></div>'
    +(aff.length?'<div class="tag warn" id="p27_l2_gate" style="display:block;white-space:normal;line-height:1.8;padding:8px 12px;margin-top:8px">L2 门禁提示：当前有 <b>'+aff.length+'</b> 道引用该内容的核心锚题仍关联旧版本（'+aff.map(q=>esc(q.id)).join('、')+'）。若选「L2 口径大改」，必须先核对同步这些锚题，禁止带着旧题触发复测。 <button class="btn sm pri" data-act="cPubSyncAnchors" data-id="'+c.id+'" style="margin-left:8px">一键核对并同步锚题</button></div>'
      :'<div class="chk ok" style="margin-top:8px"><b>✓</b><span>关联锚题均已对齐当前版本 v'+(c.ver||1)+'</span></div>')
    +'<div class="f" style="margin-top:10px"><label>变更说明</label><div class="in"><input id="p27_pub_note" placeholder="简述本次调整要点（选填）" style="width:100%"></div></div>',
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="cPubChangeOk" data-id="'+c.id+'">确认发布</button>',true);
};
A.cPubSyncAnchors=el=>{
  const n=typeof p27SyncAnchorsForL2==='function'?p27SyncAnchorsForL2(el.dataset.id):0;
  toast('已核对同步 '+n+' 道受影响核心锚题，L2 发布门禁已解除','ok');
  A.cPubChange(el);
};
A.cPubChangeOk=el=>{
  const lvEl=document.querySelector('input[name="p27Lv"]:checked');
  const visEl=document.querySelector('input[name="p27Vis"]:checked');
  const lv=lvEl?lvEl.value:'L1';
  const visibility=visEl?visEl.value:'RETAIL_LIVE';
  const note=($('#p27_pub_note')||{}).value||'';
  const res=p27PublishVersion(el.dataset.id,lv,{visibility,note});
  if(res.blocked)return toast(res.reason,'err');
  if(res.error)return toast(res.error,'err');
  closeDlg();
  toast('已按 '+lv+' 发布'+(res.tasksAdded?'，精准触发 '+res.tasksAdded+' 条补学任务':''),'ok');
  render();
};

/* ---------- 2. AI 变更包弹窗（从产品/政策文本一键生成讲解+3锚题+1演练草稿） ---------- */
A.p27AiPackOpen=()=>{
  const cur=(UI&&UI.sel&&UI.sel.p27AiDraft)||null;
  const cars=(typeof KP_SERIES_V12!=='undefined'?KP_SERIES_V12:['SU7','YU7','澎程 N70','澎程 N90']);
  const years=(typeof KP_YEARS!=='undefined'?KP_YEARS:['演示年款A','演示年款B']);
  openDlg('AI 变更包生产助手',
    '<div class="hint" style="margin-bottom:10px">输入新版产品手册或政策变更摘要，系统自动匹配受影响知识点基线并一次产出：<b>1 份主讲解草稿 + 3 道锚题草稿 + 1 个演练脚本草稿</b>。</div>'
    +'<div class="fgrid" style="margin-bottom:10px"><div class="fld"><label>适用车系</label><select id="p27_ai_car"><option value="全部车型">通用 / 全部车系</option>'+cars.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></div>'
    +'<div class="fld"><label>适用年款</label><select id="p27_ai_yr">'+years.map(y=>'<option>'+esc(y)+'</option>').join('')+'</select></div></div>'
    +'<div class="f"><label><b>*</b>变更文档摘要</label><div class="in"><textarea id="p27_ai_txt" style="width:100%;min-height:80px" placeholder="例如：2027 款续航口径与国补置换政策更新，新增 800V 补能与电池安全边界说明">续航口径与国补置换政策口径更新，明确 800V 补能条件与配置边界。</textarea></div></div>'
    +'<div style="margin-bottom:10px"><button class="btn pri" data-act="p27AiPackGen">识别受影响基线并生成草稿包</button></div>'
    +(cur?'<div class="card" style="background:#fafbfc;margin:0"><b>草稿包预览</b>'
      +'<div class="hint" style="margin:6px 0">命中知识点：'+cur.kps.map(k=>esc(k.code+' '+k.name)).join('、')+' · 车系：'+(cur.carScope.join('、')||'通用')+' · 年款：'+cur.yearScope.join('、')+'</div>'
      +'<div style="font-size:12.5px;line-height:1.7"><div><b>讲解：</b>'+esc(cur.lectureDraft.title)+'</div><div><b>锚题：</b>'+cur.quizDrafts.length+' 道草稿题</div><div><b>演练：</b>'+esc(cur.drillDraft.name)+'</div></div></div>':''),
    '<button class="btn" data-act="close">关闭</button>'+(cur?'<button class="btn pri" data-act="p27AiPackCommit">一键入库为草稿</button>':''),true);
};
A.p27AiPackGen=()=>{
  const txt=(($('#p27_ai_txt')||{}).value||'').trim();
  if(!txt)return toast('请先输入变更摘要','err');
  const car=($('#p27_ai_car')||{}).value||'全部车型';
  const yr=($('#p27_ai_yr')||{}).value||'演示年款A';
  UI.sel.p27AiDraft=p27AiChangePack(txt,car,yr);
  A.p27AiPackOpen();
};
A.p27AiPackCommit=()=>{
  const pkg=UI.sel.p27AiDraft;if(!pkg)return;
  const r=p27CommitChangePack(pkg);
  delete UI.sel.p27AiDraft;
  closeDlg();
  toast('已入库草稿包：讲解 '+r.cid+' + '+r.qIds.length+' 道锚题 + 演练 '+r.did,'ok');
  render();
};

/* ---------- 3. 知识点总览 & 详情增强（车型×年款基线克隆、主讲解排期接任、多点 Rubric） ---------- */
A.p27CloneYear=()=>{
  const fromY=(typeof KP_YEARS!=='undefined'&&KP_YEARS[0])||'演示年款A';
  const toY='演示年款C(2027)';
  const res=p27CloneYearBaseline(fromY,toY);
  toast('已从「'+fromY+'」克隆 '+res.added+' 条基线与 '+res.bindings+' 条待确认资产绑定到「'+toY+'」','ok');
  render();
};
A.p27SchedOpen=el=>{
  const k=kp(el.dataset.id);if(!k)return;
  const cs=(S.contents||[]).filter(c=>c.st==='已定稿'&&c.kpMap!=='待整理');
  openDlg('主讲解过期接任排期 · '+k.name,
    '<div class="hint" style="margin-bottom:10px">提前指定主讲解的接任版本与生效日期，到期自动无缝切换，不再让知识点瞬间变红。</div>'
    +'<div class="f"><label><b>*</b>接任主讲解内容</label><div class="in"><select id="p27_sc_c" style="width:100%">'+cs.slice(0,40).map(c=>'<option value="'+c.id+'">'+esc(c.id+' · '+c.title)+'</option>').join('')+'</select></div></div>'
    +'<div class="f"><label><b>*</b>生效日期</label><div class="in"><input type="date" id="p27_sc_dt" value="'+addDays(today,1)+'"></div></div>',
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="p27SchedSave" data-id="'+k.id+'">排期接任</button>');
};
A.p27SchedSave=el=>{
  const cid=($('#p27_sc_c')||{}).value;
  const dt=($('#p27_sc_dt')||{}).value||addDays(today,1);
  if(!cid)return toast('请选择接任内容','err');
  p27SchedulePrimary(el.dataset.id,'ALL','ALL',cid,dt);
  closeDlg();toast('已排期 '+dt+' 由 '+cid+' 接任主讲解','ok');render();
};

(function(){
  if(typeof kpOverviewNew==='function'){
    const __ov27=kpOverviewNew;
    kpOverviewNew=function(){
      let html=__ov27();
      const bl=S.baselines||[];
      const genN=bl.filter(b=>b.car==='ALL').length;
      const specN=bl.filter(b=>b.car!=='ALL').length;
      const noFb=bl.filter(b=>b.allowFallback===false).length;
      const bnd=(S.bindings||[]).filter(b=>b.role==='primary'&&b.status==='active').length;
      const sched=(S.bindings||[]).filter(b=>b.status==='scheduled').length;
      const card='<div class="card p27-bl-card"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">车型 × 年款基线底座</h3><span class="tag ok">通用通配行 '+genN+'</span><span class="tag blue">车系×年款 '+specN+'</span><span class="tag warn">禁旧款兜底 '+noFb+'</span><span class="tag">主讲解绑定 '+bnd+(sched?' · 排期接任 '+sched:'')+'</span><span class="sp"></span><button class="btn sm" data-act="p27AiPackOpen">AI 变更包</button><button class="btn sm pri" data-act="p27CloneYear">克隆新年款基线</button></div>'
        +'<div class="hint" style="margin-top:6px">通用类知识点采用 (ALL, ALL) 通配基线防笛卡尔积爆炸；产品事实 P0 基线默认禁止旧年款自动兜底。</div></div>';
      return html.indexOf('<div class="ux-note">')>=0?html.replace('<div class="ux-note">',card+'<div class="ux-note">'):card+html;
    };
  }
  if(typeof pgKp==='function'){
    const __pgKp27=pgKp;
    pgKp=function(){
      const html=__pgKp27();
      const k=kp(UI.kid);if(!k)return html;
      const bls=(S.baselines||[]).filter(b=>b.kpId===k.id);
      const bnds=(S.bindings||[]).filter(b=>b.kpId===k.id&&b.role==='primary');
      const rbs=typeof p27DrillsForKp==='function'?p27DrillsForKp(k.id):[];
      const extra='<div class="card p27-kp-card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><h3 style="margin:0">基线绑定与接任排期</h3><span class="tag blue">基线 '+bls.length+' 行</span><span class="sp"></span><button class="btn sm" data-act="p27SchedOpen" data-id="'+k.id+'">排期主讲解接任</button></div>'
        +(bnds.length?'<div class="tw"><table class="t"><tr><th>范围</th><th>绑定内容</th><th>状态</th><th>生效日</th></tr>'+bnds.slice(0,6).map(b=>{const c=content(b.assetId);return '<tr><td>'+esc(b.car)+' / '+esc(b.year)+'</td><td>'+esc(c?c.title:b.assetId)+'</td><td><span class="tag '+(b.status==='active'?'ok':b.status==='scheduled'?'blue':'')+'">'+esc(b.status)+(b.needConfirm?' · 待核':'')+'</span></td><td class="hint">'+esc(b.effectiveAt||'')+'</td></tr>'}).join('')+'</table></div>':'<div class="hint">暂无主讲解绑定记录</div>')
        +(rbs.length?'<div class="hint" style="margin-top:8px">多点演练 Rubric：'+rbs.map(d=>esc(d.name)+'（权重 '+Math.round((d.rubricWeight||1)*100)+'%）').join(' · ')+'</div>':'')
        +'</div>';
      return html.indexOf('<div class="dgrid">')>=0?html.replace('<div class="dgrid">',extra+'<div class="dgrid">'):html+extra;
    };
  }
})();

/* ---------- 4. 零售通展厅速查 & 30 秒极简实操打卡 ---------- */
A.p27Search=el=>{R.q=el.value;const pos=el.selectionStart;renderRN();const inp=document.getElementById('rn_q');if(inp){inp.focus();try{inp.setSelectionRange(pos,pos)}catch(_){}}};
A.p27SearchTag=el=>{R.q=R.q===el.dataset.v?'':el.dataset.v;renderRN()};
A.p27SearchClr=()=>{R.q='';renderRN()};
A.p27MissTopic=el=>{
  const kw=(el.dataset.v||'').trim()||'展厅高频未命中话术';
  const ttl='一线速查缺口：'+kw;
  const exist=S.topics.find(t=>t.title===ttl);
  if(exist){exist.stats.sess++;toast('已累计一线速查缺口到课题 '+exist.id,'ok');return renderRN()}
  const t=mkTopic({title:ttl,desc:'顾问在零售通展厅 3 秒速查「'+kw+'」无结果，自动回流总部课题池',scene:'展厅',obj:kw,sess:1,stores:1,prov:1,trend:10,sug:{type:'专题训',sub:'短板类',ind:'I5',kw,trig:'一线速查无结果',base:65,regions:[ME.region||'华北']}},'一线反馈','零售通速查','rn');
  toast('已自动生成课题 '+t.id+'「'+ttl+'」并回流总部课题池','ok');
  R.q='';renderRN();
};

function p27RnObsHtml(){
  const learners=PEOPLE.filter(p=>p.mid!==ME.mid);
  const kps=(S.kps||[]).filter(k=>k.st==='启用'&&['XM-S03','XM-S09','XM-S11','XM-O07'].includes(k.id));
  const list=kps.length?kps:(S.kps||[]).filter(k=>k.st==='启用').slice(0,4);
  const st=R.obs30||(R.obs30={mid:learners[0]?learners[0].mid:'',kpId:list[0]?list[0].id:'',grade:'独立完成',note:''});
  const recent=(S.obs||[]).slice(-4).reverse();
  return rnav('30 秒实操打卡',true)+'<div class="rx-wrap">'
    +'<div class="rx-card"><div class="rx-card-h"><b>极简 3 步实操观察</b><span class="tag ok">≤30秒</span></div>'
    +'<div class="hint" style="margin-bottom:8px">选学员 → 选高频场景 → 点 3 态（可附 10 秒语音备注），不打多维复杂分数表。观察人自动记当前带教/店长「'+esc(ME.name)+'」。</div>'
    +'<div style="margin-bottom:8px"><label style="font-size:12px;color:#666">① 学员</label><select id="p27_ob_mid" style="width:100%;margin-top:4px;padding:6px;border:1px solid #e5e6eb;border-radius:8px">'+learners.map(p=>'<option value="'+p.mid+'" '+(st.mid===p.mid?'selected':'')+'>'+esc(p.name)+' · '+esc(p.store)+'</option>').join('')+'</select></div>'
    +'<div style="margin-bottom:8px"><label style="font-size:12px;color:#666">② 高频场景知识点</label><select id="p27_ob_kp" style="width:100%;margin-top:4px;padding:6px;border:1px solid #e5e6eb;border-radius:8px">'+list.map(k=>'<option value="'+k.id+'" '+(st.kpId===k.id?'selected':'')+'>'+esc(k.code+' · '+k.name)+'</option>').join('')+'</select></div>'
    +'<div style="margin-bottom:8px"><label style="font-size:12px;color:#666">③ 三态结果</label><div style="display:flex;gap:6px;margin-top:4px">'
    +['独立完成','提示后完成','未完成'].map(g=>'<button class="rb '+(st.grade===g?'':'gh')+'" data-act="p27ObsGrade" data-v="'+g+'">'+g+'</button>').join('')+'</div></div>'
    +'<input id="p27_ob_note" value="'+esc(st.note||'')+'" placeholder="可选：10 秒语音备注（如：试驾前未核对辅助驾驶边界）" style="width:100%;margin-bottom:8px;padding:6px 8px;border:1px solid #e5e6eb;border-radius:8px;box-sizing:border-box">'
    +'<button class="rb" style="width:100%" data-act="p27ObsSubmit">确认打卡</button></div>'
    +(recent.length?'<div class="rx-card"><b>最近打卡记录</b>'+recent.map(o=>'<div class="hint" style="margin-top:6px">'+esc(o.mid)+' · '+esc(o.kpId)+' · <b>'+esc(o.grade)+'</b> · 观察人 '+esc(o.observerName)+(o.voiceNote?'（'+esc(o.voiceNote)+'）':'')+'</div>').join('')+'</div>':'')
    +'</div>';
}
A.p27ObsOpen=()=>{R.stack.push({page:R.page,pid:R.pid});R.page='obs30';renderRN()};
A.p27ObsGrade=el=>{R.obs30=R.obs30||{};R.obs30.grade=el.dataset.v;R.obs30.mid=($('#p27_ob_mid')||{}).value||R.obs30.mid;R.obs30.kpId=($('#p27_ob_kp')||{}).value||R.obs30.kpId;R.obs30.note=($('#p27_ob_note')||{}).value||'';renderRN()};
A.p27ObsSubmit=()=>{
  const st=R.obs30||{};
  const mid=($('#p27_ob_mid')||{}).value||st.mid;
  const kpId=($('#p27_ob_kp')||{}).value||st.kpId;
  const grade=st.grade||'独立完成';
  const voiceNote=($('#p27_ob_note')||{}).value||'';
  const res=p27AddObs({mid,kpId,dim:((kp(kpId)||{}).name||'现场实操'),observerId:ME.mid,observerName:ME.name,source:'主管现场观察',grade,voiceNote});
  if(res.error)return toast(res.error,'err');
  toast('实操打卡已记录（'+grade+'）','ok');
  R.obs30={mid,kpId,grade:'独立完成',note:''};
  renderRN();
};
