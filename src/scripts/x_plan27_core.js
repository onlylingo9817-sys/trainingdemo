/* ========== 2027 整体规划底座引擎 ==========
 * 加载位置：x_kp_graph.js 之后、x_plan27_ui.js 之前（严格在 f_rn.js 之前）。
 * 原则：脚本顶层不访问 S / UI，所有初始化通过 p27Init() 在 v23Seed / kpMigrateV13 / loadNow 后幂等触发。
 */

const P27_HARD_PREREQS=[
  ['XM-B02','XM-P02'],
  ['XM-P08','XM-P09'],
  ['XM-P08','XM-S09'],
  ['XM-S08','XM-S09'],
  ['XM-P05','XM-P04'],
  ['XM-O01','XM-O06'],
  ['XM-O03','XM-O07'],
  ['XM-S04','XM-S06']
];

const P27_FIVE_STATES=['未开始','知识未过关','会背待验证','实战待提升','已胜任'];
const P27_REDLINE_RULES=[
  ['policy','政策权益','政策口径、国地补、置换补贴与限时权益'],
  ['finance','金融价格','首付、月供、贴息、报价与总拥有成本'],
  ['adasSafety','辅助驾驶与安全边界','辅助驾驶能力边界、AEB、电池与应急安全'],
  ['compete','竞品对比','同条件竞品参数与价格对比话术']
];

/* ---------- 1. L1/L2 知识点 × 车型 × 年款基线表 (S.baselines) ---------- */
function p27ScopeMode(k){
  if(!k)return 'generic';
  const lv=k.level||'';
  if(lv==='通用'||(k.cars||[]).includes('通用车型'))return 'generic';
  if(lv==='车型专属'||((k.models||[]).length===1))return 'model_specific';
  return 'multi_model';
}
function p27NeedDrill(k){
  return ['卖点','技能','流程'].includes(kpV12Type(k||{}));
}
function p27SeedBaselines(force){
  if(!force&&S.baselines&&S.baselines.length)return S.baselines;
  const years=(typeof KP_YEARS!=='undefined'&&KP_YEARS.length)?KP_YEARS.slice():['演示年款A','演示年款B'];
  const series=(typeof KP_SERIES_V12!=='undefined'&&KP_SERIES_V12.length)?KP_SERIES_V12.slice():['SU7','YU7','澎程 N70','澎程 N90'];
  const out=[];
  (S.kps||[]).forEach(k=>{
    if(k.st==='停用')return;
    const mode=p27ScopeMode(k);
    const a=kpV12Assess(k);
    const role=(k.roles&&k.roles[0])||'零售顾问';
    const needDrill=p27NeedDrill(k);
    const isProdFact=(k.group==='产品共性'||k.group==='产品专项')&&k.pri==='P0';
    if(mode==='generic'){
      out.push({
        id:'BL_'+k.id+'_ALL',kpId:k.id,scopeMode:mode,car:'ALL',year:'ALL',
        role,pri:k.pri||'P0',stage:k.batch||'B2-90天',
        needQ:a.anchorQ||3,needDrill:needDrill?(a.anchorDrill||1):0,
        needObs:['XM-S03','XM-S09','XM-S11','XM-O07'].includes(k.id),
        allowFallback:true,specVer:'2027.1',st:'启用'
      });
    }else{
      const cars=(k.models&&k.models.length)?k.models.map(m=>m==='SU7 Ultra'?'SU7':m).filter((x,i,a)=>a.indexOf(x)===i):series;
      cars.forEach(car=>{
        years.forEach(year=>{
          out.push({
            id:'BL_'+k.id+'_'+car+'_'+year,kpId:k.id,scopeMode:mode,car,year,
            role,pri:k.pri||'P0',stage:k.batch||'B2-90天',
            needQ:a.anchorQ||3,needDrill:needDrill?(a.anchorDrill||1):0,
            needObs:false,allowFallback:!isProdFact,specVer:'2027.1',st:'启用'
          });
        });
      });
    }
  });
  S.baselines=out;
  return out;
}
function p27FindBaseline(kpId,car,year){
  const list=(S.baselines||[]).filter(b=>b.kpId===kpId&&b.st==='启用');
  if(!list.length)return null;
  const sr=car&&car!=='全部车型'&&car!=='通用车型'?(typeof kpSeriesOfCar==='function'?kpSeriesOfCar(car)||car:car):'ALL';
  const yr=year||'ALL';
  return list.find(b=>b.car===sr&&b.year===yr)
    ||list.find(b=>b.car===sr&&b.year==='ALL')
    ||list.find(b=>b.car==='ALL'&&b.year===yr)
    ||list.find(b=>b.car==='ALL'&&b.year==='ALL')
    ||list[0];
}
function p27CloneYearBaseline(fromYear,toYear){
  if(!toYear)return {added:0,bindings:0};
  S.cfg=S.cfg||{};S.cfg.kpYears=S.cfg.kpYears||KP_YEARS.slice();
  if(!S.cfg.kpYears.includes(toYear))S.cfg.kpYears.push(toYear);
  if(typeof KP_YEARS!=='undefined'&&!KP_YEARS.includes(toYear))KP_YEARS.push(toYear);
  let added=0,bnd=0;
  const cur=(S.baselines||[]).filter(b=>b.year===fromYear&&b.car!=='ALL');
  cur.forEach(b=>{
    if(S.baselines.some(x=>x.kpId===b.kpId&&x.car===b.car&&x.year===toYear))return;
    S.baselines.push(Object.assign({},b,{id:'BL_'+b.kpId+'_'+b.car+'_'+toYear,year:toYear,specVer:'2027.2'}));
    added++;
  });
  (S.bindings||[]).filter(x=>x.year===fromYear&&x.status==='active').forEach(x=>{
    if(S.bindings.some(y=>y.kpId===x.kpId&&y.car===x.car&&y.year===toYear&&y.assetId===x.assetId))return;
    S.bindings.push(Object.assign({},x,{id:'BD_'+(S.bindings.length+1),year:toYear,needConfirm:true,clonedFrom:fromYear}));
    bnd++;
  });
  return {added,bindings:bnd};
}

