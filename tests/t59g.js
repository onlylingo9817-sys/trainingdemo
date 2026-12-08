const L=m=>out.push(String(m));const CK=(name,ok,detail)=>L((ok?'PASS ':'FAIL ')+name+(detail?' — '+detail:''));
const dlg=()=>document.querySelector('#dlg')?document.querySelector('#dlg').innerText:'';
const dhtml=()=>document.querySelector('#dlg')?document.querySelector('#dlg').innerHTML:'';
/* t59g：入店辅导交互重构（进度联动、先填后记、禁止状态回退、行内改日期、实时刷新、打通知识点与手机实操） */
try{
A.reset();A.roleSwitch({value:'hq'});closeDlg();UI.page='coach';render();
const retestTk=S.tickets.find(t=>t.st==='复测')||S.tickets[0];
retestTk.st='复测';
A.coachTab({dataset:{id:retestTk.id,v:'结案'}});
A.ticketOpen({dataset:{id:retestTk.id}});
CK('点击卡片打开默认回到概览，且宽屏容器与步进条可交互',UI.sel.coachTab==='概览'&&!!document.querySelector('#dlg.coach-dlg')&&document.querySelectorAll('#dlg .coach-step[data-act="coachTab"]').length===6);
A.coachTab({dataset:{id:retestTk.id,v:'计划'}});
const dh=dhtml();
CK('复测阶段门店的到店前准备与现场实操自动达成，不再自相矛盾显示未记录',!/到店前准备[\s\S]{0,120}未记录/.test(dlg())&&/已达成|已记录/.test(dlg()));
CK('先写发生情况备注框，再点里程碑记录按钮（顺序顺畅）',dh.indexOf('sop_note_'+retestTk.id)>=0&&dh.indexOf('sop_note_'+retestTk.id)<dh.indexOf('coachSopLog'));
/* 行内改到店日期不顶掉当前主弹窗 */
A.coachVisitEdit({dataset:{id:retestTk.id}});
CK('改到店日期在当前辅导弹窗内行内展开，不套娃覆盖主弹窗',!!document.querySelector('#dlg .coach-visit-inline #cv_date')&&/保存日期/.test(dlg()));
A.coachVisitCancel({dataset:{id:retestTk.id}});
CK('取消改到店日期后仍在当前辅导详情计划页',!document.querySelector('#dlg #cv_date')&&UI.sel.coachTab==='计划');
/* 禁止状态倒退 + 关联标准知识点 */
CK('计划页关联了标准知识点（x.kps）',Array.isArray(retestTk.kps)&&retestTk.kps.length>=1&&/关联标准知识点/.test(dlg()));
A.tPlanSave({dataset:{id:retestTk.id}});
CK('复测阶段回头修改计划保存，状态保持复测绝不倒退回「到店」',retestTk.st==='复测'&&UI.sel.coachTab==='计划',retestTk.st);
/* 检核页实时刷新与打通手机端 30 秒实操打卡 */
const storePerson=PEOPLE.find(p=>p.store===retestTk.store)||PEOPLE[0];
const origStore=retestTk.store;
retestTk.store=storePerson.store;
p27AddObs({mid:storePerson.mid,kpId:retestTk.kps[0]||'XM-S03',dim:'到店接待',observerId:'2023201',observerName:'马俊',source:'主管现场观察',grade:'提示后完成',voiceNote:'试点复核'});
A.coachTab({dataset:{id:retestTk.id,v:'检核'}});
CK('检核页自动同步展示本店手机端 30 秒实操打卡记录',/本店手机端 30 秒实操打卡记录/.test(dlg())&&dlg().includes(storePerson.name)&&/试点复核/.test(dlg()));
retestTk.checks.during.forEach(c=>{c.done=false});retestTk.note='';
A.coachRefresh=coachRefreshDlg;coachRefreshDlg(retestTk.id);
A.coachCheck({dataset:{id:retestTk.id,phase:'during',i:'0'},checked:true});
A.coachCheck({dataset:{id:retestTk.id,phase:'during',i:'1'},checked:true});
A.coachNote({dataset:{id:retestTk.id},value:'已完成现场带教观察'});
CK('检核勾选2项+填记录后底部状态实时刷新为「可以进入陪跑」',/可以进入陪跑/.test(document.querySelector('#coach_go_hint').innerText));
A.tGoSave({dataset:{id:retestTk.id}});
CK('复测阶段回头保存检核，状态保持复测绝不倒退回「陪跑」',retestTk.st==='复测',retestTk.st);
/* P0+P1 新增：全量 KP 搜索 + 本店重点名单 + 一键派发定向补学 */
A.coachTab({dataset:{id:retestTk.id,v:'计划'}});
CK('计划页支持全量 KP 搜索与本店重点辅导名单',!!document.querySelector('#dlg #coach_kp_q')&&/本店重点辅导名单/.test(dlg()));
const t0=(S.tasks||[]).length;
A.coachDispatchRem({dataset:{id:retestTk.id}});
CK('一键派发定向补学真实写入 S.tasks（或已去重）',(S.tasks||[]).length>=t0&&/派发定向补学/.test(retestTk.log[0].act));
/* P0+P1 新增：复测页三层证据对照 + 不自动预填虚假改善值 */
const origPost=retestTk.post;
retestTk.post=null;
A.coachTab({dataset:{id:retestTk.id,v:'复测'}});
const postInp=document.querySelector('#dlg #coach_post');
CK('复测页展示三层证据对照且未复测时不预填虚假改善值',/三层证据对照/.test(dlg())&&/知识层/.test(dlg())&&/实战层/.test(dlg())&&postInp&&postInp.value==='');
retestTk.post=origPost;
/* P0+P1 新增：「暂不结案」保持原阶段不强制改为结案 */
A.coachTab({dataset:{id:retestTk.id,v:'结案'}});
document.querySelector('#dlg #coach_close_res').value='暂不结案';
document.querySelector('#dlg #coach_close_why').value='样本偏少，延长一周观察';
A.coachClose({dataset:{id:retestTk.id}});
CK('选「暂不结案」提交后保留当前阶段，不再强行改为结案',retestTk.st==='复测',retestTk.st);
/* P0+P1 新增：从辅导详情跳手机端 30 秒打卡自动预填目标 KP 并显示本店辅导卡 */
A.coachGoObs({dataset:{id:retestTk.id,store:retestTk.store}});
const rscrText=(document.querySelector('#rscr')||{}).innerText||'';
CK('从辅导页跳手机端 30 秒打卡预填目标 KP 并显示本店正在辅导卡',R.page==='obs30'&&R.obs30.kpId===retestTk.kps[0]&&/本店正在辅导/.test(rscrText));
document.body.dataset.end='pc';
retestTk.store=origStore;
closeDlg();
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
