/* ========== 入店辅导 v25 ==========
   按《入店辅导五维度提炼参考》组织：学 / 练 / 检 / 用 / 馈。
   工单是“辅导项目”，不是一张状态卡；从发现 → 定计划 → 到店执行 → 陪跑反馈 → 复测结案，全程留痕。 */
const COACH_STEPS=[['触发','为什么去'],['计划','学什么·练什么'],['到店','现场检核'],['陪跑','用起来·日周月反馈'],['复测','效果是否回来'],['结案','结论与沉淀']];
const COACH_FAST_STEPS=[['任务单','定短板·定人·定标尺'],['陪跑','在店点检·轻量带教'],['复测','三层证据·一页结案']];
const COACH_FAST_TABS=['任务单','陪跑','复测'];
const COACH_TAB_ALIAS={'概览':'任务单','计划':'任务单','检核':'陪跑','结案':'复测'};
function coachFastTabOf(st){
  if(st==='到店'||st==='陪跑')return '陪跑';
  if(st==='复测'||st==='结案')return '复测';
  return '任务单';
}
function coachFastStepIndex(st){
  if(st==='到店'||st==='陪跑')return 1;
  if(st==='复测'||st==='结案')return 2;
  return 0;
}
const COACH_LEARN=[
 ['关键岗位','店长 / 主管 / 内训师工作标准与看板','岗位标准、管理看板、例会机制'],
 ['产品知识','本品知识、竞品对比话术','产品卖点、竞品攻防、配置折算'],
 ['销售流程','邀约 → 接待 → 试驾 → 关单','全流程动作、CEMN 判断工具'],
 ['标杆参访','当地标杆门店参访交流','现场观察、复盘、可复制动作']
];
const COACH_PRACTICE=[
 ['产品强化','核心主销车型 / 澎程系列 / 竞品应对','按门店实际短板选 1-2 项'],
 ['政策权益','权益 / 政策 / 金融 / 服务促单话术','必须用最新政策口径'],
 ['话术工具','SPIN / 问听应 / FROM-NEEDS / CEMN','选一个主工具练透'],
 ['动作固化','电话邀约 → 接待 → 试乘试驾 → 商谈关单','按真实场景串联演练']
];
const COACH_CHECK={
 pre:[['留资回访效率','是否及时、是否留下下一步'],['邀约话术','是否给出两个时间选项'],['企微沟通','是否合规、是否可追踪'],['新媒体合规','宣传口径是否符合规范'],['现场接待全流程','迎宾 → 探需 → 讲车 → 试驾 → 商谈']],
 during:[['运营维度','明检与合规内容是否到位'],['展厅接待能力','开场、探需、讲车是否完整'],['试乘试驾能力','路线、讲解、体验点是否到位'],['购车商谈能力','报价、异议、关单推进'],['客户跟进能力','回访节奏与记录'],['员工心声','发展需求、对管理的反馈']]
};
const COACH_TRACK=[
 ['留资率','线索留资 / 到店客流'],['首触率','首次触达 / 分配线索'],['排程试驾率','排程试驾 / 邀约到店'],['HAD 试驾率','HAD 试驾 / 总试驾'],
 ['试驾质检达标率','质检达标 / 抽检试驾'],['心愿单保存率','试驾后保存心愿单 / 试驾'],['试驾满意度','满意样本 / 有效评价']
];
function coachDiagnosis(x){
  const store=(x&&x.store)||'';
  const txt=((x&&x.goal)||'')+' '+((x&&x.trig)||'')+' '+((x&&x.proj&&proj(x.proj))?proj(x.proj).name:'');
  const v5Stores=(typeof S!=='undefined'&&S.v5Stores)||[];
  const v5Map=(typeof S!=='undefined'&&S.v5Map)||{};
  const dimKpMap=(typeof S!=='undefined'&&S.v5DimKpMap)||{};
  const v5Store=v5Stores.find(s=>s.name===store)||null;
  const staff=coachStoreLearners(store);
  const v5Advs=staff.map(p=>v5Map[p.mid]).filter(Boolean);
  let dimKey='';
  if(v5Advs.length){
    const dimSums={};const dimCnt={};
    ['d1','d2','d3','d4','d5'].forEach(dk=>{dimSums[dk]=0;dimCnt[dk]=0});
    v5Advs.forEach(a=>{
      ['d1','d2','d3','d4','d5'].forEach(dk=>{
        if(a.dims&&a.dims[dk]!=null){dimSums[dk]+=a.dims[dk];dimCnt[dk]++}
      });
    });
    const ranked=['d4','d3','d2','d5','d1'].filter(dk=>dimCnt[dk]>0).sort((a,b)=>(dimSums[a]/dimCnt[a])-(dimSums[b]/dimCnt[b]));
    if(ranked.length)dimKey=ranked[0];
  }
  if(!dimKey){
    if(/金融|方案|选装|权益|政策|服务包/.test(txt))dimKey='d5';
    else if(/异议|顾虑|价格|让价|竞品|对比|话术/.test(txt))dimKey='d3';
    else if(/留资|邀约|首触|排程|跟进|企微|泡沫/.test(txt))dimKey='d2';
    else if(/外呼|拓客|勤奋|带看/.test(txt))dimKey='d1';
    else dimKey='d4';
  }
  const DIM_META={
    d1:{name:'场景化讲车',learn:['产品知识','销售流程'],practice:['产品强化','话术工具'],track:['HAD 试驾率','试驾质检达标率']},
    d2:{name:'探需',learn:['销售流程'],practice:['话术工具','动作固化'],track:['留资率','首触率']},
    d3:{name:'顾虑应对',learn:['产品知识'],practice:['话术工具','产品强化'],track:['HAD 试驾率','试驾满意度']},
    d4:{name:'邀约与推进',learn:['销售流程'],practice:['政策权益','动作固化'],track:['排程试驾率','心愿单保存率']},
    d5:{name:'勤奋度',learn:['关键岗位'],practice:['动作固化'],track:['首触率','留资率']}
  };
  const meta=DIM_META[dimKey]||DIM_META.d4;
  const dimName=(dimKpMap[dimKey]&&dimKpMap[dimKey].name)||meta.name;
  let benchTarget='',benchNote='';
  const p=x&&x.proj?proj(x.proj):null;
  if(v5Store&&v5Stores.length>=3&&!/能力分|掌握度/.test(txt)){
    const rates=v5Stores.map(s=>s.d2lRate).filter(v=>v!=null).sort((a,b)=>a-b);
    const med=rates[Math.floor(rates.length/2)]||12.0;
    const top30=rates[Math.min(rates.length-1,Math.floor(rates.length*0.7))]||14.0;
    const base=(x&&x.pre!=null)?+x.pre:(v5Store.d2lRate||10.5);
    const tgt=+(Math.max(base+2.5,med)).toFixed(1);
    benchTarget=tgt+'%';
    benchNote='对齐 V5 同城中位 '+med+'%（Top30% 标杆 '+top30+'%）';
  }else if(p&&p.target!=null){
    benchTarget=p.target+(p.unit||'%');
    benchNote='直接对齐关联项目目标 '+benchTarget;
  }else if(x&&x.pre!=null){
    const base=+x.pre;
    const tgt=+(Math.min(95,base+5)).toFixed(1);
    benchTarget=tgt+'%';
    benchNote='参考同城/历史基线 '+base+'% 设定 +5pt 起步可验证标尺';
  }else{
    benchTarget='+5pt';
    benchNote='建议绑定 1 个核心可量化指标作为 T+14 复测标尺';
  }
  let mentor=null;
  if(v5Advs.length){
    const formalPool=v5Advs.filter(a=>!a.isRookie);
    const campMentor=(formalPool.length?formalPool:v5Advs).map(a=>(a.mentors&&a.mentors[0])||null).find(Boolean);
    const bestPeer=(formalPool.length?formalPool:v5Advs).slice().sort((a,b)=>(b.capScore||0)-(a.capScore||0))[0];
    if(bestPeer&&(bestPeer.capScore||0)>=70){
      mentor={mid:bestPeer.mid,name:bestPeer.name,reason:'同店正式老员工 V5 评分 '+bestPeer.capScore+' 分（店内标杆），可现场示范带教'};
    }else if(campMentor&&campMentor.mentorName){
      mentor={mid:campMentor.mentorMid||'',name:campMentor.mentorName,reason:'V5 诊断自动指派标杆导师（'+campMentor.dim+'）'};
    }
  }
  if(!mentor&&staff.length){
    const peer=coachWeakLearnersRaw(x).find(w=>w.status5==='已胜任')||staff[0];
    if(peer)mentor={mid:peer.mid,name:peer.name,reason:(peer.status5==='已胜任'?'同店该 KP 已胜任伙伴':'同店带教协同人 / 店长指定')};
  }
  const evidences=[];
  v5Advs.slice().sort((a,b)=>(a.capScore||0)-(b.capScore||0)).forEach(a=>{
    if(evidences.length>=3)return;
    if(a.errs&&a.errs[0]){
      const e=a.errs[0];
      evidences.push({mid:a.mid,name:a.name,kind:(e.redLine?e.redLine+'红线':'手册v0.1错题')+' · '+e.subClass,score:Math.round(a.capScore||0),car:e.concern||'',reason:e.summary+(e.evidence?'（原话：「'+e.evidence+'」）':'')});
    }else if(a.worstTd&&a.worstTd.reason){
      evidences.push({mid:a.mid,name:a.name,kind:'试驾低分录音',score:a.worstTd.score,car:a.worstTd.car||'',reason:a.worstTd.reason});
    }
  });
  return {dimKey,dimName,learnNames:meta.learn,practiceNames:meta.practice,trackNames:meta.track,benchTarget,benchNote,mentor,evidences,v5Store,v5Advs};
}
function coachRecKps(x){
  const act=(S.kps||[]).filter(k=>k.st==='启用');
  if(!act.length)return [];
  const txt=((x&&x.goal)||'')+' '+((x&&x.trig)||'')+' '+((x&&x.proj&&proj(x.proj))?proj(x.proj).name:'');
  const diag=coachDiagnosis(x||{});
  const dimKps=((S.v5DimKpMap||{})[diag.dimKey]||{}).kps||[];
  const v5Mapped=dimKps.map(id=>act.find(k=>k.id===id)).filter(Boolean);
  const kwHits=act.filter(k=>(k.name&&txt.includes(k.name.slice(0,2)))
    ||(/试驾|HAD|路试/.test(txt)&&/试驾|路试|体验/.test(k.name))
    ||(/安全|辅助驾驶|智驾/.test(txt)&&/安全|智驾|辅助/.test(k.name))
    ||(/留资|邀约|首触|跟进/.test(txt)&&/邀约|跟进|留资|回访|接待/.test(k.name))
    ||(/异议|价格|让价|竞品|对比/.test(txt)&&/价格|异议|竞品|对比|价值/.test(k.name))
    ||(/金融|方案|权益|政策/.test(txt)&&/金融|政策|权益|选装/.test(k.name)));
  if(diag.v5Advs&&diag.v5Advs.length&&v5Mapped.length)return v5Mapped.slice(0,3).map(k=>k.id);
  if(kwHits.length)return kwHits.slice(0,3).map(k=>k.id);
  const staff=coachStoreLearners((x&&x.store)||'');
  if(staff.length&&typeof p27MasteryEval==='function'){
    const scored=act.map(k=>{
      const wn=staff.filter(p=>{const ev=p27MasteryEval(p.mid,k,S.cfg);return ev&&ev.status5!=='已胜任'}).length;
      return {k,wn};
    }).filter(r=>r.wn>0).sort((a,b)=>b.wn-a.wn);
    if(scored.length)return scored.slice(0,3).map(r=>r.k.id);
  }
  return (v5Mapped.length?v5Mapped:act).slice(0,3).map(k=>k.id);
}
function coachStoreLearners(store){
  const list=(typeof PEOPLE!=='undefined'?PEOPLE:[]).filter(p=>p.store===store);
  if(list.length)return list;
  return (S.lrn||[]).filter(l=>l.store===store);
}
function coachWeakLearnersRaw(x){
  const staff=coachStoreLearners(x.store);
  const kps=(x.kps||[]).slice();
  const order={'知识未过关':0,'实战待提升':1,'会背待验证':2,'未开始':3,'已胜任':4};
  const v5Map=(typeof S!=='undefined'&&S.v5Map)||{};
  return staff.map(p=>{
    const evals=kps.map(kid=>({kid,ev:typeof p27MasteryEval==='function'?p27MasteryEval(p.mid,kid,S.cfg):null}));
    const weakKps=evals.filter(e=>!e.ev||e.ev.status5!=='已胜任').map(e=>e.kid);
    const worst=evals.map(e=>e.ev?e.ev.status5:'未开始').sort((a,b)=>(order[a]??3)-(order[b]??3))[0]||'未开始';
    const obsN=(S.obs||[]).filter(o=>o.mid===p.mid&&(!kps.length||kps.includes(o.kpId))).length;
    const v5=v5Map[p.mid]||null;
    const v5Low=v5&&v5.weaks&&v5.weaks[0]?v5.weaks[0]:null;
    const v5Case=v5?(v5.worstTd||v5.worstSl||null):null;
    const v5Err=v5&&v5.errs&&v5.errs[0]?v5.errs[0]:null;
    return {mid:p.mid,name:p.name||p.mid,tier:p.tier||'销售顾问',weakKps,status5:worst,obsN,v5,v5Low,v5Case,v5Err,v5Cap:v5?v5.capScore:null,v5Z:v5?v5.capZ:null};
  }).sort((a,b)=>{
    const ac=(a.v5Cap!=null?a.v5Cap:999),bc=(b.v5Cap!=null?b.v5Cap:999);
    if(ac!==bc)return ac-bc;
    return (order[a.status5]??3)-(order[b.status5]??3)||b.weakKps.length-a.weakKps.length;
  });
}
function coachWeakLearners(x){
  return coachWeakLearnersRaw(x);
}
function coachRetestDate(x){
  const start=x.visitDate||today;
  const t=new Date(start+'T00:00:00');t.setDate(t.getDate()+14);return fmt(t);
}
function coachPlanOf(x){
  const diag=coachDiagnosis(x);
  if(!x.learn)x.learn=COACH_LEARN.map(r=>({name:r[0],detail:r[1],on:diag.learnNames.includes(r[0])}));
  if(!x.practice)x.practice=COACH_PRACTICE.map(r=>({name:r[0],detail:r[1],on:diag.practiceNames.includes(r[0])}));
  if(!x.checks)x.checks={pre:COACH_CHECK.pre.map(r=>({name:r[0],detail:r[1],done:false})),during:COACH_CHECK.during.map(r=>({name:r[0],detail:r[1],done:false}))};
  if(!x.track)x.track=COACH_TRACK.map(r=>({name:r[0],formula:r[1],on:diag.trackNames.includes(r[0]),base:'',target:''}));
  if(!Array.isArray(x.kps)||(!x.kps.length&&!x.kpsCleared))x.kps=coachRecKps(x);
  if(!Array.isArray(x.targetMids)||(!x.targetMids.length&&!x.targetsCleared)){
    const wl=coachWeakLearners(x);
    const weakOnly=wl.filter(w=>(w.v5Cap!=null&&w.v5Cap<70)||(w.v5&&((w.v5.r1Cnt||0)>0||(w.v5.r4Cnt||0)>0))||w.status5!=='已胜任');
    x.targetMids=(weakOnly.length?weakOnly:wl).slice(0,3).map(w=>w.mid);
  }
  if(!x.storeMentor&&diag.mentor)x.storeMentor=diag.mentor.name;
  if(!x.storeOwner)x.storeOwner=diag.mentor?(diag.mentor.name+'（同店帮带）'):'本店店长 / 主管';
  x.spotChecks=x.spotChecks||{};
  x.post=x.post||null;x.feedback=x.feedback||[];x.log=x.log||[];
  return x;
}
function coachStepIndex(st){return Math.max(0,COACH_STEPS.findIndex(x=>x[0]===st))}
const coachAdvance=(cur,target)=>coachStepIndex(cur)>=coachStepIndex(target)?cur:target;
const coachStoreObs=x=>(S.obs||[]).filter(o=>(pp(o.mid)||{}).store===x.store);
function coachScopedObs(x){
  const all=coachStoreObs(x);
  const kps=x.kps||[];
  const winStart=typeof addDays==='function'?addDays(x.visitDate||today,-3):(x.visitDate||today);
  return all.filter(o=>(!kps.length||kps.includes(o.kpId))&&(!o.at||o.at>=winStart));
}
function coachThreeLayer(x){
  coachPlanOf(x);
  const kps=x.kps||[];
  const mids=(x.targetMids&&x.targetMids.length)?x.targetMids:coachStoreLearners(x.store).map(p=>p.mid);
  let tSum=0,tN=0,tPass=0,compN=0,pairN=0;
  const passLine=(S.cfg&&S.cfg.pass)||70;
  mids.forEach(mid=>kps.forEach(kid=>{
    pairN++;
    if(typeof p27MasteryEval==='function'){
      const ev=p27MasteryEval(mid,kid,S.cfg);
      if(ev.theoryScore!=null){tSum+=ev.theoryScore;tN++;if(ev.theoryScore>=passLine)tPass++}
      if(ev.status5==='已胜任')compN++;
    }
  }));
  const scoped=coachScopedObs(x);
  const obsList=scoped.length?scoped:coachStoreObs(x);
  const validObs=obsList.filter(o=>o.counted!==false&&o.grade!=='未观察');
  const obsOk=validObs.filter(o=>o.grade==='独立完成').length;
  const obsMidSet=new Set(validObs.map(o=>o.mid));
  const coveredMids=mids.filter(m=>obsMidSet.has(m)).length;
  const pre=x.pre==null?null:+x.pre;
  const postVal=x.post?+x.post.value:null;
  const delta=(pre!=null&&postVal!=null)?+(postVal-pre).toFixed(1):null;
  return {
    knowledge:{avg:tN?Math.round(tSum/tN):null,passRate:tN?Math.round(tPass/tN*100):null,compRate:pairN?Math.round(compN/pairN*100):null,n:tN,midsN:mids.length},
    practice:{total:validObs.length,ok:obsOk,rate:validObs.length?Math.round(obsOk/validObs.length*100):null,scoped:scoped.length>0,coveredMids,midsN:mids.length},
    business:{pre,post:postVal,delta}
  };
}
function coachEvidenceCheck(x){
  coachPlanOf(x);
  const tl=coachThreeLayer(x);
  const duringDone=(x.checks.during||[]).filter(y=>y.done).length;
  const covOk=tl.practice.midsN?((tl.practice.coveredMids/tl.practice.midsN)>=0.5||duringDone>=2):(duringDone>=2||tl.practice.total>0);
  const followOk=(x.feedback||[]).length>0||tl.practice.total>0;
  const hasPost=!!x.post;
  const warns=[];
  if(!hasPost)warns.push('尚未录入复测结果');
  if(!covOk)warns.push('重点名单实操覆盖不足 50% 且现场检核少于 2 项');
  if(!followOk)warns.push('陪跑期缺少跟进反馈或实操打卡');
  return {hasPost,covOk,followOk,ready:hasPost&&covOk&&followOk,warns};
}
function coachSopDoneState(x,stage){
  const manual=(x.sop||[]).filter(r=>r.stage===stage);
  const idx=coachStepIndex(x.st);
  const obs=coachStoreObs(x);
  if(stage==='到店前准备'){const auto=idx>=2;return {done:manual.length>0||auto,manual,autoText:auto?'随「定计划」已就绪':''}}
  if(stage==='现场实操'){const auto=idx>=3||obs.length>0;return {done:manual.length>0||auto,manual,autoText:obs.length?'含手机端实操打卡 '+obs.length+' 条':(idx>=3?'随「到店检核」已完成':'')}}
  if(stage==='复盘跟踪'){const auto=(x.feedback||[]).length>0||!!x.post||x.st==='结案';return {done:manual.length>0||auto,manual,autoText:x.post?'已有复测结果':(x.feedback||[]).length?'已有陪跑反馈 '+(x.feedback||[]).length+' 条':''}}
  return {done:manual.length>0,manual,autoText:''};
}
function coachProgress(x){
  coachPlanOf(x);let n=0,d=0;
  const obs=coachStoreObs(x);
  const sp=coachSpotProgress(x);
  d++;if(x.st!=='触发')n++;
  d+=2;if(x.st!=='触发')n++;if((x.learn||[]).some(y=>y.on)&&(x.practice||[]).some(y=>y.on))n++;
  d+=2;if(['到店','陪跑','复测','结案'].includes(x.st))n++;if(((x.checks.during||[]).filter(y=>y.done).length>=2&&!!(x.note||'').trim())||obs.length>0||sp.checked>0)n++;
  d+=2;if(['陪跑','复测','结案'].includes(x.st))n++;if((x.feedback||[]).length>=1||obs.length>=2||sp.checked>=2)n++;
  d++;if(x.post)n++;
  d++;if(x.st==='结案')n++;
  return Math.round(n/d*100);
}
function coachNext(x){
  if(x.st==='触发')return {t:'先确认辅导目标',d:'锁定目标知识点、重点顾问名单和到店日期。',act:'tPlan',label:'去定计划'};
  if(x.st==='计划')return {t:'带着学 / 练计划到店',d:'现场按检核清单走一遍，配合手机端 30 秒实操打卡。',act:'tGoStore',label:'开始到店'};
  if(x.st==='到店')return {t:'把检核结果转成陪跑动作',d:'至少记录 1 条陪跑反馈或补记实操打卡，14 天后复测。',act:'tCoaching',label:'进入陪跑'};
  if(x.st==='陪跑')return {t:'复测效果有没有回来',d:'对照知识、实战、业务三层证据，不要只看一个数字。',act:'tRetest',label:'去复测'};
  if(x.st==='复测')return {t:'写结论并沉淀',d:'有效就复制动作，无效或证据不足可暂不结案延长观察。',act:'tClose',label:'结案'};
  return {t:'已结案',d:'回看结论与动作，决定是否复制到其他门店。',act:'',label:''};
}
function coachMetricOf(x){
  const goal=String(x.goal||'');
  const known=['留资率','首触率','排程试驾率','HAD 试驾率','试驾质检达标率','心愿单保存率','试驾满意度','邀约→试驾转化比例','关键词开口率','到店率','试驾率','转化率','掌握度'];
  const found=known.find(n=>goal.includes(n));
  const name=found||'本店目标指标';
  const formula=(COACH_TRACK.find(r=>r[0]===name)||[])[1]||'与项目培训目标一致';
  const target=(goal.match(/→\s*([^·;；,，]+)/)||[])[1]||'';
  return {name,formula,base:x.pre,target:(x.goalTarget||target).trim()};
}
function coachGoalText(x){const m=coachMetricOf(x);return m.name+' '+x.pre+'% → '+(m.target||x.goal)}
function coachNewTicket(o){
  const x=coachPlanOf(Object.assign({id:'W'+(S.tickets.length+1),st:'触发',owner:'-',trig:'目标未达成',src:'推荐辅导店',visitDate:today,log:[]},o));
  x.log.unshift({t:today,who:meShort(),act:'创建辅导项目',note:x.src});
  S.tickets.push(x);return x;
}
const COACH_SOP=['到店前准备','现场实操','复盘跟踪'];
const COACH_SOP_CHECKLIST=['确认门店薄弱知识点与重点顾问名单','携带实操观察清单与主讲解话术卡','完成重点岗位 1v1 陪跑与手机 30 秒实操打卡','约定 T+7 周复盘与 T+14 复测跟进人'];
function coachSopDates(x){
  const start=x.visitDate||today;
  const add=(d,n)=>{const t=new Date(d+'T00:00:00');t.setDate(t.getDate()+n);return fmt(t)};
  return COACH_SOP.map((stage,i)=>({stage,date:[add(start,-3),start,add(start,7)][i],offset:[-3,0,7][i]}));
}
A.coachNewManual=()=>{openDlg('新建辅导项目','<div class="hint" style="margin-bottom:10px">线下辅导在门店里做，不一定有系统推荐。手动建一个辅导项目，之后按 SOP 阶段记录现场过程。</div>'
  +'<div class="f"><label><b>*</b>门店名称</label><div class="in"><input type="text" id="cm_store" placeholder="如：北京望京店" style="width:100%"></div></div>'
  +'<div class="f"><label>辅导目标</label><div class="in"><input type="text" id="cm_goal" placeholder="如：留资率 40% → 45%" style="width:100%"></div></div>'
  +'<div class="f"><label>辅导前数据(%)</label><div class="in"><input type="number" id="cm_pre" step="0.1" style="width:160px"></div></div>'
  +'<div class="f"><label>触发原因</label><div class="in"><input type="text" id="cm_trig" placeholder="如：新店开业 3 个月未达预期" style="width:100%"></div></div>'
  +'<div class="f"><label><b>*</b>实际到店日期</label><div class="in"><input type="date" id="cm_visit" value="'+today+'" style="width:200px"><span class="hint">SOP 节点（T-3/T0/T+7）与 T+14 复测按这一天自动推算</span></div></div><div class="f"><label>辅导人</label><div class="in"><input type="text" id="cm_owner" value="'+esc(UI.role.name)+'" style="width:200px"></div></div>',
  '<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="coachNewManualSave">创建</button>',true)};