/* ---------- 2. L3 资产绑定与主讲解接任 (S.bindings) ---------- */
function p27ContentVisible(c){
  if(!c||c.st==='已归档'||c.st==='已停用')return false;
  if(c.visibility==='RETAIL_LIVE')return true;
  if(c.visibility==='PROJECT_ONLY')return c.st==='已定稿'||c.st==='生效中';
  return typeof isPub==='function'?isPub(c):(c.pubSt==='已上架');
}
function p27SeedBindings(force){
  if(!force&&S.bindings&&S.bindings.length)return S.bindings;
  const out=[];
  const seenPrimary={};
  const contents=(S.contents||[]).slice().sort((a,b)=>((typeof kpIsPlaceholder==='function'&&kpIsPlaceholder(a))?1:0)-((typeof kpIsPlaceholder==='function'&&kpIsPlaceholder(b))?1:0));
  contents.forEach(c=>{
    if(c.kpMap==='待整理')return;
    const cars=(typeof kpItemScope==='function'?kpItemScope(c):[])||[];
    const carList=cars.length?cars:['ALL'];
    const yrList=(c.yearScope&&c.yearScope.length)?c.yearScope:['ALL'];
    (c.kps||[]).forEach(kid=>{
      const wantRole=((c.kpRole&&c.kpRole[kid])==='主讲解'||c.mainKp===kid)?'primary':'supplement';
      carList.forEach(car=>{
        yrList.forEach(year=>{
          const key=kid+'|'+car+'|'+year;
          let role=wantRole;
          if(role==='primary'){
            if(seenPrimary[key]&&seenPrimary[key]!==c.id)role='supplement';
            else seenPrimary[key]=c.id;
          }
          out.push({
            id:'BD_'+(out.length+1),kpId:kid,car,year,
            assetType:'content',assetId:c.id,role,
            status:'active',effectiveAt:c.created||today,needConfirm:false
          });
        });
      });
    });
  });
  S.bindings=out;
  return out;
}
function p27SyncBindingFromContent(c){
  if(!c||!S.bindings)return;
  S.bindings=S.bindings.filter(b=>!(b.assetId===c.id&&b.status==='active'));
  if(c.kpMap==='待整理')return;
  const cars=(typeof kpItemScope==='function'?kpItemScope(c):[])||[];
  const carList=cars.length?cars:['ALL'];
  const yrList=(c.yearScope&&c.yearScope.length)?c.yearScope:['ALL'];
  (c.kps||[]).forEach(kid=>{
    const wantPrimary=((c.kpRole&&c.kpRole[kid])==='主讲解'||c.mainKp===kid);
    carList.forEach(car=>{
      yrList.forEach(year=>{
        if(wantPrimary){
          p27SetPrimary(kid,car,year,c.id,true);
        }else{
          S.bindings.push({
            id:'BD_'+(S.bindings.length+1),kpId:kid,car,year,
            assetType:'content',assetId:c.id,role:'supplement',
            status:'active',effectiveAt:c.created||today,needConfirm:false
          });
        }
      });
    });
  });
}
function p27SetPrimary(kpId,car,year,contentId,skipContentSync){
  S.bindings=S.bindings||[];
  const cKeyCar=car||'ALL',cKeyYr=year||'ALL';
  S.bindings.forEach(b=>{
    if(b.kpId===kpId&&b.car===cKeyCar&&b.year===cKeyYr&&b.role==='primary'&&b.status==='active'&&b.assetId!==contentId){
      b.role='supplement';
    }
  });
  const ex=S.bindings.find(b=>b.kpId===kpId&&b.car===cKeyCar&&b.year===cKeyYr&&b.assetId===contentId&&b.status==='active');
  if(ex){ex.role='primary';ex.needConfirm=false}
  else S.bindings.push({id:'BD_'+(S.bindings.length+1),kpId,car:cKeyCar,year:cKeyYr,assetType:'content',assetId:contentId,role:'primary',status:'active',effectiveAt:today,needConfirm:false});
  if(!skipContentSync){
    const c=(S.contents||[]).find(x=>x.id===contentId);
    if(c){
      c.kps=c.kps||[];if(!c.kps.includes(kpId))c.kps.push(kpId);
      c.kpRole=c.kpRole||{};c.kpRole[kpId]='主讲解';
      if(!c.mainKp)c.mainKp=kpId;
    }
  }
}
function p27SchedulePrimary(kpId,car,year,contentId,effectiveAt){
  S.bindings=S.bindings||[];
  const cKeyCar=car||'ALL',cKeyYr=year||'ALL';
  S.bindings=S.bindings.filter(b=>!(b.kpId===kpId&&b.car===cKeyCar&&b.year===cKeyYr&&b.status==='scheduled'));
  const rec={id:'BD_'+(S.bindings.length+1),kpId,car:cKeyCar,year:cKeyYr,assetType:'content',assetId:contentId,role:'primary',status:'scheduled',effectiveAt:effectiveAt||addDays(today,1),needConfirm:false};
  S.bindings.push(rec);
  p27SweepBindings();
  return rec;
}
function p27SweepBindings(){
  if(!S.bindings||!S.bindings.length)return;
  S.bindings.filter(b=>b.status==='scheduled'&&b.effectiveAt&&b.effectiveAt<=today).forEach(b=>{
    const cur=S.bindings.find(x=>x.kpId===b.kpId&&x.car===b.car&&x.year===b.year&&x.role==='primary'&&x.status==='active');
    if(cur){cur.status='retired';cur.retiredAt=today}
    b.status='active';
    const c=(S.contents||[]).find(x=>x.id===b.assetId);
    if(c){
      c.kps=c.kps||[];if(!c.kps.includes(b.kpId))c.kps.push(b.kpId);
      c.kpRole=c.kpRole||{};c.kpRole[b.kpId]='主讲解';
      if(!c.mainKp)c.mainKp=b.kpId;
    }
  });
}
function p27PrimaryBindingsOf(kpId,ctx){
  ctx=ctx||{};
  const sr=ctx.car&&ctx.car!=='全部车型'&&ctx.car!=='通用车型'?(typeof kpSeriesOfCar==='function'?kpSeriesOfCar(ctx.car)||ctx.car:ctx.car):'';
  const yr=ctx.year||'';
  const bl=p27FindBaseline(kpId,ctx.car,ctx.year);
  const allowFb=bl?bl.allowFallback!==false:true;
  return (S.bindings||[]).filter(b=>{
    if(b.kpId!==kpId||b.role!=='primary'||b.status!=='active')return false;
    if(sr&&b.car!=='ALL'&&b.car!==sr)return false;
    if(yr){
      if(b.year===yr)return true;
      if(b.year==='ALL'&&allowFb)return true;
      return false;
    }
    return true;
  });
}

