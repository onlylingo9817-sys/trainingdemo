/* 知识点判定 v15：缺口口径与掌握度的唯一底层判定。
 * 加载位置：x_kp_v14.js 之后、x_kp_graph.js 之前。
 *
 * 职责只有两个：
 *  1) kpJudge(k, ctx) 一次算出内容缺口 / 治理缺口 / 能讲能考能练，总览、列表、图谱、掌握度都读它；
 *  2) 掌握度的强弱证据、硬封顶和命中标签，接口给 v23Mastery 消费。
 *
 * 口径分工（冻结）：
 *  - contentGaps 只含「缺主讲解 / 缺锚题 / 缺锚定演练」，总览待补缺口与知识点库缺口都只算这一组；
 *  - govGaps 只含「缺负责人 / 超复核日 / 内容待核」，单独展示为治理提醒，不混进内容缺口数；
 *  - 占位讲解不算能讲，和年款口径一致：选了年款也必须存在该年款的主讲解，不再放宽用途限制。
 */

/* ---------- 1. 当前口径 ---------- */
function kpJudgeCtx(ctx){
  const base=(typeof kpScopeCtx==='function')?kpScopeCtx():{};
  /* 传了 ctx 就完全按它判定；没传才回落到页面当前口径。
     不能用 `ctx.car || base.car`：空字符串是有意义的「全部车型」，不能被页面选择覆盖。 */
  if(ctx)return {car:ctx.car||'',year:ctx.year||''};
  return {car:base.car||'',year:base.year||''};
}
function kpJudgePendingCount(k){
  return (S.contents||[]).filter(c=>c.kpMap==='待整理'&&(c.kpCandidates||[]).indexOf(k.id)>=0).length
    +(S.qs||[]).filter(q=>q.kpMap==='待整理'&&(q.kpCandidates||[]).indexOf(k.id)>=0).length
    +(S.drills||[]).filter(d=>d.kpMap==='待整理'&&(d.kpCandidates||[]).indexOf(k.id)>=0).length;
}

/* ---------- 2. 单一判定 ---------- */
function kpJudge(k,ctx){
  if(!k)return null;
  const c=kpJudgeCtx(ctx);
  /* 内容缺口按「年款」口径判断；车型只影响能不能讲 / 考 / 练，不改变内容是否齐。
     这样总览与知识点库在默认口径下都得到同一组内容缺口，S06/S08/S09/O01 这种
     「只有占位讲解」的点只进治理提醒，不会被算成缺讲解。 */
  const contentCtx={year:c.year};
  const a=kpV12Assess(k);
  const needQ=a.anchorQ||0;
  const needD=['卖点','技能','流程'].includes(kpV12Type(k))?(a.anchorDrill||0):0;
  const real=kpV12HasLecture(k,false,c);
  const any=kpV12HasLecture(k,true,c);
  const realContent=kpV12HasLecture(k,false,contentCtx);
  const anyContent=kpV12HasLecture(k,true,contentCtx);
  const aq=kpAnchorQs?kpAnchorQs(k,contentCtx).length:kpV12AnchorQn(k);
  const ad=kpAnchorDrills?kpAnchorDrills(k,contentCtx).length:kpV12AnchorDrillN(k);
  const pend=kpJudgePendingCount(k);
  const contentGaps=[];
  /* 占位稿仍算「有讲解对象」，只是不能讲；它进治理提醒，不计内容缺口。
     这样 S06/S08/S09/O01 不会把「待补缺口」从 25 抬到 29，但信息仍在治理区可见。 */
  if(!anyContent)contentGaps.push({key:'lecture',label:'缺核心讲解',short:'缺讲解',level:'err',current:0,need:1});
  if(needQ&&aq<needQ)contentGaps.push({key:'anchorQ',label:'核心题 '+aq+'/'+needQ,short:'题 '+aq+'/'+needQ,level:'warn',current:aq,need:needQ});
  if(needD&&ad<needD)contentGaps.push({key:'anchorDrill',label:'过关演练 '+ad+'/'+needD,short:'演练 '+ad+'/'+needD,level:'warn',current:ad,need:needD});
  const reviewOk=typeof kpV12ReviewOk==='function'?kpV12ReviewOk(k):true;
  const govGaps=[];
  if(!k.owner)govGaps.push({key:'owner',label:'缺负责人',short:'缺负责人',level:'err'});
  if(anyContent&&!realContent)govGaps.push({key:'placeholder',label:'仅占位讲解，不算能讲',short:'仅占位',level:'warn'});
  if(!reviewOk)govGaps.push({key:'review',label:'超复核日',short:'待复核',level:'warn',due:k.reviewDue||''});
  if(kpV12Status(k)==='内容待核')govGaps.push({key:'pending',label:'内容待核',short:'内容待核',level:'warn'});
  const yearLabel=c.year?c.year+' ':'';
  const teach=real?(c.year?c.year+' 能讲':'能讲'):(any?'仅占位，不算能讲':(c.year?c.year+' 缺讲解':'缺讲解'));
  const exam=needQ?(aq>=needQ?'能考 '+aq+'/'+needQ:'缺题 '+aq+'/'+needQ):'不要求题';
  const drill=needD?(ad>=needD?'能练 '+ad+'/'+needD:'缺演练 '+ad+'/'+needD):'不要求演练';
  return {
    ctx:c,contentGaps,govGaps,
    gap:contentGaps.length>0,
    teach:yearLabel?teach:teach,
    exam,drill,
    lecture:real,contentLecture:realContent,placeholder:anyContent&&!realContent,
    /* 内容口径的「缺讲解」只指没有讲解对象；占位稿另走 placeholder / 治理提醒 */
    missTeach:!anyContent,
    missQ:!!needQ&&aq<needQ,
    missD:!!needD&&ad<needD,
    aq,ad,needQ,needD,pend
  };
}

