/* ========== 全站概念收敛 & 「知识点与内容」左树右表工作台 & 「学习项目」统一任务中心 ==========
 * 加载位置：x_plan27_ui.js 之后、f_rn.js 之前。
 * 约束：1) 脚本顶层严禁访问 S / UI；2) 文案中严禁出现连续“目录”二字（t193.js 全站校验）。
 */

function kcState(){
  UI.sel=UI.sel||{};
  if(!UI.sel.kc)UI.sel.kc={tab:'split',kid:'',q:'',flt:'all',kind:'all',matrixSub:'ov',impSub:'import',hideGrp:{}};
  return UI.sel.kc;
}
function kcContentMainRole(c,kid){
  if(!c||!kid)return false;
  if(c.mainKp===kid)return true;
  return !!(c.kpRole&&c.kpRole[kid]==='主讲解');
}
function kcKpStatus(k){
  const cs=typeof kpMounted==='function'?kpMounted(k):[];
  const main=cs.find(c=>kcContentMainRole(c,k.id)&&usableC(c));
  const anyMain=cs.find(c=>kcContentMainRole(c,k.id));
  const qs=typeof qsOf==='function'?qsOf(k.id,'已定稿'):[];
  const aq=qs.filter(q=>q.role==='锚题').length;
  const ds=typeof drsOf==='function'?drsOf(k.id,'已定稿'):[];
  const ad=ds.filter(d=>d.role==='锚定演练').length;
  const spec=typeof kpV12Assess==='function'?kpV12Assess(k):{anchorQ:3,anchorDrill:0};
  const needQ=spec.anchorQ||0;
  const needD=spec.anchorDrill||0;
  let dot='ok',short='齐备';
  if(!main){dot='err';short=anyMain?'主讲待定稿':'缺主讲解'}
  else if(aq<needQ||(needD>0&&ad<needD)){dot='warn';short='缺考练'}
  return {cs,main,anyMain,qs,aq,ds,ad,needQ,needD,dot,short};
}
function kcContentStatusInfo(c){
  const pub=typeof pubOf==='function'?pubOf(c):(c.pubSt||'未上架');
  if(c.st==='草稿')return {cls:'',text:'草稿',kind:'draft'};
  if(c.st==='审核中')return {cls:'warn',text:'审核中',kind:'review'};
  if(c.st==='已归档'||c.st==='已停用'||pub==='已下架')return {cls:'err',text:c.st==='已归档'?'已归档':(c.st==='已停用'?'已停用':'已下架'),kind:'off'};
  if(isPub(c)||c.visibility==='RETAIL_LIVE')return {cls:'ok',text:'已发布 · 展厅可见',kind:'live'};
  return {cls:'blue',text:'已定稿 · 仅项目可用',kind:'proj'};
}
function kcUnmountedItems(){
  const cs=(S.contents||[]).filter(c=>visC(c)&&!(c.kps&&c.kps.length));
  const qs=(S.qs||[]).filter(q=>!q.kp);
  const ds=(S.drills||[]).filter(d=>!d.kp);
  return {cs,qs,ds,total:cs.length+qs.length+ds.length};
}
function kcBackIf(targetKid){
  const from=UI.sel&&UI.sel.fromKc;
  if(!from)return false;
  UI.sel.fromKc='';
  const st=kcState();
  st.kid=targetKid||from;
  st.tab='split';
  UI.page='kc';
  render();
  return true;
}