/* ---------- 3. 演练多点 Rubric (S.rubrics) ---------- */
function p27SeedRubrics(force){
  if(!force&&S.rubrics&&S.rubrics.length)return S.rubrics;
  const out=[];
  (S.drills||[]).forEach(d=>{
    if(!d.kp)return;
    const extras=(d.alsoKps||[]).filter(x=>x&&x!==d.kp);
    if(!extras.length){
      out.push({id:'RB_'+d.id+'_'+d.kp,drillId:d.id,kpId:d.kp,weight:1,isPrimary:true});
    }else{
      const mainW=0.6;
      const eachW=+(0.4/extras.length).toFixed(2);
      out.push({id:'RB_'+d.id+'_'+d.kp,drillId:d.id,kpId:d.kp,weight:mainW,isPrimary:true});
      extras.forEach(kid=>out.push({id:'RB_'+d.id+'_'+kid,drillId:d.id,kpId:kid,weight:eachW,isPrimary:false}));
    }
  });
  S.rubrics=out;
  return out;
}
function p27DrillsForKp(kpId,ctx){
  const byId={};
  const rbs=(S.rubrics||[]).filter(r=>r.kpId===kpId);
  rbs.forEach(r=>{byId[r.drillId]=r});
  return (S.drills||[]).filter(d=>{
    if(d.st!=='已定稿'||d.kpMap==='待整理')return false;
    const hit=(d.kp===kpId)||(d.alsoKps||[]).includes(kpId)||!!byId[d.id];
    if(!hit)return false;
    return typeof kpAssetFits==='function'?kpAssetFits(d,ctx):true;
  }).map(d=>Object.assign({},d,{rubricWeight:byId[d.id]?byId[d.id].weight:(d.kp===kpId?1:0.3)}));
}

