const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const tx=()=>document.querySelector('#main').innerText;
/* t59c：双轨掌握度与置信度 + 理论/胜任双指标拆分 + 门店口径巡检 + 调优降维（行动追踪与季度锁版） */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();
/* 1. 概念类 vs 技能类双轨评估 */
const l0=S.lrn[0];
const conKp=S.kps.find(k=>k.st==='启用'&&!p27NeedDrill(k))||kp('XM-B01');
S.ev.q[l0.mid][conKp.id]={score:92,n:3,ts:today};
const evCon=p27MasteryEval(l0.mid,conKp);
CK('概念/政策类锚题过关即 HIGH 置信度且已胜任',evCon.theoryScore===92&&evCon.status5==='已胜任'&&evCon.confidence==='HIGH',conKp.id+':'+evCon.status5+'/'+evCon.confidence);
/* 2. 就绪度拆分指标与门店实操巡检 */
p27AddObs({mid:l0.mid,kpId:'XM-S03',observerName:'周丽',source:'主管现场观察',grade:'独立完成'});
p27AddObs({mid:l0.mid,kpId:'XM-S09',observerName:'周丽',source:'主管现场观察',grade:'独立完成'});
p27AddObs({mid:l0.mid,kpId:'XM-S11',observerName:'周丽',source:'主管现场观察',grade:'独立完成'});
const stName=l0.store;
S.lrn.filter(l=>l.store===stName).forEach(l=>{S.ev.dr[l.mid]=S.ev.dr[l.mid]||{};S.ev.dr[l.mid]['XM-S03']={score:40,n:2,ts:today};S.ev.dr[l.mid]['XM-S09']={score:42,n:2,ts:today};S.ev.dr[l.mid]['XM-S11']={score:45,n:2,ts:today}});
const audit=p27StoreObsAudit();
CK('门店实操 100% 独立完成但 AI 演练 <55% 时标出口径异常',audit.some(a=>a.store===stName&&a.anomaly===true),JSON.stringify(audit.find(a=>a.store===stName)));
const split=p27ReadinessSplit(S.lrn);
CK('就绪度拆分出理论达标率与综合胜任率',split.theoryPassRate>=split.competentRate&&split.total===S.lrn.length);
UI.page='effect';UI.tab.effect='人员就绪度';render();
CK('就绪度页面渲染理论达标率、综合胜任率与门店巡检表',/理论达标率/.test(tx())&&/综合胜任率/.test(tx())&&/门店实操口径异常巡检/.test(tx()));
UI.page='student';UI.stuMid=l0.mid;render();
CK('学员详情页展示双轨能力状态表（理论分/实战态/状态/证据完整度）',/双轨能力状态/.test(tx())&&/证据完整度/.test(tx()));
/* 3. 调优降维：无热切换权重与 DID */
UI.page='effect';UI.tab.effect='调优与结项';UI.tab.tune='诊断';render();
CK('调优页 tabs 收敛为 诊断 / 行动追踪 / 季度口径版本 / 结项',/行动追踪/.test(tx())&&/季度口径版本/.test(tx())&&!/前后对比/.test(tx()));
const w0=JSON.stringify(S.cfg.srcW);
A.tnFix();A.tnFixDo();
CK('派发专项行动包后权重保持不变（不热切换考纲）',JSON.stringify(S.cfg.srcW)===w0&&S.actPacks.length>=1);
A.p27LockQuarter('2027-Q1 季度锁版');
UI.tab.tune='季度口径版本';render();
CK('季度锁版状态为季度锁版中，且不渲染热回滚按钮',S.cfgV[S.cfgV.length-1].status==='季度锁版中'&&!/回滚到/.test(tx()));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