/* ---------- 3. 统一出口：行状态 / 缺口列表 / 红点排序 ---------- */
kpRowStatus=function(k){
  const j=kpJudge(k);
  if(!j)return null;
  const pending=kpJudgeCtx().year?kpJudgePendingCount(k):0;
  return {
    teach:j.teach,exam:j.exam,drill:j.drill,
    pend:j.pend,lecture:j.lecture,needQ:j.needQ,needD:j.needD,aq:j.aq,ad:j.ad,
    missTeach:j.missTeach,missQ:j.missQ,missD:j.missD,
    gap:j.contentGaps.length>0,
    contentGaps:j.contentGaps,govGaps:j.govGaps,j
  };
};
kpGapList=function(k,h){
  const j=kpJudge(k);
  return j?j.contentGaps.map(g=>[g.level,g.label,g.short]):[];
};
kpGovList=function(k){
  const j=kpJudge(k);
  return j?j.govGaps:[];
};
kpGapScore=function(k){
  const j=kpJudge(k);if(!j)return 0;
  return (j.missTeach?4:0)+(j.missQ?2:0)+(j.missD?1:0)+(j.pend?0:0);
};
kpContentGapCount=function(ctx){
  return (S.kps||[]).filter(k=>{
    if(ctx&&typeof kpV12Metrics==='function'&&!kpV12Metrics(k,ctx))return false;
    return kpJudge(k).contentGaps.length>0;
  }).length;
};
kpGovCount=function(ctx){
  return (S.kps||[]).filter(k=>{
    if(ctx&&typeof kpV12Metrics==='function'&&!kpV12Metrics(k,ctx))return false;
    return kpJudge(k).govGaps.length>0;
  }).length;
};