/* ---------- 4. 独立实操观察表 (S.obs) + 门店口径巡检 ---------- */
function p27SeedObs(force){
  if(!force&&S.obs&&S.obs.length)return S.obs;
  const out=[];
  let seq=1;
  (S.packs||[]).forEach(p=>{
    (p.observe||[]).forEach(o=>{
      out.push({
        id:'OBS_'+(seq++),mid:p.mid,kpId:o.kp||p.kp,car:o.car||'',packId:p.id,
        dim:o.dim||'综合实操',observerId:o.observerId||'',observerName:o.by||'',
        source:o.source||'主管现场观察',grade:o.grade||'未观察',
        voiceNote:o.note||'',at:o.at||today,
        counted:o.counted!==false&&o.source!=='AI对话（不计入）'&&!!o.by&&o.grade!=='未观察',
        createdSeq:seq
      });
    });
  });
  S.obs=out;
  return out;
}
function p27AddObs(payload){
  S.obs=S.obs||[];
  const mid=payload.mid||'';
  const person=(S.lrn||[]).find(l=>l.mid===mid)||PEOPLE.find(x=>x.mid===mid)||{};
  const selfName=person.name||'';
  const src=payload.source||'主管现场观察';
  const ai=src==='AI对话（不计入）';
  const by=String(payload.observerName||payload.by||'').trim();
  const obsId=payload.observerId||'';
  if(!ai&&!by)return {error:'请填写观察人（主管 / 带教），学员本人不能自录'};
  if(!ai&&((obsId&&obsId===mid)||(selfName&&by===selfName)))return {error:'观察人不能是学员本人'};
  const grade=payload.grade||'未观察';
  const counted=!ai&&!!by&&grade!=='未观察';
  const rec={
    id:'OBS_'+(S.obs.length+1),mid,kpId:payload.kpId||'',car:payload.car||'',packId:payload.packId||'',
    dim:payload.dim||'展厅接待与需求确认',observerId:obsId,observerName:ai?'AI':by,
    source:src,grade,voiceNote:payload.voiceNote||payload.note||'',at:payload.at||today,
    counted,createdSeq:S.obs.length+1
  };
  S.obs.push(rec);
  if(payload.packId){
    const p=(S.packs||[]).find(x=>x.id===payload.packId);
    if(p){
      p.observe=p.observe||[];
      p.observe.push({dim:rec.dim,grade:rec.grade,note:rec.voiceNote,kp:rec.kpId,at:rec.at,by:rec.observerName,source:rec.source,counted:rec.counted});
      if(typeof kpObsTask==='function'&&counted)kpObsTask(p,{dim:rec.dim,grade:rec.grade,note:rec.voiceNote});
      if(typeof planFinish==='function'&&counted&&(p.steps||[]).filter(s=>s.req!==false).every(s=>s.done))planFinish(p);
    }
  }else if(counted&&rec.kpId){
    S.tasks=S.tasks||[];
    const k=(typeof kp==='function'?kp(rec.kpId):null)||{};
    const open=S.tasks.find(t=>t.mid===mid&&t.kpId===rec.kpId&&!['已复测','已关闭'].includes(t.state)&&t.fromObs);
    if(rec.grade==='独立完成'){
      if(open){open.state='已复测';open.retestedAt=today;open.closeBy='现场实操独立完成'}
    }else{
      const lv=rec.grade==='未完成'?'L2-实操未完成':'L1-实操需巩固';
      const reason='实操观察「'+rec.dim+'」：'+rec.grade+(rec.voiceNote?'（'+rec.voiceNote+'）':'');
      if(open){open.level=lv;open.reason=reason;open.due=addDays(today,7)}
      else S.tasks.push({id:'T_OBS_'+mid+'_'+rec.kpId+'_'+(S.tasks.length+1),mid,name:selfName||mid,kpId:rec.kpId,kpCode:k.code||rec.kpId,kpName:k.name||'',specVer:k.specVer||1,level:lv,reason,due:addDays(today,7),state:'未读',store:person.store||'',role:person.tier||'零售顾问',line:'销售',ts:today,fromObs:true});
    }
  }
  if(typeof v23RefreshAll==='function')v23RefreshAll();
  return {ok:true,rec};
}
function p27StoreObsAudit(){
  const byStore={};
  (S.obs||[]).filter(o=>o.counted&&o.grade!=='未观察').forEach(o=>{
    const l=(S.lrn||[]).find(x=>x.mid===o.mid)||{};
    const st=l.store||'未知门店';
    const row=byStore[st]||(byStore[st]={store:st,region:l.region||'-',mids:{},obsN:0,obsOk:0});
    row.obsN++;if(o.grade==='独立完成')row.obsOk++;
    if(o.mid)row.mids[o.mid]=1;
  });
  return Object.values(byStore).map(r=>{
    const mids=Object.keys(r.mids);
    let drN=0,drPass=0;
    mids.forEach(m=>{
      const ev=(S.ev&&S.ev.dr&&S.ev.dr[m])||{};
      Object.values(ev).forEach(x=>{if(x&&x.n){drN++;if(x.score>=60)drPass++}});
    });
    const obsRate=r.obsN?Math.round(r.obsOk/r.obsN*100):0;
    const drillRate=drN?Math.round(drPass/drN*100):null;
    const anomaly=r.obsN>=3&&obsRate>=90&&drillRate!=null&&drillRate<55;
    return {store:r.store,region:r.region,obsN:r.obsN,obsRate,drN,drillRate,anomaly};
  }).sort((a,b)=>(b.anomaly?1:0)-(a.anomaly?1:0)||b.obsN-a.obsN);
}

