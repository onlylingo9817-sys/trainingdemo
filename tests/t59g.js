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
retestTk.store=origStore;
closeDlg();
}catch(e){L('ERR '+e.message+' @'+(e.stack||'').split('\n')[1])}