A.coachNewManualSave=()=>{const store=(($('#cm_store')||{}).value||'').trim();if(!store)return toast('请填写门店名称','err');
  const goal=(($('#cm_goal')||{}).value||'').trim();const pre=parseFloat(($('#cm_pre')||{}).value);const trig=(($('#cm_trig')||{}).value||'').trim()||'手动创建';const owner=(($('#cm_owner')||{}).value||'').trim()||'-';
  const visit=(($('#cm_visit')||{}).value||today);const x=coachNewTicket({store,proj:null,src:'手动新建',goal:goal,pre:isNaN(pre)?null:pre,trig,owner,visitDate:visit,sop:[]});
  closeDlg();toast('已创建「'+store+'」辅导项目,可按 SOP 阶段记录现场过程','ok');A.ticketOpen({dataset:{id:x.id}})};
A.coachSopLog=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;x.sop=x.sop||[];const v=el.dataset.v;const note=((document.getElementById('sop_note_'+el.dataset.id)||document.getElementById('sop_note')||{}).value||'').trim();x.sop.push({stage:v,t:today,who:meShort(),note});coachSave(x,null,'记录 SOP 节点:'+v,note);toast('已记录「'+v+'」','ok');coachRefreshDlg(x.id)};
function mkTickets(p,n,src){
  if(!p.eff)return 0;const rows=storeRows(p).filter(r=>!metV(p,r.v)).sort((a,b)=>p.goal.main.dir==='低'?b.v-a.v:a.v-b.v).slice(0,n);let c=0;
  rows.forEach(r=>{if(S.tickets.some(t=>t.store===r.store&&t.proj===p.id))return;coachNewTicket({store:r.store,proj:p.id,src,goal:p.metric+' '+r.v+'% → '+p.target+'%',pre:r.v,trig:'目标未达成'});c++});return c}