/* ---------- 5. 双轨掌握度 + 证据置信度（取代 59/69 一刀切封顶） ---------- */
function p27MasteryEval(mid,k,cfg){
  const kid=typeof k==='string'?k:(k&&k.id);
  const kObj=typeof k==='object'&&k?k:((typeof kp==='function'?kp(kid):null)||{id:kid});
  const c=cfg||S.cfg||{pass:70};
  const passLine=c.pass||70;
  const q=((S.ev&&S.ev.q||{})[mid]||{})[kid];
  const dr=((S.ev&&S.ev.dr||{})[mid]||{})[kid];
  const obs=typeof kpLatestObs==='function'?kpLatestObs(kObj,[mid]):null;
  const needDrill=p27NeedDrill(kObj);
  const theoryScore=(q&&q.n)?Math.round(q.score):null;
  const drillScore=(dr&&dr.n)?Math.round(dr.score):null;
  const hasQuiz=theoryScore!=null;
  const hasDrill=drillScore!=null;
  const hasObs=!!obs&&obs.counted!==false;
  const theoryPass=hasQuiz&&theoryScore>=passLine;
  const drillPass=!needDrill||(hasDrill&&drillScore>=60);
  const obsFail=hasObs&&(obs.grade==='未完成'||obs.grade==='提示后完成');
  const obsPass=hasObs&&obs.grade==='独立完成';

  let practiceState='未验证';
  if(!needDrill){
    practiceState=obsFail?'待提升':(hasQuiz?(theoryPass?'已通过':'待提升'):'未验证');
  }else if(obsFail||(hasDrill&&!drillPass)){
    practiceState='待提升';
  }else if(hasDrill&&drillPass&&(obsPass||!hasObs&&hasDrill)){
    practiceState=obsPass?'已通过':'待现场复核';
  }else if(obsPass){
    practiceState='已通过';
  }

  let status5='未开始';
  if(!hasQuiz&&!hasDrill&&!hasObs){
    status5='未开始';
  }else if(!hasQuiz||!theoryPass){
    status5='知识未过关';
  }else if(!needDrill){
    status5=obsFail?'实战待提升':'已胜任';
  }else if(obsFail||(hasDrill&&!drillPass)){
    status5='实战待提升';
  }else if(hasDrill&&drillPass&&obsPass){
    status5='已胜任';
  }else{
    status5='会背待验证';
  }

  let confidence='LOW';
  if(!needDrill){
    confidence=hasQuiz?'HIGH':'LOW';
  }else if(hasQuiz&&hasDrill&&hasObs){
    confidence='HIGH';
  }else if(hasQuiz&&(hasDrill||hasObs)){
    confidence='MEDIUM';
  }

  const labels=[];
  if(status5==='会背待验证')labels.push('理论过关 · 待实战验证（置信度 '+confidence+'）');
  if(status5==='实战待提升'){
    if(obs&&obs.grade==='未完成')labels.push('现场实操未完成 · 待复测');
    else if(obs&&obs.grade==='提示后完成')labels.push('现场实操提示后完成 · 待巩固');
    else labels.push('演练未达通关线 · 实战待提升');
  }
  if(hasQuiz&&!hasObs&&needDrill)labels.push('缺现场观察 · 不扣减理论分');

  return {
    theoryScore,drillScore,practiceState,status5,confidence,
    obsMissing:needDrill&&!hasObs,obs,labels,needDrill,
    score:theoryScore!=null?theoryScore:drillScore
  };
}
function p27ReadinessSplit(learners){
  const list=learners||(S.lrn||[]);
  const kps=(S.kps||[]).filter(k=>k.st==='启用'&&k.pri==='P0').slice(0,12);
  let total=0,theoryPassN=0,competentN=0,unverifiedN=0,obsGapN=0;
  list.forEach(l=>{
    total++;
    let tOk=0,tAll=0,cOk=0,hasUnv=false,hasObsGap=false;
    kps.forEach(k=>{
      const ev=p27MasteryEval(l.mid,k);
      if(ev.theoryScore!=null){tAll++;if(ev.theoryScore>=((S.cfg&&S.cfg.pass)||70))tOk++}
      if(ev.status5==='已胜任')cOk++;
      if(ev.status5==='会背待验证')hasUnv=true;
      if(ev.obsMissing&&ev.theoryScore!=null&&ev.theoryScore>=((S.cfg&&S.cfg.pass)||70))hasObsGap=true;
    });
    if(tAll&&tOk/tAll>=0.7)theoryPassN++;
    if(kps.length&&cOk/kps.length>=0.5)competentN++;
    if(hasUnv)unverifiedN++;
    if(hasObsGap)obsGapN++;
  });
  return {
    total,
    theoryPassRate:total?Math.round(theoryPassN/total*100):0,
    competentRate:total?Math.round(competentN/total*100):0,
    unverifiedN,obsGapN
  };
}

/* ---------- 6. L0/L1/L2 三档发布 + L2 锚题前置硬门禁 + 精准补学 ---------- */
function p27AffectedAnchors(contentId){
  const c=(S.contents||[]).find(x=>x.id===contentId);if(!c)return [];
  const curVer=c.ver||1;
  return (S.qs||[]).filter(q=>q.src===contentId&&q.role==='锚题'&&q.st==='已定稿'&&(q.sourceVerNo==null||q.sourceVerNo<curVer)&&!q.recheckConfirmedAtVer?.[curVer]);
}
function p27SyncAnchorsForL2(contentId){
  const c=(S.contents||[]).find(x=>x.id===contentId);if(!c)return 0;
  const curVer=c.ver||1;
  let n=0;
  (S.qs||[]).forEach(q=>{
    if(q.src===contentId&&q.role==='锚题'&&q.st==='已定稿'){
      q.sourceVerNo=curVer;q.recheckConfirmedAtVer=q.recheckConfirmedAtVer||{};q.recheckConfirmedAtVer[curVer]=today;n++;
    }
  });
  return n;
}
function p27LearnerMatchesContent(l,c){
  if(!l||!c)return false;
  const cars=(typeof kpItemScope==='function'?kpItemScope(c):[])||[];
  if(!cars.length)return true;
  if(l.models&&l.models.length)return l.models.some(m=>cars.includes(m));
  return true;
}
function p27PublishVersion(contentId,level,opts){
  opts=opts||{};
  const c=(S.contents||[]).find(x=>x.id===contentId);
  if(!c)return {error:'未找到内容'};
  const lv=level||'L1';
  if(lv==='L2'){
    const affected=p27AffectedAnchors(contentId);
    if(affected.length&&!opts.anchorsConfirmed){
      return {blocked:true,anchors:affected,reason:'L2 口径大改必须先核对受影响的核心锚题，禁止带着旧题下发复测'};
    }
    if(opts.anchorsConfirmed)p27SyncAnchorsForL2(contentId);
  }
  c.st='已定稿';c.pubSt=opts.visibility==='PROJECT_ONLY'?'未上架':'已上架';
  c.visibility=opts.visibility||'RETAIL_LIVE';
  c.changeLevel=lv;c.pubVer=c.ver||1;c.pubAt=today+' '+new Date().toTimeString().slice(0,5);
  c.draftVer=null;
  if(lv==='L1')c.updatedTag=today;
  let tasksAdded=0;
  if(lv==='L2'){
    S.tasks=S.tasks||[];
    const kids=(c.kps||[]).length?c.kps:[];
    kids.forEach(kid=>{
      const k=(typeof kp==='function'?kp(kid):null)||{id:kid,code:kid,name:kid};
      (S.lrn||[]).forEach(l=>{
        if(!p27LearnerMatchesContent(l,c))return;
        const dup=S.tasks.some(t=>t.mid===l.mid&&t.kpId===kid&&t.triggerVerNo===(c.ver||1)&&t.sourceContentId===c.id&&!['已关闭','已复测'].includes(t.state));
        if(dup)return;
        S.tasks.push({
          id:'T_L2_'+c.id+'_'+kid+'_'+l.mid+'_v'+(c.ver||1),
          mid:l.mid,name:l.name||l.mid,kpId:kid,kpCode:k.code||kid,kpName:k.name||'',
          specVer:c.ver||1,triggerVerNo:c.ver||1,level:'L2',
          carScope:(typeof kpItemScope==='function'?kpItemScope(c):[]),
          yearScope:(c.yearScope||[]).slice(),
          reason:'内容「'+c.title+'」v'+(c.ver||1)+' 口径大改（L2）',
          due:addDays(today,7),state:'未读',store:l.store||'',role:l.tier||'零售顾问',line:'销售',
          sourceContentId:c.id,ts:today
        });
        tasksAdded++;
      });
    });
  }
  p27SyncBindingFromContent(c);
  if(typeof chist==='function')chist(c,'变更发布('+lv+')',opts.note||('可见范围='+c.visibility+(tasksAdded?' · 触发补学 '+tasksAdded+' 人':'')));
  return {ok:true,level:lv,tasksAdded};
}

