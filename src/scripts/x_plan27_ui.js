/* ========== 2027 方案交互层（内容变更发布、AI 变更包、基线克隆、过期接任、零售通速查与 30 秒实操） ==========
 * 加载位置：x_plan27_core.js 之后、f_rn.js 之前。
 * 原则：顶层不访问 S / UI。
 */

const p27CarLabel=v=>v==='ALL'?'全车系':v;
const p27YearLabel=v=>v==='ALL'?'全年款':v;
const p27BindStatusLabel=s=>({active:'生效中',scheduled:'已预约接任',retired:'已退休'}[s]||s);

/* ---------- 1. 三档变更发布弹窗 (L0 / L1 / L2 + L2 锚题前置硬门禁) ---------- */
A.cPubChange=el=>{
  const c=content(el.dataset.id);if(!c)return;
  if(!usableC(c))return toast('请先审核定稿再执行变更发布','err');
  const aff=typeof p27AffectedAnchors==='function'?p27AffectedAnchors(c.id):[];
  const vis=c.visibility||(isPub(c)?'RETAIL_LIVE':'PROJECT_ONLY');
  openDlg('更新并发布 · '+c.title+' (v'+(c.ver||1)+')',
    '<div class="hint" style="margin-bottom:10px">发布时只需按 2 步回答，系统会自动决定要不要打扰一线顾问、以及是否要求重考。</div>'
    +'<div class="f"><label><b>*</b>① 这次改了多大？</label><div class="in">'
    +'<label style="display:block;margin-bottom:6px"><input type="radio" name="p27Lv" value="L0"> <b>小改错别字 / 排版</b>（L0：不打扰一线、不重审考题、不发补学）</label>'
    +'<label style="display:block;margin-bottom:6px"><input type="radio" name="p27Lv" value="L1" checked> <b>优化讲法 / 补案例</b>（L1：一线显示「有新版」，不作废原成绩）</label>'
    +'<label style="display:block;margin-bottom:6px"><input type="radio" name="p27Lv" value="L2"> <b>参数 / 政策大改</b>（L2：给对应车系的顾问下发定向补学与复测）</label>'
    +'</div></div>'
    +'<div class="f"><label><b>*</b>② 谁能看到？</label><div class="in">'
    +'<label style="margin-right:16px"><input type="radio" name="p27Vis" value="RETAIL_LIVE" '+(vis==='RETAIL_LIVE'?'checked':'')+'> 一线零售通可见（展厅可直接查）</label>'
    +'<label><input type="radio" name="p27Vis" value="PROJECT_ONLY" '+(vis==='PROJECT_ONLY'?'checked':'')+'> 仅学习项目可用（不放展厅速查）</label>'
    +'</div></div>'
    +(aff.length?'<div class="tag warn" id="p27_l2_gate" style="display:block;white-space:normal;line-height:1.8;padding:8px 12px;margin-top:8px">发布前请先核对 <b>'+aff.length+'</b> 道核心考题：内容口径变了，这些考题还在考旧版本（'+aff.map(q=>esc(q.id)).join('、')+'）。若选「参数/政策大改」，请先点击同步核对后再发给一线复测。 <button class="btn sm pri" data-act="cPubSyncAnchors" data-id="'+c.id+'" style="margin-left:8px">一键核对并同步考题</button></div>'
      :'<div class="chk ok" style="margin-top:8px"><b>✓</b><span>关联核心考题均已对齐当前版本 v'+(c.ver||1)+'</span></div>')
    +'<div class="f" style="margin-top:10px"><label>给一线的变更说明</label><div class="in"><input id="p27_pub_note" placeholder="用一句大白话说明改了哪里（选填）" style="width:100%"></div></div>',
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="cPubChangeOk" data-id="'+c.id+'">确认发布</button>',true);
};
A.cPubSyncAnchors=el=>{
  const n=typeof p27SyncAnchorsForL2==='function'?p27SyncAnchorsForL2(el.dataset.id):0;
  toast('已核对同步 '+n+' 道受影响核心考题，可以继续发布了','ok');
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
  toast('已发布（'+lv+'）'+(res.tasksAdded?'，精准下发 '+res.tasksAdded+' 条补学任务':''),'ok');
  render();
};

/* ---------- 2. 新品 / 政策更新助手（AI 变更包弹窗：3 步清晰引导） ---------- */
A.p27AiPackOpen=()=>{
  const cur=(UI&&UI.sel&&UI.sel.p27AiDraft)||null;
  const cars=(typeof KP_SERIES_V12!=='undefined'?KP_SERIES_V12:['SU7','YU7','澎程 N70','澎程 N90']);
  const years=(typeof KP_YEARS!=='undefined'?KP_YEARS:['演示年款A','演示年款B']);
  openDlg('新品 / 政策更新助手（AI 变更包）',
    '<div class="p27-obs-steps"><span><b>第 1 步</b> 粘贴变更要点</span><i>→</i><span><b>第 2 步</b> 核对草稿预览</span><i>→</i><span><b>第 3 步</b> 一键入库草稿</span></div>'
    +'<div class="hint" style="margin-bottom:10px">适合新车上新或政策变更时使用：先选车系年款并粘贴文档要点，AI 自动帮你把「主讲解 + 3 道考题 + 1 个演练」一次写好草稿。</div>'
    +'<div class="fgrid" style="margin-bottom:10px"><div class="fld"><label>适用车系</label><select id="p27_ai_car"><option value="全部车型">全车系通用</option>'+cars.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></div>'
    +'<div class="fld"><label>适用年款</label><select id="p27_ai_yr">'+years.map(y=>'<option>'+esc(y)+'</option>').join('')+'</select></div></div>'
    +'<div class="f"><label><b>*</b>第 1 步：粘贴更新要点</label><div class="in"><textarea id="p27_ai_txt" style="width:100%;min-height:80px" placeholder="例如：2027 款续航口径与国补置换政策更新，新增 800V 补能与电池安全边界说明">续航口径与国补置换政策口径更新，明确 800V 补能条件与配置边界。</textarea></div></div>'
    +'<div style="margin-bottom:10px"><button class="btn pri" data-act="p27AiPackGen">第 1 步完成 · 生成草稿包预览</button></div>'
    +(cur?'<div class="card" style="background:#fafbfc;margin:0"><b>第 2 步 · 核对 AI 生成的草稿包</b>'
      +'<div class="hint" style="margin:6px 0">自动匹配知识点：'+cur.kps.map(k=>esc(k.code+' '+k.name)).join('、')+' · 车系：'+(cur.carScope.join('、')||'全车系')+' · 年款：'+cur.yearScope.join('、')+'</div>'
      +'<div style="font-size:12.5px;line-height:1.7"><div><b>主讲解草稿：</b>'+esc(cur.lectureDraft.title)+'</div><div><b>核心考题草稿：</b>'+cur.quizDrafts.length+' 道选择题</div><div><b>情景演练草稿：</b>'+esc(cur.drillDraft.name)+'</div></div></div>'
      :'<div class="hint" style="padding:10px;background:#fafbfc;border-radius:8px">第 2 步预览区：点上方按钮生成草稿后，可在这里核对并一键入库。</div>'),
    '<button class="btn" data-act="close">关闭</button>'+(cur?'<button class="btn pri" data-act="p27AiPackCommit">第 3 步 · 一键入库为草稿</button>':''),true);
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
  toast('已入库草稿包：讲解 '+r.cid+' + '+r.qIds.length+' 道考题 + 演练 '+r.did,'ok');
  render();
};

/* ---------- 3. 知识点总览 & 详情增强（车型×年款基线克隆、主讲解排期接任、多点演练） ---------- */
A.p27CloneYear=()=>{
  const fromY=(typeof KP_YEARS!=='undefined'&&KP_YEARS[0])||'演示年款A';
  const toY='演示年款C(2027)';
  const res=p27CloneYearBaseline(fromY,toY);
  toast('已从「'+fromY+'」复制 '+res.added+' 条覆盖规则与 '+res.bindings+' 条待核对讲解到「'+toY+'」','ok');
  render();
};
A.p27SchedOpen=el=>{
  const k=kp(el.dataset.id);if(!k)return;
  const cs=(S.contents||[]).filter(c=>c.st==='已定稿'&&c.kpMap!=='待整理');
  openDlg('预约主讲解到期接任 · '+k.name,
    '<div class="hint" style="margin-bottom:10px">提前指定主讲解过期后的新接任内容，到日期后系统自动无缝切换，避免知识点突然断档。</div>'
    +'<div class="f"><label><b>*</b>接任主讲解内容</label><div class="in"><select id="p27_sc_c" style="width:100%">'+cs.slice(0,40).map(c=>'<option value="'+c.id+'">'+esc(c.id+' · '+c.title)+'</option>').join('')+'</select></div></div>'
    +'<div class="f"><label><b>*</b>切换生效日期</label><div class="in"><input type="date" id="p27_sc_dt" value="'+addDays(today,1)+'"></div></div>',
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="p27SchedSave" data-id="'+k.id+'">确认预约</button>');
};
A.p27SchedSave=el=>{
  const cid=($('#p27_sc_c')||{}).value;
  const dt=($('#p27_sc_dt')||{}).value||addDays(today,1);
  if(!cid)return toast('请选择接任内容','err');
  p27SchedulePrimary(el.dataset.id,'ALL','ALL',cid,dt);
  closeDlg();toast('已预约 '+dt+' 由 '+cid+' 自动接任主讲解','ok');render();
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
      const card='<div class="card p27-bl-card"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">车型与年款覆盖规则 <span class="hint">基线底座</span></h3><span class="tag ok">全车系通用 '+genN+' 条</span><span class="tag blue">分车系年款 '+specN+' 条</span><span class="tag warn">禁旧年款冒充 '+noFb+' 条</span><span class="tag">生效中主讲解 '+bnd+(sched?' · 已预约接任 '+sched:'')+'</span><span class="sp"></span><button class="btn sm" data-act="p27AiPackOpen">新品/政策更新助手</button><button class="btn sm pri" data-act="p27CloneYear">复制配置到新年款</button></div>'
        +'<div class="hint" style="margin-top:6px">通用类知识全车系共用 1 条规则；具体车型参数默认禁止拿旧年款资料自动顶替新年款。</div></div>';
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
      const extra='<div class="card p27-kp-card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><h3 style="margin:0">主讲解覆盖与到期接任</h3><span class="tag blue">覆盖规则 '+bls.length+' 条</span><span class="sp"></span><button class="btn sm" data-act="p27SchedOpen" data-id="'+k.id+'">预约主讲解接任</button></div>'
        +(bnds.length?'<div class="tw"><table class="t"><tr><th>适用范围</th><th>主讲解内容</th><th>状态</th><th>生效日</th></tr>'+bnds.slice(0,6).map(b=>{const c=content(b.assetId);return '<tr><td>'+esc(p27CarLabel(b.car))+' / '+esc(p27YearLabel(b.year))+'</td><td>'+esc(c?c.title:b.assetId)+'</td><td><span class="tag '+(b.status==='active'?'ok':b.status==='scheduled'?'blue':'')+'">'+esc(p27BindStatusLabel(b.status))+(b.needConfirm?' · 待核对':'')+'</span></td><td class="hint">'+esc(b.effectiveAt||'')+'</td></tr>'}).join('')+'</table></div>':'<div class="hint">暂无主讲解绑定记录</div>')
        +(rbs.length?'<div class="hint" style="margin-top:8px">关联情景演练（一场演练可同时评估多个点）：'+rbs.map(d=>esc(d.name)+'（占比 '+Math.round((d.rubricWeight||1)*100)+'%）').join(' · ')+'</div>':'')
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
  const st=R.obs30||(R.obs30={mid:learners[0]?learners[0].mid:'',kpId:'',grade:'独立完成',note:''});
  const curStore=st.store||(ME&&ME.store)||((PEOPLE.find(p=>p.mid===st.mid)||{}).store)||'';
  const activeTk=(S.tickets||[]).find(t=>t.store===curStore&&t.st!=='结案')
    ||(st.fromCoachId?(S.tickets||[]).find(t=>t.id===st.fromCoachId):null);
  const baseIds=['XM-S03','XM-S09','XM-S11','XM-O07'];
  const extraIds=[].concat(activeTk&&activeTk.kps?activeTk.kps:[],st.kpId?[st.kpId]:[]);
  const wantIds=[...new Set(extraIds.concat(baseIds))];
  const actKps=(S.kps||[]).filter(k=>k.st==='启用');
  const picked=wantIds.map(id=>actKps.find(k=>k.id===id)).filter(Boolean);
  const list=picked.length?picked:actKps.slice(0,4);
  if(!st.kpId||!list.some(k=>k.id===st.kpId))st.kpId=list[0]?list[0].id:'';
  const recent=(S.obs||[]).slice(-4).reverse();
  const mean={独立完成:'直接过关',提示后完成:'发巩固练习',未完成:'安排补学'}[st.grade||'独立完成'];
  let coachCard='';
  if(activeTk){
    const cKps=(activeTk.kps||[]).map(id=>kp(id)).filter(Boolean);
    const tgts=(activeTk.targetMids||[]).map(m=>PEOPLE.find(p=>p.mid===m)).filter(Boolean);
    const doneSet=new Set((S.obs||[]).filter(o=>(pp(o.mid)||{}).store===activeTk.store&&(!activeTk.kps||!activeTk.kps.length||activeTk.kps.includes(o.kpId))).map(o=>o.mid));
    coachCard='<div class="rx-card p27-coach-card"><div class="rx-card-h"><b>本店正在辅导 · '+esc(activeTk.store)+'</b><span class="tag blue">'+esc(activeTk.st)+'</span></div>'
      +'<div class="hint" style="margin-top:4px">重点 KP：'+(cKps.length?cKps.map(k=>esc(k.name)).join('、'):'综合实战')+'</div>'
      +(tgts.length?'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">'+tgts.map(p=>'<button type="button" class="rb '+(st.mid===p.mid?'':'gh')+'" style="width:auto;padding:4px 9px;font-size:12px" data-act="p27ObsPickTarget" data-mid="'+esc(p.mid)+'" data-kp="'+esc((cKps[0]&&cKps[0].id)||st.kpId)+'">'+(doneSet.has(p.mid)?'✓ ':'')+esc(p.name)+'</button>').join('')+'</div>':'')
      +(st.fromCoachId?'<div style="margin-top:8px"><button type="button" class="link" data-act="p27ObsBackCoach" data-id="'+esc(st.fromCoachId)+'">← 返回 PC 辅导项目详情</button></div>':'')
      +'</div>';
  }
  return rnav('30 秒实操打卡',true)+'<div class="rx-wrap">'
    +coachCard
    +'<div class="rx-card"><div class="rx-card-h"><b>极简 3 步实操观察</b><span class="tag ok">≤30秒</span></div>'
    +'<div class="p27-obs-steps"><span>1 选学员</span><i>→</i><span>2 选场景</span><i>→</i><span>3 选结果</span></div>'
    +'<div class="hint" style="margin-bottom:8px">不填复杂打分表，现场随手记。观察人自动记当前带教/店长「'+esc(ME.name)+'」。</div>'
    +'<div style="margin-bottom:8px"><label style="font-size:12px;color:#666">① 观察哪位学员</label><select id="p27_ob_mid" style="width:100%;margin-top:4px;padding:6px;border:1px solid #e5e6eb;border-radius:8px">'+learners.map(p=>'<option value="'+p.mid+'" '+(st.mid===p.mid?'selected':'')+'>'+esc(p.name)+' · '+esc(p.store)+'</option>').join('')+'</select></div>'
    +'<div style="margin-bottom:8px"><label style="font-size:12px;color:#666">② 刚观察的实战场景</label><select id="p27_ob_kp" style="width:100%;margin-top:4px;padding:6px;border:1px solid #e5e6eb;border-radius:8px">'+list.map(k=>'<option value="'+k.id+'" '+(st.kpId===k.id?'selected':'')+'>'+esc(k.code+' · '+k.name)+'</option>').join('')+'</select></div>'
    +'<div style="margin-bottom:6px"><label style="font-size:12px;color:#666">③ 现场表现（系统自动处理后续）</label><div style="display:flex;gap:6px;margin-top:4px">'
    +['独立完成','提示后完成','未完成'].map(g=>'<button class="rb '+(st.grade===g?'':'gh')+'" data-act="p27ObsGrade" data-v="'+g+'">'+g+'</button>').join('')+'</div><div class="hint" style="margin-top:4px">当前选择「'+esc(st.grade||'独立完成')+'」：系统将自动<b>'+esc(mean)+'</b></div></div>'
    +'<input id="p27_ob_note" value="'+esc(st.note||'')+'" placeholder="可选：10 秒语音备注（如：试驾前未核对辅助驾驶边界）" style="width:100%;margin-bottom:8px;padding:6px 8px;border:1px solid #e5e6eb;border-radius:8px;box-sizing:border-box">'
    +'<button class="rb" style="width:100%" data-act="p27ObsSubmit">确认打卡</button></div>'
    +(recent.length?'<div class="rx-card"><b>最近打卡记录</b>'+recent.map(o=>'<div class="hint" style="margin-top:6px">'+esc(o.mid)+' · '+esc(o.kpId)+' · <b>'+esc(o.grade)+'</b> · 观察人 '+esc(o.observerName)+(o.voiceNote?'（'+esc(o.voiceNote)+'）':'')+'</div>').join('')+'</div>':'')
    +'</div>';
}
A.p27ObsOpen=()=>{R.stack.push({page:R.page,pid:R.pid});R.page='obs30';renderRN()};
A.p27ObsPickTarget=el=>{R.obs30=Object.assign(R.obs30||{},{mid:el.dataset.mid,kpId:el.dataset.kp||(R.obs30&&R.obs30.kpId)||''});renderRN()};
A.p27ObsBackCoach=el=>{document.body.dataset.end='pc';closeDlg();UI.page='coachDetail';UI.sel.coachTicketId=el.dataset.id;UI.sel.coachTab='陪跑';render();$('#main').scrollTop=0};
A.p27ObsGrade=el=>{R.obs30=R.obs30||{};R.obs30.grade=el.dataset.v;R.obs30.mid=($('#p27_ob_mid')||{}).value||R.obs30.mid;R.obs30.kpId=($('#p27_ob_kp')||{}).value||R.obs30.kpId;R.obs30.note=($('#p27_ob_note')||{}).value||'';renderRN()};
A.p27ObsSubmit=()=>{
  const st=R.obs30||{};
  const mid=($('#p27_ob_mid')||{}).value||st.mid;
  const kpId=($('#p27_ob_kp')||{}).value||st.kpId;
  const grade=st.grade||'独立完成';
  const voiceNote=($('#p27_ob_note')||{}).value||'';
  const res=p27AddObs({mid,kpId,dim:((kp(kpId)||{}).name||'现场实操'),observerId:ME.mid,observerName:ME.name,source:'主管现场观察',grade,voiceNote});
  if(res.error)return toast(res.error,'err');
  const adv=typeof coachAutoAdvanceByObs==='function'?coachAutoAdvanceByObs(mid,st.fromCoachId):null;
  toast(adv?'实操打卡已记录，本店辅导已自动进入「陪跑」':'实操打卡已记录（'+grade+'）','ok');
  R.obs30=Object.assign({},st,{mid,kpId,grade:'独立完成',note:''});
  renderRN();
};