/* ---------- 4. 掌握度：强 / 弱证据与硬约束 ---------- */
const KP_HARD_SRC=['quiz','drill'];
const KP_SOFT_SRC=['behavior','coach','self'];
const KP_GATE={noHard:59,missingTheory:69,failedPractice:59,promptedPractice:75};
/* 概念 / 政策类不强制演练：演练权重归并给测评（只影响配置副本，不改用户保存的配置） */
function kpMasteryCfg(k,cfg){
  const c=Object.assign({},cfg||S.cfg,{srcW:Object.assign({},(cfg||S.cfg).srcW)});
  const type=kpV12Type(k||{});
  if(!['卖点','技能','流程'].includes(type)){
    const drill=c.srcW.drill||0;
    c.srcW.quiz=(c.srcW.quiz||0)+drill;
    c.srcW.drill=0;
  }
  return c;
}
/* 最新一条有效现场观察：AI 对话和未观察都不计入；同一维度取最近一条 */
function kpLatestObs(k,mids){
  const rows=(typeof kpObsRows==='function')?kpObsRows(k):[];
  const valid=rows.filter(o=>typeof kpObsValid==='function'?kpObsValid(o):(o&&o.counted!==false&&o.by&&o.grade!=='未观察'))
    .map((o,i)=>({o,i}))
    .filter(x=>!mids||mids.indexOf(x.o.mid)>=0);
  if(!valid.length)return null;
  /* 先按观察日期取最新；同一天按录入顺序取后写入的那条（后来的复测覆盖先前结论） */
  valid.sort((a,b)=>{
    const byDate=String(b.o.at||'').localeCompare(String(a.o.at||''));
    return byDate||b.i-a.i;
  });
  return valid[0].o;
}
function kpMasteryRules(mid,k,parts,obs,cfg,srcFlags){
  const hard=parts.filter(p=>KP_HARD_SRC.includes(p.k)&&p.score!=null);
  const soft=parts.filter(p=>KP_SOFT_SRC.includes(p.k)&&p.score!=null);
  const flags=srcFlags||{quiz:parts.some(p=>p.k==='quiz'&&p.score!=null),drill:parts.some(p=>p.k==='drill'&&p.score!=null)};
  const labels=[];
  let cap=null,status='';
  if(!hard.length&&!obs){cap=KP_GATE.noHard;labels.push('无强证据 · 上限 59');status='未掌握'}
  if(['卖点','技能','流程'].includes(kpV12Type(k||{}))&&(!flags.quiz||!flags.drill)){
    cap=cap==null?KP_GATE.missingTheory:Math.min(cap,KP_GATE.missingTheory);
    labels.push('卖点/技能/流程缺测评或演练 · 上限 69');status='理论通过、待实战核验';
  }
  if(obs&&obs.grade==='未完成'){
    cap=cap==null?KP_GATE.failedPractice:Math.min(cap,KP_GATE.failedPractice);
    labels.push('现场实操未完成 · 一票否决 · 上限 59');status='实操未通过';
  }else if(obs&&obs.grade==='提示后完成'){
    cap=cap==null?KP_GATE.promptedPractice:Math.min(cap,KP_GATE.promptedPractice);
    labels.push('现场实操提示后完成 · 上限 75');status='待巩固';
  }
  const srcCount=parts.filter(p=>p.score!=null).length;
  if(srcCount<2)labels.push('有效来源 '+srcCount+' 个 · 向 50 收缩');
  return {cap,labels,status,hardN:hard.length+(obs?1:0),softN:soft.length,srcN:srcCount};
}
function kpMasteryGate(mid,k,raw,parts,cfg){
  const obs=kpLatestObs(k,[mid]);
  const q=((S.ev.q||{})[mid]||{})[k.id],dr=((S.ev.dr||{})[mid]||{})[k.id];
  const rule=kpMasteryRules(mid,k,parts,obs,cfg,{quiz:!!(q&&q.n),drill:!!(dr&&dr.n)});
  const v=rule.cap==null?raw:Math.min(raw,rule.cap);
  return {v:Math.round(Math.max(0,Math.min(100,v))),raw,cap:rule.cap,labels:rule.labels,status:rule.status,obs,rule};
}

/* ---------- 5. 展示：规则标签 / 掌握度小字 ---------- */
function kpMasteryBadge(mid,kid){
  const k=kp(kid);if(!k||typeof v23MasteryParts!=='function')return '';
  const parts=v23MasteryParts(mid,kid);
  const gate=kpMasteryGate(mid,k,v23Mastery(mid,kid),parts,S.cfg);
  if(!gate.labels.length)return '';
  return '<div class="kp-mgate">'+gate.labels.map(x=>'<span class="tag '+(/上限|否决|未掌握/.test(x)?'warn':'')+'">'+esc(x)+'</span>').join('')+'</div>';
}
function kpMasteryRuleText(mid,kid){
  const k=kp(kid);if(!k||typeof v23MasteryParts!=='function')return '';
  const parts=v23MasteryParts(mid,kid);
  const gate=kpMasteryGate(mid,k,v23Mastery(mid,kid),parts,S.cfg);
  if(!gate.labels.length)return '';
  return ' title="'+esc('命中规则：'+gate.labels.join('；'))+'"';
}
function kpMasteryLabelCounts(k){
  const out={};
  (S.lrn||[]).forEach(l=>{
    const v=v23Mastery(l.mid,k.id);
    if(v==null)return;
    const gate=kpMasteryGate(l.mid,k,v,v23MasteryParts(l.mid,k.id),S.cfg);
    gate.labels.forEach(x=>{out[x]=(out[x]||0)+1});
  });
  return out;
}