/* ---------- 7. AI 变更包草稿生成 (从手册/政策变更到资产草稿包) ---------- */
function p27AiChangePack(text,car,year){
  const raw=String(text||'').trim();
  const hitKps=(S.kps||[]).filter(k=>{
    if(k.st!=='启用')return false;
    const keys=[k.name].concat(k.syn||[]);
    return keys.some(w=>w&&w.length>=2&&raw.indexOf(w)>=0);
  }).slice(0,4);
  const targets=hitKps.length?hitKps:(S.kps||[]).filter(k=>k.st==='启用'&&k.pri==='P0').slice(0,2);
  const k0=targets[0]||{id:'XM-P02',name:'续航口径与实际能耗'};
  const scopeCar=car&&car!=='全部车型'?[car]:[];
  const scopeYear=year?[year]:(typeof KP_YEARS!=='undefined'?[KP_YEARS[0]]:['演示年款A']);
  return {
    id:'AIPK_'+Date.now(),
    rawText:raw,
    carScope:scopeCar,yearScope:scopeYear,
    kps:targets.map(k=>({id:k.id,code:k.code,name:k.name})),
    lectureDraft:{
      title:'[变更草稿] '+k0.name+(scopeCar.length?' · '+scopeCar.join('/'):''),
      kind:'话术',type:'图文',kps:targets.map(k=>k.id),mainKp:k0.id,
      carScope:scopeCar,yearScope:scopeYear,
      scene:'依据最新变更文档自动生成的讲法草稿（待人工核对）',
      lines:'S：先确认客户关心的具体车型、配置和用车条件。\nP：明确新老口径边界，不混用旧年款或未核实参数。\nI：把参数变化转成日常使用体验差异。\nN：引导客户结合试驾或政策原文进一步核对。'
    },
    quizDrafts:[1,2,3].map(n=>({
      kp:k0.id,type:'单选',role:'锚题',
      stem:'【AI 变更草稿 '+n+'】关于「'+k0.name+'」最新口径，以下哪项表达符合依据边界？',
      opts:['严格按'+scopeYear.join('/')+'最新依据核对后向客户说明','可直接沿用旧年款口头数字保证结果','无需区分车型版本，全系按最高值讲解','用行业传闻替代官方配置表'],
      ans:[0],why:'来自 AI 变更包草稿，请运营核对原文后定稿。',carScope:scopeCar,yearScope:scopeYear
    })),
    drillDraft:{
      kp:k0.id,name:'[AI 变更草稿] '+k0.name+' 口径演练',scene:'展厅',
      persona:'带着旧口径疑问进店的对比客户',carScope:scopeCar,yearScope:scopeYear,
      turns:[{say:'我听说网上说这个配置全系都一样，今年也没有变化吧？',emo:['理解'],must:[['核对车型年款与最新口径',['年款','配置','核对','依据']]],idea:[['不承诺未核实参数',['不保证','以最新']]],ref:'具体表现要按您看的车型、年款和最新官方配置来核对，不能直接沿用旧款口径。'}]
    }
  };
}
function p27CommitChangePack(pkg){
  if(!pkg)return null;
  const cid='N_AI_'+(S.contents.length+1);
  const ld=pkg.lectureDraft;
  const c=cEnsure(C0({
    id:cid,title:ld.title,kind:ld.kind,type:ld.type,st:'草稿',pubSt:'未上架',visibility:'PROJECT_ONLY',
    kps:ld.kps.slice(),mainKp:ld.mainKp,carScope:ld.carScope.slice(),yearScope:ld.yearScope.slice(),
    yearPending:!ld.yearScope.length,body:{scene:ld.scene,lines:ld.lines},creator:meShort(),origin:'AI变更包'
  }));
  c.kpRole={};ld.kps.forEach((kid,i)=>c.kpRole[kid]=i===0?'主讲解':'补充材料');
  S.contents.unshift(c);
  const qIds=[];
  (pkg.quizDrafts||[]).forEach((q,i)=>{
    const qid='Q_AI_'+(S.qs.length+1+i);
    S.qs.unshift(Object.assign({},q,{id:qid,src:cid,st:'草稿',owner:meShort(),created:today,stat:{n:0,ok:0},aiDraft:1}));
    qIds.push(qid);
  });
  const dd=pkg.drillDraft;
  const did='D_AI_'+(S.drills.length+1);
  S.drills.unshift(Object.assign({},dd,{id:did,src:cid,role:'锚定演练',st:'草稿',owner:meShort(),created:today,stat:{n:0,sum:0,pass:0},aiDraft:1}));
  p27SyncBindingFromContent(c);
  if(typeof aiLog==='function')aiLog('变更包','生成变更草稿包',[{name:c.id+'('+qIds.length+'题+1演练)'}],true);
  return {cid,qIds,did};
}

