const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const tx=()=>document.querySelector('#main').innerText;
/* t57a：统一缺口口径 + 掌握度防刷分 + 选年款主讲解口径 */
try{
A.roleSwitch({value:'hq'});closeDlg();A.reset();
const ctx={role:'零售顾问',car:'SU7 Pro',batch:'B3-后续',pri:'P0',placeholder:'exclude',year:''};
const pool=S.kps.filter(k=>kpV12Metrics(k,ctx));
const content=pool.filter(k=>kpJudge(k,ctx).contentGaps.length);
const gov=pool.filter(k=>kpJudge(k,ctx).govGaps.length);
/* 1. 缺口同源 */
CK('单一判定同时返回 contentGaps 和 govGaps',pool.every(k=>Array.isArray(kpJudge(k,ctx).contentGaps)&&Array.isArray(kpJudge(k,ctx).govGaps)));
CK('内容缺口只含缺讲解/缺题/缺演练',content.every(k=>kpJudge(k,ctx).contentGaps.every(g=>['lecture','anchorQ','anchorDrill'].includes(g.key))));
CK('治理项只含负责人/超复核/待核/占位',gov.every(k=>kpJudge(k,ctx).govGaps.every(g=>['owner','review','pending','placeholder'].includes(g.key))));
CK('列表与总览读同一组 contentGaps',content.every(k=>kpGapList(k).length===kpJudge(k,ctx).contentGaps.length));
UI.page='catalog';UI.tab.catalog='总览';UI.sel.kpOv=Object.assign({},ctx);render();
const shown=+((tx().match(/当前口径下 (\d+) 个点还没完备/)||[])[1]);
CK('总览缺口数 = 单一判定 contentGaps 数',shown===content.length&&shown>0,shown+' / '+content.length);
CK('总览展示独立治理提醒',/治理提醒/.test(tx())&&new RegExp(gov.length+' 个点').test(tx()));
CK('占位讲解进治理，不算内容缺口',/仅占位/.test(tx())&&!content.some(k=>k.code==='XM-S06'));
UI.tab.catalog='知识点库';UI.sel.kpf={lv:'未完备'};render();
CK('知识点库“未完备”与内容缺口同口径',document.querySelectorAll('tr.kp-click').length>0&&[...document.querySelectorAll('tr.kp-click')].every(tr=>kpGapList(kp(tr.dataset.id)).length>0));
/* 2. 纯行为+自评封顶 59 */
const l0=S.lrn.find(l=>l.train), kid='XM-S11', kk=kp(kid);
const origEv=JSON.parse(JSON.stringify(S.ev));const origBeh=JSON.parse(JSON.stringify(S.beh[l0.mid]||{}));
Object.keys(S.ev).forEach(s=>{S.ev[s][l0.mid]={}});
S.ev.se[l0.mid]={[kid]:{score:100,n:5,ts:today}};
S.ev.co[l0.mid]={[kid]:{score:100,n:3,ts:today}};
S.beh[l0.mid]={[kid]:Array.from({length:4},()=>({rate:100,n:50}))};
const pure=v23Mastery(l0.mid,kid);
CK('纯行为+自评无强证据 → 封顶 59',pure===59,'实际 '+pure);
CK('命中无强证据规则标签',kpMasteryGate(l0.mid,kk,pure,v23MasteryParts(l0.mid,kid),S.cfg).labels.some(x=>/无强证据/.test(x)));
/* 3. 单强证据：卖点/技能/流程只有测评、缺演练 → 69 */
S.ev.se[l0.mid]={};S.ev.co[l0.mid]={};S.beh[l0.mid]={};
S.ev.q[l0.mid]={[kid]:{score:100,n:3,ts:today}};
CK('卖点/技能/流程仅有测评、无演练 → 封顶 69',v23Mastery(l0.mid,kid)===69,'实际 '+v23Mastery(l0.mid,kid));
/* 4. 实操一票否决 */
S.ev.dr[l0.mid]={[kid]:{score:90,n:2,ts:today}};
const before=v23Mastery(l0.mid,kid);
const pack=S.packs[0];pack.observe=pack.observe||[];
pack.observe.push({dim:'x',grade:'未完成',by:'周丽',source:'主管现场观察',counted:true,at:today,kp:kid});
const veto=v23Mastery(l0.mid,kid);
CK('线上高分 + 现场未完成 → ≤ 59',veto<=59&&veto<before,before+' → '+veto);
pack.observe.push({dim:'x',grade:'独立完成',by:'周丽',source:'主管现场观察',counted:true,at:today,kp:kid});
CK('同一维度有更新的独立完成 → 解除否决',v23Mastery(l0.mid,kid)===before,'实际 '+v23Mastery(l0.mid,kid));
pack.observe.pop();
pack.observe[pack.observe.length-1].grade='提示后完成';
CK('现场提示后完成 → ≤ 75',v23Mastery(l0.mid,kid)<=75,'实际 '+v23Mastery(l0.mid,kid));
pack.observe[pack.observe.length-1].source='AI对话（不计入）';
CK('AI 对话不计入、不触发否决',v23Mastery(l0.mid,kid)===before,'实际 '+v23Mastery(l0.mid,kid));
S.ev=origEv;S.beh[l0.mid]=origBeh;
/* 5. 年款：只有补充材料时不算能讲 */
const yctx={role:'零售顾问',car:'SU7 Pro',batch:'B3-后续',pri:'P0',year:'演示年款B'};
const p02=kp('XM-P02'), j=kpJudge(p02,yctx);
CK('选年款且只有补充材料 → 不判能讲',j.lecture===false&&/缺讲解/.test(j.teach));
const supplement=(S.contents||[]).filter(c=>c.kpMap!=='待整理'&&(c.kps||[]).includes('XM-P02')&&((c.kpRole||{})['XM-P02']||'主讲解')!=='主讲解'&&c.yearScope&&c.yearScope.includes('演示年款B'));
CK('该年款存在补充材料，但无主讲解',supplement.length>0&&!supplement.some(c=>((c.kpRole||{})['XM-P02'])==='主讲解'));
CK('页面无 undefined / NaN',!/undefined|NaN/.test(tx()));
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n').slice(1,3).join(' | '))}