function recStores(){
  const inRegion=store=>UI.role.type!=='region'||pp2(store)===UI.role.region;
  const m={};
  const ensure=(store,projId)=>m[store]||(m[store]={store,score:0,why:[],tags:[],proj:projId||'',kps:[],pre:null,goal:'',trig:''});
  visibleP().filter(p=>p.eff).forEach(p=>storeRows(p).forEach(r=>{
    if(!inRegion(r.store)||metV(p,r.v))return;
    const gap=Math.abs(p.target-r.v);
    const x=ensure(r.store,p.id);
    x.score+=Math.min(60,40+gap*5);
    x.why.push('「'+p.name+'」'+r.v+'% 未达目标 '+p.target+'%');
    if(!x.tags.includes('项目未达标'))x.tags.push('项目未达标');
  }));
  if(typeof p27StoreObsAudit==='function'){
    p27StoreObsAudit().filter(a=>a.anomaly&&a.store&&a.store!=='未知门店'&&inRegion(a.store)).forEach(a=>{
      const x=ensure(a.store,'');
      x.score+=55;
      x.why.push('实操口径异常：主管打卡独立完成 '+a.obsRate+'% 但 AI 演练通过率仅 '+a.drillRate+'%');
      if(!x.tags.includes('口径异常'))x.tags.push('口径异常');
      if(!x.trig)x.trig='实操口径异常（水过风险）';
      if(!x.goal){x.goal='实战胜任率 '+a.drillRate+'% → 70%';x.pre=a.drillRate}
    });
  }
  if(typeof p27MasteryEval==='function'){
    const p0Kps=(S.kps||[]).filter(k=>k.st==='启用'&&k.pri==='P0').slice(0,12);
    const byStore={};
    (typeof PEOPLE!=='undefined'?PEOPLE:[]).forEach(p=>{if(p.store&&inRegion(p.store))(byStore[p.store]||(byStore[p.store]=[])).push(p)});
    Object.keys(byStore).forEach(st=>{
      const staff=byStore[st];if(staff.length<2)return;
      const weakHits=[];
      p0Kps.forEach(k=>{
        const wn=staff.filter(p=>{const ev=p27MasteryEval(p.mid,k,S.cfg);return ev.status5==='知识未过关'||ev.status5==='实战待提升'}).length;
        if(wn>=2)weakHits.push({k,wn});
      });
      if(weakHits.length){
        weakHits.sort((a,b)=>b.wn-a.wn);
        const top=weakHits.slice(0,2);
        const x=ensure(st,'');
        x.score+=25+Math.min(25,top[0].wn*8);
        x.why.push('知识点短板聚集：'+top.map(h=>h.k.name+'('+h.wn+'人未胜任)').join('、'));
        if(!x.tags.includes('KP聚集短板'))x.tags.push('KP聚集短板');
        top.forEach(h=>{if(!x.kps.includes(h.k.id))x.kps.push(h.k.id)});
        if(!x.trig)x.trig='关键知识点多人未胜任';
        if(!x.goal){x.goal='掌握度 55% → 75%';x.pre=55}
      }
    });
  }
  return Object.values(m).map(x=>({...x,score:Math.min(99,Math.round(x.score))})).sort((a,b)=>b.score-a.score).slice(0,10)
}
A.mkTicket=el=>{
  const store=el.dataset.s||'';
  if(!store)return toast('找不到门店','err');
  if(UI.role.type==='region'&&pp2(store)!==UI.role.region)return toast('不能给本区域外的门店创建辅导','err');
  if(S.tickets.some(x=>x.store===store&&x.st!=='结案'))return toast('该门店已有进行中的辅导','warn');
  const p=el.dataset.p?proj(el.dataset.p):null;
  const r=p&&storeRows(p).find(x=>x.store===store);
  const rec=recStores().find(x=>x.store===store);
  if(p&&r){
    coachNewTicket({store:r.store,proj:p.id,src:'推荐辅导店',goal:p.metric+' '+r.v+'% → '+p.target+'%',pre:r.v,trig:(rec&&rec.tags.includes('口径异常'))?'目标未达成 · 实操口径异常':'目标未达成',kps:(rec&&rec.kps&&rec.kps.length)?rec.kps.slice():undefined});
  }else if(rec){
    coachNewTicket({store,proj:null,src:'推荐辅导店('+(rec.tags[0]||'异常识别')+')',goal:rec.goal||'掌握度 55% → 75%',pre:rec.pre!=null?rec.pre:55,trig:rec.trig||rec.why[0]||'系统识别异常',kps:rec.kps&&rec.kps.length?rec.kps.slice():undefined});
  }else{
    return toast('找不到门店或项目','err');
  }
  UI.tab.coach='辅导总览';toast('已创建辅导项目（触发）','ok');render();
};
const tkVis=()=>S.tickets.filter(t=>UI.role.type!=='region'||pp2(t.store)===UI.role.region);
function coachTabs(){return ['辅导总览','推荐辅导店']}
function coachMetricRow(x){
  const m=coachMetricOf(x);const base=m.base!==''&&m.base!=null?m.base:x.pre;
  return '<div class="coach-metric"><span class="coach-metric-l">核心指标</span><b>'+esc(m.name)+'</b><span class="hint">辅导前 '+esc(base==null?'—':base+'%')+' → 目标 '+esc(m.target||'待定')+'</span></div>';
}
function coachGoalSuggestVal(x){
  const diag=coachDiagnosis(x);
  return diag.benchTarget||'+5pt';
}
function coachPullPostVal(x){
  coachPlanOf(x);
  const v5Stores=(typeof S!=='undefined'&&S.v5Stores)||[];
  const v5Store=v5Stores.find(s=>s.name===x.store);
  const m=coachMetricOf(x);
  if(v5Store&&/锁单|转化/.test(m.name+x.goal)){
    const wl=coachWeakLearners(x);
    const doneSpot=Object.keys(x.spotChecks||{}).length;
    const obsBonus=Math.min(2.8,coachStoreObs(x).length*0.6+doneSpot*0.8);
    const base=x.pre!=null?+x.pre:(v5Store.d2lRate||10.5);
    return {val:+(base+Math.max(1.2,obsBonus)).toFixed(1),src:'V5 周期实测同步（'+x.store+'）'};
  }
  const p=x.proj?proj(x.proj):null;
  if(p&&p.cur!=null){
    return {val:+p.cur,src:'项目「'+p.name+'」最新指标同步'};
  }
  return null;
}
function coachAttitudeVsContent(x,tl){
  const kPass=tl.knowledge.passRate;
  const pRate=tl.practice.rate;
  const d=tl.business.delta;
  if(kPass!=null&&kPass>=70&&((pRate!=null&&pRate<55)||tl.practice.total===0)){
    return {kind:'warn',label:'学了不用（执行/态度问题）',desc:'理论/演练已过关，但现场真实开口与实操过关率偏低 → 建议纳入店长周报重点督导，进店盯开口'};
  }
  if(pRate!=null&&pRate>=70&&d!=null&&d<=0.5){
    return {kind:'err',label:'用了没效（话术/策略问题）',desc:'现场按要求讲了但转化未涨 → 建议退回课题池/内容组由销冠重写话术或核查渠道线索质量'};
  }
  if(d!=null&&d>=2&&(pRate==null||pRate>=60)){
    return {kind:'ok',label:'学练用一致有效',desc:'动作落地与业务转化同步向上，建议沉淀为标杆话术跨店复制'};
  }
  return null;
}
function coachFastStepBar(x,activeTab){
  const cur=coachFastStepIndex(x.st);
  return '<div class="coach-steps c3 coach-nav-steps">'+COACH_FAST_STEPS.map((s,i)=>{
    const tabName=COACH_FAST_TABS[i];
    const viewing=activeTab===tabName;
    return '<div class="coach-step '+(i<cur?'done':i===cur?'on':'')+(viewing?' viewing':'')+'" style="cursor:pointer" data-act="coachTab" data-id="'+x.id+'" data-v="'+tabName+'" title="切换到「'+tabName+'」"><span>0'+(i+1)+'</span><b>'+s[0]+'</b><small>'+s[1]+'</small></div>';
  }).join('')+'</div>';
}
function coachSpotProgress(x){
  const tgts=(x.targetMids||[]);
  const sc=x.spotChecks||{};
  const checked=tgts.filter(m=>sc[m]&&sc[m].status).length;
  const passed=tgts.filter(m=>sc[m]&&sc[m].status==='已开口过关').length;
  return {total:tgts.length,checked,passed};
}
function coachStepBar(x,interactive,activeTab,extraCls){
  const cur=coachStepIndex(x.st);
  return '<div class="coach-steps'+(extraCls?' '+extraCls:'')+'">'+COACH_STEPS.map((s,i)=>{const tabName=COACH_STEP_TABS[i];const viewing=activeTab&&activeTab===tabName;return '<div class="coach-step '+(i<cur?'done':i===cur?'on':'')+(viewing?' viewing':'')+'"'+(interactive?' style="cursor:pointer" data-act="coachTab" data-id="'+x.id+'" data-v="'+tabName+'" title="切换到「'+tabName+'」"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span><b>'+s[0]+'</b><small>'+s[1]+'</small></div>'}).join('')+'</div>';
}
function coachAiSuggestions(){
  const L=tkVis().filter(x=>x.st!=='结案').map(x=>{coachPlanOf(x);const reasons=[];let score=0;
    if(x.st==='复测'){score+=50;reasons.push('已到复测，结果最接近可复用')}
    if(x.st==='陪跑'){score+=30;reasons.push('正在陪跑，适合看执行是否走样')}
    if(x.st==='到店'){score+=20;reasons.push('已到店，适合先补检核记录')}
    if(x.st==='触发'){score+=10;reasons.push('还没定计划，容易拖成“只建了工单”')}
    if(!(x.feedback||[]).length&&['陪跑','复测'].includes(x.st)){score+=12;reasons.push('没有日/周/月反馈，效果无法解释')}
    if(!x.post&&x.st==='复测'){score+=18;reasons.push('还没复测，无法判断是否有效')}
    if(!x.owner||x.owner==='-'){score+=8;reasons.push('还没派辅导人')}
    return {x,score,reasons:reasons.slice(0,3)};
  }).sort((a,b)=>b.score-a.score).slice(0,3);
  return L;
}
function coachAiHtml(){
  const L=coachAiSuggestions();if(!L.length)return '';
  return '<div class="coach-ai"><div class="coach-ai-h"><span class="ai-dot">AI</span><b>先跟哪家店</b><span class="hint">按阶段 / 缺失反馈 / 是否复测排序；只建议，不自动推进</span><button class="link" data-act="aiWhy">依据</button></div>'
   +L.map(({x,reasons})=>'<div class="coach-ai-row"><div><b>'+esc(x.store)+'</b><span class="tag '+(x.st==='复测'?'warn':'blue')+'">'+x.st+'</span><span class="hint">'+esc(reasons.join(' · '))+'</span></div><button class="btn sm" data-act="ticketOpen" data-id="'+x.id+'">打开详情</button></div>').join('')
   +'</div>';
}

const COACH_STEP_TABS=['概览','计划','检核','陪跑','复测','结案'];
function coachOverview(){
  const L=tkVis();L.forEach(coachPlanOf);const active=L.filter(x=>x.st!=='结案');const st={触发:0,计划:0,到店:0,陪跑:0,复测:0,结案:0};L.forEach(x=>st[x.st]=(st[x.st]||0)+1);
  const done=L.filter(x=>x.post).length;const metrics=L.map(x=>coachProgress(x));
  const flt=(UI.sel&&UI.sel.coachFlt)||'all';
  const shown=L.filter(x=>{
    if(flt==='active')return x.st!=='结案';
    if(flt==='retest')return x.st==='陪跑'||x.st==='复测';
    if(flt==='risk')return x.st!=='结案'&&(!x.owner||x.owner==='-'||!coachEvidenceCheck(x).followOk);
    if(flt==='closed')return x.st==='结案';
    return true;
  });
  const metric=(l,v,h,color)=>'<div class="stat"><div class="l">'+l+'</div><div class="n" '+(color?'style="color:'+color+'"':'')+'>'+v+'</div><div class="hint">'+h+'</div></div>';
  const fltBar=L.length?'<div class="coach-flt">'+[['all','全部 '+L.length],['active','进行中 '+active.length],['retest','陪跑/待复测 '+(st.陪跑+st.复测)],['risk','待补证据/未派人 '+L.filter(x=>x.st!=='结案'&&(!x.owner||x.owner==='-'||!coachEvidenceCheck(x).followOk)).length],['closed','已结案 '+st.结案]].map(f=>'<button type="button" class="kp-view '+(flt===f[0]?'on':'')+'" data-act="coachFlt" data-v="'+f[0]+'">'+f[1]+'</button>').join('')+'</div>':'';
  return srcBar('这页按「学 → 练 → 检 → 用 → 馈」组织入店辅导。工单绑定「门店 × 标准知识点 × 重点顾问」，点击门店卡片进入独立详情页；建议只提示动作，是否推进由辅导人决定。')
   +((UI.role.type==='region'&&!L.length)?'<div class="card" style="border-color:#f3dc9b;background:#fffbf4"><b>当前区域还没有辅导项目</b><div class="hint" style="margin-top:4px">入店辅导来自三个入口：① 项目未达标门店、实操口径异常店或 KP 短板聚集店（见「推荐辅导店」）；② 项目结项时选「转入店辅导」；③ 右上角手动新建。</div></div>':'')
   +'<div class="coach-status">'+COACH_STEPS.map((s,i)=>'<span><b>'+s[0]+'</b><em>'+(st[s[0]]||0)+'</em></span>').join('')+'</div>'
   +'<div class="grid g4" style="margin-bottom:16px">'+metric('进行中',active.length,'另有已结案 '+st.结案+' 个')+metric('待复测',st.陪跑+st.复测,'T+7 周复盘 · T+14 复测')+metric('已有复测',done,'结案前对照三层证据')+metric('平均完成度',metrics.length?Math.round(metrics.reduce((a,b)=>a+b,0)/metrics.length)+'%':'—','按学/练/检/用/馈计算')+'</div>'
   +coachAiHtml()+fltBar
   +(shown.length?'<div class="coach-board">'+shown.map(x=>{const next=coachNext(x);const pct=coachProgress(x);const obsN=coachScopedObs(x).length;const kpN=(x.kps||[]).length;const tgtN=(x.targetMids||[]).length;const diag=coachDiagnosis(x);return '<div class="coach-card" data-act="ticketOpen" data-id="'+x.id+'"><div class="coach-card-h"><div><b>'+esc(x.store)+'</b><span class="tag '+(x.st==='结案'?'ok':x.st==='复测'?'warn':'blue')+'">'+x.st+'</span></div><button class="link" data-act="ticketOpen" data-id="'+x.id+'">打开详情 →</button></div>'+coachMetricRow(x)+'<div class="coach-evidence">'+esc(x.trig||'目标未达成')+' · '+esc(x.goal||'')+'</div><div class="coach-meta-pills"><span class="tag pri">主攻 · '+esc(diag.dimName)+'</span><span class="tag">KP '+kpN+' 个</span><span class="tag">重点 '+tgtN+' 人</span><span class="tag '+(obsN?'blue':'')+'">打卡 '+obsN+' 条</span></div><div class="coach-next"><span class="coach-next-t">下一步</span><b>'+esc(next.t)+'</b><span>'+esc(next.d)+'</span>'+(next.act?'<button class="btn sm pri" data-act="'+next.act+'" data-id="'+x.id+'">'+next.label+'</button>':'')+'</div><div class="coach-progress"><i style="width:'+pct+'%"></i><span>完成度 '+pct+'%</span></div><div class="coach-card-f">'+(x.owner&&x.owner!=='-'?'辅导人 '+esc(x.owner):'<span class="tag warn">未派辅导人</span>')+(x.storeMentor?' · 导师 '+esc(x.storeMentor):'')+'<span class="hint">'+esc(x.src)+(x.feedback&&x.feedback.length?' · 反馈 '+x.feedback.length+' 条':'')+'</span></div></div>'}).join('')+'</div>':'<div class="card"><div class="empty">'+(L.length?'当前筛选下没有辅导项目。':'还没有辅导项目。先从「推荐辅导店」发现一家，或从项目结项「转入店辅导」生成。')+'</div>'+(L.length?'<button class="btn" data-act="coachFlt" data-v="all">查看全部</button>':'<button class="btn pri" data-act="tab" data-k="coach" data-v="推荐辅导店">看推荐辅导店</button>')+'</div>');
}
function coachRec(){
  const rec=recStores();
  return srcBar('推荐店综合三类信号自动识别：① 效果追踪中未达标门店；② 实操口径异常店（主管打卡全过但 AI 演练偏低）；③ 同一 P0 知识点多人未胜任的短板聚集店。推荐只说明“值得看”，是否辅导由人决定。')
   +(rec.length?'<div class="tw"><table class="t"><tr><th>门店</th><th>触发信号</th><th>推荐分</th><th>推荐理由</th><th>操作</th></tr>'+rec.map(r=>'<tr><td><b>'+esc(r.store)+'</b></td><td>'+(r.tags||['项目未达标']).map(t=>'<span class="tag '+(t==='口径异常'?'err':t==='KP聚集短板'?'warn':'blue')+'">'+esc(t)+'</span>').join(' ')+'</td><td><div style="display:flex;align-items:center;gap:8px"><div class="bar" style="width:90px"><i style="width:'+r.score+'%"></i></div>'+r.score+'</div></td><td style="white-space:normal">'+r.why.map(esc).join('；')+'</td><td>'+(S.tickets.some(x=>x.store===r.store&&x.st!=='结案')?'<span class="hint">已有进行中辅导</span>':'<button class="btn sm pri" data-act="mkTicket" data-s="'+esc(r.store)+'" data-p="'+esc(r.proj||'')+'">发起辅导</button>')+'</td></tr>').join('')+'</table></div>':'<div class="card"><div class="empty">暂无推荐辅导店。需要有项目进入「评估中」、实操口径异常或关键知识点多人未胜任。</div><button class="btn" data-act="go" data-p="projects">去学习项目</button></div>');
}
function pgCoach(){
  const tabs=coachTabs();const t=curTab('coach',tabs);let b='';
  if(t==='辅导总览')b=coachOverview();else b=coachRec();
  return '<div class="ph"><h2>入店辅导 <span class="hint" style="font-weight:400">从发现门店问题到效果回来，按「学 → 练 → 检 → 用 → 馈」走完一个辅导项目</span></h2><div><button class="btn pri" data-act="coachNewManual">+ 新建辅导项目</button></div></div>'+tabsH('coach',tabs)+b;
}
function coachFastPanel(x,tab){
  coachPlanOf(x);const m=coachMetricOf(x);const diag=coachDiagnosis(x);const rx=coachPrescribe(x);
  const wl=coachWeakLearners(x);const tgtSet=new Set(x.targetMids||[]);
  const kq=((UI.sel&&UI.sel.coachKpQ)||'').trim().toLowerCase();
  if(tab==='任务单'){
    const actKps=(S.kps||[]).filter(k=>k.st==='启用');
    const filtKps=actKps.filter(k=>!kq||(k.name+' '+(k.code||'')+' '+(k.group||'')).toLowerCase().includes(kq));
    const selSet=new Set(x.kps||[]);
    const orderedKps=filtKps.slice().sort((a,b)=>(selSet.has(b.id)?1:0)-(selSet.has(a.id)?1:0));
    const showKps=kq?orderedKps.slice(0,24):orderedKps.slice(0,12);
    const focusStaff=wl.filter(w=>tgtSet.has(w.mid));
    const shownStaff=focusStaff.length?focusStaff:wl.slice(0,3);
    const kpChips=(x.kps||[]).map(id=>{const k=kp(id);return k?'<a class="tag pri" data-act="kcJumpKp" data-id="'+k.id+'" style="cursor:pointer">'+esc(k.name)+'</a>':''}).filter(Boolean).join('');
    const staffEvidence=shownStaff.length?'<div class="coach-adv-list">'+shownStaff.map(w=>{
      const v5Info=w.v5?'V6 '+w.v5Cap+'分'+(w.v5Low?' · 最弱「'+esc(w.v5Low.dname||w.v5Low.name||w.v5Low.dk||'')+'」'+w.v5Low.score+'分':''):esc(w.status5);
      const redTag=w.v5&&(w.v5.r1Cnt||w.v5.r4Cnt)?' <span class="tag err">'+(w.v5.r1Cnt?'R1智驾×'+w.v5.r1Cnt:'R4承诺×'+w.v5.r4Cnt)+'</span>':'';
      const audioTip=(w.v5Err?'<div class="coach-adv-audio"><b>《手册v0.1》'+(w.v5Err.redLine?esc(w.v5Err.redLine):esc(w.v5Err.module||'错题'))+'：</b>'+esc(w.v5Err.missingAction||w.v5Err.summary||w.v5Err.evidence||'')+'</div>':'')+(w.v5Case?'<div class="coach-adv-audio"><b>'+esc(w.v5Case.score)+'分坏录音'+(w.v5Case.car?'（'+esc(w.v5Case.car)+'）':'')+'：</b>'+esc(w.v5Case.reason)+'</div>':(!w.v5Err?'<div class="hint" style="margin-top:2px">待巩固 KP '+w.weakKps.length+' 个 · 实操打卡 '+w.obsN+' 条</div>':''));
      return '<div class="coach-adv-card"><div class="coach-adv-h"><b>'+esc(w.name)+'</b><div><span class="tag '+(w.v5Cap!=null&&w.v5Cap<60?'err':'warn')+'">'+v5Info+'</span>'+redTag+'</div></div>'+audioTip+'</div>';
    }).join('')+'</div>':'<div class="hint">当前门店暂无在册顾问明细，将按门店级目标推进。</div>';
    const quickCard='<div class="card coach-quick-card"><div class="coach-quick-h"><div><h3>① 进店任务单 <span class="tag pri">系统已按「'+esc(diag.dimName)+'」短板配好默认方案</span></h3><div class="hint">进店前 30 秒核对「打哪 1 个短板、带哪几个人、听哪条坏录音、找谁做同店导师」，点一下直接下发练前任务并进入陪跑。</div></div><span class="tag ok">T+14 复测 '+esc(coachRetestDate(x))+'</span></div>'
      +'<div class="coach-quick-grid">'
      +'<div><span>主攻短板与知识点</span><b>'+esc(diag.dimName)+'</b><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">'+(kpChips||'<span class="hint">待选知识点</span>')+'</div></div>'
      +'<div><span>标尺目标与到店日</span><b>'+esc(m.name)+' '+esc(x.pre==null?'—':x.pre+'%')+' → '+esc(m.target||diag.benchTarget)+'</b><small class="hint" style="margin-top:2px">'+esc(diag.benchNote)+' · 到店 '+esc(x.visitDate||today)+'</small></div>'
      +'<div><span>同店带教导师</span><b>'+esc(x.storeMentor||(diag.mentor&&diag.mentor.name)||'本店店长 / 主管')+'</b><small class="hint" style="margin-top:2px">'+esc((diag.mentor&&diag.mentor.reason)||'负责进店期间每日开口点检与早会带教')+'</small></div>'
      +'<div><span>推荐示范话术 / 演练</span><b>'+(rx.contents.length?rx.contents.slice(0,2).map(c=>'<a class="link" data-act="cView" data-id="'+c.id+'">'+esc(c.title)+'</a>').join(' · '):'按主攻 KP 匹配标准示范话术')+'</b><small class="hint" style="margin-top:2px">默认学/练：'+esc(diag.learnNames.join('、'))+' / '+esc(diag.practiceNames.join('、'))+'</small></div>'
      +'</div>'
      +'<div style="margin-bottom:10px"><div style="font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--ink2)">重点顾问与实测证据（共 '+shownStaff.length+' 人，进店直奔这些人听录音、盯开口）</div>'+staffEvidence+'</div>'
      +'<div class="coach-quick-acts"><button class="btn pri" data-act="coachQuickStart" data-id="'+x.id+'">'+(coachStepIndex(x.st)>=2?'确认更新并同步定向补学':'确认方案并下发练前任务 ›')+'</button><button class="btn" data-act="tPlanSave" data-id="'+x.id+'">仅保存微调</button></div></div>';
    const kpBox='<div class="card"><h3>调整关联知识点 <span class="hint">支持搜索全部 '+actKps.length+' 个 KP</span></h3>'
      +'<div class="coach-kp-bar"><input id="coach_kp_q" type="text" value="'+esc(UI.sel.coachKpQ||'')+'" placeholder="搜知识点名称 / 编号…" oninput="A.coachKpSearch(this)" data-id="'+x.id+'">'+(kq?'<button class="btn sm" data-act="coachKpClr" data-id="'+x.id+'">清除</button>':'')+'<span class="hint">显示 '+showKps.length+' / '+filtKps.length+'</span></div>'
      +'<div style="display:flex;gap:6px;flex-wrap:wrap">'+showKps.map(k=>{const on=selSet.has(k.id);return '<label class="tag '+(on?'pri':'')+'" style="cursor:pointer;padding:3px 10px"><input type="checkbox" style="display:none" data-wc="coachToggleKp" data-id="'+x.id+'" value="'+k.id+'" '+(on?'checked':'')+'>'+(on?'✓ ':'+ ')+esc(k.name)+'</label>'}).join('')+'</div></div>';
    const staffBox='<div class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px"><h3 style="margin:0">调整重点辅导顾问</h3><button class="btn sm" data-act="coachDispatchRem" data-id="'+x.id+'">单独派发定向补学</button></div>'
      +(wl.length?'<div class="coach-target-list">'+wl.map(w=>{const on=tgtSet.has(w.mid);const cls=w.status5==='已胜任'?'ok':w.status5==='会背待验证'?'blue':'warn';return '<label class="coach-target-item '+(on?'on':'')+'"><input type="checkbox" data-wc="coachToggleMid" data-id="'+x.id+'" value="'+esc(w.mid)+'" '+(on?'checked':'')+'><b>'+esc(w.name)+'</b><span class="tag '+cls+'">'+(w.v5Cap!=null?'V6 '+w.v5Cap+'分':esc(w.status5))+'</span></label>'}).join('')+'</div>':'<div class="hint">暂无可选顾问</div>')+'</div>';
    const targetEdit='<div class="coach-two"><div class="card"><h3>微调学 / 练主题</h3>'+COACH_LEARN.map(r=>{const on=(x.learn||[]).some(y=>y.name===r[0]&&y.on);return '<label class="coach-check"><input type="checkbox" data-wc="coachLearn" data-id="'+x.id+'" value="'+esc(r[0])+'" '+(on?'checked':'')+'><div><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></div></label>'}).join('')
      +'<div style="border-top:1px dashed var(--bd);margin:8px 0"></div>'
      +COACH_PRACTICE.map(r=>{const on=(x.practice||[]).some(y=>y.name===r[0]&&y.on);return '<label class="coach-check"><input type="checkbox" data-wc="coachPractice" data-id="'+x.id+'" value="'+esc(r[0])+'" '+(on?'checked':'')+'><div><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></div></label>'}).join('')+'</div>'
      +'<div class="card"><h3>目标与到店日期微调</h3><div class="coach-target"><div><label>主指标</label><b>'+esc(m.name)+'</b></div><div><label>辅导前</label><b>'+esc(x.pre==null?'—':x.pre+'%')+'</b></div><div><label>标尺目标</label><input id="coach_goal" data-id="'+x.id+'" value="'+esc(x.goalTarget||m.target||diag.benchTarget)+'" placeholder="如 '+esc(diag.benchTarget)+'"></div></div>'
      +'<div class="coach-assist"><span>智能标尺：'+esc(diag.benchNote)+'</span><button class="btn sm" data-act="coachGoalSuggest" data-id="'+x.id+'">采用推荐标尺</button></div>'
      +'<div style="margin-top:12px">'+coachSopHtml(x)+'</div></div></div>';
    const tuneFold='<details class="coach-fold"'+(kq||UI.sel.coachVisitEditId===x.id?' open':'')+'><summary>展开可选微调：更换知识点、增减重点顾问、调整学练项与到店日期 ▾</summary><div class="coach-fold-b">'+kpBox+staffBox+targetEdit+'</div></details>';
    return quickCard+tuneFold;
  }
  if(tab==='陪跑'){
    const allObs=coachStoreObs(x);const scopedObs=coachScopedObs(x);
    const obsMode=(UI.sel&&UI.sel.coachObsScope)||'all';
    const obs=obsMode==='scoped'?scopedObs:allObs;
    const focusStaff=wl.filter(w=>tgtSet.has(w.mid));
    const spotList=focusStaff.length?focusStaff:wl.slice(0,4);
    const sp=coachSpotProgress(x);
    const sc=x.spotChecks||{};
    const remCnt=(S.tasks||[]).filter(t=>t.fromCoachId===x.id).length;
    const remDone=(S.tasks||[]).filter(t=>t.fromCoachId===x.id&&['已复测','已关闭'].includes(t.state)).length;
    const tl=coachThreeLayer(x);
    const spotCard='<div class="card coach-quick-card"><div class="coach-quick-h"><div><h3>② 在店重点顾问实操点检（砍掉 PC 繁琐检核表）</h3><div class="hint">站门店现场陪跑，只盯锁定的人和主攻短板：每人点选一次结果即可，或直接用手机端「30 秒实操打卡」同步。</div></div><span class="tag '+(sp.checked||allObs.length>=2?'ok':'blue')+'">已点检 '+sp.checked+' / '+spotList.length+' 人 · 手机打卡 '+allObs.length+' 条</span></div>'
      +(spotList.length?'<div class="coach-adv-list">'+spotList.map(w=>{
        const rec=sc[w.mid];
        const statusTag=rec?'<span class="tag '+(rec.status==='已开口过关'?'ok':'warn')+'">'+esc(rec.status)+' · '+esc(rec.at)+'</span>':'<span class="tag">待现场点检</span>';
        const tip=w.v5Case?'丢分点：'+esc(w.v5Case.reason):'主攻：'+((x.kps||[]).slice(0,2).map(id=>(kp(id)||{}).name).filter(Boolean).join('、')||diag.dimName);
        return '<div class="coach-spot-row"><div class="coach-spot-info"><div class="coach-adv-h"><b>'+esc(w.name)+'</b>'+statusTag+'</div><div class="hint">'+tip+'</div></div>'
          +'<div class="coach-spot-acts"><button class="btn sm '+(rec&&rec.status==='已开口过关'?'pri':'')+'" data-act="coachSpotMark" data-id="'+x.id+'" data-mid="'+esc(w.mid)+'" data-v="已开口过关">✓ 已开口过关</button><button class="btn sm '+(rec&&rec.status==='需二次带练'?'warn':'')+'" data-act="coachSpotMark" data-id="'+x.id+'" data-mid="'+esc(w.mid)+'" data-v="需二次带练">↻ 需二次带练</button></div></div>';
      }).join('')+'</div>':'<div class="hint">暂无锁定重点顾问，请用右侧手机端 30 秒实操打卡记录门店现场表现。</div>')
      +'<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px dashed #eedbc4">'
      +'<span class="hint">手机端 30 秒实操打卡：全店 <b>'+allObs.length+'</b> 条（本次 KP '+scopedObs.length+' 条）'+(allObs.length>=2?' · 已满足 2 条自动推进陪跑':'')+'</span>'
      +'<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="kp-view '+(obsMode==='scoped'?'on':'')+'" data-act="coachObsScope" data-id="'+x.id+'" data-v="scoped">仅本次KP</button><button type="button" class="kp-view '+(obsMode==='all'?'on':'')+'" data-act="coachObsScope" data-id="'+x.id+'" data-v="all">全店全部</button><button class="btn sm pri" data-act="coachGoObs" data-id="'+x.id+'" data-store="'+esc(x.store)+'">去手机端 30 秒打卡 ›</button></div></div>'
      +(obs.length?'<div class="tw" style="margin-top:8px"><table class="t"><tr><th>顾问</th><th>实战场景</th><th>表现</th><th>备注</th><th>观察人</th></tr>'+obs.slice(-4).reverse().map(o=>'<tr><td><b>'+esc(pp(o.mid).name||o.mid)+'</b></td><td>'+esc((kp(o.kpId)||{}).name||o.kpId)+'</td><td><span class="tag '+(o.grade==='独立完成'?'ok':o.grade==='未完成'?'err':'warn')+'">'+esc(o.grade)+'</span></td><td class="hint">'+esc(o.voiceNote||'—')+'</td><td class="hint">'+esc(o.observerName||'')+' · '+esc(o.at||o.ts||'')+'</td></tr>').join('')+'</table></div>':'')
      +'</div>';
    const feedCard='<div class="card"><div class="coach-quick-h"><div><h3>陪跑轻动态流 <span class="hint">补学核销与现场纠偏统一一条时间轴，不强填日/周/月三段表</span></h3></div><span class="tag blue">建议复测 '+esc(coachRetestDate(x))+'</span></div>'
      +'<div class="coach-ev3" style="margin-bottom:10px">'
      +'<div class="coach-ev3-item"><span>定向补学核销</span><b>'+(remCnt?remDone+' / '+remCnt+' 已核销':'未派发/免补学')+'</b><small>到店确认方案时已同步派发</small></div>'
      +'<div class="coach-ev3-item"><span>实操打卡 / 点检</span><b>'+tl.practice.total+' 打卡 · '+sp.passed+' 过关</b><small>'+(tl.practice.rate!=null?'独立完成率 '+tl.practice.rate+'%':'继续现场带练中')+'</small></div>'
      +'<div class="coach-ev3-item"><span>带教纠偏记录</span><b>'+(x.feedback||[]).length+' 条</b><small>随手记一句即可</small></div></div>'
      +'<div class="coach-quick-fb"><input id="coach_quick_fb" placeholder="随手记 1 句现场带教/早会抽查情况（如：陈杰安全卖点已补齐，再盯 3 天试驾）" data-id="'+x.id+'"><button class="btn pri" data-act="coachQuickFb" data-id="'+x.id+'">记入动态</button></div>'
      +((x.feedback||[]).length?'<div class="coach-feed-list" style="margin-top:8px">'+x.feedback.slice().reverse().slice(0,6).map(f=>'<div class="coach-feed"><span class="tag '+(f.kind==='点检'?'ok':f.kind==='日'?'blue':f.kind==='周'?'pri':'warn')+'">'+esc(f.kind)+'</span><div><b>'+esc(f.title||'')+'</b>'+(f.text&&f.text!==f.title?'<div class="hint">'+esc(f.text)+'</div>':'')+'</div><small>'+esc(f.t)+'</small></div>').join('')+'</div>':'')
      +'<div class="coach-actions"><span id="coach_go_hint" class="hint" style="margin-right:auto">'+(sp.checked>0||allObs.length>=2?'<span class="tag ok">已有在店点检/实操留痕 · 可推进复测收口</span>':'<span class="tag warn">建议先点选至少 1 位顾问过关情况或记 1 句带教动态</span>')+'</span><button class="btn pri" data-act="tRetest" data-id="'+x.id+'">进入复测与收口 ›</button></div></div>';
    const preDone=(x.checks.pre||[]).filter(r=>r.done).length;const duringDone=(x.checks.during||[]).filter(r=>r.done).length;
    const legacyFold='<details class="coach-fold"><summary>备选：需要督导检查时展开传统 PC 11 项检核清单（'+preDone+'+'+duringDone+' 项）▾</summary><div class="coach-fold-b">'
      +'<div class="coach-two"><div class="card"><h3>入店前检核</h3>'+(x.checks.pre||[]).map((r,i)=>'<label class="coach-check"><input type="checkbox" data-wc="coachCheck" data-id="'+x.id+'" data-phase="pre" data-i="'+i+'" '+(r.done?'checked':'')+'><div><b>'+esc(r.name)+'</b><span>'+esc(r.detail)+'</span></div></label>').join('')+'</div>'
      +'<div class="card"><h3>辅导中检核</h3>'+(x.checks.during||[]).map((r,i)=>'<label class="coach-check"><input type="checkbox" data-wc="coachCheck" data-id="'+x.id+'" data-phase="during" data-i="'+i+'" '+(r.done?'checked':'')+'><div><b>'+esc(r.name)+'</b><span>'+esc(r.detail)+'</span></div></label>').join('')+'</div></div>'
      +'<div class="card"><h3>督导文字记录</h3><textarea class="w" id="coach_note" data-id="'+x.id+'" oninput="A.coachNote(this)" onchange="A.coachNote(this)" placeholder="补充督导文字说明">'+esc(x.note||'')+'</textarea><div class="coach-actions"><button class="btn sm" data-act="tGoSave" data-id="'+x.id+'">按传统清单保存检核</button></div></div></div></details>';
    return spotCard+feedCard+legacyFold;
  }
  if(tab==='复测'){
    const done=x.post;const pre=x.pre==null?0:+x.pre;const tl=coachThreeLayer(x);
    const delta=done?+(+done.value-pre).toFixed(1):null;
    const pullInfo=coachPullPostVal(x);
    const attr=coachAttitudeVsContent(x,tl);
    const closedBanner=x.st==='结案'?'<div class="card" style="border-color:#a6e3c9;background:#f4fcf8"><div class="coach-quick-h"><div><h3 style="color:#0b6b45">✓ 本次辅导已结案：'+esc(x.closeRes||'已完成')+'</h3><div class="hint">'+esc(x.closeWhy||'')+'</div></div>'+(x.topicId?'<span class="tag ok">已沉淀课题 '+esc(x.topicId)+'</span>':'')+'</div></div>':'';
    const sp=coachSpotProgress(x);
    const pracMain=tl.practice.rate!=null?tl.practice.rate+'% 独立完成':(sp.checked?sp.passed+' / '+sp.total+' 现场点检过关':'暂无打卡与点检');
    const pracSub='30 秒打卡 '+tl.practice.total+' 条 · 现场点检 '+sp.checked+'/'+Math.max(sp.total,tl.practice.midsN)+' 人';
    const ev3='<div class="card"><h3>③ 三层证据与自动归因 <span class="hint">系统自动比对知识掌握、在店实操与业务结果，帮老师看清是态度问题还是话术问题</span></h3><div class="coach-ev3">'
      +'<div class="coach-ev3-item"><span>① 知识层（目标 KP）</span><b>'+(tl.knowledge.passRate!=null?tl.knowledge.passRate+'% 理论达标':'待同步测评')+'</b><small>'+(tl.knowledge.avg!=null?'均分 '+tl.knowledge.avg+' · 胜任率 '+tl.knowledge.compRate+'%':'覆盖 '+tl.knowledge.midsN+' 位重点顾问')+'</small></div>'
      +'<div class="coach-ev3-item"><span>② 实战层（点检与 30 秒打卡）</span><b>'+pracMain+'</b><small>'+pracSub+'</small></div>'
      +'<div class="coach-ev3-item"><span>③ 业务层（主指标对照）</span><b>'+(delta!=null?(delta>=0?'+':'')+delta+'pt':'待拉取 / 填写复测值')+'</b><small>辅导前 '+esc(pre+'%')+' · 建议复测 '+esc(coachRetestDate(x))+'</small></div>'
      +'</div>'+(attr?'<div class="coach-attr '+attr.kind+'"><i class="coach-attr-ic">'+(attr.kind==='ok'?'✓':'!')+'</i><div><strong>'+esc(attr.label)+'：</strong>'+esc(attr.desc)+'</div></div>':'')+'</div>';
    const onePageClose='<div class="card coach-quick-card"><div class="coach-quick-h"><div><h3>一页完成复测并结案 <span class="hint">不用跳第 6 个「结案」页：拉取/填入 1 个复测值，选结论并保存即直接结案</span></h3></div>'+(pullInfo?'<button class="btn sm pri" data-act="coachPullPost" data-id="'+x.id+'">⚡ 一键拉取实测值 ('+pullInfo.val+'%)</button>':'<span class="tag ok">预计 30 秒</span>')+'</div>'+coachMetricRow(x)
      +'<div class="coach-retest" style="margin:10px 0"><div><label>辅导前</label><b>'+esc(pre+'%')+'</b></div><div><label>复测值</label><input id="coach_post" type="number" step="0.1" value="'+esc(done?done.value:'')+'" data-pre="'+pre+'" oninput="A.coachPostPreview(this)" placeholder="'+(pullInfo?'点上方自动拉取或手填 (%)':'请输入复测值 (%)')+'"></div><div><label>变化</label><b id="coach_post_delta" class="'+(delta==null?'':delta>=0?'coach-up':'coach-down')+'">'+(delta==null?'待填写':(delta>=0?'+':'')+delta+'pt')+'</b></div></div>'
      +'<div class="fld"><label>最终结论</label><select id="coach_fast_res">'+['有效，复制到其他门店','部分有效，继续巩固','无效，调整方案','暂不结案'].map(o=>'<option '+(x.closeRes===o?'selected':'')+'>'+o+'</option>').join('')+'</select></div>'
      +'<div class="fld"><label>一句话复盘与下一步</label><textarea id="coach_next" placeholder="例：把同店导师的安全示范放进早会；未开口顾问纳入下周店长周报重点点名">'+esc((done&&done.next)||x.closeWhy||'')+'</textarea></div>'
      +'<div class="fld"><label><input type="checkbox" id="coach_fast_sink" '+(x.topicId?'checked disabled':'checked')+'> 结案时把好做法同步沉淀到课题池'+(x.topicId?'（已沉淀到 '+esc(x.topicId)+'）':'')+'</label></div>'
      +'<div class="coach-actions"><button class="btn" data-act="coachPostSave" data-id="'+x.id+'">仅保存复测（延长观察）</button><button class="btn pri" data-act="coachRetestAndClose" data-id="'+x.id+'">'+(x.st==='结案'?'更新复测与结案结论':'保存复测并直接结案')+'</button></div></div>';
    return closedBanner+ev3+onePageClose;
  }
  return '';
}
function coachPanel(x,tab){
  coachPlanOf(x);const m=coachMetricOf(x);
  const isPage=coachIsPageMode();
  const foldAttr=isPage?'':' open';
  if(tab==='计划'){
    const actKps=(S.kps||[]).filter(k=>k.st==='启用');
    const kq=((UI.sel&&UI.sel.coachKpQ)||'').trim().toLowerCase();
    const filtKps=actKps.filter(k=>!kq||(k.name+' '+(k.code||'')+' '+(k.group||'')).toLowerCase().includes(kq));
    const selSet=new Set(x.kps||[]);
    const orderedKps=filtKps.slice().sort((a,b)=>(selSet.has(b.id)?1:0)-(selSet.has(a.id)?1:0));
    const showKps=kq?orderedKps.slice(0,24):orderedKps.slice(0,14);
    const wl=coachWeakLearners(x);
    const tgtSet=new Set(x.targetMids||[]);
    const rx=coachPrescribe(x);
    const selKpNames=(x.kps||[]).map(id=>(kp(id)||{}).name).filter(Boolean);
    const selStaffNames=wl.filter(w=>tgtSet.has(w.mid)).map(w=>w.name);
    const quickPlan='<div class="card coach-quick-card"><div class="coach-quick-h"><div><h3>出发前确认（系统已按短板配好默认方案）</h3><div class="hint">无需逐项填表：核对下面 4 项没问题，点一下直接出发并同步下发定向补学。</div></div><span class="tag ok">预计 30 秒</span></div>'
      +'<div class="coach-quick-grid">'
      +'<div><span>① 重点知识点</span><b>'+(selKpNames.length?esc(selKpNames.join('、')):'待选知识点')+'</b></div>'
      +'<div><span>② 重点带教顾问</span><b>'+(selStaffNames.length?esc(selStaffNames.join('、'))+'（'+selStaffNames.length+' 人）':'门店全员 / 待指定')+'</b></div>'
      +'<div><span>③ 目标与复测日</span><b>'+esc(m.name)+' '+esc(x.pre==null?'—':x.pre+'%')+' → '+esc(m.target||'+5pt（起步）')+' · T+14：'+esc(coachRetestDate(x))+'</b></div>'
      +'<div><span>④ 推荐带去素材</span><b>'+(rx.contents.length?esc(rx.contents.slice(0,2).map(c=>c.title).join(' / ')):'按关联知识点自动匹配主讲解')+'</b></div>'
      +'</div>'
      +'<div class="coach-quick-acts"><button class="btn pri" data-act="coachQuickStart" data-id="'+x.id+'">'+(coachStepIndex(x.st)>=2?'确认更新并同步定向补学':'确认方案，出发（同步派发定向补学）')+'</button><button class="btn" data-act="tPlanSave" data-id="'+x.id+'">'+(coachStepIndex(x.st)>=2?'仅保存计划修改':'保存计划，开始到店')+'</button></div></div>';
    const kpBox='<div class="card"><h3>关联标准知识点 <span class="hint">支持检索全部 '+actKps.length+' 个启用知识点，和知识库与手机端实操打通</span></h3>'
      +'<div class="coach-kp-bar"><input id="coach_kp_q" type="text" value="'+esc((UI.sel&&UI.sel.coachKpQ)||'')+'" placeholder="搜全部知识点名称 / 编号 / 领域…" oninput="A.coachKpSearch(this)" data-id="'+x.id+'">'+(kq?'<button class="btn sm" data-act="coachKpClr" data-id="'+x.id+'">清除</button>':'')+'<span class="hint">显示 '+showKps.length+' / '+filtKps.length+' 个</span></div>'
      +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">'
      +showKps.map(k=>{const on=selSet.has(k.id);return '<label class="tag '+(on?'pri':'')+'" style="cursor:pointer;padding:3px 10px"><input type="checkbox" style="display:none" data-wc="coachToggleKp" data-id="'+x.id+'" value="'+k.id+'" '+(on?'checked':'')+'>'+(on?'✓ ':'+ ')+esc(k.name)+'</label>'}).join('')
      +'</div>'
      +((x.kps||[]).length?'<div class="hint">已选 '+(x.kps||[]).length+' 个：'+x.kps.map(id=>{const k=kp(id);return k?'<a class="link" data-act="kcJumpKp" data-id="'+k.id+'" onclick="closeDlg()">'+esc(k.name)+'</a>':''}).filter(Boolean).join('、')+'</div>':'<div class="hint">点击上方标签关联知识点</div>')
      +'</div>';
    const staffBox='<div class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px"><h3 style="margin:0">本店重点辅导名单 <span class="hint">按已选 KP 自动识别薄弱顾问；店长配合跟进</span></h3><button class="btn sm" data-act="coachDispatchRem" data-id="'+x.id+'">给勾选顾问派发定向补学</button></div>'
      +(wl.length?'<div class="coach-target-list">'+wl.map(w=>{const on=tgtSet.has(w.mid);const cls=w.status5==='已胜任'?'ok':w.status5==='会背待验证'?'blue':'warn';return '<label class="coach-target-item '+(on?'on':'')+'"><input type="checkbox" data-wc="coachToggleMid" data-id="'+x.id+'" value="'+esc(w.mid)+'" '+(on?'checked':'')+'><b>'+esc(w.name)+'</b><span class="tag '+cls+'">'+esc(w.status5)+'</span><span class="hint">待巩固 KP '+w.weakKps.length+' · 已打卡 '+w.obsN+'</span></label>'}).join('')+'</div>'
      :'<div class="hint">演示名单中暂未匹配到「'+esc(x.store)+'」的顾问，可直接按门店级目标推进。</div>')
      +'</div>';
    const advPlan='<details class="coach-fold"'+(kq||UI.sel.coachPlanOpen||!isPage?' open':'')+'><summary>展开微调：知识点、重点顾问、学/练勾选项与目标设置 ▾</summary><div class="coach-fold-b">'
      +coachPrescribeHtml(x)+kpBox+staffBox+'<div class="coach-two"><div class="card"><h3>学：到店教什么 <span class="hint">只选门店真正需要的</span></h3>'+COACH_LEARN.map((r,i)=>{const on=(x.learn||[]).some(y=>y.name===r[0]&&y.on);return '<label class="coach-check"><input type="checkbox" data-wc="coachLearn" data-id="'+x.id+'" value="'+esc(r[0])+'" '+(on?'checked':'')+'><div><b>'+esc(r[0])+'</b><span>'+esc(r[2])+'</span></div></label>'}).join('')+'</div>'
      +'<div class="card"><h3>练：让门店伙伴练什么 <span class="hint">按短板选，不贪多</span></h3>'+COACH_PRACTICE.map(r=>{const on=(x.practice||[]).some(y=>y.name===r[0]&&y.on);return '<label class="coach-check"><input type="checkbox" data-wc="coachPractice" data-id="'+x.id+'" value="'+esc(r[0])+'" '+(on?'checked':'')+'><div><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></div></label>'}).join('')+'</div></div>'
      +'<div class="card"><h3>辅导目标 <span class="hint">先锁定一个主指标，后面复测才有对照</span></h3><div class="coach-target"><div><label>主指标</label><b>'+esc(m.name)+'</b></div><div><label>辅导前</label><b>'+esc(x.pre==null?'—':x.pre+'%')+'</b></div><div><label>目标</label><input id="coach_goal" data-id="'+x.id+'" value="'+esc(x.goalTarget||m.target||'')+'" placeholder="如 +5pt 或 70%"></div></div><div class="coach-assist"><span>不知道目标怎么定？</span><span class="hint">可参考同城优秀店或项目目标；Demo 中建议 +3~5pt 作为可验证的起步目标。</span><button class="btn sm" data-act="coachGoalSuggest" data-id="'+x.id+'">用 +5pt 起步目标</button></div><div class="hint" style="margin-top:6px">'+esc(m.formula)+'；复测时只对比这个指标，不拿多个数混在一起下结论。</div></div>'
      +'</div></details>';
    const sopFold='<details class="coach-fold"'+(UI.sel.coachVisitEditId===x.id||!isPage?' open':'')+'><summary>展开查看：3 大核心里程碑、改到店日期与可选自查清单 ▾</summary><div class="coach-fold-b">'+coachSopHtml(x)+'</div></details>';
    return quickPlan+advPlan+sopFold;
  }
  if(tab==='检核'){
    const preDone=(x.checks.pre||[]).filter(r=>r.done).length;const duringDone=(x.checks.during||[]).filter(r=>r.done).length;
    const allObs=coachStoreObs(x);const scopedObs=coachScopedObs(x);
    const obsMode=(UI.sel&&UI.sel.coachObsScope)||'all';
    const obs=obsMode==='scoped'?scopedObs:allObs;
    const obsReady=allObs.length>=2;
    const goReady=obsReady||(duringDone>=2&&!!(x.note||'').trim());
    const goBtnTxt=coachStepIndex(x.st)>=3?'保存检核与记录':'完成到店，进入陪跑';
    const obsCard='<div class="card coach-quick-card"><div class="coach-quick-h"><div><h3>本店手机端 30 秒实操打卡记录 <span class="tag '+(obsReady?'ok':'blue')+'">本次KP '+scopedObs.length+' / 全店 '+allObs.length+' 条</span></h3><div class="hint">展厅站着带教不用填电脑表：用手机完成 <b>≥2 条 30 秒实操打卡</b>，系统自动判定到店完成并推进到「陪跑」。</div></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><button type="button" class="kp-view '+(obsMode==='scoped'?'on':'')+'" data-act="coachObsScope" data-id="'+x.id+'" data-v="scoped">仅本次KP ('+scopedObs.length+')</button><button type="button" class="kp-view '+(obsMode==='all'?'on':'')+'" data-act="coachObsScope" data-id="'+x.id+'" data-v="all">全店全部 ('+allObs.length+')</button><button class="btn pri" data-act="coachGoObs" data-id="'+x.id+'" data-store="'+esc(x.store)+'">去手机端补记 30 秒打卡 ›</button></div></div>'
      +(obs.length?'<div class="tw" style="margin-top:8px"><table class="t"><tr><th>顾问</th><th>实战场景/知识点</th><th>表现结果</th><th>备注</th><th>观察人 / 日期</th></tr>'+obs.slice(-5).reverse().map(o=>'<tr><td><b>'+esc(pp(o.mid).name||o.mid)+'</b></td><td>'+esc((kp(o.kpId)||{}).name||o.kpId)+'</td><td><span class="tag '+(o.grade==='独立完成'?'ok':o.grade==='未完成'?'err':'warn')+'">'+esc(o.grade)+'</span></td><td class="hint">'+esc(o.voiceNote||'—')+'</td><td class="hint">'+esc(o.observerName||'')+' · '+esc(o.at||o.ts||'')+'</td></tr>').join('')+'</table></div>'
      :'<div class="hint" style="margin-top:6px">'+(obsMode==='scoped'&&allObs.length?'本次目标 KP 暂无打卡记录，可切到「全店全部」查看历史记录，或点右侧按钮直接预填本次 KP 去手机端补记。':'这家店还没有手机端实操打卡记录；现场带教时直接用零售通「30 秒极简实操打卡」录入，满 2 条即自动推进到陪跑。')+'</div>')
      +'<div class="coach-actions" style="margin-top:10px"><span id="coach_go_hint" class="hint" style="margin-right:auto">'+(obsReady?'<span class="tag ok">已达 2 条实操打卡 · 免填 PC 检核表，可直接进入陪跑</span>':goReady?'<span class="tag ok">可以进入陪跑</span>':'<span class="tag warn">手机打卡 ≥2 条（或下方 PC 检核 2 项 + 写 1 条记录）即可进入陪跑</span>')+'</span><button class="btn pri" data-act="tGoSave" data-id="'+x.id+'">'+goBtnTxt+'</button></div></div>';
    const pcFold='<details class="coach-fold"'+foldAttr+'><summary>展开可选：PC 现场检核清单（入店前 '+preDone+'/'+(x.checks.pre||[]).length+' · 辅导中 '+duringDone+'/'+(x.checks.during||[]).length+'）与文字记录 ▾</summary><div class="coach-fold-b">'
     +'<div class="coach-two"><div class="card"><h3>入店前检核 <span class="hint">'+preDone+' / '+(x.checks.pre||[]).length+' 完成</span></h3>'+(x.checks.pre||[]).map((r,i)=>'<label class="coach-check"><input type="checkbox" data-wc="coachCheck" data-id="'+x.id+'" data-phase="pre" data-i="'+i+'" '+(r.done?'checked':'')+'><div><b>'+esc(r.name)+'</b><span>'+esc(r.detail)+'</span></div></label>').join('')+'</div>'
     +'<div class="card"><h3>辅导中检核 <span class="hint">'+duringDone+' / '+(x.checks.during||[]).length+' 完成，至少 2 项</span></h3>'+(x.checks.during||[]).map((r,i)=>'<label class="coach-check"><input type="checkbox" data-wc="coachCheck" data-id="'+x.id+'" data-phase="during" data-i="'+i+'" '+(r.done?'checked':'')+'><div><b>'+esc(r.name)+'</b><span>'+esc(r.detail)+'</span></div></label>').join('')+'</div></div>'
     +'<div class="card"><h3>本次到店记录 <span class="hint">不是打分，是留下可复盘的事实</span></h3><textarea class="w" id="coach_note" data-id="'+x.id+'" oninput="A.coachNote(this)" onchange="A.coachNote(this)" placeholder="例：顾问能讲卖点，但客户说贵时马上让价；试驾路线没有结合家庭场景。">'+esc(x.note||'')+'</textarea><div class="hint">建议写“看到了什么 + 影响了什么 + 下次改什么”。</div></div>'
     +'</div></details>';
    return obsCard+pcFold;
  }
  if(tab==='陪跑'){
    const need=['日','周','月'].filter(k=>!(x.feedback||[]).some(f=>f.kind===k));
    const mark=k=>(x.feedback||[]).some(f=>f.kind===k)?'<span class="tag ok">已留</span>':'<span class="tag warn">待留</span>';
    const remCnt=(S.tasks||[]).filter(t=>t.fromCoachId===x.id).length;
    const remDone=(S.tasks||[]).filter(t=>t.fromCoachId===x.id&&['已复测','已关闭'].includes(t.state)).length;
    const tl=coachThreeLayer(x);
    const quickFollow='<div class="card coach-quick-card"><div class="coach-quick-h"><div><h3>14 天陪跑动态（系统自动汇总，零强制填表）</h3><div class="hint">定向补学核销与店长 30 秒打卡会自动记入陪跑轨迹；发现走样时，下面写 1 句话留痕即可。</div></div><span class="tag blue">建议复测 '+esc(coachRetestDate(x))+'</span></div>'
      +'<div class="coach-ev3" style="margin-bottom:10px">'
      +'<div class="coach-ev3-item"><span>定向补学核销</span><b>'+(remCnt?remDone+' / '+remCnt+' 已核销':'暂未派发')+'</b><small>'+(remCnt?'按人 × KP 自动核销':'可在「计划」一键派发')+'</small></div>'
      +'<div class="coach-ev3-item"><span>陪跑期实操打卡</span><b>'+tl.practice.total+' 条</b><small>'+(tl.practice.rate!=null?'独立完成率 '+tl.practice.rate+'%':'点右上角去手机端打卡')+'</small></div>'
      +'<div class="coach-ev3-item"><span>轻纠偏备注</span><b>'+(x.feedback||[]).length+' 条</b><small>不强制日/周/月打卡</small></div>'
      +'</div>'
      +'<div class="coach-quick-fb"><input id="coach_quick_fb" placeholder="顺手记 1 句陪跑纠偏（选填，如：本周早会已复盘试驾报价异议）" data-id="'+x.id+'"><button class="btn pri" data-act="coachQuickFb" data-id="'+x.id+'">记一条</button></div>'
      +((x.feedback||[]).length?'<div class="coach-feed-list" style="margin-top:8px">'+x.feedback.map(f=>'<div class="coach-feed"><span class="tag '+(f.kind==='日'?'blue':f.kind==='周'?'pri':'warn')+'">'+f.kind+'</span><div><b>'+esc(f.title||'')+'</b>'+(f.text&&f.text!==f.title?'<div class="hint">'+esc(f.text)+'</div>':'')+'</div><small>'+esc(f.t)+'</small></div>').join('')+'</div>':'')
      +'<div class="coach-actions"><button class="btn pri" data-act="tRetest" data-id="'+x.id+'">进入复测与结案 ›</button></div></div>';
    const advFollow='<details class="coach-fold"'+foldAttr+'><summary>展开可选：跟踪指标勾选、日 / 周 / 月标准节奏与三段式反馈表单 ▾</summary><div class="coach-fold-b">'
     +'<div class="coach-two"><div class="card"><h3>用：辅导后跟踪什么 <span class="hint">选指标，实时跟踪</span></h3>'+(x.track||[]).map((r,i)=>'<label class="coach-check"><input type="checkbox" data-wc="coachTrack" data-id="'+x.id+'" data-i="'+i+'" '+(r.on?'checked':'')+'><div><b>'+esc(r.name)+'</b><span>'+esc(r.formula)+'</span></div></label>').join('')+'</div>'
     +'<div class="card"><h3>反馈节奏 <span class="hint">可选按日 / 周 / 月留痕</span></h3><div class="coach-feedback"><div><span class="tag blue">日</span><b>每日关注数据与动作</b><span>'+mark('日')+'<em>问题点当天复盘、纠偏</em></span></div><div><span class="tag pri">周</span><b>周度复盘数据变化</b><span>'+mark('周')+'<em>纵向看自己，横向看同城优秀店</em></span></div><div><span class="tag warn">月</span><b>陪跑结束总结</b><span>'+mark('月')+'<em>数据变化 + 店长反馈 + 后续动作</em></span></div></div>'+(need.length?'<div class="coach-empty-ai"><span>可补充 '+need.join(' / ')+' 反馈。</span><button class="btn sm" data-act="coachFocusFb" data-id="'+x.id+'" data-v="'+need[0]+'">去补'+need[0]+'反馈</button></div>':'')+'</div></div>'
     +'<div class="card"><h3>三段式反馈表单</h3><div class="coach-feed-form"><select id="coach_fb_kind">'+['日','周','月'].map(k=>'<option '+(need[0]===k?'selected':'')+'>'+k+'</option>').join('')+'</select><input id="coach_fb_title" placeholder="一句话结论，如「周日到店量下降」"><textarea id="coach_fb_text" placeholder="具体看到什么、准备怎么纠偏"></textarea><button class="btn pri" data-act="coachFb" data-id="'+x.id+'">添加反馈</button></div></div>'
     +'</div></details>';
    return quickFollow+advFollow;
  }
  if(tab==='复测'){
    const done=x.post;const pre=x.pre==null?0:+x.pre;const tl=coachThreeLayer(x);
    const delta=done?+(+done.value-pre).toFixed(1):null;
    const duringDone=(x.checks.during||[]).filter(y=>y.done).length;
    const ev3='<div class="card" style="margin-bottom:10px"><h3>三层证据对照 <span class="hint">知识层 + 实战层自动算好，业务层对照复测值，不凭单个数字下结论</span></h3><div class="coach-ev3">'
      +'<div class="coach-ev3-item"><span>① 知识层（目标 KP）</span><b>'+(tl.knowledge.passRate!=null?tl.knowledge.passRate+'% 理论达标':'待同步测评')+'</b><small>'+(tl.knowledge.avg!=null?'均分 '+tl.knowledge.avg+' · 胜任率 '+tl.knowledge.compRate+'%':'覆盖 '+tl.knowledge.midsN+' 位重点顾问')+'</small></div>'
      +'<div class="coach-ev3-item"><span>② 实战层（30 秒打卡）</span><b>'+(tl.practice.rate!=null?tl.practice.rate+'% 独立完成':'暂无打卡')+'</b><small>有效 '+tl.practice.total+' 条 · 覆盖 '+tl.practice.coveredMids+'/'+tl.practice.midsN+' 人</small></div>'
      +'<div class="coach-ev3-item"><span>③ 业务层（主指标）</span><b>'+(delta!=null?(delta>=0?'+':'')+delta+'pt':'待录入复测值')+'</b><small>辅导前 '+esc(pre+'%')+' · 建议复测日 '+esc(coachRetestDate(x))+'</small></div>'
      +'</div></div>';
    const onePageClose='<div class="card coach-quick-card"><div class="coach-quick-h"><div><h3>1 页收口：复测并结案 <span class="hint">填 1 个复测值 + 选 1 个结论 + 写 1 句话，一次完成不再重复填两遍</span></h3></div><span class="tag ok">预计 1 分钟</span></div>'+coachMetricRow(x)
      +'<div class="coach-retest" style="margin:10px 0"><div><label>辅导前</label><b>'+esc(pre+'%')+'</b></div><div><label>复测值</label><input id="coach_post" type="number" step="0.1" value="'+esc(done?done.value:'')+'" data-pre="'+pre+'" oninput="A.coachPostPreview(this)" placeholder="请输入真实复测值(%)"></div><div><label>变化</label><b id="coach_post_delta" class="'+(delta==null?'':delta>=0?'coach-up':'coach-down')+'">'+(delta==null?'待填写':(delta>=0?'+':'')+delta+'pt')+'</b></div></div>'
      +'<div class="fld"><label>最终结论</label><select id="coach_fast_res">'+['有效，复制到其他门店','部分有效，继续巩固','无效，调整方案','暂不结案'].map(o=>'<option '+(x.closeRes===o?'selected':'')+'>'+o+'</option>').join('')+'</select></div>'
      +'<div class="fld"><label>一句话复盘与下一步</label><textarea id="coach_next" placeholder="例：把有效话术复制到早会；对未改善的顾问再做一次一对一">'+esc((done&&done.next)||x.closeWhy||'')+'</textarea></div>'
      +'<div class="fld"><label><input type="checkbox" id="coach_fast_sink" '+(x.topicId?'checked disabled':'checked')+'> 结案时同步把有效经验沉淀到课题池'+(x.topicId?'（已沉淀到 '+esc(x.topicId)+'）':'')+'</label></div>'
      +'<div class="coach-actions"><button class="btn" data-act="coachPostSave" data-id="'+x.id+'">仅保存复测（稍后结案）</button><button class="btn pri" data-act="coachRetestAndClose" data-id="'+x.id+'">保存复测并直接结案</button></div></div>';
    const revFold='<details class="coach-fold"'+foldAttr+'><summary>展开查看：过程与结果对照及细项评估 ▾</summary><div class="coach-fold-b">'
     +'<div class="card"><div class="fld"><label>过程评价（选填）</label><select id="coach_result">'+['有效，继续巩固','有改善，但还不稳定','没有改善，需要调整计划','数据不足，延长观察'].map(o=>'<option '+(done&&done.result===o?'selected':'')+'>'+o+'</option>').join('')+'</select></div>'
     +'<div class="coach-review">'+[['学',(x.learn||[]).filter(y=>y.on).map(y=>y.name).join('、')||'未选'],['练',(x.practice||[]).filter(y=>y.on).map(y=>y.name).join('、')||'未选'],['检','现场检核 '+duringDone+'/'+(x.checks.during||[]).length+' · 实操打卡 '+tl.practice.total+' 条'],['馈',(x.feedback||[]).length+' 条陪跑反馈']].map(r=>'<div><span>'+r[0]+'</span><b>'+esc(r[1])+'</b></div>').join('')+'</div><div class="coach-interp"><span class="tag '+(delta==null?'blue':delta>=2?'ok':delta>0?'warn':'err')+'">'+(delta==null?'待录入复测值':delta>=2?'结果有改善':delta>0?'有改善但幅度小':'没有改善')+'</span><span>'+(delta==null?'请如实填入复测值后对照上方三层证据判断':delta>=2?'核对实战层打卡达标后，可复制有效动作':'先回看现场检核、实操打卡和陪跑记录，再决定是否调整计划')+'</span></div></div></div></details>';
    return ev3+onePageClose+revFold;
  }
  if(tab==='结案'){
    const evc=coachEvidenceCheck(x);
    return '<div class="card"><h3>结案结论 <span class="hint">把这次辅导变成下一次可复用的东西</span></h3><div class="coach-summary"><div><span>辅导目标</span><b>'+esc(x.goal)+'</b></div><div><span>复测</span><b>'+(x.post?esc(x.post.value+'% / '+x.post.result):'未复测')+'</b></div><div><span>完成度</span><b>'+coachProgress(x)+'%</b></div></div>'
     +(evc.warns.length?'<div class="coach-ev-warn"><b>过程证据提醒：</b>'+esc(evc.warns.join('；'))+'。如尚未完成复测，建议选「暂不结案」延长观察。</div>':'<div class="chk ok" style="margin-bottom:8px"><b>✓</b><span>过程与复测证据齐备，可下结案结论</span></div>')
     +'<div class="fld"><label>结论</label><select id="coach_close_res">'+['有效，复制到其他门店','部分有效，继续巩固','无效，调整方案','暂不结案'].map(o=>'<option '+(x.closeRes===o?'selected':'')+'>'+o+'</option>').join('')+'</select></div><div class="fld"><label>复盘一句话</label><textarea id="coach_close_why" placeholder="哪件事最有用？哪件事下次不做了？">'+esc(x.closeWhy||'')+'</textarea></div><div class="fld"><label><input type="checkbox" id="coach_sink" '+(x.topicId?'checked disabled':'')+'> 把这次经验沉淀到课题池'+(x.topicId?'（已沉淀到 '+esc(x.topicId)+'）':'')+'</label><div class="hint">沉淀后出现在「课题池」，可继续生成内容或建学习项目；不自动改学员和门店数据。</div></div><div class="fld"><label>可沉淀动作</label><div class="coach-tags">'+['话术','检核表','陪跑节奏','门店管理动作','培训内容'].map(t=>'<span class="tag '+((x.assets||[]).includes(t)?'pri':'')+'" data-act="coachAsset" data-id="'+x.id+'" data-v="'+t+'">'+((x.assets||[]).includes(t)?'✓ ':'+ ')+t+'</span>').join('')+'</div><div class="hint">点击添加；Demo 只留标记，正式版应回写内容中心 / 知识点。</div></div></div><div class="coach-actions"><button class="btn pri" data-act="coachClose" data-id="'+x.id+'">提交结案</button></div>';
  }
  return '';
}
function coachIsPageMode(){
  return UI&&UI.page==='coachDetail'&&!document.querySelector('#mask.show #dlg.coach-dlg');
}
function coachOverviewBody(x){
  const next=coachNext(x);
  const tl=coachThreeLayer(x);
  return '<div class="coach-next"><span class="coach-next-t">下一步</span><b>'+esc(next.t)+'</b><span>'+esc(next.d)+'</span>'+(next.act?'<button class="btn sm pri" data-act="'+next.act+'" data-id="'+x.id+'">'+next.label+'</button>':'')+'</div>'
   +'<div class="coach-two"><div class="card" style="margin:0"><h3>学 / 练 / 检 / 用 / 馈</h3><div class="coach-pillars">'+[['学',(x.learn||[]).filter(y=>y.on).length+' 项'],['练',(x.practice||[]).filter(y=>y.on).length+' 项'],['检',((x.checks.during||[]).filter(y=>y.done).length)+' 检·'+coachScopedObs(x).length+' 打卡'],['用',(x.track||[]).filter(y=>y.on).length+' 指标'],['馈',(x.feedback||[]).length+' 条']].map(r=>'<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('')+'</div></div>'
   +'<div class="card" style="margin:0"><h3>三层证据快览 <span class="hint">实时汇总</span></h3><div class="coach-side-kv"><div><span>知识层（目标 KP）</span><b>'+(tl.knowledge.passRate!=null?tl.knowledge.passRate+'% 理论达标':'待同步测评')+'</b></div><div><span>实战层（30 秒打卡）</span><b>'+(tl.practice.rate!=null?tl.practice.rate+'% 独立完成（'+tl.practice.total+' 条）':'暂无打卡')+'</b></div><div><span>业务层（主指标）</span><b>'+(tl.business.delta!=null?(tl.business.delta>=0?'+':'')+tl.business.delta+'pt':'待录入复测值')+'</b></div><div><span>当前阶段</span><b>'+esc(x.st)+' · 建议复测日 '+esc(coachRetestDate(x))+'</b></div></div></div></div>';
}
function pgCoachDetail(){
  const raw=S.tickets.find(t=>t.id===(UI.sel&&UI.sel.coachTicketId))||tkVis()[0];
  if(!raw)return '<div class="ph"><h2>入店辅导</h2><button class="btn" data-act="coachBack">← 返回入店辅导</button></div><div class="card"><div class="empty">当前区域暂无可查看的辅导项目。</div></div>';
  const x=coachPlanOf(raw);
  UI.sel.coachTicketId=x.id;
  const rawTab=UI.sel.coachTab||coachFastTabOf(x.st);
  const tab=COACH_TAB_ALIAS[rawTab]||rawTab;
  if(!COACH_FAST_TABS.includes(tab))UI.sel.coachTab=coachFastTabOf(x.st);
  const activeTab=COACH_FAST_TABS.includes(tab)?tab:coachFastTabOf(x.st);
  const pct=coachProgress(x);
  const obsN=coachScopedObs(x).length;
  const kps=(x.kps||[]).map(id=>kp(id)).filter(Boolean);
  const diag=coachDiagnosis(x);
  const head='<div class="coach-page-hd"><div class="coach-page-hd-l"><button class="btn sm" data-act="coachBack">← 返回辅导总览</button><h2>辅导项目 · '+esc(x.store)+'</h2><span class="tag '+(x.st==='结案'?'ok':x.st==='复测'?'warn':'blue')+'">'+esc(x.st)+'</span><span class="tag pri">主攻 '+esc(diag.dimName)+'</span></div>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="coachGoObs" data-id="'+x.id+'" data-store="'+esc(x.store)+'">去手机端补记 30 秒打卡 ›</button></div></div>';
  const side='<aside class="coach-side">'
    +'<div class="card">'+coachMetricRow(x)+'<div class="coach-progress" style="margin:10px 0 6px"><i style="width:'+pct+'%"></i><span>完成度 '+pct+'%</span></div>'
    +'<div class="coach-side-kv"><div><span>触发证据</span><b>'+esc(x.trig||'目标未达成')+'</b></div><div><span>同店导师</span><b>'+esc(x.storeMentor||'-')+'</b></div><div><span>辅导人</span><b>'+esc(x.owner||'-')+'</b></div><div><span>到店日</span><b>'+esc(x.visitDate||today)+'</b></div><div><span>建议复测</span><b>'+esc(coachRetestDate(x))+'</b></div>'+(x.proj?'<div><span>关联项目</span><b><a class="link" data-act="go" data-p="detail" data-id="'+x.proj+'">'+esc(proj(x.proj).name)+'</a></b></div>':'')+'</div></div>'
    +'<div class="card"><h3 style="margin:0 0 8px;font-size:13.5px">目标 KP 与重点顾问</h3><div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px">'+(kps.length?kps.map(k=>'<a class="tag pri" data-act="kcJumpKp" data-id="'+k.id+'" style="cursor:pointer">'+esc(k.name)+'</a>').join(''):'<span class="hint">未关联 KP</span>')+'</div>'
    +'<div class="hint">重点顾问 <b>'+((x.targetMids||[]).length)+'</b> 人 · 本次 KP 打卡 <b>'+obsN+'</b> 条 · 动态 <b>'+(x.feedback||[]).length+'</b> 条</div></div>'
    +'<div class="card"><h3 style="margin:0 0 6px;font-size:13.5px">过程留痕</h3><div class="coach-log" style="margin:0;padding:0;border:0">'+((x.log||[]).length?x.log.slice(0,5).map(l=>'<div><span>'+esc(l.t)+'</span><b>'+esc(l.who)+'</b>'+esc(l.act)+(l.note?' <span class="hint">'+esc(l.note)+'</span>':'')+'</div>').join(''):'<div class="hint">还没有记录</div>')+'</div></div>'
    +'</aside>';
  const main='<section class="coach-main">'+coachFastStepBar(x,activeTab)+coachFastPanel(x,activeTab)+'</section>';
  return head+'<div class="coach-page-grid">'+side+main+'</div>';
}
function coachRefreshDlg(id){
  if(coachIsPageMode()){
    const m=$('#main');const st=m?m.scrollTop:0;
    render();
    const m2=$('#main');if(m2)m2.scrollTop=st;
    return;
  }
  const dlg=document.querySelector('#dlg');if(!dlg)return;
  const bd=dlg.querySelector('.bd');const cd=dlg.querySelector('.coach-detail');
  const s1=bd?bd.scrollTop:0,s2=cd?cd.scrollTop:0;
  A.ticket({dataset:{id,keepTab:'1'}});
  const dlg2=document.querySelector('#dlg');if(!dlg2)return;
  const bd2=dlg2.querySelector('.bd');const cd2=dlg2.querySelector('.coach-detail');
  if(bd2)bd2.scrollTop=s1;if(cd2)cd2.scrollTop=s2;
}
A.coachBack=()=>{closeDlg();UI.page='coach';UI.tab.coach='辅导总览';render();const m=$('#main');if(m)m.scrollTop=0};
A.ticketOpen=el=>{closeDlg();const x=S.tickets.find(t=>t.id===el.dataset.id);UI.page='coachDetail';UI.sel.coachTicketId=el.dataset.id;UI.sel.coachTab=x?coachFastTabOf(x.st):'任务单';render();const m=$('#main');if(m)m.scrollTop=0};
A.ticket=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  UI.sel.coachTicketId=x.id;
  const tab=UI.sel.coachTab||'概览';
  const body='<div class="coach-detail">'+coachStepBar(x,true,tab,'coach-nav-steps')+'<div class="coach-detail-h"><div><b>'+esc(x.store)+'</b> <span class="tag '+(x.st==='结案'?'ok':'blue')+'">'+x.st+'</span></div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="hint">'+esc(x.src)+(x.proj?' · <a class="link" data-act="go" data-p="detail" data-id="'+x.proj+'">'+esc(proj(x.proj).name)+'</a>':'')+' · 辅导人 '+esc(x.owner||'-')+'</span><button class="btn sm" data-act="ticketOpen" data-id="'+x.id+'">独立详情页 ↗</button></div></div>'+'<div class="coach-evi"><span class="tag">触发证据</span><b>'+esc(x.trig||'目标未达成')+'</b> <span class="hint">· '+esc(x.goal||'')+'</span></div>'
   +(tab==='概览'?coachOverviewBody(x)+coachMetricRow(x):coachPanel(x,tab))
   +'<div class="coach-log"><h4>过程记录</h4>'+((x.log||[]).length?x.log.slice(0,8).map(l=>'<div><span>'+esc(l.t)+'</span><b>'+esc(l.who)+'</b>'+esc(l.act)+(l.note?' <span class="hint">'+esc(l.note)+'</span>':'')+'</div>').join(''):'<div class="hint">还没有记录</div>')+'</div></div>';
  openDlg('辅导项目 · '+x.store,body,'<button class="btn" data-act="close">关闭</button>',true);
  const dlgBox=document.getElementById('dlg');if(dlgBox)dlgBox.classList.add('coach-dlg');
};
function coachGoTab(id,tab){
  if(id)UI.sel.coachTicketId=id;
  if(coachIsPageMode()){
    UI.sel.coachTab=COACH_TAB_ALIAS[tab]||tab;
    render();
    return;
  }
  UI.sel.coachTab=tab;
  A.ticket({dataset:{id:id||UI.sel.coachTicketId,keepTab:'1'}});
}
A.coachFlt=el=>{UI.sel.coachFlt=el.dataset.v||'all';render()};
A.coachTab=el=>coachGoTab(el.dataset.id,el.dataset.v);
A.tPlan=el=>coachGoTab(el.dataset.id,'计划');
A.tGoStore=el=>coachGoTab(el.dataset.id,'检核');
A.tCoaching=el=>coachGoTab(el.dataset.id,'陪跑');
A.tRetest=el=>coachGoTab(el.dataset.id,'复测');
A.tClose=el=>coachGoTab(el.dataset.id,'结案');
A.coachKpSearch=el=>{UI.sel.coachKpQ=el.value;const pos=el.selectionStart;coachRefreshDlg(el.dataset.id);const inp=document.getElementById('coach_kp_q');if(inp){inp.focus();try{inp.setSelectionRange(pos,pos)}catch(_){}}};
A.coachKpClr=el=>{UI.sel.coachKpQ='';coachRefreshDlg(el.dataset.id)};
A.coachToggleKp=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;x.kps=x.kps||[];if(el.checked){if(!x.kps.includes(el.value))x.kps.push(el.value);x.kpsCleared=false}else{x.kps=x.kps.filter(v=>v!==el.value);if(!x.kps.length)x.kpsCleared=true}coachRefreshDlg(x.id)};
A.coachToggleMid=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;x.targetMids=x.targetMids||[];if(el.checked){if(!x.targetMids.includes(el.value))x.targetMids.push(el.value);x.targetsCleared=false}else{x.targetMids=x.targetMids.filter(v=>v!==el.value);if(!x.targetMids.length)x.targetsCleared=true}coachRefreshDlg(x.id)};
A.coachDispatchRem=el=>{
  const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  const kps=x.kps||[];if(!kps.length)return toast('请先关联至少 1 个标准知识点','err');
  const mids=(x.targetMids&&x.targetMids.length)?x.targetMids:coachStoreLearners(x.store).map(p=>p.mid);
  if(!mids.length)return toast('当前门店暂无可派发顾问','warn');
  S.tasks=S.tasks||[];let added=0;
  mids.forEach(mid=>{
    const p=pp(mid)||{mid,name:mid,store:x.store};
    kps.forEach(kid=>{
      const k=kp(kid)||{id:kid,code:kid,name:kid};
      const dup=S.tasks.some(t=>t.mid===mid&&t.kpId===kid&&!['已复测','已关闭'].includes(t.state));
      if(dup)return;
      S.tasks.unshift({id:'T_COACH_'+x.id+'_'+mid+'_'+kid+'_'+(S.tasks.length+1),mid,name:p.name||mid,kpId:kid,kpCode:k.code||kid,kpName:k.name||kid,specVer:k.specVer||1,level:'L1-入店辅导补学',reason:'入店辅导「'+x.store+'」定向巩固',due:addDays(today,7),state:'未读',store:x.store,role:'零售顾问',line:'销售',ts:today,fromCoachId:x.id});
      added++;
    });
  });
  coachSave(x,null,'派发定向补学','新增 '+added+' 条（覆盖 '+mids.length+' 人 × '+kps.length+' KP）');
  toast(added?'已派发 '+added+' 条定向补学（已同步至「学习项目 → 自动与定向补学」）':'所选顾问在目标 KP 上已有进行中的补学任务',added?'ok':'warn');
  coachRefreshDlg(x.id);
};
A.coachObsScope=el=>{UI.sel.coachObsScope=el.dataset.v||'all';coachRefreshDlg(el.dataset.id)};
A.coachGoObs=el=>{
  const st=el.dataset.store||'';
  const x=el.dataset.id?coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id)):S.tickets.find(t=>t.store===st&&t.st!=='结案');
  closeDlg();document.body.dataset.end='rn';
  const meMid=(typeof ME!=='undefined'&&ME)?ME.mid:'';
  const obsSet=new Set(x?coachScopedObs(x).map(o=>o.mid):[]);
  const tgtMids=(x&&x.targetMids)||[];
  const pickMid=tgtMids.find(m=>m!==meMid&&!obsSet.has(m))||tgtMids.find(m=>m!==meMid)||(PEOPLE.find(p=>p.store===st&&p.mid!==meMid)||PEOPLE.find(p=>p.mid!==meMid)||PEOPLE[0]).mid;
  const pickKp=(x&&x.kps&&x.kps[0])||'';
  R.obs30=Object.assign(R.obs30||{},{mid:pickMid,kpId:pickKp||((R.obs30&&R.obs30.kpId)||''),store:st,fromCoachId:x?x.id:'',grade:'独立完成',note:''});
  A.p27ObsOpen();
};
A.coachPostPreview=el=>{
  const pre=parseFloat(el.dataset.pre);const v=parseFloat(el.value);const dEl=document.getElementById('coach_post_delta');
  if(!dEl)return;
  if(isNaN(v)||isNaN(pre)){dEl.className='';dEl.textContent='待填写';return}
  const d=+(v-pre).toFixed(1);dEl.className=d>=0?'coach-up':'coach-down';dEl.textContent=(d>=0?'+':'')+d+'pt';
};
function coachSave(x,st,act,note){if(st)x.st=st;x.log.unshift({t:today,who:meShort(),act,note:note||''});S.tickets=S.tickets.slice();if(UI.page==='coach'||UI.page==='coachDetail')render();notify('辅导项目「'+x.store+'」：'+act)}
A.coachLearn=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const r=(x.learn||[]).find(y=>y.name===el.value);if(r)r.on=el.checked;if(UI.page==='coach')render();coachRefreshDlg(x.id)};
A.coachPractice=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const r=(x.practice||[]).find(y=>y.name===el.value);if(r)r.on=el.checked;if(UI.page==='coach')render();coachRefreshDlg(x.id)};
A.coachGoalSuggest=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const val=coachGoalSuggestVal(x);x.goalTarget=val;if(x.track&&x.track[0])x.track[0].target=val;coachRefreshDlg(x.id);toast('已按同城/项目标尺设定目标：'+val,'ok')};
A.coachSpotMark=el=>{
  const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  const mid=el.dataset.mid,status=el.dataset.v||'已开口过关';
  const name=(pp(mid)||{}).name||mid;
  x.spotChecks=x.spotChecks||{};
  x.spotChecks[mid]={status,at:today,who:meShort()};
  x.feedback=x.feedback||[];
  x.feedback.push({t:today,who:meShort(),kind:'点检',title:name+' · 现场点检「'+status+'」',text:''});
  const sp=coachSpotProgress(x);
  const nxt=(sp.checked>=2||coachStoreObs(x).length>=2)?coachAdvance(x.st,'陪跑'):coachAdvance(x.st,'到店');
  coachSave(x,nxt,'现场点检：'+name,status);
  toast(name+' 已标为「'+status+'」'+(nxt==='陪跑'?'（门店点检已达标，推进至陪跑）':''),'ok');
  coachRefreshDlg(x.id);
};
A.coachPullPost=el=>{
  const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  const p=coachPullPostVal(x);if(!p)return toast('暂未检测到可同步的 V5 / BI 实测值，请手动录入','warn');
  const inp=document.getElementById('coach_post');
  if(inp){inp.value=String(p.val);A.coachPostPreview(inp)}
  toast('已自动拉取 '+p.src+'：'+p.val+'%','ok');
};
A.coachGoal=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));x.goalTarget=el.value;if(x.track&&x.track[0])x.track[0].target=el.value;}
A.coachQuickStart=el=>{
  const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  if(!x.goalTarget&&!coachMetricOf(x).target)x.goalTarget=coachGoalSuggestVal(x);
  if(!(x.learn||[]).some(y=>y.on)&&x.learn&&x.learn[0])x.learn[0].on=true;
  if(!(x.practice||[]).some(y=>y.on)&&x.practice&&x.practice[0])x.practice[0].on=true;
  x.owner=x.owner==='-'?UI.role.name:x.owner;
  S.tasks=S.tasks||[];let added=0;
  const kps=x.kps||[],mids=(x.targetMids&&x.targetMids.length)?x.targetMids:coachStoreLearners(x.store).map(p=>p.mid);
  mids.forEach(mid=>{
    const p=pp(mid)||{mid,name:mid,store:x.store};
    kps.forEach(kid=>{
      const k=kp(kid)||{id:kid,code:kid,name:kid};
      if(S.tasks.some(t=>t.mid===mid&&t.kpId===kid&&!['已复测','已关闭'].includes(t.state)))return;
      S.tasks.unshift({id:'T_COACH_'+x.id+'_'+mid+'_'+kid+'_'+(S.tasks.length+1),mid,name:p.name||mid,kpId:kid,kpCode:k.code||kid,kpName:k.name||kid,specVer:k.specVer||1,level:'L1-入店辅导补学',reason:'入店辅导「'+x.store+'」定向巩固',due:addDays(today,7),state:'未读',store:x.store,role:'零售顾问',line:'销售',ts:today,fromCoachId:x.id});
      added++;
    });
  });
  const prev=x.st;const next=coachAdvance(prev,'到店');
  coachSave(x,next,'一键确认辅导方案','目标 '+(coachMetricOf(x).target||x.goalTarget)+(added?'；同步派发补学 '+added+' 条':''));
  if(next!==prev){UI.sel.coachTab=coachIsPageMode()?'陪跑':'检核';toast('方案已确认，进入「'+UI.sel.coachTab+'」'+(added?'（已派发 '+added+' 条定向补学）':''),'ok')}
  else toast('方案已更新'+(added?'（新增 '+added+' 条定向补学）':''),'ok');
  coachRefreshDlg(x.id);
};
function coachAutoAdvanceByObs(mid,fromCoachId){
  const st=(pp(mid)||{}).store;
  if(!st||!S||!S.tickets)return null;
  const tk=(fromCoachId&&S.tickets.find(t=>t.id===fromCoachId&&['触发','计划','到店'].includes(t.st)))
    ||S.tickets.find(t=>t.store===st&&['触发','计划','到店'].includes(t.st));
  if(!tk)return null;
  if(coachStoreObs(tk).length>=2){
    coachSave(tk,'陪跑','手机端实操打卡达 2 条，自动进入陪跑','免填 PC 检核表');
    return tk;
  }
  return null;
}
A.tPlanSave=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const gi=$('#coach_goal');if(gi&&gi.value.trim())x.goalTarget=gi.value.trim();if(!x.goalTarget&&!coachMetricOf(x).target)return toast('请填写辅导目标','err');if(!(x.learn||[]).some(y=>y.on))return toast('至少选 1 项“学”的内容','err');if(!(x.practice||[]).some(y=>y.on))return toast('至少选 1 项“练”的内容','err');const prev=x.st;const next=coachAdvance(prev,'到店');x.owner=x.owner==='-'?UI.role.name:x.owner;coachSave(x,next,'完成辅导计划','学 '+x.learn.filter(y=>y.on).length+' 项；练 '+x.practice.filter(y=>y.on).length+' 项；目标 '+coachMetricOf(x).target);if(next!==prev){toast('计划已保存，进入「到店」','ok');UI.sel.coachTab='检核'}else{toast('计划已保存（保持当前「'+prev+'」阶段）','ok')}coachRefreshDlg(x.id)};
A.coachCheck=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const i=+el.dataset.i;(x.checks[el.dataset.phase]||[])[i].done=el.checked;if(UI.page==='coach')render();coachRefreshDlg(x.id)};
A.coachNote=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;x.note=el.value;const h=document.getElementById('coach_go_hint');if(h){const ok=coachStoreObs(x).length>=2||((x.checks.during||[]).filter(y=>y.done).length>=2&&!!x.note.trim());h.innerHTML=ok?'<span class="tag ok">可以进入陪跑</span>':'<span class="tag warn">手机打卡 ≥2 条（或完成 2 项检核 + 写一条记录）后可进入陪跑</span>'}};
A.tGoSave=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const n=($('#coach_note')||{}).value||x.note||'';x.note=n;const obsN=coachStoreObs(x).length;const dn=(x.checks.during||[]).filter(y=>y.done).length;if(obsN<2){if(!n.trim())return toast('请先完成 2 条手机实操打卡，或写一条到店记录','err');if(dn<2)return toast('辅导中检核至少完成 2 项（或手机实操打卡 ≥2 条）','err')}const prev=x.st;const next=coachAdvance(prev,'陪跑');coachSave(x,next,'完成到店检核',obsN>=2?'手机实操打卡 '+obsN+' 条（免填检核表）':'检核 '+dn+' 项；记录：'+n.slice(0,30));if(next!==prev){toast('已记录到店结果，进入「陪跑」','ok');UI.sel.coachTab='陪跑'}else{toast('检核与记录已保存（保持当前「'+prev+'」阶段）','ok')}coachRefreshDlg(x.id)};
A.coachTrack=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const i=+el.dataset.i;(x.track[i]||{}).on=el.checked;if(UI.page==='coach')render();coachRefreshDlg(x.id)};
A.coachFocusFb=el=>{const s=document.querySelector('#coach_fb_kind');if(s){s.value=el.dataset.v;const t=document.querySelector('#coach_fb_title');if(t)t.focus()}toast('请填写'+el.dataset.v+'反馈','')};
A.coachQuickFb=el=>{
  const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  const txt=(($('#coach_quick_fb')||{}).value||'').trim();
  if(!txt)return toast('请先输入一句陪跑纠偏备注','err');
  x.feedback.push({t:today,who:meShort(),kind:'周',title:txt,text:''});
  coachSave(x,coachAdvance(x.st,'陪跑'),'记录陪跑轻备注',txt);
  toast('已记入陪跑动态','ok');coachRefreshDlg(x.id);
};
A.coachFb=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const kind=$('#coach_fb_kind')?$('#coach_fb_kind').value:'日';const title=($('#coach_fb_title')||{}).value||'';const text=($('#coach_fb_text')||{}).value||'';if(!title.trim()&&!text.trim())return toast('先写一句反馈','err');x.feedback.push({t:today,who:meShort(),kind,title:title.trim()||text.trim().slice(0,20),text:text.trim()});coachSave(x,coachAdvance(x.st,'陪跑'),'添加'+kind+'反馈',title||text);toast('反馈已记录','ok');coachRefreshDlg(x.id)};
A.coachPostSave=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));const v=parseFloat(($('#coach_post')||{}).value);if(isNaN(v))return toast('请填写复测值','err');const result=($('#coach_result')||{}).value||'有改善，但还不稳定';const nextTxt=($('#coach_next')||{}).value||'';x.post={value:v,result,next:nextTxt,pre:x.pre,t:today};const nxt=coachAdvance(x.st,'复测');coachSave(x,nxt,'记录复测结果',result+'；'+(v-(x.pre||0)).toFixed(1)+'pt；'+nextTxt);toast('复测已保存，可完成结案','ok');UI.sel.coachTab=coachIsPageMode()?'复测':'结案';coachRefreshDlg(x.id)};
A.coachRetestAndClose=el=>{
  const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  const v=parseFloat(($('#coach_post')||{}).value);
  if(isNaN(v))return toast('请先填写或拉取复测值','err');
  const res=($('#coach_fast_res')||{}).value||'有效，复制到其他门店';
  const why=(($('#coach_next')||{}).value||'').trim();
  if(!why)return toast('请写一句复盘与下一步','err');
  const delta=(v-(x.pre||0)).toFixed(1);
  x.post={value:v,result:res,next:why,pre:x.pre,t:today};
  x.closeRes=res;x.closeWhy=why;
  if(res==='暂不结案'){
    const nxt=coachAdvance(x.st,'复测');
    coachSave(x,nxt,'保存复测并暂不结案（延长观察）',delta+'pt；'+why);
    toast('复测已保存，保持「'+x.st+'」延长观察','ok');
    return coachRefreshDlg(x.id);
  }
  const sinkBox=$('#coach_fast_sink');const sink=!!(sinkBox&&sinkBox.checked&&!sinkBox.disabled);
  x.st='结案';
  coachSave(x,'结案','一页复测并结案：'+res,delta+'pt；'+why);
  if(sink){const t=coachSinkTopic(x,why);toast('已完成复测并结案，经验已沉淀到课题池 '+t.id,'ok')}
  else toast('已完成复测并结案','ok');
  UI.sel.coachTab=coachIsPageMode()?'复测':'结案';
  coachRefreshDlg(x.id);
};
A.coachAsset=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));x.assets=x.assets||[];if(!x.assets.includes(el.dataset.v))x.assets.push(el.dataset.v);toast('已标记可沉淀：'+el.dataset.v,'ok');coachRefreshDlg(x.id)};
A.coachClose=el=>{
  const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;
  const res=($('#coach_close_res')||{}).value||'';
  const why=(($('#coach_close_why')||{}).value||'').trim();
  if(!why)return toast('请写一句复盘结论','err');
  if(res==='暂不结案'){
    x.closeRes=res;x.closeWhy=why;
    coachSave(x,null,'暂不结案（延长观察）',why);
    toast('已记录阶段复盘，保持当前「'+x.st+'」继续观察','ok');
    return coachRefreshDlg(x.id);
  }
  const sinkBox=$('#coach_sink');const sink=!!(sinkBox&&sinkBox.checked&&!sinkBox.disabled);
  x.st='结案';x.closeRes=res;x.closeWhy=why;
  coachSave(x,'结案','结案：'+res,why);
  if(sink){const t=coachSinkTopic(x,why);toast('辅导已结案,经验已沉淀到课题池 '+t.id,'ok')}
  else toast('辅导已结案','ok');
  coachRefreshDlg(x.id);
};