/* ---------- 8. 调优降维：行动包追踪 + 季度锁版 ---------- */
function p27DispatchActPack(layerKey,title,kpIds){
  S.actPacks=S.actPacks||[];
  const exist=S.actPacks.find(a=>a.layer===layerKey&&a.status==='进行中');
  if(exist)return exist;
  const kps=kpIds&&kpIds.length?kpIds:(typeof v23A3Kps==='function'?v23A3Kps().map(k=>k.id):['XM-S11']);
  const befDrill=54,aftDrill=76;
  const befBeh=typeof v23A3Rate==='function'?(v23A3Rate('试点批',Math.max(0,v23End()-3),v23End())||28):28;
  const aftBeh=Math.min(82,Math.round(befBeh+24));
  const rec={
    id:'ACT_'+(S.actPacks.length+1),layer:layerKey||'L3',title:title||'「会背不会用」顾虑解除专项演练行动包',
    kps,created:today,by:meShort(),status:'进行中',
    before:{drillPassRate:befDrill,behRate:befBeh,retestRate:62},
    after:{drillPassRate:aftDrill,behRate:aftBeh,retestRate:84},
    note:'只追踪动作前后目标知识点的演练/行为/复测过程指标，不作锁单因果归因'
  };
  S.actPacks.unshift(rec);
  return rec;
}
function p27LockQuarter(note){
  S.cfgV=S.cfgV||[];
  const cur=S.cfgV[S.cfgV.length-1];
  const nv=(cur?cur.ver:0)+1;
  S.cfgV.forEach(v=>{if(v.status==='季度锁版中'||v.status==='观察中')v.status='历史版本'});
  const raw=JSON.parse(JSON.stringify(S.cfg));
  const row={
    ver:nv,quarter:'2027-Q1',ts:today+' '+new Date().toTimeString().slice(0,5),by:meShort(),
    status:'季度锁版中',note:note||'季度口径锁版发布（冻结至本季末）',
    diff:[],snap:typeof cfgFlat==='function'?cfgFlat(raw):{},raw
  };
  S.cfgV.push(row);
  return row;
}

/* ---------- 9. 图谱安全硬前置替换 + 全量初始化入口 ---------- */
function p27ApplyHardPrereqs(){
  const preMap={},relMap={};
  P27_HARD_PREREQS.forEach(([a,b])=>{
    (preMap[b]=preMap[b]||[]).push(a);
    (relMap[a]=relMap[a]||[]).push(b);
  });
  (S.kps||[]).forEach(k=>{
    if(String(k.code||'').indexOf('XM-')===0){
      k.pre=(preMap[k.id]||[]).slice();
      k.rel=(relMap[k.id]||[]).slice();
    }
  });
}
function p27Init(force){
  if(!S||!S.kps||!S.kps.length)return;
  p27ApplyHardPrereqs();
  p27SeedBaselines(force);
  p27SeedBindings(force);
  p27SweepBindings();
  p27SeedRubrics(force);
  p27SeedObs(force);
  S.actPacks=S.actPacks||[];
  S.champFb=S.champFb||[];
  /* 将评审默认规则收拢到 4 类红线 */
  if(S.cfg&&S.cfg.rvw&&S.cfg.rvw.rules){
    S.cfg.rvw.rules.policy=true;
    S.cfg.rvw.rules.finance=true;
    S.cfg.rvw.rules.adasSafety=true;
    S.cfg.rvw.rules.compete=true;
    S.cfg.rvw.redlineGate=true;
  }
}