/* ---------- 1. 左知识点 · 右内容 一体工作台 ---------- */
function pgKnowledgeContent(){
  const st=kcState();
  const kps=(S.kps||[]).filter(k=>k.st!=='停用');
  const unm=kcUnmountedItems();
  const canNew=['hq','region'].includes(UI.role.type);
  const head='<div class="ph"><h2>知识点与内容 <span class="hint" style="font-weight:400">左选知识点，右管该点下的讲解、话术、考题、演练与发布范围</span></h2><div style="display:flex;gap:8px;flex-wrap:wrap">'
    +(typeof p27AiChangePack==='function'?'<button class="btn" data-act="p27AiPackOpen">新品/政策更新助手</button>':'')
    +(canNew?'<button class="btn pri" data-act="kcNewKp">+ 新增知识点</button>':'')
    +'</div></div>';
  const TABS=[['split','按知识点管内容'],['matrix','覆盖度总览与图谱'],['all','全局素材检索'],['import','批量导入与反馈']];
  const tabBar='<div class="tabs">'+TABS.map(x=>'<div class="tab '+(st.tab===x[0]?'on':'')+'" data-act="kcTab" data-v="'+x[0]+'">'+x[1]+'</div>').join('')+'</div>';

  if(st.tab==='matrix'){
    const mSub=st.matrixSub||'ov';
    const subBar='<div class="ux-viewbar" style="margin-bottom:12px"><span>全局视图</span>'
      +[['ov','覆盖度热力总览'],['graph','先后关系图谱'],['cand','待确认候选'+(S.kpCand&&S.kpCand.filter(x=>x.st==='待确认').length?' ('+S.kpCand.filter(x=>x.st==='待确认').length+')':'')]].map(x=>'<button type="button" class="kp-view '+(mSub===x[0]?'on':'')+'" data-act="kcMatrixSub" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
    let mb='';
    try{
      if(mSub==='ov')mb=typeof kpOverviewNew==='function'?kpOverviewNew():'';
      else if(mSub==='graph')mb=typeof kpGraphView==='function'?kpGraphView():'';
      else mb=typeof kpCands==='function'?kpCands():'';
    }catch(e){mb='<div class="card err">'+esc(e.message)+'</div>'}
    return head+tabBar+subBar+mb;
  }

  if(st.tab==='all'){
    const pubBar='<div class="ux-viewbar" style="margin-bottom:10px"><span>展厅上架管理</span><button type="button" class="btn sm" data-act="go" data-p="publish">查看展厅推荐位与上架队列 ›</button><span class="hint">可在这里跨知识点按关键词、有效期或类型检索全部素材</span></div>';
    return head+tabBar+pubBar+cListU(S.contents.filter(visC));
  }

  if(st.tab==='import'){
    const iSub=st.impSub||'import';
    const subBar='<div class="ux-viewbar" style="margin-bottom:12px"><span>批量与反馈</span>'
      +[['import','导入课件 / 话术 / H5 包'],['feedback','一线使用与纠错反馈']].map(x=>'<button type="button" class="kp-view '+(iSub===x[0]?'on':'')+'" data-act="kcImpSub" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
    return head+tabBar+subBar+(iSub==='import'?pgImport():cUsage(S.contents.filter(visC)));
  }

  /* split 主视图 */
  if(!kps.length){
    return head+tabBar+cta('还没有知识点数据','可以先新建一个知识点，或点击右上角「演示数据 → 载入示例数据」查看 49 个行业标准知识点。',
      '<button class="btn pri" data-act="kcNewKp">+ 新增知识点</button> <button class="btn" data-act="reset">载入示例数据</button>');
  }

  const kw=(st.q||'').trim().toLowerCase();
  const statusById={};let gapN=0,okN=0;
  kps.forEach(k=>{const s=kcKpStatus(k);statusById[k.id]=s;if(s.dot==='ok')okN++;else gapN++});

  const shownKps=kps.filter(k=>{
    const s=statusById[k.id];
    if(st.flt==='gap'&&s.dot==='ok')return false;
    if(st.flt==='ok'&&s.dot!=='ok')return false;
    if(kw&&!(k.name+' '+(k.code||'')+' '+(k.id||'')+' '+(k.group||'')).toLowerCase().includes(kw))return false;
    return true;
  });

  if(!st.kid||(st.kid!=='__UNMOUNTED__'&&!kps.some(k=>k.id===st.kid))){
    const rich=shownKps.find(k=>{const s=statusById[k.id];return s&&s.cs.length>0&&s.qs.length>0})
      ||shownKps.find(k=>{const s=statusById[k.id];return s&&s.cs.length>0})
      ||shownKps[0]||kps[0];
    st.kid=rich.id;
  }

  const grpOrder=(typeof kpGroupOrder==='function'?kpGroupOrder():[]).slice();
  shownKps.forEach(k=>{const g=k.group||'其他';if(!grpOrder.includes(g))grpOrder.push(g)});

  const leftTree='<aside class="kc-left card">'
    +'<div class="kc-left-top">'
    +'<input id="kc_q" type="text" value="'+esc(st.q||'')+'" placeholder="搜知识点名称 / 编号…" oninput="A.kcSearch(this)">'
    +'<div class="kc-flts">'
    +[['all','全部 '+kps.length],['gap','有缺口 '+gapN],['ok','齐备 '+okN]].map(x=>'<button type="button" class="kp-view '+(st.flt===x[0]?'on':'')+'" data-act="kcFlt" data-v="'+x[0]+'">'+x[1]+'</button>').join('')
    +'</div>'
    +'<div class="kc-item kc-unmounted '+(st.kid==='__UNMOUNTED__'?'on':'')+'" data-act="kcPick" data-id="__UNMOUNTED__">'
    +'<div class="kc-it-top"><i class="kc-dot '+(unm.total?'kc-dot-warn':'kc-dot-ok')+'"></i><span class="kc-it-name">待归类素材（未挂知识点）</span><span class="tag '+(unm.total?'warn':'ok')+'">'+unm.total+'</span></div>'
    +'</div>'
    +'</div>'
    +'<div class="kc-tree">'
    +(shownKps.length?grpOrder.map(g=>{
      const list=shownKps.filter(k=>(k.group||'其他')===g);
      if(!list.length)return '';
      const hidden=!!(st.hideGrp&&st.hideGrp[g]);
      return '<div class="kc-grp">'
        +'<div class="kc-grp-hd" data-act="kcGrpToggle" data-g="'+esc(g)+'"><span>'+(hidden?'▸':'▾')+' '+esc(g)+'</span><span class="hint">'+list.length+'</span></div>'
        +(hidden?'':list.map(k=>{
          const s=statusById[k.id];
          const cls=st.kid===k.id?'on':'';
          return '<div class="kc-item '+cls+'" data-act="kcPick" data-id="'+k.id+'">'
            +'<div class="kc-it-top"><i class="kc-dot kc-dot-'+s.dot+'"></i><span class="kc-it-name" title="'+esc(k.name)+'">'+esc(k.name)+'</span><span class="tag '+(s.dot==='err'?'err':s.dot==='warn'?'warn':'ok')+'">'+s.short+'</span></div>'
            +'<div class="kc-it-sub">'+esc(k.code||k.id)+' · '+esc(k.pri||'P1')+' · 讲'+s.cs.length+' · 题'+s.qs.length+' · 演'+s.ds.length+'</div>'
            +'</div>';
        }).join(''))
        +'</div>';
    }).join(''):'<div class="hint" style="padding:16px;text-align:center">没有匹配的知识点</div>')
    +'</div></aside>';

  let rightPane='';
  if(st.kid==='__UNMOUNTED__'){
    rightPane='<section class="kc-right">'+kcUnmountedPane(unm,kps)+'</section>';
  }else{
    const curK=kps.find(k=>k.id===st.kid)||kps[0];
    rightPane='<section class="kc-right">'+kcRightKpPane(curK)+'</section>';
  }

  return head+tabBar+'<div class="kc-split">'+leftTree+rightPane+'</div>';
}

function kcUnmountedPane(unm,kps){
  const kpOpts=kps.map(k=>'<option value="'+k.id+'">'+esc((k.code||k.id)+' · '+k.name)+'</option>').join('');
  const items=[].concat(
    unm.cs.map(c=>({kind:'c',label:'讲解/话术',id:c.id,title:c.title,sub:(c.type||c.kind)+' · '+c.st})),
    unm.qs.map(q=>({kind:'q',label:'测评考题',id:q.id,title:q.stem,sub:q.type+' · '+q.st})),
    unm.ds.map(d=>({kind:'d',label:'情景演练',id:d.id,title:d.name,sub:d.scene+' · '+d.st}))
  );
  return '<div class="card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><h3 style="margin:0">待归类素材 <span class="hint">尚未关联知识点的课程、话术、考题与演练</span></h3><span class="tag '+(items.length?'warn':'ok')+'">'+items.length+' 条</span></div>'
    +(items.length?'<div class="tw"><table class="t"><tr><th>类型</th><th>素材标题 / 题干</th><th>状态</th><th>归属到哪个知识点</th><th>操作</th></tr>'
      +items.map(x=>'<tr><td><span class="tag">'+x.label+'</span></td><td style="white-space:normal;min-width:220px"><b>'+esc(x.title)+'</b><div class="hint">'+esc(x.id)+'</div></td><td class="hint">'+esc(x.sub)+'</td>'
      +'<td><select id="kc_m_'+x.kind+'_'+esc(x.id)+'" style="max-width:240px">'+kpOpts+'</select></td>'
      +'<td><button class="btn sm pri" data-act="kcMountAsset" data-kind="'+x.kind+'" data-id="'+esc(x.id)+'">一键挂入</button></td></tr>').join('')
      +'</table></div>'
    :'<div class="chk ok"><b>✓</b><span>所有素材都已经关联了知识点，没有游离资源。</span></div>')
    +'</div>';
}

function kcRightKpPane(k){
  const s=kcKpStatus(k);
  const st=kcState();
  const kindF=st.kind||'all';
  const cars=(typeof kpCars==='function'?kpCars(k):k.cars||[]).join('、')||'全车系通用';
  const mainLecture=s.main||s.anyMain||s.cs[0]||null;
  const sortedCs=s.cs.slice().sort((a,b)=>(kcContentMainRole(b,k.id)?1:0)-(kcContentMainRole(a,k.id)?1:0));

  const kpCard='<div class="card kc-kp-hd">'
    +'<div class="kc-kp-top"><div style="min-width:0;flex:1"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">'+esc((k.code||k.id)+' · '+k.name)+'</h3><span class="tag blue">'+esc(k.pri||'P1')+'</span><span class="tag">'+esc(k.group||'其他')+'</span></div>'
    +'<div style="margin-top:6px;color:#344054;font-size:13px"><b>学会标准：</b>'+esc(k.out||k.one||'暂无描述')+' <span class="hint">· 适用：'+esc(cars)+'</span></div></div>'
    +'<div class="kc-kp-acts"><button class="btn sm" data-act="kcEditKp" data-id="'+k.id+'">编辑知识点</button><button class="btn sm" data-act="kpOpen" data-id="'+k.id+'">掌握度与详情</button>'+(typeof p27SchedOpen==='function'||A.p27SchedOpen?'<button class="btn sm" data-act="p27SchedOpen" data-id="'+k.id+'">预约主讲接任</button>':'')+'</div></div>'
    +'<details class="kc-boundary"><summary>查看边界要求（包含 / 不包含）与年款覆盖规则</summary>'
    +'<div class="kc-bd-grid"><div><b>包含范围：</b>'+esc(k.inc||'未填')+'</div><div><b>不教/边界：</b>'+esc(k.exc||'未填')+'</div></div></details>'
    +'<div class="kc-ready-strip">'
    +'<div class="kc-rs-item '+(s.main?'kc-rs-ok':'kc-rs-err')+'"><b>① 核心主讲解</b><span>'+(s.main?esc(s.main.title.slice(0,26)):s.anyMain?'主讲解未定稿':'尚未指定主讲解')+'</span></div>'
    +'<div class="kc-rs-item '+(s.aq>=s.needQ?'kc-rs-ok':'kc-rs-warn')+'"><b>② 核心测评题</b><span>'+s.aq+' / '+s.needQ+' 道已定稿</span></div>'
    +'<div class="kc-rs-item '+((s.needD===0||s.ad>=s.needD)?'kc-rs-ok':'kc-rs-warn')+'"><b>③ 过关情景演练</b><span>'+(s.needD?s.ad+' / '+s.needD+' 场已定稿':'当前知识点免演练')+'</span></div>'
    +'</div>'
    +(typeof v5KpEvalStripHtml==='function'?v5KpEvalStripHtml(k):'')
    +'</div>';

  const actBar='<div class="kc-act-bar">'
    +'<div class="kc-kind-pills">'
    +[['all','全部展示'],['c','讲解与话术 '+s.cs.length],['q','测评考题 '+s.qs.length],['d','情景演练 '+s.ds.length]].map(x=>'<button type="button" class="kp-view '+(kindF===x[0]?'on':'')+'" data-act="kcKindF" data-v="'+x[0]+'">'+x[1]+'</button>').join('')
    +'</div><span class="hint">可在下方对应区块直接新建或切换</span></div>';

  const secA=(kindF==='all'||kindF==='c')?'<div class="card kc-sec"><div class="kc-sec-hd"><div><h3>① 讲解与话术</h3><div class="hint">编写、审核定稿与零售通展示范围一体化管理</div></div><div class="kc-sec-acts"><button class="btn sm pri" data-act="kcNewC" data-kind="课程" data-id="'+k.id+'">+ 写课程</button><button class="btn sm" data-act="kcNewC" data-kind="话术" data-id="'+k.id+'">+ 写话术</button><button class="btn sm" data-act="kcMountExist" data-id="'+k.id+'">关联已有</button></div></div>'
    +(sortedCs.length?'<div class="tw"><table class="t"><tr><th>内容（角色 / 载体）</th><th>适用范围</th><th>当前状态</th><th>操作</th></tr>'
      +sortedCs.map(c=>{
        const isMain=kcContentMainRole(c,k.id);
        const stInfo=kcContentStatusInfo(c);
        const sc=(typeof kpItemScope==='function'?kpItemScope(c):[]).join('、')||'全车系';
        const yrs=(c.yearScope&&c.yearScope.length)?c.yearScope.join('、'):'全年款';
        const acts=['<a class="link" data-act="kcEditC" data-id="'+c.id+'" data-kid="'+k.id+'">编辑</a>'];
        if(c.st==='草稿')acts.push('<a class="link" data-act="kcSubmitC" data-id="'+c.id+'" data-kid="'+k.id+'">提交审核</a>');
        else if(c.st==='审核中')acts.push('<a class="link" data-act="kcReviewC" data-id="'+c.id+'" data-kid="'+k.id+'">审核定稿</a>');
        else if(usableC(c))acts.push('<a class="link" data-act="cPubChange" data-id="'+c.id+'">'+(stInfo.kind==='live'?'发布设置':'发布到展厅')+'</a>');
        else if(c.st==='已归档'||c.st==='已停用')acts.push('<a class="link" data-act="cRestore" data-id="'+c.id+'">恢复</a>');
        if(!isMain)acts.push('<a class="link" data-act="kcSetMain" data-id="'+c.id+'" data-kid="'+k.id+'">设为主讲</a>');
        return '<tr>'
          +'<td style="white-space:normal;min-width:220px"><a class="link" data-act="kcViewC" data-id="'+c.id+'" data-kid="'+k.id+'"><b>'+esc(c.title)+'</b></a><div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap;align-items:center"><span class="tag '+(isMain?'pri':'')+'">'+(isMain?'主讲解':'补充')+'</span>'+kindTag(c.kind)+'<span class="hint">'+esc(c.type)+' · '+c.id+' · v'+(c.ver||1)+'</span></div></td>'
          +'<td class="hint" style="white-space:normal;max-width:160px">'+esc(sc)+' / '+esc(yrs)+'</td>'
          +'<td><span class="tag '+stInfo.cls+'">'+stInfo.text+'</span></td>'
          +'<td style="white-space:nowrap">'+acts.join(' · ')+'</td></tr>';
      }).join('')+'</table></div>'
    :'<div class="hint">这个知识点还没有讲解或话术。点右上角「+ 写课程」或「+ 写话术」，写完会自动设为主讲解。</div>')
    +'</div>':'';

  const secB=(kindF==='all'||kindF==='q')?'<div class="card kc-sec"><div class="kc-sec-hd"><div><h3>② 测评考题</h3><div class="hint">先定考点和来源话术再出题；点击左侧用途可在核心测评与巩固练习间切换</div></div><div class="kc-sec-acts"><button class="btn sm pri" data-act="kcNewQ" data-id="'+k.id+'" data-src="'+(mainLecture?mainLecture.id:'')+'">+ 出考题</button></div></div>'
    +(s.qs.length?'<div class="tw"><table class="t"><tr><th>用途</th><th>题干与来源</th><th>状态</th><th>正确率</th><th>操作</th></tr>'
      +s.qs.map(q=>{
        const sc=q.src&&content(q.src);const acc=typeof qAcc==='function'?qAcc(q):null;
        return '<tr><td><button type="button" class="btn sm '+(q.role==='锚题'?'pri':'')+'" data-act="kcToggleQRole" data-id="'+q.id+'" data-kid="'+k.id+'" title="点击切换用途">'+(q.role==='锚题'?'核心测评':'巩固练习')+'</button></td>'
          +'<td style="white-space:normal;min-width:220px"><a class="link" data-act="kcEditQ" data-id="'+q.id+'" data-kid="'+k.id+'">'+esc(q.stem)+'</a><div class="hint">'+esc(q.type)+' · 来源：'+(sc?esc(sc.title.slice(0,18)):'未关联')+'</div></td>'
          +'<td><span class="tag '+(q.st==='已定稿'?'ok':q.st==='草稿'?'blue':'')+'">'+esc(q.st)+'</span></td>'
          +'<td>'+(q.stat&&q.stat.n?q.stat.n+'次 / '+acc+'%':'<span class="hint">未作答</span>')+'</td>'
          +'<td style="white-space:nowrap"><a class="link" data-act="kcEditQ" data-id="'+q.id+'" data-kid="'+k.id+'">编辑</a>'+(q.st==='草稿'?' · <a class="link" data-act="qPass" data-id="'+q.id+'">定稿</a>':'')+'</td></tr>';
      }).join('')+'</table></div>'
    :'<div class="hint">还没有考题。点右上角「+ 出考题」，系统会自动带上主讲解作为出题依据。</div>')
    +'</div>':'';

  const secC=(kindF==='all'||kindF==='d')?'<div class="card kc-sec"><div class="kc-sec-hd"><div><h3>③ 情景演练</h3><div class="hint">模拟客户对练；点击左侧用途可在过关演练与巩固演练间切换</div></div><div class="kc-sec-acts"><button class="btn sm pri" data-act="kcNewDr" data-id="'+k.id+'" data-src="'+(mainLecture?mainLecture.id:'')+'">+ 建演练</button></div></div>'
    +(s.ds.length?'<div class="tw"><table class="t"><tr><th>用途</th><th>演练名称与场景</th><th>状态</th><th>通关率</th><th>操作</th></tr>'
      +s.ds.map(d=>{
        const pr=typeof drPassRate==='function'?drPassRate(d):null;
        return '<tr><td><button type="button" class="btn sm '+(d.role==='锚定演练'?'pri':'')+'" data-act="kcToggleDRole" data-id="'+d.id+'" data-kid="'+k.id+'" title="点击切换用途">'+(d.role==='锚定演练'?'过关演练':'巩固演练')+'</button></td>'
          +'<td style="white-space:normal;min-width:200px"><a class="link" data-act="kcEditDr" data-id="'+d.id+'" data-kid="'+k.id+'">'+esc(d.name)+'</a><div class="hint">'+esc(d.scene)+' · '+(d.turns?d.turns.length:0)+' 回合</div></td>'
          +'<td><span class="tag '+(d.st==='已定稿'?'ok':d.st==='草稿'?'blue':'')+'">'+esc(d.st)+'</span></td>'
          +'<td>'+(d.stat&&d.stat.n?d.stat.n+'次 / '+pr+'%':'<span class="hint">未练</span>')+'</td>'
          +'<td style="white-space:nowrap"><a class="link" data-act="kcEditDr" data-id="'+d.id+'" data-kid="'+k.id+'">编辑</a>'+(d.st==='草稿'?' · <a class="link" data-act="drPass" data-id="'+d.id+'">定稿</a>':'')+'</td></tr>';
      }).join('')+'</table></div>'
    :'<div class="hint">还没有情景演练。点右上角「+ 建演练」创建多回合对话脚本。</div>')
    +'</div>':'';

  return kpCard+actBar+secA+secB+secC;
}

/* ---------- 知识点与内容工作台 Actions ---------- */
A.kcTab=el=>{kcState().tab=el.dataset.v||'split';render()};
A.kcMatrixSub=el=>{kcState().matrixSub=el.dataset.v||'ov';render()};
A.kcImpSub=el=>{kcState().impSub=el.dataset.v||'import';render()};
A.kcSearch=el=>{kcState().q=el.value;const pos=el.selectionStart;render();const inp=document.getElementById('kc_q');if(inp){inp.focus();try{inp.setSelectionRange(pos,pos)}catch(_){}}};
A.kcFlt=el=>{kcState().flt=el.dataset.v||'all';render()};
A.kcGrpToggle=el=>{const st=kcState();st.hideGrp=st.hideGrp||{};st.hideGrp[el.dataset.g]=!st.hideGrp[el.dataset.g];render()};
A.kcPick=el=>{kcState().kid=el.dataset.id;render()};
A.kcKindF=el=>{kcState().kind=el.dataset.v||'all';render()};
A.kcJumpKp=el=>{const st=kcState();st.tab='split';st.flt='all';st.q='';st.kid=el.dataset.id||'';UI.page='kc';render();$('#main').scrollTop=0};
A.kcNewKp=()=>{UI.sel.fromKc=kcState().kid||'';A.kpNew()};
A.kcEditKp=el=>{UI.kid=el.dataset.id;UI.sel.fromKc=el.dataset.id;A.kpEdit()};
A.kcNewC=el=>{
  const kid=el.dataset.id,kind=el.dataset.kind||'课程';
  UI.sel.fromKc=kid;
  A.cNew({dataset:{}});
  C.kind=kind;
  if(kind==='课程')C.type='图文';
  const k=kp(kid);
  const hasMain=k&&kpMounted(k).some(x=>kcContentMainRole(x,kid));
  C.kps=[kid];
  C.mainKp=hasMain?'':kid;
  C.kpRole={[kid]:hasMain?'补充材料':'主讲解'};
  render();
};
A.kcEditC=el=>{UI.sel.fromKc=el.dataset.kid||'';A.cEdit({dataset:{id:el.dataset.id}})};
A.kcViewC=el=>{UI.sel.fromKc=el.dataset.kid||'';A.cView({dataset:{id:el.dataset.id}})};
A.kcSubmitC=el=>{if(typeof A.cSubmit==='function')A.cSubmit({dataset:{id:el.dataset.id}})};
A.kcReviewC=el=>{if(typeof A.cReview==='function')A.cReview({dataset:{id:el.dataset.id}})};
A.kcSetMain=el=>{UI.kid=el.dataset.kid;if(typeof A.kpLecRole==='function'){const c=content(el.dataset.id);if(c&&kcContentMainRole(c,UI.kid))return;A.kpLecRole({dataset:{id:el.dataset.id}})}};
A.kcMountExist=el=>{UI.kid=el.dataset.id;if(typeof A.kpMountOpen==='function')A.kpMountOpen()};
A.kcNewQ=el=>{
  const kid=el.dataset.id,src=el.dataset.src||'';
  UI.sel.fromKc=kid;
  A.qNew();
  QF.kp=kid;
  QF.src=src;
  render();
};
A.kcEditQ=el=>{UI.sel.fromKc=el.dataset.kid||'';A.qOpen({dataset:{id:el.dataset.id}})};
A.kcToggleQRole=el=>{UI.kid=el.dataset.kid;A.kpQRole({dataset:{id:el.dataset.id}})};
A.kcNewDr=el=>{
  const kid=el.dataset.id,src=el.dataset.src||'';
  UI.sel.fromKc=kid;
  A.drNew();
  DF.kp=kid;
  DF.src=src;
  render();
};
A.kcEditDr=el=>{UI.sel.fromKc=el.dataset.kid||'';A.drOpen({dataset:{id:el.dataset.id}})};
A.kcToggleDRole=el=>{UI.kid=el.dataset.kid;A.kpDRole({dataset:{id:el.dataset.id}})};
A.kcMountAsset=el=>{
  const kind=el.dataset.kind,id=el.dataset.id;
  const sel=document.getElementById('kc_m_'+kind+'_'+id);
  const kid=sel&&sel.value;
  if(!kid)return toast('请先选择要挂入的知识点','err');
  if(kind==='c'){
    const c=content(id);if(!c)return;
    c.kps=c.kps||[];if(!c.kps.includes(kid))c.kps.push(kid);
    c.kpRole=c.kpRole||{};
    const hasMain=(S.contents||[]).some(x=>x!==c&&(x.kps||[]).includes(kid)&&kcContentMainRole(x,kid));
    if(!hasMain){c.kpRole[kid]='主讲解';c.mainKp=kid}else c.kpRole[kid]=c.kpRole[kid]||'补充材料';
    if(typeof p27SyncBindingFromContent==='function')p27SyncBindingFromContent(c);
  }else if(kind==='q'){
    const q=qById(id);if(q)q.kp=kid;
  }else if(kind==='d'){
    const d=drById(id);if(d)d.kp=kid;
  }
  toast('已挂入知识点「'+((kp(kid)||{}).name||kid)+'」','ok');
  render();
};

/* ---------- 2. 表单返回自动回流 kc ---------- */
(function(){
  const __kcGo=A.go;
  A.go=function(el){
    if(el&&el.dataset&&el.dataset.p==='content'&&UI.page==='cedit'&&UI.sel&&UI.sel.fromKc){
      const tid=UI.sel.fromKc;C=null;if(kcBackIf(tid))return;
    }
    return __kcGo.apply(this,arguments);
  };
  const __kcCSave=A.cSave;
  A.cSave=function(el){
    const back=UI.sel&&UI.sel.fromKc;
    const r=__kcCSave.apply(this,arguments);
    if(back&&UI.page!=='cedit')kcBackIf(back);
    return r;
  };
  const __kcQSave=A.qSave;
  A.qSave=function(el){
    const back=UI.sel&&UI.sel.fromKc;
    const savedKp=(typeof QF!=='undefined'&&QF&&QF.kp)||back;
    const r=__kcQSave.apply(this,arguments);
    if(back&&UI.page!=='qform')kcBackIf(savedKp);
    return r;
  };
  const __kcQCancel=A.qCancel;
  A.qCancel=function(){
    const back=UI.sel&&UI.sel.fromKc;
    const r=__kcQCancel.apply(this,arguments);
    if(back)kcBackIf(back);
    return r;
  };
  const __kcDrSave=A.drSave;
  A.drSave=function(el){
    const back=UI.sel&&UI.sel.fromKc;
    const savedKp=(typeof DF!=='undefined'&&DF&&DF.kp)||back;
    const r=__kcDrSave.apply(this,arguments);
    if(back&&UI.page!=='dform')kcBackIf(savedKp);
    return r;
  };
  const __kcDrCancel=A.drCancel;
  A.drCancel=function(){
    const back=UI.sel&&UI.sel.fromKc;
    const r=__kcDrCancel.apply(this,arguments);
    if(back)kcBackIf(back);
    return r;
  };
  const __kcKfSave=A.kfSave;
  A.kfSave=function(){
    const back=UI.sel&&UI.sel.fromKc;
    const kid=(typeof KF!=='undefined'&&KF&&KF.id)||back;
    const r=__kcKfSave.apply(this,arguments);
    if(back&&!KF)kcBackIf(kid);
    return r;
  };
  const __kcKfCancel=A.kfCancel;
  A.kfCancel=function(){
    const back=UI.sel&&UI.sel.fromKc;
    const r=__kcKfCancel.apply(this,arguments);
    if(back)kcBackIf(back);
    return r;
  };
})();

/* ---------- 3. 学习项目：统一任务中心（计划培训 + 自动与定向补学 + 报名审批 + 门店排期） ---------- */
function kcRemedialRows(){
  const rows=[];
  (S.tasks||[]).forEach(t=>{
    const st=typeof kpTaskEff==='function'?kpTaskEff(t):(t.state||'未读');
    const done=['已复测','已关闭'].includes(st);
    rows.push({kind:'task',id:t.id,srcLabel:t.fromObs?'实操打卡回炉':'政策/参数大改',name:(t.kpName||t.kpId)+' · 定向补学',target:t.name||t.mid,sub:t.store||'',kpId:t.kpId,progress:t.reason||'需复测关闭',due:t.due||'',status:st,done,overdue:st==='逾期'});
  });
  (S.packs||[]).forEach(p=>{
    const l=p.mid&&typeof lrnOf==='function'?lrnOf(p.mid):null;
    const k=p.kp?kp(p.kp):null;
    const dn=(p.steps||[]).filter(s=>s.done).length,tot=(p.steps||[]).length;
    rows.push({kind:'pack',id:p.id,srcLabel:'薄弱点/错题定向',name:p.name,target:l?l.name:(p.audience?p.audience+' 人':'全范围'),sub:l?l.store:(k?k.name:''),kpId:p.kp,progress:dn+'/'+tot+' 步'+(tot?' ('+(p.steps||[]).map(s=>s.t+(s.done?'✓':'')).join('→')+')':''),due:p.due||'',status:p.status||'进行中',done:p.status==='已完成',overdue:p.status==='逾期'});
  });
  (S.actPacks||[]).forEach(a=>{
    rows.push({kind:'act',id:a.id,srcLabel:'季度调优专项',name:a.name,target:(a.scope||'试点范围'),sub:(a.metric||'行动追踪'),kpId:'',progress:(a.doneRate!=null?'完成 '+a.doneRate+'%':'进行中'),due:a.due||'',status:a.status||'进行中',done:a.status==='已完成',overdue:false});
  });
  return rows;
}
function pgProjectsRemedial(){
  const rf=UI.sel.remF||(UI.sel.remF={src:'',st:''});
  const all=kcRemedialRows();
  const rows=all.filter(r=>(!rf.src||r.srcLabel===rf.src)&&(!rf.st||(rf.st==='done'?r.done:rf.st==='overdue'?r.overdue:!r.done)));
  const ingN=all.filter(r=>!r.done).length,doneN=all.filter(r=>r.done).length,ovN=all.filter(r=>r.overdue).length;
  return '<div class="ux-note">所有轻量补学（L2 口径变更重考、实操打卡回炉、错题专项）已收编至此；按<b>「人 × 知识点」统一核销</b>，在任意项目过关后自动同步完成。</div>'
    +'<div class="grid g4" style="margin-bottom:14px">'
    +'<div class="stat"><div class="l">进行中补学</div><div class="n" style="color:var(--pri)">'+ingN+'</div><div class="hint">按人 × 知识点追踪</div></div>'
    +'<div class="stat"><div class="l">已核销关闭</div><div class="n" style="color:var(--ok)">'+doneN+'</div><div class="hint">线上复测或实操独立完成</div></div>'
    +'<div class="stat"><div class="l">逾期需催办</div><div class="n" style="color:'+(ovN?'var(--err)':'')+'">'+ovN+'</div><div class="hint">超期提醒店长跟进</div></div>'
    +'<div class="stat"><div class="l">触发来源</div><div class="n">3 类</div><div class="hint">变更重考 / 实操回炉 / 错题专项</div></div></div>'
    +'<div class="card" style="padding:12px 16px"><div class="filg">'
    +'<div class="fi2"><label>触发来源</label><select data-wc="kcRemF" data-k="src"><option value="">全部来源</option>'+['政策/参数大改','实操打卡回炉','薄弱点/错题定向','季度调优专项'].map(x=>'<option '+(rf.src===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'
    +'<div class="fi2"><label>核销状态</label><select data-wc="kcRemF" data-k="st"><option value="">全部状态</option><option value="open" '+(rf.st==='open'?'selected':'')+'>进行中</option><option value="overdue" '+(rf.st==='overdue'?'selected':'')+'>已逾期</option><option value="done" '+(rf.st==='done'?'selected':'')+'>已核销完成</option></select></div>'
    +'</div></div>'
    +(rows.length?'<div class="tw"><table class="t nw stk"><tr><th>触发来源</th><th>补学事项</th><th>覆盖对象</th><th>进度 / 原因</th><th>截止</th><th>状态</th><th>操作</th></tr>'
      +rows.slice(0,40).map(r=>'<tr><td><span class="tag '+(r.srcLabel==='政策/参数大改'?'warn':r.srcLabel==='实操打卡回炉'?'blue':'')+'">'+esc(r.srcLabel)+'</span></td>'
        +'<td style="white-space:normal;min-width:190px"><b>'+esc(r.name)+'</b></td>'
        +'<td>'+esc(r.target)+(r.sub?'<div class="hint">'+esc(r.sub)+'</div>':'')+'</td>'
        +'<td class="hint" style="white-space:normal;max-width:260px">'+esc(r.progress)+'</td>'
        +'<td>'+esc(r.due||'—')+'</td>'
        +'<td><span class="tag '+(r.done?'ok':r.overdue?'err':'warn')+'">'+esc(r.status)+'</span></td>'
        +'<td style="white-space:nowrap">'+(r.done?'<span class="hint">已核销</span>':'<a class="link" data-act="kcRemClose" data-kind="'+r.kind+'" data-id="'+esc(r.id)+'">核销关闭</a>')+'</td></tr>').join('')
      +'</table></div>'
    :cta('当前筛选下没有补学事项','点右上角「+ 一键发起定向补学」可免审批快速下发。','<button class="btn pri" data-act="kcQuickRemOpen">+ 一键发起定向补学</button>'));
}
A.kcGoRemedial=()=>{UI.page='projects';UI.tab.projects='自动与定向补学';render();$('#main').scrollTop=0};
A.kcRemF=el=>{const rf=UI.sel.remF||(UI.sel.remF={});rf[el.dataset.k]=el.value;render()};
A.kcRemClose=el=>{
  const {kind,id}=el.dataset;
  if(kind==='task'){const t=(S.tasks||[]).find(x=>x.id===id);if(t){t.state='已关闭';t.closedAt=today}}
  else if(kind==='pack'){const p=(S.packs||[]).find(x=>x.id===id);if(p){p.status='已完成';(p.steps||[]).forEach(s=>{s.done=true})}}
  else if(kind==='act'){const a=(S.actPacks||[]).find(x=>x.id===id);if(a)a.status='已完成'}
  toast('已核销关闭该补学任务','ok');render();
};
A.kcQuickRemOpen=()=>{
  const kps=(S.kps||[]).filter(k=>k.st==='启用');
  openDlg('一键发起定向补学（免审批轻量项目）',
    '<div class="hint" style="margin-bottom:10px">无需走冗长立项流程，直接针对薄弱知识点或特定顾问下发「学最新讲解 → 练/演 → 复测核销」任务。</div>'
    +'<div class="f"><label><b>*</b>针对知识点</label><div class="in"><select id="kr_kp" style="width:100%">'+kps.map(k=>'<option value="'+k.id+'">'+esc((k.code||k.id)+' · '+k.name)+'</option>').join('')+'</select></div></div>'
    +'<div class="f"><label><b>*</b>下发对象</label><div class="in"><select id="kr_mid" style="width:100%"><option value="__weak__">该知识点未过关学员（自动筛选）</option>'+PEOPLE.map(p=>'<option value="'+p.mid+'">'+esc(p.name+' · '+p.store)+'</option>').join('')+'</select></div></div>'
    +'<div class="f"><label>截止期限</label><div class="in"><select id="kr_days"><option value="3">3 天内完成</option><option value="7" selected>7 天内完成</option><option value="14">14 天内完成</option></select></div></div>',
    '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="kcQuickRemOk">确认下发</button>');
};
A.kcQuickRemOk=()=>{
  const kid=($('#kr_kp')||{}).value;const mid=($('#kr_mid')||{}).value||'__weak__';const days=+($('#kr_days')||{}).value||7;
  const k=kp(kid);if(!k)return toast('请选择知识点','err');
  S.tasks=S.tasks||[];
  const list=mid==='__weak__'?PEOPLE.slice(0,3):[pp(mid)];
  list.forEach(p=>{
    S.tasks.unshift({id:'T_Q_'+Date.now()+'_'+p.mid,mid:p.mid,name:p.name,kpId:k.id,kpCode:k.code||k.id,kpName:k.name,specVer:k.specVer||1,level:'L1-定向补学',reason:'管理员一键发起定向补学',due:addDays(today,days),state:'未读',store:p.store||'',role:'零售顾问',line:'销售',ts:today});
  });
  closeDlg();toast('已为 '+list.length+' 位顾问下发「'+k.name+'」定向补学','ok');
  UI.page='projects';UI.tab.projects='自动与定向补学';render();
};

(function(){
  if(typeof pgProjects==='function'){
    const __pgProjectsConv=pgProjects;
    const PRJ_TABS=['计划培训项目','自动与定向补学','报名审批','门店排期日历'];
    pgProjects=function(){
      let t=curTab('projects',PRJ_TABS);
      if(t==='学习项目配置')t='计划培训项目';
      if(t==='培训日历')t='门店排期日历';
      if(!PRJ_TABS.includes(t))t='计划培训项目';
      const pendN=typeof pendingFor==='function'?pendingFor().length:0;
      const head='<div class="ph"><h2>学习项目 <span class="hint" style="font-weight:400">计划培训、自动与定向补学、报名审批统一中心</span></h2><div><button class="btn" data-act="kcQuickRemOpen" style="margin-right:8px">+ 一键发起定向补学</button><button class="btn pri" data-act="formNew">新增学习项目</button></div></div>'
        +'<div class="tabs">'+PRJ_TABS.map(x=>'<div class="tab '+(t===x?'on':'')+'" data-act="tab" data-k="projects" data-v="'+x+'">'+x+(x==='报名审批'&&pendN?' <span class="dot" style="display:inline-block">'+pendN+'</span>':'')+'</div>').join('')+'</div>';
      if(t==='自动与定向补学')return head+pgProjectsRemedial();
      if(t==='报名审批'){
        const apHtml=typeof pgApprovals==='function'?pgApprovals():'';
        return head+apHtml.replace(/<div class="ph">[\s\S]*?<\/div>/,'');
      }
      const saved=UI.tab.projects;
      UI.tab.projects=(t==='门店排期日历'?'培训日历':'学习项目配置');
      let raw='';
      try{raw=__pgProjectsConv()}finally{UI.tab.projects=saved}
      const bi=raw.indexOf('<div class="tabs">');
      if(bi>=0){
        const endTabs=raw.indexOf('</div><',bi);
        if(endTabs>bi){
          const body=raw.slice(endTabs+6);
          return head+body;
        }
      }
      return head+raw;
    };
  }
})();