/* ========== 效果追踪 ========== */
const smallNow=p=>{const e=p.eff;return Math.min(e.a,e.noCtrl?e.a:e.b)<S.cfg.minN};
function pgCloseBlock(){
  const L=visibleP().filter(p=>p.status==='评估中'||p.status==='已结项');
  return '<div class="card" style="margin-top:14px"><h3>待结项与已结项 <span class="hint">结项决策已并入各项目详情的「效果」页签：先看效果，再在同一页选结论；这里只是汇总入口。区域老师只看本区域</span></h3>'+(L.length?'<table class="t"><tr><th>项目</th><th>状态</th><th>目标 / 当前</th><th>判断</th><th>结论</th><th></th></tr>'+L.map(p=>'<tr><td><b>'+esc(p.name)+'</b></td><td>'+chip(p.status)+'</td><td>'+goalTxt(p)+',当前 '+p.cur+p.unit+'</td><td>'+(smallNow(p)?'样本不足,无法判断':pct(p)>=100?'已达成':'未达成')+'</td><td>'+(p.status==='已结项'?'<b>'+esc(p.closeRes||'')+'</b> · '+esc(p.closeWhy||''):'<span class="hint">未结项</span>')+'</td><td><a class="link" data-act="go" data-p="detail" data-id="'+p.id+'" data-pt="效果">'+(p.status==='已结项'?'查看效果':(typeof bizCanClose!=='function'||bizCanClose(p)?'去看效果并结项':'查看效果'))+' ›</a></td></tr>').join('')+'</table>':'<div class="hint">暂无可结项的项目。项目进入「评估中」后出现在这里。</div>')+'</div>';
}
function pgEffect(){
  const bossRole=UI.role.type==='boss';
  const cfgRole=typeof canConfigure==='function'&&canConfigure();
  const tabs=bossRole?['全局大盘','实测闭环与开口率','效果总览','人员就绪度','错题集','效果报告']:['效果总览','实测闭环与开口率','人员就绪度','错题集','效果报告'].concat(cfgRole?['调优与结项']:[]).concat(['全局大盘']);
  let t=curTab('effect',tabs);
  const EFF_ALIAS={'效果看板':'效果总览','效果总览':'效果总览','人员':'人员就绪度',就绪度:'人员就绪度','人员就绪度':'人员就绪度',调优:'调优与结项','复制与回炉':'调优与结项','调优与结项':'调优与结项'};
  if(EFF_ALIAS[t])t=EFF_ALIAS[t];
  if(!tabs.includes(t))t=tabs[0];
  let b='';
  const withEff=visibleP().filter(p=>p.eff);
  if(t==='全局大盘')return '<div class="ph"><h2>效果与大盘</h2><span class="hint">全局培训闭环、老板视图与项目三层效果统一入口</span></div>'+tabsH('effect',tabs)+pgOverview();
  if(t==='实测闭环与开口率')return '<div class="ph"><h2>效果与大盘</h2><span class="hint">V6 五维能力评估 × 《手册 v0.1》错题金句 × 三维归因闭环</span></div>'+tabsH('effect',tabs)+(typeof v5EffectTabHtml==='function'?v5EffectTabHtml():'<div class="hint">未加载 V6 桥接模块</div>');
  if(t==='效果总览')b=withEff.length?efOverview(visibleP()):srcBar('效果数据不是手工录入的:项目提交 → 培训 → 观察期结束后,系统在「评估中」阶段从北斗 BI(业务结果)、汽车语料(行为/话术)、清河大学(掌握度)同步。')+cta('还没有项目产生效果数据',S.projects.length?'已有 '+S.projects.length+' 个项目,但都还没到「评估中」。到项目概览里推进阶段。':'先「新增学习项目」,走完培训,再回来看效果。',S.projects.length?'<button class="btn pri" data-act="go" data-p="projects">去培训项目</button>':'<button class="btn pri" data-act="formNew">新增学习项目</button>');
  if(t==='效果报告')b=rptTab(withEff);
  if(t==='人员就绪度'){
    const view=bossRole?'group':(UI.sel.effView||'ready');
    const bar=bossRole?'<div class="src">老板视图只看群体结果；个人级明细请用区域/总部身份查看。</div>':'<div class="dnav" style="margin-bottom:10px"><button class="btn sm '+(view==='ready'?'pri':'')+'" data-act="v23EffView" data-v="ready">就绪度看板</button> <button class="btn sm '+(view==='people'?'pri':'')+'" data-act="v23EffView" data-v="people">人员明细</button></div>';
    return '<div class="ph"><h2>效果与大盘</h2><span class="hint">全局培训大盘、项目三层效果、人员就绪度与错题调优统一入口</span></div>'+tabsH('effect',tabs)+bar+(view==='people'?pgPeople():pgRdy());
  }
  if(t==='错题集')return '<div class="ph"><h2>效果与大盘</h2><span class="hint">全局培训大盘、项目三层效果、人员就绪度与错题调优统一入口</span></div>'+tabsH('effect',tabs)+pgMis();
  if(t==='调优与结项'){
    return '<div class="ph"><h2>效果与大盘</h2><span class="hint">全局培训大盘、项目三层效果、人员就绪度与错题调优统一入口</span></div>'+tabsH('effect',tabs)+pgTune();
  }
  if(false){
    const L=visibleP().filter(p=>p.status==='评估中'||p.status==='已结项');
    b=srcBar('结项是闭环的最后一步:项目进入「评估中」后在这里(或项目概览)选结论 → 复制 / 回炉 / 转入店辅导(自动生成辅导工单)/ 终止。')+(L.length?'<div class="grid g2">'+L.map(p=>'<div class="card"><h3>'+esc(p.name)+' '+chip(p.status)+'</h3><div class="hint">'+goalTxt(p)+',当前 '+p.cur+p.unit+(smallNow(p)?'(样本不足,无法判断)':'')+'</div><div style="margin:8px 0">'+(p.status==='已结项'?'结论:<b>'+p.closeRes+'</b> · '+esc(p.closeWhy||''):(smallNow(p)?'样本不足,建议延长观察期或合并下一批再判断':pct(p)>=100?'目标已达成:沉淀好做法并复制到其他区域':'目标未达成:话术回炉或转入店辅导'))+'</div>'+(p.status==='已结项'?'':(UI.role.type==='boss'?'<span class="hint">老板只读,由项目负责人结项</span>':'<button class="btn pri" data-act="closeProj" data-id="'+p.id+'">结项并选结论</button>'))+'</div>').join('')+'</div>':cta('暂无可结项的项目','项目进入「评估中」后出现在这里。',''));
  }
  return '<div class="ph"><h2>效果与大盘</h2><span class="hint">全局培训大盘（含老板视图）、项目三层效果、人员就绪度与错题调优统一入口</span></div>'+tabsH('effect',tabs)+b;
}
A.v23EffView=el=>{UI.sel.effView=el.dataset.v||'ready';UI.tab.effect='人员就绪度';render();$('#main').scrollTop=0};
A.subOk=()=>toast('订阅已保存','ok');
A.efsel=el=>{UI.ef=el.value;UI.drill=[];render()};
/* 效果总览:按培训类型综合。不同类型主指标不同,不硬压成一个数;每个项目的详细效果在项目详情「效果」页签 */
function efVerdict(p){
  if(p.status==='已结项')return {k:'closed',t:'已结项:'+(p.closeRes||'')};
  if(!p.eff)return {k:'wait',t:'尚无效果数据'};
  if(smallNow(p))return {k:'small',t:'样本不足'};
  return pct(p)>=100?{k:'ok',t:'已达成'}:{k:'bad',t:'未达成'};
}
function efOverview(P){
  const q=UI.sel.efType||'';
  const groups={};P.forEach(p=>{const k=tk(p.type,p.sub);(groups[k]||(groups[k]=[])).push(p)});
  const keys=Object.keys(S.cfg.typeDef).filter(k=>groups[k]).concat(Object.keys(groups).filter(k=>!S.cfg.typeDef[k]));
  const mainName=k=>{const d=S.cfg.typeDef[k];const i=d&&S.indicators.find(x=>x.id===d.main);return i?i.name:'—'};
  const cards=keys.map(k=>{const L=groups[k],V=L.map(efVerdict);const n=f=>V.filter(x=>x.k===f).length;const judged=n('ok')+n('bad');
    return '<div class="card kp-click" data-act="efType" data-k="'+esc(k)+'" style="margin:0;'+(q===k?'border-color:var(--pri);box-shadow:0 0 0 2px #ffe3d1;':'')+'"><h3>'+esc(k)+' <span class="hint">'+L.length+' 个项目</span></h3>'
      +'<div class="hint">主指标:'+esc(mainName(k))+'</div>'
      +'<div style="margin-top:8px;display:flex;gap:12px;flex-wrap:wrap"><span><b style="color:var(--ok)">'+n('ok')+'</b> 已达成</span><span><b style="color:var(--err)">'+n('bad')+'</b> 未达成</span><span><b>'+n('small')+'</b> 样本不足</span><span><b>'+n('wait')+'</b> 待同步</span><span><b>'+n('closed')+'</b> 已结项</span></div>'
      +'<div class="hint" style="margin-top:6px">'+(judged?'已判断 '+judged+' 个,达成率 '+Math.round(n('ok')/judged*100)+'%':'暂无可判断的项目')+'</div></div>'}).join('');
  const show=q?P.filter(p=>tk(p.type,p.sub)===q):P;
  const rows=show.map(p=>{const v=efVerdict(p);const tag={ok:'ok',bad:'err',small:'warn',wait:'',closed:'blue'}[v.k];
    return '<tr><td>'+(UI.role.type==='boss'?'<b>'+esc(p.name)+'</b>':'<a class="link" data-act="go" data-p="detail" data-id="'+p.id+'" data-pt="效果"><b>'+esc(p.name)+'</b></a>')+'</td><td>'+esc(tk(p.type,p.sub))+'</td><td>'+esc(p.metric)+'</td><td>'+p.base+p.unit+' → '+p.target+p.unit+'</td><td>'+(p.cur==null?'<span class="hint">待同步</span>':p.cur+p.unit)+'</td><td>'+(p.cur==null||smallNow(p)?'—':pct(p)+'%')+'</td><td><span class="tag '+tag+'">'+esc(v.t)+'</span></td><td>'+chip(p.status)+'</td></tr>'}).join('');
  return srcBar('效果必须落在具体的项目 / 培训目标上才有意义。这里按培训类型综合：每类用自己的主指标，不混成一个数；点类型筛选下面的列表，'+(UI.role.type==='boss'?'老板视图只读群体结果，不进入项目明细。':'点项目进入详情里的「效果」页签（目标 vs 实际、对照、下钻、结项都在那里）。')+'个人维度的综合结果看「人员就绪度」。')
    +(keys.length?'<div class="grid g3" style="margin-bottom:14px">'+cards+'</div>':'')
    +'<div class="card"><h3>项目列表 '+(q?'<span class="tag pri">'+esc(q)+'</span> <a class="link" data-act="efType" data-k="">清除筛选</a>':'<span class="hint">全部类型</span>')+'</h3>'
    +(rows?'<table class="t"><tr><th>项目</th><th>培训类型</th><th>主指标</th><th>基线 → 目标</th><th>当前</th><th>进度</th><th>判断</th><th>阶段</th></tr>'+rows+'</table>':'<div class="hint">没有符合条件的项目。</div>')+'</div>';
}
A.efType=el=>{UI.sel.efType=(UI.sel.efType===el.dataset.k)?'':el.dataset.k;render()};
/* 项目详情「效果」页签:效果本就针对某个项目,直接在详情里看,不再跳到全局页面;结项决策放在看完结论的地方 */
function tabEffect(p){
  if(!p.eff)return cta('还没有效果数据','项目当前处于「'+p.status+'」。效果数据在「评估中」阶段同步(北斗 BI / 汽车语料 / 清河大学)。','<button class="btn" data-act="ptab" data-v="概览">去概览推进阶段</button>');
  const closed=p.status==='已结项';
  const verdict=smallNow(p)?'样本不足,建议延长观察期或合并下一批再判断':pct(p)>=100?'目标已达成:沉淀好做法并复制到其他区域':'目标未达成:话术回炉或转入店辅导';
  const decide='<div class="card" style="border-color:var(--pri)"><h3>结项与下一步 '+chip(p.status)+'</h3>'
    +(closed?'<div>结论:<b>'+esc(p.closeRes||'')+'</b> · '+esc(p.closeWhy||'')+'</div>'
      :'<div class="hint" style="margin-bottom:8px">看完上面的目标达成、对照和下钻,在这里决定:复制 / 回炉 / 转入店辅导 / 终止。参考:'+verdict+'</div>'
        +(p.status==='评估中'?(typeof bizCanClose!=='function'||bizCanClose(p)?'<button class="btn pri" data-act="closeProj" data-id="'+p.id+'">结项并选结论</button>':'<span class="hint">你不能结项:'+esc(bizCloseWhyNot(p))+'</span>'):'<span class="hint">项目进入「评估中」后才能结项(当前:'+p.status+')</span>'))
    +(p.reworkPending?'<div class="tag warn" style="display:block;margin-top:8px;white-space:normal;line-height:1.8;padding:6px 12px">区域老师申请「回炉」,等待总部确认:'+esc(p.reworkPending.why)+(UI.role.type==='hq'?' <button class="btn sm pri" data-act="reworkOk" data-id="'+p.id+'">确认回炉</button> <button class="btn sm" data-act="reworkNo" data-id="'+p.id+'">驳回</button>':'')+'</div>':'')
    +(p.ctrlHit?'<div class="tag warn" style="display:block;margin-top:8px;white-space:normal;line-height:1.8;padding:6px 12px">对照已被干预 '+p.ctrlHit+' 次(见项目操作记录),本项目的「受训 vs 对照」结论仅供参考。</div>':'')
    +'</div>';
  return efBoard(null,p)+decide;
}
/* efBoard(list):效果追踪里的多项目版(带项目下拉);efBoard(null,p):项目详情「效果」页签的内嵌版(固定本项目,不带下拉) */
function efBoard(list,only){
  if(only){if(UI.drillP!==only.id){UI.drillP=only.id;UI.drill=[]}}
  else if(!list.some(p=>p.id===UI.ef))UI.ef=list[0].id;
  const p=only||proj(UI.ef),e=p.eff;const small=smallNow(p);const d=e.did;const asrBad=S.cfg.asrNow<S.cfg.asr;
  const status=small?'<span class="tag warn" style="font-size:14px">无法判断</span>':(metV(p,p.cur)?'<span class="tag ok" style="font-size:14px">已达成</span>':'<span class="tag err" style="font-size:14px">未达成</span>');
  const diff=(d[1]-d[0])-(d[3]-d[2]);
  let b=(only?'<div class="fil"><span class="hint">数据同步于 '+e.syncAt+';观察期结束后留出数据延迟再出结论</span></div>':'<div class="fil"><span>选择项目:</span><select data-wc="efsel">'+list.map(i=>'<option value="'+i.id+'" '+(UI.ef===i.id?'selected':'')+'>'+esc(i.name)+'('+i.status+')</option>').join('')+'</select><span class="hint">数据同步于 '+e.syncAt+';观察期结束后留出数据延迟再出结论</span> <a class="link" data-act="go" data-p="projects" data-id="'+p.id+'" data-pt="效果">在项目详情里查看 ›</a></div>')
   +srcBar('本页每个数字都标注了来源:基线来自创建项目时的北斗 BI / 汽车语料快照;当前值与三层指标在「评估中」阶段同步;样本门槛 '+S.cfg.minN+'、ASR 底线 '+S.cfg.asr+'% 取自「配置中心」。')
   +'<div class="card"><h3>目标 vs 实际 '+status+'</h3><div class="grid g4"><div><div class="hint">指标</div><b>'+p.metric+'</b></div><div><div class="hint">基线</div><b>'+p.base+p.unit+'</b>'+ds(p.baseSrc)+'</div><div><div class="hint">目标(创建时设定)</div><b style="color:var(--pri)">'+p.target+p.unit+'</b></div><div><div class="hint">当前</div><b>'+p.cur+p.unit+'</b></div></div>'+(small?'':'<div style="margin-top:10px"><div class="bar" style="height:12px"><i class="'+(metV(p,p.cur)?'ok':'')+'" style="width:'+Math.min(100,pct(p))+'%"></i></div><div class="hint" style="margin-top:4px">达成进度 '+pct(p)+'%(类型:'+typeTxt(p)+')</div></div>')
   +(small?'<div class="card" style="background:#fff7e0;margin:10px 0 0;border-color:#f3dc9b">样本不足:受训 '+e.a+' 人'+(e.noCtrl?'':' / 对照 '+e.b+' 人')+',低于门槛 '+S.cfg.minN+' 人(配置中心)。只展示趋势,不写「达成 / 未达成」。</div>':'')+'</div>'
   +'<div class="card"><h3>三层指标(受训 vs 对照)</h3><div class="grid g3">'+e.L.map((l,i)=>'<div style="border:1px solid var(--bd);border-radius:6px;padding:12px"><div class="hint">第 '+(i+1)+' 层</div><b>'+l.n+'</b>'+l.rows.map(r=>{const gate=l.asr&&asrBad;return '<div style="display:flex;justify-content:space-between;margin-top:6px;gap:8px"><span class="hint">'+r[0]+(r[2]?ds(r[2]):'')+'</span><b>'+(gate?'<span class="tag warn">数据暂缺</span>':r[1])+'</b></div>'}).join('')+(l.asr&&asrBad?'<div class="hint err" style="margin-top:6px">ASR 准确率 '+S.cfg.asrNow+'% 低于底线 '+S.cfg.asr+'%,关键词类指标暂不展示(配置中心可调)</div>':'')+'</div>').join('')+'</div></div>'
   +'<div class="grid g2"><div class="card"><h3>对照方式与可信度 '+chip(e.trust)+'</h3><div>'+RELEASE[p.rel].n+':'+RELEASE[p.rel].way+'</div><ul class="hint" style="margin:8px 0 0 18px">'+RELEASE[p.rel].why.map(x=>'<li>'+x+'</li>').join('')+'<li>受训 '+e.a+' 人'+(e.noCtrl?'':'、对照 '+e.b+' 人')+'</li></ul>'+e.inf.map(x=>'<div class="tag warn" style="margin-top:6px;display:block;line-height:1.6;padding:2px 8px">可能干扰:'+esc(x)+'</div>').join('')+'<div class="hint" style="margin-top:8px">受训人数口径:'+(p.off&&p.signup==='报名制'?'线下班次培训取报名名额 '+p.quota:'取覆盖范围预估人数')+';'+(p.goal.main.params['离职人员']==='保留'?'离职人员保留在统计内(指标参数「离职人员」=保留)':'观察期内离职人员已剔除 '+(Math.round(e.a*0.03)+hsh(p.id)%3)+' 人,转店 '+(1+hsh(p.id+'t')%4)+' 人已标注并按规则归属(来源:入转调离)')+'</div>'+'<h4>双重差分</h4>'+(small||e.noCtrl?'<div class="hint">'+(e.noCtrl?'没有对照,仅供参考。':'样本不足,不计算结论,仅展示趋势。')+'</div>':'<div>(试点后 − 试点前) − (对照后 − 对照前)<br>= ('+d[1]+' − '+d[0]+') − ('+d[3]+' − '+d[2]+') = <b style="color:'+((p.goal.main.dir==='低'?diff<=0:diff>=0)?'var(--ok)':'var(--err)')+';font-size:18px">'+(diff>=0?'+':'')+diff.toFixed(1)+'pt</b></div><div class="hint">展示相关性,不作因果结论。</div>')+'</div>'
   +'<div class="card"><h3>走势(试点 vs 对照)</h3>'+lineSvg([{n:'试点',c:'#ff6900',d:e.pilot},{n:'对照',c:'#4e8cff',d:e.ctrl,dash:1}],{w:460,h:200,cut:e.cut})+'</div></div>'
   +efDrill(p);
  return b;
}
const NAMES=['刘子涵','陈思远','赵一鸣','孙雅婷','周凯','吴佳怡','郑浩然','王诗琪','冯俊杰'];
function efDrill(p){
  const L=UI.drill;const all=storeRows(p).filter(x=>UI.role.type!=='region'||x.reg===UI.role.region);let rows=[],hd='';
  if(L.length===0){hd='区域';rows=p.aud.regions.filter(r=>all.some(x=>x.reg===r)).map(r=>{const s=all.filter(x=>x.reg===r);const n=s.reduce((a,x)=>a+x.n,0);return{name:r,n,v:+(s.reduce((a,x)=>a+x.v*x.n,0)/n).toFixed(1),c:+(s.reduce((a,x)=>a+x.c*x.n,0)/n).toFixed(1),sub:true}})}
  else if(L.length===1){hd='门店';rows=all.filter(x=>x.reg===L[0]).map(x=>({name:x.store,n:x.n,v:x.v,c:x.c,sub:true}))}
  else{hd='人员';const real=PEOPLE.filter(x=>x.store===L[1]&&eligible(p,x));const nm=real.map(x=>x.name).concat(NAMES.slice(0,3));rows=nm.slice(0,3).map((n,i)=>{const s=all.find(x=>x.store===L[1]);return{name:n,n:1,v:+(s.v+((hsh(n)%60)-30)/10).toFixed(1),c:s.c}})}
  return '<div class="card"><h3>下钻:区域 → 门店 → 人 '+ds('北斗 BI / 汽车语料')+'</h3><div style="margin-bottom:8px"><a class="link" data-act="drill" data-l="">全部区域</a>'+L.map((x,i)=>' › <a class="link" data-act="drill" data-l="'+L.slice(0,i+1).join(',')+'">'+x+'</a>').join('')+'</div><table class="t"><tr><th>'+hd+'</th><th>受训人数</th><th>'+p.metric+'(受训)</th><th>对照</th><th>差值</th><th>是否达目标</th><th></th></tr>'+rows.map(r=>'<tr><td>'+r.name+'</td><td>'+r.n+'</td><td>'+r.v+p.unit+'</td><td>'+r.c+p.unit+'</td><td style="color:'+((p.goal.main.dir==='低'?r.v-r.c<=0:r.v-r.c>=0)?'var(--ok)':'var(--err)')+'">'+(r.v-r.c>=0?'+':'')+(r.v-r.c).toFixed(1)+'pt</td><td>'+(metV(p,r.v)?'<span class="tag ok">达标</span>':'<span class="tag err">未达标</span>')+'</td><td>'+(r.sub?'<button class="link" data-act="drill" data-l="'+L.concat(r.name).join(',')+'">下钻 ›</button>':'')+'</td></tr>').join('')+'</table></div>';
}
A.drill=el=>{UI.drill=el.dataset.l?el.dataset.l.split(','):[];render()};