/* ---------- 10. 挂载到现有判定与种子链 ---------- */
(function(){
  /* 1) kpV12HasLecture: 支持 S.bindings 与 allowFallback=false */
  const __hasLec=typeof kpV12HasLecture==='function'?kpV12HasLecture:null;
  kpV12HasLecture=function(k,includePlaceholder,ctx){
    ctx=typeof kpScopeCtx==='function'?(ctx||kpScopeCtx()):(ctx||{});
    const bnds=p27PrimaryBindingsOf(k.id,ctx);
    const hit=bnds.some(b=>{
      const c=(S.contents||[]).find(x=>x.id===b.assetId);
      if(!c||c.kpMap==='待整理')return false;
      if(!p27ContentVisible(c))return false;
      if(typeof expState==='function'&&expState(c)==='已过期')return false;
      if(!includePlaceholder&&typeof kpIsPlaceholder==='function'&&kpIsPlaceholder(c))return false;
      return true;
    });
    if(hit)return true;
    /* 兼容测试直接向 S.contents 写入且尚未 sync binding 的情况；但若明确选了年款且基线禁止兜底，严格拦截 */
    const bl=p27FindBaseline(k.id,ctx.car,ctx.year);
    if(ctx.year&&bl&&bl.allowFallback===false){
      const direct=(S.contents||[]).some(c=>c.kpMap!=='待整理'&&(c.kps||[]).includes(k.id)&&((c.kpRole&&c.kpRole[k.id])==='主讲解'||c.mainKp===k.id)&&p27ContentVisible(c)&&(includePlaceholder||!kpIsPlaceholder(c))&&(c.yearScope||[]).includes(ctx.year)&&(!ctx.car||!kpItemScope(c).length||kpAssetFitsCar({carScope:kpItemScope(c)},ctx.car)));
      return direct;
    }
    return __hasLec?__hasLec(k,includePlaceholder,ctx):false;
  };

  /* 2) 实操观察读取 S.obs 优先（兼容直接往 p.observe push 的用例） */
  kpObsRows=function(k){
    const seen={};const out=[];
    (S.obs||[]).forEach(o=>{
      if(o.kpId!==k.id)return;
      const item=Object.assign({},o,{by:o.observerName||o.by,note:o.voiceNote||o.note,kp:o.kpId});
      out.push(item);seen[o.packId+'|'+o.dim+'|'+o.at+'|'+o.grade]=1;
    });
    (S.packs||[]).forEach(p=>{
      if(p.kp!==k.id&&(p.observe||[]).every(o=>o.kp!==k.id))return;
      (p.observe||[]).forEach(o=>{
        const key=p.id+'|'+o.dim+'|'+o.at+'|'+o.grade;
        if(seen[key])return;
        out.push(Object.assign({packId:p.id,mid:p.mid},o));
      });
    });
    return out;
  };
  kpObsSummary=function(){
    let valid=0,pass=0,gap=0,ai=0;
    const seen={};
    const countOne=o=>{
      if(!o)return;
      if(o.source==='AI对话（不计入）'||o.counted===false){ai++;return}
      const by=o.observerName||o.by;
      if(!by||o.grade==='未观察')return;
      valid++;if(o.grade==='独立完成')pass++;else gap++;
    };
    (S.obs||[]).forEach(o=>{
      const key=(o.packId||'')+'|'+(o.dim||'')+'|'+(o.at||'')+'|'+(o.grade||'')+'|'+(o.observerName||o.by||'');
      seen[key]=1;countOne(o);
    });
    (S.packs||[]).forEach(p=>(p.observe||[]).forEach(o=>{
      const key=(p.id||'')+'|'+(o.dim||'')+'|'+(o.at||'')+'|'+(o.grade||'')+'|'+(o.by||'');
      if(seen[key])return;seen[key]=1;countOne(o);
    }));
    return {valid,pass,gap,ai};
  };
  if(typeof A!=='undefined'&&typeof A.trainObs==='function'){
    const __trainObsP27=A.trainObs;
    A.trainObs=function(el){
      const p=(S.packs||[]).find(x=>x.id===el.dataset.id);
      const n0=p&&p.observe?p.observe.length:0;
      const r=__trainObsP27(el);
      if(p&&p.observe&&p.observe.length>n0){
        const last=p.observe[p.observe.length-1];
        S.obs=S.obs||[];
        S.obs.push({
          id:'OBS_'+(S.obs.length+1),mid:p.mid,kpId:last.kp||p.kp,car:'',packId:p.id,
          dim:last.dim,observerId:'',observerName:last.by||'',source:last.source||'主管现场观察',
          grade:last.grade,voiceNote:last.note||'',at:last.at||today,
          counted:last.counted!==false&&last.source!=='AI对话（不计入）'&&!!last.by&&last.grade!=='未观察',
          createdSeq:S.obs.length+1
        });
      }
      return r;
    };
  }

  /* 3) 双轨掌握度接管 kpMasteryGate 与规则展示（保留 srcW 加权兼容离线试算，不再把缺失实战证据强行压成 59/69 分） */
  kpMasteryGate=function(mid,k,raw,parts,cfg){
    const ev=p27MasteryEval(mid,k,cfg);
    const v=raw!=null?Math.round(Math.max(0,Math.min(100,raw))):(ev.theoryScore!=null?ev.theoryScore:0);
    return {v,raw,cap:null,labels:ev.labels,status:ev.status5,obs:ev.obs,eval:ev,rule:{labels:ev.labels,status:ev.status5}};
  };
  kpMasteryBadge=function(mid,kid){
    const k=kp(kid);if(!k)return '';
    const ev=p27MasteryEval(mid,k,S.cfg);
    const cls=ev.status5==='已胜任'?'ok':ev.status5==='会背待验证'?'blue':'warn';
    return '<div class="kp-mgate"><span class="tag '+cls+'">'+esc(ev.status5)+'</span> <span class="tag">置信度 '+esc(ev.confidence)+'</span>'+(ev.labels[0]?' <span class="hint">'+esc(ev.labels[0])+'</span>':'')+'</div>';
  };
  kpMasteryRuleText=function(mid,kid){
    const k=kp(kid);if(!k)return '';
    const ev=p27MasteryEval(mid,k,S.cfg);
    return ' title="'+esc('双轨判定：'+ev.status5+' · 置信度 '+ev.confidence+(ev.labels.length?' · '+ev.labels.join('；'):''))+'"';
  };

  /* 4) 挂接种子与读档 */
  if(typeof kpMigrateV13==='function'){
    const __kpMigrateP27=kpMigrateV13;
    kpMigrateV13=function(force){
      const r=__kpMigrateP27(force);
      p27ApplyHardPrereqs();
      return r;
    };
  }
  if(typeof v23Seed==='function'){
    const __v23Seed=v23Seed;
    v23Seed=function(){
      const r=__v23Seed();
      p27Init(true);
      if(typeof v23RefreshAll==='function')v23RefreshAll();
      return r;
    };
  }
  if(typeof loadNow==='function'){
    const __loadNowP27=loadNow;
    loadNow=function(){
      const ok=__loadNowP27();
      if(ok)p27Init(false);
      return ok;
    };
  }
})();