/* ========== 配置中心 ========== */
function pgConfig(){
  /* 12 个页签按「改的是什么」分组:页签值不变(旧链接、测试、跳转都沿用),只是多一层分组栏 */
  const CFG_GROUPS=[['项目与考核规则',['指标库','培训类型默认值','阈值与口径','业务规则']],['岗位与能力标准',['岗位画像','维度体系','评价口径','学习包模板']],['内容风控与数据源',['内容管理','评审灰度','知识点规则','数据源']]];
  const tabs=[].concat(...CFG_GROUPS.map(g=>g[1]));const t=curTab('config',tabs);let b='';
  const grp=(CFG_GROUPS.find(g=>g[1].includes(t))||CFG_GROUPS[0]);
  const cellsOver=()=>{let n=0;[...new Set(PEOPLE.map(x=>x.store))].forEach(s=>WEEKS.forEach(w=>{if(loadAt(s,w)>S.cfg.limit)n++}));return n};
  const resN=Object.values(S.results).reduce((s,r)=>s+Object.values(r).filter(x=>x.offline!=null).length,0);
  if(t==='指标库'){
    const LAY={lrn:'学习过程',beh:'行为 / 话术',biz:'业务结果'};
    b=srcBar('「培训目标」选的指标都从这里来。<b>新增指标 3 步生效:</b>① 在这里定义口径(数据源、分子 / 分母、方向、基线窗口、项目里可调参数)并「启用」→ 立刻出现在「新增学习项目 → 培训目标」的主指标 / 辅助指标里;② (可选)到「培训类型默认值」把它设为某类型的默认主 / 辅助指标;③ 新增项目时选用,提交后取口径快照锁定。改口径只影响之后新增的项目。')
     +'<div class="ph"><span></span><button class="btn pri" data-act="indEdit" data-id="">新增指标</button></div><div class="tw"><table class="t"><tr><th>指标</th><th>状态</th><th>数据源 / 展示层</th><th>口径(分子 ÷ 分母)</th><th>方向</th><th>项目里可配参数</th><th>默认用于(培训类型)</th><th>被项目使用</th><th>操作</th></tr>'
     +S.indicators.map(i=>{const dt=Object.keys(S.cfg.typeDef).filter(k=>S.cfg.typeDef[k].main===i.id||S.cfg.typeDef[k].aux.includes(i.id));return '<tr style="'+(i.on===false?'opacity:.55':'')+'"><td><b>'+esc(i.name)+'</b><div class="hint">'+i.tpl+(i.custom?' · 自定义':'')+'</div></td><td>'+(i.on===false?'<span class="tag">已停用</span>':'<span class="tag ok">已启用</span>')+'</td><td>'+i.src+'<div class="hint">'+(LAY[i.cat]||'业务结果')+'层</div></td><td>'+esc(i.num)+' ÷ '+esc(i.den)+'<div class="hint">基线取近 '+i.bwin+' 天</div></td><td>'+(i.dir==='低'?'越低越好':'越高越好')+'</td><td>'+(i.params.length?i.params.map(p=>'<span class="tag">'+p[0].replace('(选填)','')+'</span>').join(''):'<span class="hint">无</span>')+'</td><td>'+(dt.length?dt.map(k=>'<span class="tag blue">'+k+'</span>').join(''):'<span class="hint">未绑定</span>')+'</td><td>'+indUse(i.id)+' 个</td><td><button class="link" data-act="indEdit" data-id="'+i.id+'">编辑</button><button class="link" data-act="indToggle" data-id="'+i.id+'">'+(i.on===false?'启用':'停用')+'</button>'+(i.custom&&!indUse(i.id)?'<button class="link err" data-act="indDel" data-id="'+i.id+'">删除</button>':'')+'</td></tr>'}).join('')+'</table></div>'
     +'<div class="hint" style="margin-top:8px">例:「新人首月开单率」= 过训后 N 天内有锁单的新人 ÷ 已过训新人。N、统计维度、分母范围、离职人员处理都是参数,在「新增学习项目 → 培训目标」按项目选择;与现有看板「30 天人均锁单量」是两个指标,并存。</div>';
  }
  if(t==='培训类型默认值'){
    b=srcBar('「新增学习项目」选了培训类型后,按这里带出主指标、辅助指标、对照方式、观察周期;线下类(新人训 / 进阶训)还会预置一个「线下班次培训」节点。可改。')
     +'<div class="tw"><table class="t"><tr><th>培训类型</th><th>主指标</th><th>辅助指标</th><th>默认对照方式</th><th>观察周期(天)</th><th>预置节点</th></tr>'+Object.keys(S.cfg.typeDef).map(k=>{const d=S.cfg.typeDef[k];const kk=k.replace(/'/g,'');return '<tr><td><b>'+k+'</b></td><td><select data-wc="tdmain" data-k="'+k+'">'+activeInds().map(i=>'<option value="'+i.id+'" '+(d.main===i.id?'selected':'')+'>'+i.name+'</option>').join('')+'</select></td><td>'+activeInds().filter(i=>i.id!==d.main).map(i=>'<label style="margin-right:8px;white-space:nowrap"><input type="checkbox" data-wc="tdaux" data-k="'+k+'" value="'+i.id+'" '+(d.aux.includes(i.id)?'checked':'')+'> '+i.name+'</label>').join('')+'</td><td><select data-wc="tdrel" data-k="'+k+'">'+Object.keys(RELEASE).map(r=>'<option value="'+r+'" '+(d.rel===r?'selected':'')+'>'+RELEASE[r].n.split('(')[0]+'</option>').join('')+'</select></td><td><input type="number" data-wc="tdcyc" data-k="'+k+'" value="'+esc(d.cycle)+'" style="width:80px;border:1px solid var(--bd);border-radius:4px;padding:3px 6px"></td><td>'+(OFFLINE_TYPES.includes(k)?'线下班次培训':'-')+'</td></tr>'}).join('')+'</table></div>';
  }
  if(t==='阈值与口径'){
    const rows=[
     ['limit','同批人在途任务上限','人',[['学习任务 → 培训日历','projects','培训日历'],['新增学习项目 →「覆盖角色」下发管控','form']],'目前培训日历里有 <b>'+cellsOver()+'</b> 个门店周超限'],
     ['minN','样本量门槛','人',[['新增学习项目 →「覆盖角色」样本提示','form'],['效果追踪 → 效果看板「是否下结论」','effect','效果看板']],'目前 <b>'+S.projects.filter(p=>p.eff&&smallNow(p)).length+'</b> 个项目因样本不足无法判断'],
     ['pass','培训结果通过线','分',[['学习项目详情 → 培训结果「通过 / 未通过」判定','projects']],'已录入线下成绩 <b>'+resN+'</b> 条'],
     ['wOnline','总评中线上成绩占比','%',[['学习项目详情 → 培训结果「总评」计算','projects']],'线下占比 = '+(100-S.cfg.wOnline)+'%'],
     ['asr','话术使用率 ASR 准确率底线','%',[['效果追踪 → 效果看板「行为 / 话术」层']],'当前汽车语料 ASR 准确率 <b>'+S.cfg.asrNow+'%</b>('+(S.cfg.asrNow>=S.cfg.asr?'达标,关键词指标正常展示':'低于底线,关键词指标显示「数据暂缺」')+')'],
     ['topicSess','课题出题:候选聚类最少会话数','条',[['课题池 → 系统出题(判定是否出题)','topics','系统出题']],'已有 <b>'+S.batches.length+'</b> 个批次,已出课题 <b>'+S.topics.filter(t=>t.src==='系统出题').length+'</b> 个'],
     ['topicStores','课题出题:候选聚类最少涉及门店数','家',[['课题池 → 系统出题(判定是否出题)','topics','系统出题']],'与上一项同时满足才出题'],
     ['dislikeTh','话术点踩率预警线','%',[['内容管理 → 使用与反馈「点踩偏高」标记','content','使用与反馈'],['学习项目 → 灰度对比「通过标准」','projects']],'目前 <b>'+S.contents.filter(c=>c.up+c.down>0&&c.down/(c.up+c.down)*100>=S.cfg.dislikeTh).length+'</b> 条内容被标「点踩偏高」'],
     ['hitTh','话术语料命中率预警线','%',[['内容管理 → 使用与反馈「命中偏低」标记','content','使用与反馈']],'目前 <b>'+S.contents.filter(hitLow).length+'</b> 条话术被标「命中偏低」(ASR 达标时才判定)']
    ];
    b=srcBar('系统规则的唯一来源,改了立刻在「作用于」列的页面生效。新人开单率的统计窗口等口径不在这里,在「指标库」。')
     +'<div class="tw"><table class="t"><tr><th>配置项</th><th style="width:110px">当前值</th><th>作用于哪里</th><th>当前引用情况</th></tr>'+rows.map(r=>'<tr><td><b>'+r[1]+'</b></td><td><input type="number" id="cf_'+r[0]+'" value="'+S.cfg[r[0]]+'" style="width:70px;border:1px solid var(--bd);border-radius:4px;padding:4px 6px"> '+r[2]+'</td><td>'+r[3].map(x=>x[1]?'<div><a class="link" data-act="go" data-p="'+x[1]+'"'+(x[2]?' data-t="'+x[2]+'"':'')+'>'+x[0]+'</a></div>':'<div>'+x[0]+'</div>').join('')+'</td><td>'+r[4]+'</td></tr>').join('')+'</table></div><div style="margin-top:10px"><button class="btn pri" data-act="cfgSave">保存</button> <span class="hint">试试把「样本量门槛」改成 50,再看效果看板;或把「ASR 底线」改成 90,看行为 / 话术层变化。</span></div>';
  }
  if(t==='知识点库 v1.2')b=cfgTaxLib();
  if(t==='维度体系')b=cfgDims();
  if(t==='岗位画像')b=cfgProfile();
  if(t==='评价口径')b=cfgEval();
  if(t==='学习包模板')b=cfgPack();
  if(t==='知识点规则')b=kpRules();
  if(t==='内容管理'){
    const T=S.cfg.tax;const L={car:'车型',theme:'场景分类',subject:'主题对象',scene:'场景',ability:'能力维度',aud:'适用人群'};
    b=srcBar('内容管理的「分类标签」「有效期提醒」「绝对化用语词表」在这里维护,改了立刻作用于内容管理的筛选、编辑页的下拉、质量检查和到期提醒。')
     +'<div class="card"><h3>标签体系 <span class="hint">用于检索,也是效果归因的挂钩点(能力维度 → 效果)</span></h3><table class="t"><tr><th style="width:110px">维度</th><th>可选值</th><th style="width:260px">新增</th></tr>'+Object.keys(L).map(k=>'<tr><td><b>'+L[k]+'</b></td><td>'+T[k].map(v=>'<span class="tag" style="margin:0 6px 6px 0;padding:3px 8px">'+esc(v)+' <a class="link" data-act="taxDel" data-k="'+k+'" data-v="'+esc(v)+'">×</a></span>').join('')+'</td><td><div style="display:flex;gap:6px"><input type="text" id="tax_'+k+'" placeholder="新值" style="width:140px"><button class="btn sm" data-act="taxAdd" data-k="'+k+'">添加</button></div></td></tr>').join('')+'</table><div class="hint" style="margin-top:6px">删除只影响今后选择,已打了该标签的内容保持不变。能力维度对应文档的「探需、场景化讲车、顾虑解除」三个收敛方向。</div></div>'
     +'<div class="card"><h3>有效期与质量规则</h3><div class="fgrid"><div class="fld"><label>到期提前提醒(天)</label><input type="number" id="cf_expWarn" value="'+S.cfg.expWarn+'" style="width:120px"><div class="fh">内容到期前这么多天进入创建人的「即将到期」待办;到期当天自动下线(可续期 / 改版)</div></div><div class="fld full"><label>绝对化 / 高风险用语词表(逗号分隔)</label><input type="text" id="cf_banned" value="'+esc(S.cfg.banned.join(', '))+'"><div class="fh">内容正文含这些词,质量检查会「提醒」(不拦截,由人决定)。目前 <b>'+S.contents.filter(c=>qcheck(qIn(c)).soft.some(x=>/绝对化/.test(x))).length+'</b> 条内容命中</div></div></div><button class="btn pri" data-act="cfgContent">保存</button></div>'
     +'<div class="card"><h3>硬规则(提交审核前必须满足,代码固定)</h3><div class="hint" style="line-height:2">政策类内容:必须有有效期和出处 · 话术:必须有关键词组 · 其余沿用现有「内容管理」的必填校验(标题、讲师、封面图、可见范围、对应素材)</div></div>';
  }
  if(t==='评审灰度')b=typeof cfgReview==='function'?cfgReview():'';
  if(t==='业务规则')b=typeof cfgBiz==='function'?cfgBiz():'';
  if(t==='数据源')b=srcBar('系统里所有「不是人手工录入」的数据都来自这里,只读。点「立即同步」模拟一次拉取。')
    +(typeof kpQh==='function'?'<div class="card" style="margin-bottom:14px"><h3>清河迁移清单 <span class="hint">原「知识点 → 清河迁移」，一次性任务，不占日常页签</span></h3>'+kpQh()+'</div>':'')
    +'<div class="tw"><table class="t"><tr><th>数据源</th><th>系统</th><th>提供什么</th><th>用在哪里</th><th>同步频率</th><th>状态</th></tr>'+DS.map(d=>'<tr><td><b>'+d[0]+'</b></td><td>'+d[1]+'</td><td>'+d[2]+'</td><td>'+d[3]+'</td><td>'+d[4]+'</td><td><span class="tag ok">已连接</span> <button class="link" data-act="dsSync" data-n="'+d[0]+'">立即同步</button></td></tr>').join('')+'</table></div>'
    +'<div class="card" style="margin-top:14px"><h3>人员主数据概况(人事系统)</h3><table class="t"><tr><th>区域</th><th>销售顾问</th><th>其中新人(入职 ≤ 90 天)</th><th>门店</th></tr>'+Object.keys(REG).map(r=>'<tr><td>'+r+'</td><td>'+REG[r].all+'</td><td>'+REG[r].nb+'</td><td>'+REG[r].stores.join('、')+'</td></tr>').join('')+'</table><div class="hint" style="margin-top:6px">「覆盖角色」的预估人数、新人判定都取自这张表;演示名单 '+PEOPLE.length+' 人是其中可在零售通扮演的学员。</div></div>';
  if(t==='标签管理')b=cfgDims();
  return '<div class="ph"><h2>配置中心</h2></div>'
   +'<div class="wb-tabs" style="margin-bottom:8px">'+CFG_GROUPS.map(g=>'<span class="'+(g===grp?'on':'')+'" data-act="tab" data-k="config" data-v="'+g[1][0]+'">'+g[0]+' '+g[1].length+'</span>').join('')+'</div>'
   +tabsH('config',grp[1])+b;
}
A.tdmain=el=>{const d=S.cfg.typeDef[el.dataset.k];d.main=el.value;d.aux=d.aux.filter(x=>x!==el.value);toast('「'+el.dataset.k+'」默认主指标已改,新增项目时生效','ok');render()};
A.tdaux=el=>{const d=S.cfg.typeDef[el.dataset.k];d.aux=el.checked?[...new Set([...d.aux,el.value])]:d.aux.filter(x=>x!==el.value)};
A.tdrel=el=>{S.cfg.typeDef[el.dataset.k].rel=el.value;toast('默认对照方式已改','ok')};
A.tdcyc=el=>{S.cfg.typeDef[el.dataset.k].cycle=+el.value||30;toast('默认观察周期已改,新增项目时带出','ok')};
A.dsSync=el=>toast('已从「'+el.dataset.n+'」同步最新数据(示意)','ok');
A.addRole=()=>openDlg('添加角色成员','<div class="f"><label><b>*</b>姓名</label><div class="in"><input type="text" id="rn_n"></div></div><div class="f"><label>角色</label><div class="in"><select id="rn_r"><option>区域老师</option><option>总部培训部</option></select></div></div><div class="f"><label>负责区域</label><div class="in"><select id="rn_g">'+allRegions.concat(['全国']).map(r=>'<option>'+r+'</option>').join('')+'</select></div></div>','<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="addRoleOk">添加</button>');
A.addRoleOk=()=>{const n=$('#rn_n').value.trim();if(!n)return toast('请填写姓名','err');S.roles.push({name:n,role:$('#rn_r').value,region:$('#rn_g').value});closeDlg();toast('已添加,线下班次培训的「审批人」下拉里可选','ok');render()};
A.taxAdd=el=>{const k=el.dataset.k;const v=($('#tax_'+k).value||'').trim();if(!v)return toast('请填写新值','err');if(S.cfg.tax[k].includes(v))return toast('已存在','err');S.cfg.tax[k].push(v);render()};
A.taxDel=el=>{const k=el.dataset.k;if(S.cfg.tax[k].length<=1)return toast('至少保留一个','err');S.cfg.tax[k]=S.cfg.tax[k].filter(x=>x!==el.dataset.v);render()};
A.cfgContent=()=>{const n=+$('#cf_expWarn').value;if(!(n>0))return toast('提醒天数请填大于 0 的数','err');S.cfg.expWarn=n;S.cfg.banned=($('#cf_banned').value||'').split(/[,,、\s]+/).map(x=>x.trim()).filter(Boolean);toast('已保存','ok');render()};
A.cfgSave=()=>{const ks=['limit','minN','pass','wOnline','asr','dislikeTh','hitTh','topicSess','topicStores'];const v={};for(const k of ks){v[k]=+$('#cf_'+k).value;if(!(v[k]>0))return toast('请填写大于 0 的数值','err')}
  if(v.wOnline>100||v.asr>100||v.pass>100||v.dislikeTh>100)return toast('占比 / 分数不能超过 100','err');ks.forEach(k=>S.cfg[k]=v[k]);toast('已保存,已在作用的页面生效','ok');render()};
const activeInds=()=>S.indicators.filter(i=>i.on!==false);
const PT=[['text','文本'],['num','数字'],['sel','下拉(填选项)'],['tags','关键词组']];
function pRows(rows){return rows.map((r,k)=>'<div class="row" style="display:grid;grid-template-columns:1.2fr 1fr 1.6fr auto;gap:8px;margin-bottom:6px"><input type="text" class="ip_n" value="'+esc(r[0])+'" placeholder="参数名,如 时间窗口(天)"><select class="ip_t">'+PT.map(t=>'<option value="'+t[0]+'" '+(r[1]===t[0]?'selected':'')+'>'+t[1]+'</option>').join('')+'</select><input type="text" class="ip_v" value="'+esc(r[2])+'" placeholder="'+(r[1]==='sel'?'选项,用 | 分隔,第一个为默认':'默认值')+'"><button class="btn sm err" data-act="ipDel" data-k="'+k+'">删</button></div>').join('')||'<div class="hint">没有参数:项目里不能再调整这个指标的口径</div>'}
function ipCollect(){const rows=[...document.querySelectorAll('.ip_n')].map((x,k)=>[x.value.trim(),document.querySelectorAll('.ip_t')[k].value,document.querySelectorAll('.ip_v')[k].value.trim()]);return rows}
function indChecks(i){
  const r=window._ir,okName=!!$('#in_n').value.trim(),okDef=!!$('#in_a').value.trim()&&!!$('#in_b').value.trim();
  const src=$('#in_s').value;const conn=DS.some(d=>d[1]===src||d[0]===src||src.includes(d[0]));
  const used=Object.keys(S.cfg.typeDef).filter(k=>S.cfg.typeDef[k].main===(i&&i.id)||S.cfg.typeDef[k].aux.includes(i&&i.id));
  const ck=(ok,t,h)=>'<div class="chk '+(ok?'ok':'must')+'"><b>'+(ok?'✓':'!')+'</b><span>'+t+(h?' <span class="hint">'+h+'</span>':'')+'</span></div>';
  return ck(okName&&okDef,'口径完整','名称、分子、分母都已填')+ck(conn,'数据源已连接','「'+src+'」可取数('+(conn?'配置中心 → 数据源':'未连接,取不到数')+')')+ck($('#in_on').checked,'已启用','停用后不会出现在新增项目里')
   +'<div class="chk '+(used.length?'ok':'rec')+'"><b>'+(used.length?'✓':'·')+'</b><span>'+(used.length?'已设为默认指标:'+used.join('、'):'未设为任何类型的默认指标')+' <span class="hint">(可选,在「培训类型默认值」绑定)</span></span></div>'}
A.indRefresh=()=>{const e=$('#ind_chk');if(e)e.innerHTML=indChecks(window._ii)};
A.indEdit=el=>{const i=el.dataset.id?ind(el.dataset.id):{name:'',src:'北斗 BI',tpl:'⑤ 过程量与结果',cat:'biz',num:'',den:'',bwin:30,params:[],rng:[30,50],note:'',dir:'高',on:true,custom:1};window._ii=el.dataset.id?i:null;window._ir=i;
  const opt=(arr,cur)=>arr.map(o=>'<option '+(cur===o?'selected':'')+'>'+o+'</option>').join('');
  openDlg(el.dataset.id?'编辑指标 · '+i.name:'新增指标','<div class="fgrid"><div class="fld full"><label><b>*</b>指标名称</label><input type="text" id="in_n" value="'+esc(i.name)+'" placeholder="如 到店率" oninput="A.indRefresh()"></div>'
   +'<div class="fld"><label><b>*</b>数据源</label><select id="in_s" data-wc="indRef">'+opt(['北斗 BI','汽车语料','清河大学'],i.src)+'</select><div class="fh">决定基线和效果数据从哪里取</div></div>'
   +'<div class="fld"><label>效果页展示层</label><select id="in_c"><option value="lrn" '+(i.cat==='lrn'?'selected':'')+'>学习过程</option><option value="beh" '+(i.cat==='beh'?'selected':'')+'>行为 / 话术</option><option value="biz" '+(i.cat==='biz'?'selected':'')+'>业务结果</option></select><div class="fh">效果追踪「三层指标」里放哪一层</div></div>'
   +'<div class="fld"><label>验证方法模板</label><select id="in_t">'+opt(['① 关键词开口率','② 转化比例','③ 行为出现率','④ 掌握度','⑤ 过程量与结果'],i.tpl)+'</select><div class="fh">项目里会显示为该验证方法</div></div>'
   +'<div class="fld"><label>指标方向</label><select id="in_d"><option value="高" '+(i.dir!=='低'?'selected':'')+'>越高越好(目标需高于基线)</option><option value="低" '+(i.dir==='低'?'selected':'')+'>越低越好(目标需低于基线)</option></select></div>'
   +'<div class="fld full"><label><b>*</b>分子口径</label><input type="text" id="in_a" value="'+esc(i.num)+'" placeholder="如 到店人数" oninput="A.indRefresh()"></div><div class="fld full"><label><b>*</b>分母口径</label><input type="text" id="in_b" value="'+esc(i.den)+'" placeholder="如 邀约人数" oninput="A.indRefresh()"></div>'
   +'<div class="fld"><label>基线取数窗口(天)</label><input type="number" id="in_w" value="'+i.bwin+'"><div class="fh">新增项目时按覆盖范围取近 N 天</div></div><div class="fld"><label>状态</label><label style="font-weight:400"><input type="checkbox" id="in_on" '+(i.on!==false?'checked':'')+' onchange="A.indRefresh()"> 启用(可在新增项目里选用)</label></div>'
   +'<div class="fld full"><label>项目里可调参数 <button class="btn sm" data-act="ipAdd" style="margin-left:8px">+ 加一个参数</button></label><div id="iprows">'+pRows(i.params.map(p=>[p[0],p[1],p[1]==='sel'?p[2]:p[2]]))+'</div><div class="fh">参数在「新增学习项目 → 培训目标」里按项目填,比如时间窗口、统计维度。没有参数就不能在项目里调口径。</div></div></div>'
   +'<div class="card" style="background:#fafbfc;margin:14px 0 0;padding:14px 16px"><h3 style="font-size:14px">生效检查 <button class="btn sm" data-act="indTest">测试取数</button></h3><div id="ind_chk">'+'</div></div>','<button class="btn" data-act="close">取消</button><button class="btn pri" data-act="indSave" data-id="'+(el.dataset.id||'')+'">保存</button>',true);
  A.indRefresh()};
A.indRef=()=>A.indRefresh();
A.ipAdd=()=>{const rows=ipCollect();rows.push(['','text','']);$('#iprows').innerHTML=pRows(rows)};
A.ipDel=el=>{const rows=ipCollect();rows.splice(+el.dataset.k,1);$('#iprows').innerHTML=pRows(rows)};
A.indTest=()=>{const n=$('#in_n').value.trim()||'该指标',h=hsh(n+$('#in_a').value);const v=(20+h%30+(h%10)/10).toFixed(1);toast('测试取数成功:「'+n+'」近 '+($('#in_w').value||30)+' 天基线约 '+v+'%('+$('#in_s').value+',示意值)','ok')};
A.indToggle=el=>{const i=ind(el.dataset.id);i.on=i.on===false;const bound=Object.keys(S.cfg.typeDef).filter(k=>S.cfg.typeDef[k].main===i.id);if(!i.on&&bound.length)toast('已停用。注意「'+bound.join('、')+'」类型默认主指标是它,新增项目时会自动换成第一个启用的指标','');else toast(i.on?'已启用,新增项目里可选':'已停用,新增项目里不再出现(已提交项目不受影响)','ok');render()};
A.indDel=el=>{const bound=Object.keys(S.cfg.typeDef).filter(k=>S.cfg.typeDef[k].main===el.dataset.id||S.cfg.typeDef[k].aux.includes(el.dataset.id));if(indUse(el.dataset.id)||bound.length)return toast('指标正被'+(indUse(el.dataset.id)?indUse(el.dataset.id)+' 个项目':'')+(bound.length?'「'+bound.join('、')+'」类型默认值':'')+'使用,不能删除;可以先停用','err');S.indicators=S.indicators.filter(x=>x.id!==el.dataset.id);toast('已删除','ok');render()};
A.indSave=el=>{const n=$('#in_n').value.trim(),a=$('#in_a').value.trim(),b=$('#in_b').value.trim();if(!n||!a||!b)return toast('请填写指标名称、分子和分母口径','err');
  if(S.indicators.some(x=>x.name===n&&x.id!==el.dataset.id))return toast('已有同名指标','err');
  const rows=ipCollect().filter(r=>r[0]||r[2]);const names=rows.map(r=>r[0]);
  if(rows.some(r=>!r[0]))return toast('参数名不能为空','err');if(new Set(names).size!==names.length)return toast('参数名不能重复','err');
  if(rows.some(r=>r[1]==='sel'&&r[2].split('|').filter(Boolean).length<2))return toast('下拉参数至少填 2 个选项,用 | 分隔','err');
  let i=el.dataset.id?ind(el.dataset.id):null;const isNew=!i;
  if(!i){const h=hsh(n);i={id:'I'+(Math.max(...S.indicators.map(x=>+x.id.slice(1)||0))+1),note:'',custom:1,rng:[18+h%14,36+h%20]};S.indicators.push(i)}
  Object.assign(i,{name:n,src:$('#in_s').value,cat:$('#in_c').value,tpl:$('#in_t').value,dir:$('#in_d').value,num:a,den:b,bwin:+$('#in_w').value||30,on:$('#in_on').checked,params:rows.map(r=>[r[0],r[1],r[2]])});
  closeDlg();toast(isNew?'指标「'+n+'」已创建'+(i.on?',现在可在「新增学习项目 → 培训目标」选用':'(未启用)'):'指标已保存;新增项目时生效,已提交项目保留原口径快照','ok');render()};
function coachPrescribe(x){
  coachPlanOf(x);const m=coachMetricOf(x);const miss=(x.checks.pre||[]).concat(x.checks.during||[]).filter(r=>!r.done).map(r=>r.name);
  const LEARN_BY_CHECK={'留资回访效率':'销售流程','邀约话术':'销售流程','企微沟通':'关键岗位','新媒体合规':'关键岗位','现场接待全流程':'销售流程','运营维度':'关键岗位','展厅接待能力':'销售流程','试乘试驾能力':'产品知识','购车商谈能力':'产品知识','客户跟进能力':'销售流程','员工心声':'关键岗位'};
  const PRACTICE_BY_CHECK={'留资回访效率':'动作固化','邀约话术':'话术工具','企微沟通':'政策权益','新媒体合规':'政策权益','现场接待全流程':'动作固化','运营维度':'政策权益','展厅接待能力':'动作固化','试乘试驾能力':'产品强化','购车商谈能力':'话术工具','客户跟进能力':'动作固化','员工心声':'动作固化'};
  const pickLearn=COACH_LEARN.find(r=>r[0]===(LEARN_BY_CHECK[miss[0]]||'销售流程'))||COACH_LEARN[2];
  const pickPractice=COACH_PRACTICE.find(r=>r[0]===(PRACTICE_BY_CHECK[miss[0]]||'话术工具'))||COACH_PRACTICE[2];
  const learn=[pickLearn];const practice=[pickPractice];
  const check=miss.slice(0,2);
  const fbWeak=(x.feedback||[]).length<2;
  const kps=(x.kps||[]).map(id=>kp(id)).filter(Boolean);
  const kpIds=kps.map(k=>k.id);
  const contents=(S.contents||[]).filter(c=>usableC(c)&&(c.kps||[]).some(id=>kpIds.includes(id))).slice(0,3);
  const drills=(S.drills||[]).filter(d=>d.st==='已定稿'&&(kpIds.includes(d.kp)||(d.alsoKps||[]).some(id=>kpIds.includes(id)))).slice(0,2);
  const weakPeople=coachWeakLearners(x).filter(w=>w.status5!=='已胜任').slice(0,4);
  return {goal:m.name+' '+(x.pre==null?'—':x.pre+'%')+' → '+(m.target||'待定'),
    learn:learn.map(r=>r[0]),practice:practice.map(r=>r[0]),check,
    kps,contents,drills,weakPeople,
    feedback:fbWeak?'T+7 周复盘盯'+m.name+'与实操打卡，T+14 复测验收':'已有反馈，T+14 复测前补齐三层证据',
    basis:'触发证据「'+(x.trig||'目标未达成')+'」;关联 KP '+kps.length+' 个;未完成检核 '+miss.length+' 项'+(x.post?';已有复测值 '+x.post.value+'%':'')};
}
A.coachPrescribeFill=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;const rx=coachPrescribe(x);
  x.learn=COACH_LEARN.filter(r=>rx.learn.includes(r[0])).map(r=>({name:r[0],detail:r[1],on:true}));
  x.practice=COACH_PRACTICE.filter(r=>rx.practice.includes(r[0])).map(r=>({name:r[0],detail:r[1],on:true}));
  if(rx.weakPeople&&rx.weakPeople.length){x.targetMids=rx.weakPeople.map(w=>w.mid);x.targetsCleared=false}
  if(rx.goal&&!x.goalTarget)x.goalTarget='+5pt';
  aiLog('门店处方填入计划',x.store,[{name:rx.learn.concat(rx.practice).join('、')}],true);
  toast('已按处方填入学 / 练项、重点名单与目标,请核对后保存计划','ok');coachRefreshDlg(x.id)};
function coachSopHtml(x){
  const days=coachSopDates(x);
  const first=days[0].date,last=days[days.length-1].date;
  const retestDt=coachRetestDate(x);
  const noteId='sop_note_'+x.id;
  const editing=UI.sel.coachVisitEditId===x.id;
  return '<div class="card coach-sop"><div class="coach-sop-head"><div><h3>线下辅导 3 大核心里程碑 <span class="hint">已联动当前阶段进度与手机端实操打卡；T+14 复测验收</span></h3>'
   +'<div class="hint" style="margin-top:4px">到店日 <b>'+esc(x.visitDate||today)+'</b> · 时间轴 '+esc(first)+' ~ '+esc(last)+' · 建议复测日 <b>'+esc(retestDt)+'</b></div></div>'
   +(editing?'<div class="coach-visit-inline"><input type="date" id="cv_date" value="'+esc(x.visitDate||today)+'"><button class="btn sm pri" data-act="coachVisitSave" data-id="'+x.id+'">保存日期</button><button class="btn sm" data-act="coachVisitCancel" data-id="'+x.id+'">取消</button></div>'
     :'<button class="btn sm" data-act="coachVisitEdit" data-id="'+x.id+'">改到店日期</button>')+'</div>'
   +'<div style="margin-top:10px"><input id="'+noteId+'" placeholder="① 先写这次发生了什么（选填，如：现场完成 3 位顾问实操点检），再点对应里程碑的「记录」" style="width:100%"></div>'
   +'<div class="coach-sop-timeline">'+days.map(d=>{const st=coachSopDoneState(x,d.stage);const hit=st.manual;const late=hit.length&&hit[hit.length-1].t&&hit[hit.length-1].t>d.date;const future=!!d.date&&d.date>today&&!st.done;return '<div class="coach-sop-node'+(st.done?' on':'')+(future?' future':'')+'">'
     +'<div class="coach-sop-date">'+esc(d.date||'持续')+'</div>'
     +'<div class="coach-sop-line"><i></i></div>'
     +'<div class="coach-sop-body"><b>'+esc(d.stage)+'</b>'+(st.done?'<span class="tag ok">'+(hit.length?'已记录 '+hit.length+' 次':'已达成')+'</span>'+(late?'<span class="tag warn">补录</span>':'')+'<div class="hint">'+(hit.length?'最近 '+esc(hit[hit.length-1].t)+(hit[hit.length-1].note?' · '+esc(hit[hit.length-1].note):''):esc(st.autoText))+'</div>':future?'<span class="hint">未到日期</span>':'<span class="hint">待记录</span>')
     +(future?'':'<button class="btn sm" data-act="coachSopLog" data-id="'+x.id+'" data-v="'+esc(d.stage)+'">'+(hit.length?'再记一次':'记录')+'</button>')+'</div></div>'}).join('')+'</div>'
   +'<details style="margin-top:8px"><summary class="hint" style="cursor:pointer">展开可选自查清单（不强制打卡）</summary><div class="hint" style="margin-top:4px;line-height:1.8">'+COACH_SOP_CHECKLIST.map(s=>'· '+esc(s)).join('<br>')+'</div></details></div>';
}
A.coachVisitEdit=el=>{UI.sel.coachVisitEditId=el.dataset.id;coachRefreshDlg(el.dataset.id)};
A.coachVisitCancel=el=>{UI.sel.coachVisitEditId='';coachRefreshDlg(el.dataset.id)};
A.coachVisitSave=el=>{const x=coachPlanOf(S.tickets.find(t=>t.id===el.dataset.id));if(!x)return;const v=(($('#cv_date')||{}).value||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return toast('请选择到店日期','err');x.visitDate=v;UI.sel.coachVisitEditId='';coachSave(x,null,'修改实际到店日期',v);toast('已按 '+v+' 重新推算 SOP 节点与 T+14 复测日','ok');coachRefreshDlg(x.id)};

function coachPrescribeHtml(x){
  const rx=coachPrescribe(x);
  const matHtml=(rx.contents.length||rx.drills.length)?'<div class="coach-rx-mats">'+(rx.contents.length?'<span>推荐话术/讲解：'+rx.contents.map(c=>'<a class="link" data-act="cView" data-id="'+c.id+'" onclick="closeDlg()">'+esc(c.title)+'</a>').join(' · ')+'</span>':'')+(rx.drills.length?'<span>推荐演练：'+rx.drills.map(d=>esc(d.name)).join(' · ')+'</span>':'')+'</div>':'';
  return '<div class="ai-box coach-rx"><div class="ai-box-h">'+AI_TAG+' <span class="hint">门店处方（草稿）：按触发证据与关联 KP 自动匹配真实素材和重点顾问，只填表不保存</span></div>'
   +'<div class="coach-rx-grid"><div><span>学</span><b>'+rx.learn.map(esc).join('、')+'</b></div><div><span>练</span><b>'+rx.practice.map(esc).join('、')+'</b></div><div><span>检</span><b>'+(rx.check.length?rx.check.map(esc).join('、'):'无未完成项')+'</b></div><div><span>目标</span><b>'+esc(rx.goal)+'</b></div><div><span>馈</span><b>'+esc(rx.feedback)+'</b></div></div>'
   +matHtml
   +(rx.weakPeople.length?'<div class="hint" style="margin-top:4px">重点待带教顾问：'+rx.weakPeople.map(w=>esc(w.name)+'（'+esc(w.status5)+'）').join('、')+'</div>':'')
   +'<div class="hint" style="margin-top:6px">依据：'+esc(rx.basis)+'</div>'
   +'<div style="margin-top:8px"><button class="btn sm pri" data-act="coachPrescribeFill" data-id="'+x.id+'">采纳，填入计划</button></div></div>';
}
function coachSinkTopic(x,why){
  const rx=coachPrescribe(x);const cs=x.topicId&&topic(x.topicId);if(cs)return toast('已沉淀到课题 '+cs.id,'warn');
  const t=mkTopic({title:'门店辅导经验:'+x.store+' · '+(coachMetricOf(x).name),desc:why,scene:'展厅',obj:coachMetricOf(x).name,sess:0,stores:0,prov:0,trend:x.post?Math.round(x.post.value-(x.pre||0)):0,sug:{type:'辅导复盘',sub:'',ind:'I5',kw:(rx.learn.concat(rx.practice)).join(', '),trig:x.trig||'',base:x.pre||0,regions:ALLR}},'辅导结案回流','系统(入店辅导)','sys',{result:{closeRes:x.closeRes||'',closeWhy:why,post:x.post?x.post.value:null},fromTicket:x.id});
  x.topicId=t.id;coachSave(x,null,'结案经验沉淀到课题',t.id+' · '+why.slice(0,30));return t}
